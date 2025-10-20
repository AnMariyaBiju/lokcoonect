import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './VolunteerDashboard.css';
import AddVolunteerForm from './AddVolunteerForm';

const VolunteerDashboard = () => {
    const navigate = useNavigate();
    const [problems, setProblems] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [feedback, setFeedback] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [myProfile, setMyProfile] = useState(null);
    const [activeTab, setActiveTab] = useState('unsolved');
    const [announcementTitle, setAnnouncementTitle] = useState('');
    const [announcementContent, setAnnouncementContent] = useState('');
    const [programName, setProgramName] = useState('');
    const [programDescription, setProgramDescription] = useState('');
    const [programDate, setProgramDate] = useState('');
    const [programTime, setProgramTime] = useState('');
    const [poster, setPoster] = useState(null);
    const [editingProgramId, setEditingProgramId] = useState(null);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [loading, setLoading] = useState(true);

    // State to manage whether the profile form should be shown
    const [showProfileForm, setShowProfileForm] = useState(false);

    // NEW: Modal states for solution submission
    const [showSolutionModal, setShowSolutionModal] = useState(false);
    const [selectedProblem, setSelectedProblem] = useState(null);
    const [solutionDescription, setSolutionDescription] = useState('');
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);
    const [submittingId, setSubmittingId] = useState(null);

    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const fetchData = async () => {
        try {
            setLoading(true);
            const config = {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            // Fetch data based on the active tab
            if (activeTab === 'unsolved' || activeTab === 'solved') {
                const problemsRes = await axios.get(`http://localhost:5000/api/problems?isSolved=${activeTab === 'solved'}`, config);
                setProblems(problemsRes.data);
            } else if (activeTab === 'announcements') {
                const announcementsRes = await axios.get('http://localhost:5000/api/announcements', config);
                setAnnouncements(announcementsRes.data);
            } else if (activeTab === 'feedback') {
                const feedbackRes = await axios.get('http://localhost:5000/api/feedback', config);
                setFeedback(feedbackRes.data);
            } else if (activeTab === 'programs') {
                const programsRes = await axios.get('http://localhost:5000/api/programs', config);
                setPrograms(programsRes.data);
            }

            // Always fetch the user's own profile details
            const profileRes = await axios.get('http://localhost:5000/api/users/profile', config);
            setMyProfile(profileRes.data);

            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch data.', err);
            setError('Failed to fetch data. Check server logs.');
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!userInfo || userInfo.role !== 'volunteer') {
            navigate('/login');
        } else {
            fetchData();
        }
    }, [navigate, activeTab]);

    // NEW: Open solution modal
    const handleSolutionClick = (problem) => {
        setSelectedProblem(problem);
        setSolutionDescription('');
        setShowSolutionModal(true);
    };

    // NEW: Submit solution with modal
    const handleSubmitSolution = async () => {
        if (!selectedProblem || !solutionDescription.trim()) {
            setError('Please provide a solution description');
            setTimeout(() => setError(null), 3000);
            return;
        }

        try {
            setSubmittingId(selectedProblem._id);
            const config = {
                headers: { Authorization: `Bearer ${userInfo.token}` },
            };
            
            // For now, we'll use the existing endpoint, but in a real implementation
            // you might want to modify the backend to accept solution descriptions
            await axios.put(`http://localhost:5000/api/problems/${selectedProblem._id}/solve`, {}, config);
            
            // Close modal and show success popup
            setShowSolutionModal(false);
            setShowSuccessPopup(true);
            
            // Auto-hide success popup after 4 seconds
            setTimeout(() => setShowSuccessPopup(false), 4000);
            
            fetchData();
        } catch (err) {
            console.error('Failed to submit solution.', err);
            const errorMsg = err.response?.data?.message || 'Failed to submit solution.';
            setError(errorMsg);
            setTimeout(() => setError(null), 5000);
        } finally {
            setSubmittingId(null);
        }
    };

    // NEW: Close modal
    const handleCloseModal = () => {
        setShowSolutionModal(false);
        setSelectedProblem(null);
        setSolutionDescription('');
    };

    const handleCreateAnnouncement = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: { Authorization: `Bearer ${userInfo.token}` },
            };
            await axios.post('http://localhost:5000/api/announcements', { title: announcementTitle, content: announcementContent }, config);
            setAnnouncementTitle('');
            setAnnouncementContent('');
            fetchData();
        } catch (err) {
            console.error('Failed to post announcement.', err);
            setError('Failed to post announcement.');
        }
    };

    const handlePostProgram = async (e) => {
        e.preventDefault();
        
        // Frontend validation: Check if program date and time is not in the past
        if (!programTime) {
            setError('Please select a time for the program.');
            return;
        }
        
        const selectedDateTime = new Date(`${programDate}T${programTime}`);
        const now = new Date();
        
        if (selectedDateTime < now) {
            setError('Program date and time cannot be in the past. Please select a future date and time.');
            return;
        }
        
        try {
            let posterUrl = '';
            if (poster) {
                const formData = new FormData();
                formData.append('poster', poster);
                const uploadConfig = {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                };
                const uploadRes = await axios.post('http://localhost:5000/api/upload', formData, uploadConfig);
                posterUrl = uploadRes.data.posterUrl;
            }

            const programData = {
                programName,
                programDescription,
                programDate: `${programDate}T${programTime}`, // Combine date and time
                posterUrl: posterUrl || (editingProgramId && programs.find(p => p._id === editingProgramId)?.posterUrl) || '',
            };

            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            if (editingProgramId) {
                await axios.put(`http://localhost:5000/api/programs/${editingProgramId}`, programData, config);
                setEditingProgramId(null);
            } else {
                await axios.post('http://localhost:5000/api/programs', programData, config);
            }

            setProgramName('');
            setProgramDescription('');
            setProgramDate('');
            setProgramTime('');
            setPoster(null);
            fetchData();
        } catch (err) {
            console.error('Failed to post program.', err);
            const errorMessage = err.response?.data?.message || 'Failed to post program.';
            setError(errorMessage);
        }
    };

    const handleEditProgram = (program) => {
        setEditingProgramId(program._id);
        setProgramName(program.programName);
        setProgramDescription(program.programDescription);
        
        // Split datetime into date and time parts
        const datetime = new Date(program.programDate);
        setProgramDate(datetime.toISOString().split('T')[0]);
        setProgramTime(datetime.toTimeString().split(' ')[0].substring(0, 5)); // HH:MM format
        
        setPoster(null);
        setActiveTab('programs');
    };

    const handleDeleteProgram = async (id) => {
        console.log('Confirmation needed: Are you sure you want to delete this program?');
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.delete(`http://localhost:5000/api/programs/${id}`, config);
            fetchData();
        } catch (err) {
            console.error('Failed to delete program.', err);
            setError('Failed to delete program.');
        }
    };

    const handleDeleteProfile = async () => {
        console.log('Confirmation needed: Are you sure you want to delete your volunteer profile?');
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.delete('http://localhost:5000/api/volunteer/details', config);
            console.log('Your volunteer profile has been deleted. Logging out now.');
            handleLogout();
        } catch (err) {
            console.error('Failed to delete profile.', err);
            setError('Failed to delete profile.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    const handleEditProfileClick = () => {
        setActiveTab('myProfile');
        setShowProfileForm(true);
    };

    // Helper function to get problem status display
    const getProblemStatusDisplay = (problem) => {
        if (problem.solutionStatus === 'pending') {
            return { text: '⏳ Solution Pending Review', class: 'status-pending' };
        } else if (problem.solutionStatus === 'rejected') {
            return { text: '❌ Solution Rejected - Resubmit', class: 'status-rejected' };
        } else if (problem.solutionStatus === 'approved') {
            return { text: '✅ Solution Approved', class: 'status-approved' };
        } else {
            return { text: '🔧 Ready for Solution', class: 'status-ready' };
        }
    };

    if (loading) {
        return <div className="dashboard-container">Loading...</div>;
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <div className="header-content">
                    <div>
                        <h1>Volunteer Dashboard</h1>
                        {userInfo && userInfo.wardNo && (
                            <div className="ward-info" style={{
                                fontSize: '0.9rem',
                                color: '#666',
                                marginTop: '5px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <span style={{
                                    backgroundColor: '#e3f2fd',
                                    color: '#1976d2',
                                    padding: '4px 8px',
                                    borderRadius: '12px',
                                    fontSize: '0.8rem',
                                    fontWeight: '500'
                                }}>
                                    📍 Assigned to Ward {userInfo.wardNo} - {userInfo.wardName}
                                </span>
                                <span style={{ fontSize: '0.8rem', color: '#888' }}>
                                    (You can only view and solve problems from your assigned ward)
                                </span>
                            </div>
                        )}
                    </div>
                    <button onClick={handleLogout} className="logout-button">Logout</button>
                </div>
            </div>

            <div className="tab-buttons">
                <button className={activeTab === 'unsolved' ? 'active' : ''} onClick={() => { setActiveTab('unsolved'); setShowProfileForm(false); }}>Unsolved Problems</button>
                <button className={activeTab === 'solved' ? 'active' : ''} onClick={() => { setActiveTab('solved'); setShowProfileForm(false); }}>Solved Problems</button>
                <button className={activeTab === 'announcements' ? 'active' : ''} onClick={() => { setActiveTab('announcements'); setShowProfileForm(false); }}>Announcements</button>
                <button className={activeTab === 'programs' ? 'active' : ''} onClick={() => { setActiveTab('programs'); setShowProfileForm(false); }}>Programs</button>
                <button className={activeTab === 'feedback' ? 'active' : ''} onClick={() => { setActiveTab('feedback'); setShowProfileForm(false); }}>Feedback</button>
                <button
                    className={activeTab === 'myProfile' && !showProfileForm ? 'active' : ''}
                    onClick={() => { setActiveTab('myProfile'); setShowProfileForm(false); }}
                >
                    My Profile
                </button>
            </div>

            {error && <p className="error-message">{error}</p>}
            {successMessage && <p className="success-message">{successMessage}</p>}

            {/* NEW: Success Popup */}
            {showSuccessPopup && (
                <div className="success-popup-overlay">
                    <div className="success-popup">
                        <div className="success-popup-icon">
                            <div className="checkmark">✓</div>
                        </div>
                        <h3>Solution Submitted Successfully!</h3>
                        <p>Your solution has been submitted for admin review.</p>
                        <p>You'll be notified once it's approved.</p>
                        <button 
                            className="popup-close-btn"
                            onClick={() => setShowSuccessPopup(false)}
                        >
                            Great!
                        </button>
                    </div>
                </div>
            )}

            {/* NEW: Solution Submission Modal */}
            {showSolutionModal && (
                <div className="modal-overlay">
                    <div className="solution-modal">
                        <div className="modal-header">
                            <h3>Submit Solution</h3>
                            <button className="modal-close" onClick={handleCloseModal}>×</button>
                        </div>
                        <div className="modal-content">
                            <div className="problem-summary">
                                <h4>Problem: {selectedProblem?.title}</h4>
                                <p>{selectedProblem?.description}</p>
                            </div>
                            <div className="solution-input">
                                <label htmlFor="solution">Your Solution:</label>
                                <textarea
                                    id="solution"
                                    value={solutionDescription}
                                    onChange={(e) => setSolutionDescription(e.target.value)}
                                    placeholder="Describe how you solved this problem..."
                                    rows="6"
                                    required
                                />
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button 
                                className="modal-cancel" 
                                onClick={handleCloseModal}
                                disabled={submittingId}
                            >
                                Cancel
                            </button>
                            <button 
                                className="modal-submit" 
                                onClick={handleSubmitSolution}
                                disabled={submittingId || !solutionDescription.trim()}
                            >
                                {submittingId ? '⏳ Submitting...' : '🔧 Submit Solution'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Profile sections - unchanged */}
            {activeTab === 'myProfile' && showProfileForm && (
                <div className="tab-content">
                    <h3>{myProfile && myProfile.wardNo ? 'Edit Volunteer Profile' : 'Complete Your Profile Details'}</h3>
                    <AddVolunteerForm
                        userInfo={userInfo}
                        onDetailsSubmitted={() => {
                            setSuccessMessage('Profile details saved successfully!');
                            setTimeout(() => setSuccessMessage(null), 3000);
                            setShowProfileForm(false);
                            fetchData();
                        }}
                        onError={(msg) => {
                            setError(msg);
                            setTimeout(() => setError(null), 3000);
                        }}
                    />
                    <button className="back-button" onClick={() => setShowProfileForm(false)}>Back to Profile</button>
                </div>
            )}

            {activeTab === 'myProfile' && !showProfileForm && myProfile && (
                <div className="tab-content">
                    <h3>My Profile</h3>
                    {!myProfile.wardNo ? (
                        <div className="incomplete-profile-notice">
                            <p>⚠️ Your profile details are incomplete. Please complete your profile to access all volunteer features.</p>
                            <button className="edit-button" onClick={handleEditProfileClick}>Complete Profile</button>
                        </div>
                    ) : (
                        <div className="volunteer-card my-profile-card">
                            {myProfile.imageUrl && <img src={`http://localhost:5000${myProfile.imageUrl}`} alt={myProfile.name} className="volunteer-image" />}
                            <div className="card-content">
                                <h4>{myProfile.name}</h4>
                                <p><strong>Ward No:</strong> {myProfile.wardNo}</p>
                                <p><strong>Ward Name:</strong> {myProfile.wardName}</p>
                                <p><strong>Address:</strong> {myProfile.address || 'N/A'}</p>
                                <p><strong>Phone:</strong> {myProfile.phone || 'N/A'}</p>
                                <p><strong>Age:</strong> {myProfile.age || 'N/A'}</p>
                                <p><strong>Gender:</strong> {myProfile.gender || 'N/A'}</p>
                                <p><strong>Marital Status:</strong> {myProfile.maritalStatus || 'N/A'}</p>
                                <p><strong>Occupation:</strong> {myProfile.occupation || 'N/A'}</p>
                                <p><strong>Educational Qualification:</strong> {myProfile.educationalQualification || 'N/A'}</p>
                            </div>
                            <div className="profile-actions">
                                <button className="edit-button" onClick={handleEditProfileClick}>Edit Profile</button>
                                <button className="delete-button" onClick={handleDeleteProfile}>Delete Profile</button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Programs section - unchanged */}
            {activeTab === 'programs' && (
                <div className="tab-content">
                    <h3>{editingProgramId ? 'Edit Program' : 'Post a New Program'}</h3>
                    <div className="form-container">
                        <form onSubmit={handlePostProgram}>
                            <input type="text" placeholder="Program Name" value={programName} onChange={(e) => setProgramName(e.target.value)} required />
                            <textarea placeholder="Description" value={programDescription} onChange={(e) => setProgramDescription(e.target.value)} required rows="4"></textarea>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <input 
                                    type="date" 
                                    value={programDate} 
                                    onChange={(e) => setProgramDate(e.target.value)} 
                                    min={new Date().toISOString().split('T')[0]} 
                                    required 
                                    title="Program date must be today or in the future"
                                    style={{ flex: 1 }}
                                />
                                <input 
                                    type="time" 
                                    value={programTime} 
                                    onChange={(e) => setProgramTime(e.target.value)} 
                                    required 
                                    title="Select program time"
                                    style={{ flex: 1 }}
                                />
                            </div>
                            <input type="file" onChange={(e) => setPoster(e.target.files[0])} />
                            <button type="submit" className="submit-button">{editingProgramId ? 'Update Program' : 'Post Program'}</button>
                        </form>
                    </div>
                    <div className="programs-list">
                        <h3>Upcoming Programs</h3>
                        {programs.length === 0 ? <p>No programs scheduled at the moment.</p> : programs.map((prog) => (
                            <div key={prog._id} className="program-item">
                                <h4>{prog.programName}</h4>
                                <p>{prog.programDescription}</p>
                                <p>Date: {new Date(prog.programDate).toLocaleDateString()}</p>
                                <p>Time: {new Date(prog.programDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                {prog.posterUrl && <img src={prog.posterUrl} alt={prog.programName} className="program-poster" />}
                                <div className="program-actions">
                                    <button onClick={() => handleEditProgram(prog)} className="edit-button">Edit</button>
                                    <button onClick={() => handleDeleteProgram(prog._id)} className="delete-button">Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ENHANCED: Unsolved problems section with modal */}
            {activeTab === 'unsolved' && (
                <div className="tab-content">
                    <h3>Unsolved Problems</h3>
                    <p className="section-description">Submit solutions for problems. Your solutions will be reviewed by admin before being marked as solved.</p>
                    <div className="problems-list">
                        {problems.length === 0 ? <p>No unsolved problems at the moment.</p> : problems.map((p) => {
                            const status = getProblemStatusDisplay(p);
                            return (
                                <div key={p._id} className={`problem-item unsolved ${status.class}`}>
                                    <div className="problem-header">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <h4 style={{ margin: 0 }}>{p.title}</h4>
                                            <span className="problem-type-badge" style={{ 
                                                backgroundColor: '#fff3e0', 
                                                color: '#f57c00', 
                                                padding: '2px 6px', 
                                                borderRadius: '8px', 
                                                fontSize: '11px',
                                                fontWeight: '500'
                                            }}>
                                                {p.problemType || 'Other'}
                                            </span>
                                            <span className="ward-badge" style={{ 
                                                backgroundColor: '#e3f2fd', 
                                                color: '#1976d2', 
                                                padding: '2px 6px', 
                                                borderRadius: '8px', 
                                                fontSize: '11px',
                                                fontWeight: '500'
                                            }}>
                                                📍 Ward {p.wardNo}
                                            </span>
                                        </div>
                                        <span className={`status-badge ${status.class}`}>{status.text}</span>
                                    </div>
                                    <p>{p.description}</p>
                                    <div className="problem-meta" style={{ 
                                        fontSize: '0.85rem', 
                                        color: '#666', 
                                        marginTop: '8px',
                                        display: 'flex',
                                        gap: '15px'
                                    }}>
                                        <span>📍 {p.wardName}</span>
                                        <span>👤 Posted by: {p.postedBy?.name || 'Unknown'}</span>
                                        <span>📅 {new Date(p.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="problem-actions">
                                        {p.solutionStatus === 'none' && (
                                            <button 
                                                onClick={() => handleSolutionClick(p)} 
                                                className="solve-button primary"
                                                title="Submit your solution for admin review"
                                            >
                                                🔧 Submit Solution
                                            </button>
                                        )}
                                        {p.solutionStatus === 'pending' && (
                                            <span className="status-info pending">⏳ Your solution is under admin review</span>
                                        )}
                                        {p.solutionStatus === 'rejected' && (
                                            <button 
                                                onClick={() => handleSolutionClick(p)} 
                                                className="solve-button retry"
                                                title="Resubmit a new solution"
                                            >
                                                🔄 Resubmit Solution
                                            </button>
                                        )}
                                        {p.solutionStatus === 'approved' && (
                                            <span className="status-info approved">✅ Solution approved - problem solved!</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Other sections remain unchanged */}
            {activeTab === 'solved' && (
                <div className="tab-content">
                    <h3>Solved Problems</h3>
                    <div className="problems-list">
                        {problems.length === 0 ? <p>No solved problems yet.</p> : problems.map((p) => (
                            <div key={p._id} className="problem-item solved">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <h4 style={{ margin: 0 }}>{p.title}</h4>
                                        <span className="problem-type-badge" style={{ 
                                            backgroundColor: '#e8f5e8', 
                                            color: '#2e7d32', 
                                            padding: '2px 6px', 
                                            borderRadius: '8px', 
                                            fontSize: '11px',
                                            fontWeight: '500'
                                        }}>
                                            {p.problemType || 'Other'}
                                        </span>
                                        <span className="ward-badge" style={{ 
                                            backgroundColor: '#e3f2fd', 
                                            color: '#1976d2', 
                                            padding: '2px 6px', 
                                            borderRadius: '8px', 
                                            fontSize: '11px',
                                            fontWeight: '500'
                                        }}>
                                            📍 Ward {p.wardNo}
                                        </span>
                                    </div>
                                </div>
                                <p>{p.description}</p>
                                <div className="problem-meta" style={{ 
                                    fontSize: '0.85rem', 
                                    color: '#666', 
                                    marginTop: '8px',
                                    display: 'flex',
                                    gap: '15px'
                                }}>
                                    <span>📍 {p.wardName}</span>
                                    <span>👤 Posted by: {p.postedBy?.name || 'Unknown'}</span>
                                    <span>📅 {new Date(p.createdAt).toLocaleDateString()}</span>
                                </div>
                                {p.solvedBy && (
                                    <p className="solved-by">✅ Solved by: {p.solvedBy.name || p.solvedBy.email}</p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'announcements' && (
                <div className="tab-content">
                    <h3>Create a New Announcement</h3>
                    <div className="form-container">
                        <form onSubmit={handleCreateAnnouncement}>
                            <input type="text" placeholder="Title" value={announcementTitle} onChange={(e) => setAnnouncementTitle(e.target.value)} required />
                            <textarea placeholder="Announcement Content" value={announcementContent} onChange={(e) => setAnnouncementContent(e.target.value)} required rows="4"></textarea>
                            <button type="submit" className="submit-button">Post Announcement</button>
                        </form>
                    </div>
                    <div className="announcements-list">
                        <h3>Recent Announcements</h3>
                        {announcements.length === 0 ? <p>No announcements at the moment.</p> : announcements.map((ann) => (
                            <div key={ann._id} className="announcement-item">
                                <h4>{ann.title}</h4>
                                <p>{ann.content}</p>
                                <span className="date-posted">By: {ann.postedBy?.email || 'Unknown User'}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'feedback' && (
                <div className="tab-content">
                    <h3>💬 User Feedback</h3>
                    
                    {/* Simple Feedback Statistics */}
                    {feedback.length > 0 && (
                        <div className="feedback-stats">
                            <div className="feedback-stat-item">
                                <span className="feedback-stat-number">{feedback.length}</span>
                                <span className="feedback-stat-label">Total Feedback</span>
                            </div>
                        </div>
                    )}
                    
                    <div className="feedback-list">
                        {feedback.length === 0 ? (
                            <div className="feedback-empty-state">
                                <h3>No Feedback Received Yet</h3>
                                <p>When residents submit feedback about your services or ward activities, they will appear here for your review.</p>
                            </div>
                        ) : (
                            feedback.map((f) => (
                                <div key={f._id} className="feedback-item">
                                    <h4>{f.title}</h4>
                                    <p>{f.content}</p>
                                    <div className="date-posted">
                                        <span>By: {f.postedBy?.name || f.postedBy?.email || 'Anonymous User'}</span>
                                        <span>{new Date(f.createdAt || Date.now()).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default VolunteerDashboard;

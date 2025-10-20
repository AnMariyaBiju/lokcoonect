// frontend/src/components/UserDashboard.js (CORRECTED CODE)
import React, { useState, useEffect, useMemo } from 'react'; // Added useMemo
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './UserDashboard.css';

// --------------------------------------------------------------------------
// HELPER FUNCTION: Compiles and sorts all notifications from fetched data
// --------------------------------------------------------------------------
const compileNotifications = (programs, announcements, problems) => {
    const notificationList = [];

    // 1. Program Notifications
    programs.forEach(p => {
        notificationList.push({ 
            id: p._id + '-prog', 
            type: 'New Program', 
            title: p.programName, 
            content: `New program announced: ${p.programDescription}. Date: ${new Date(p.programDate).toLocaleDateString()} at ${new Date(p.programDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`,
            date: new Date(p.programDate)
        });
    });

    // 2. General Announcements
    announcements.forEach(a => {
        notificationList.push({ 
            id: a._id + '-ann', 
            type: 'Announcement', 
            title: a.title, 
            content: a.content,
            date: new Date(a.createdAt)
        });
    });
    
    // 3. Problem Solved/Update Notifications (Only for solved problems)
    problems.filter(p => p.isSolved).forEach(p => {
        notificationList.push({ 
            id: p._id + '-prob', 
            type: 'Problem Solved', 
            title: `Problem Solved: ${p.title}`, 
            content: `The problem you submitted has been marked as solved by the volunteer.`,
            date: new Date(p.updatedAt || p.createdAt) 
        });
    });
    
    // Sort by date: newest first
    notificationList.sort((a, b) => b.date.getTime() - a.date.getTime());
    
    return notificationList;
};

// --------------------------------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------------------------------
const UserDashboard = () => {
    const navigate = useNavigate();
    const [problems, setProblems] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [volunteers, setVolunteers] = useState([]);
    const [activeTab, setActiveTab] = useState('problems');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [problemType, setProblemType] = useState('Other');
    const [problemTypeFilter, setProblemTypeFilter] = useState('All');
    const [feedbackTitle, setFeedbackTitle] = useState('');
    const [feedbackContent, setFeedbackContent] = useState('');
    const [successMessage, setSuccessMessage] = useState(null);
    const [error, setError] = useState(null); // Added setError state initialization
    const [loading, setLoading] = useState(true);
    
    // User Profile States
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        phone: '',
        wardNo: '',
        wardName: ''
    });

    // Create stable userInfo reference using useMemo
    const userInfo = useMemo(() => {
        const stored = localStorage.getItem('userInfo');
        return stored ? JSON.parse(stored) : null;
    }, []); // Only parse once on mount

    // Initialize profile data from userInfo
    useEffect(() => {
        if (userInfo) {
            setProfileData({
                name: userInfo.name || '',
                email: userInfo.email || '',
                phone: userInfo.phone || '',
                wardNo: userInfo.wardNo || '',
                wardName: userInfo.wardName || '' // Keep existing wardName if available
            });
        }
    }, []); // Empty dependency array - only run once on mount

    // Profile management functions
    const handleProfileChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };
            
            const { data } = await axios.put(
                `http://localhost:5000/api/users/profile/${userInfo._id}`, 
                profileData, 
                config
            );
            
            // Update localStorage with new data - ensure wardName is preserved
            const updatedUserInfo = { 
                ...userInfo, 
                ...data,
                wardName: data.wardName || profileData.wardName || userInfo.wardName || ''
            };
            localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
            
            setSuccessMessage('Profile updated successfully!');
            setIsEditingProfile(false);
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setError('Failed to update profile.');
        }
    };

    const handleDeleteAccount = async () => {
        if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                };
                
                await axios.delete(`http://localhost:5000/api/users/profile/${userInfo._id}`, config);
                
                localStorage.removeItem('userInfo');
                setSuccessMessage('Account deleted successfully. Redirecting...');
                setTimeout(() => navigate('/login'), 2000);
            } catch (err) {
                setError('Failed to delete account.');
            }
        }
    };

    // 📞 Corrected handleCall function (removed incorrect notification logic)
    const handleCall = (phoneNumber) => {
        if (!phoneNumber) {
            alert('Phone number not available for this volunteer.');
            return; // Added return here to prevent further execution
        }
        
        // Check if device supports calling
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        if (isMobile) {
            // On mobile devices, use tel: protocol
            window.location.href = `tel:${phoneNumber}`;
        } else {
            // On desktop, show the phone number and copy to clipboard
            if (navigator.clipboard) {
                navigator.clipboard.writeText(phoneNumber).then(() => {
                    alert(`Phone number copied to clipboard: ${phoneNumber}\nYou can paste it into your calling app.`);
                }).catch(() => {
                    alert(`Phone number: ${phoneNumber}\nPlease copy this number to call.`);
                });
            } else {
                alert(`Phone number: ${phoneNumber}\nPlease copy this number to call.`);
            }
        }
    };

    // 📧 Email function to open default email client
    const handleEmail = (email, volunteerName) => {
        if (!email || email === 'N/A' || email.trim() === '') {
            alert('Email address not available for this volunteer.');
            return;
        }
        
        // Create mailto link with pre-filled subject
        const subject = encodeURIComponent(`Inquiry from Ward Resident - ${userInfo?.name || 'Resident'}`);
        const body = encodeURIComponent(`Dear ${volunteerName},\n\nI hope this email finds you well. I am reaching out regarding...\n\nBest regards,\n${userInfo?.name || 'Ward Resident'}\nWard No: ${userInfo?.wardNo || 'N/A'}\nPhone: ${userInfo?.phone || 'N/A'}`);
        
        const mailtoLink = `mailto:${email}?subject=${subject}&body=${body}`;
        
        // Use window.open instead of window.location.href for better compatibility
        const emailWindow = window.open(mailtoLink, '_self');
        
        // Fallback if window.open fails
        if (!emailWindow) {
            try {
                window.location.href = mailtoLink;
            } catch (error) {
                console.error('Email opening failed:', error);
                // Final fallback: copy email to clipboard
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(email).then(() => {
                        alert(`Email client couldn't be opened. Email address copied to clipboard: ${email}\nYou can paste it into your email app.`);
                    }).catch(() => {
                        alert(`Email client couldn't be opened. Email address: ${email}\nPlease copy this address to send an email.`);
                    });
                } else {
                    alert(`Email client couldn't be opened. Email address: ${email}\nPlease copy this address to send an email.`);
                }
            }
        }
    };

    // --------------------------------------------------------------------------
    // Memoize the notifications list to prevent unnecessary recalculations
    // --------------------------------------------------------------------------
    const notifications = useMemo(() => {
        return compileNotifications(programs, announcements, problems);
    }, [programs, announcements, problems]);


    const fetchData = async () => {
        setError(null);
        if (!userInfo || !userInfo.token) {
            navigate('/login');
            return;
        }

        try {
            setLoading(true);

            const config = {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            console.log('🔍 Starting API calls with token:', userInfo.token ? 'Present' : 'Missing');

            // Test each API call individually to identify which one fails
            try {
                console.log('📞 Calling /api/users/public-volunteers');
                const volunteersRes = await axios.get('http://localhost:5000/api/users/public-volunteers', config);
                setVolunteers(volunteersRes.data);
                console.log('✅ Volunteers loaded:', volunteersRes.data.length);
            } catch (err) {
                console.error('❌ Volunteers API failed:', err.response?.status, err.response?.data);
                setVolunteers([]);
            }

            try {
                console.log('📞 Calling /api/problems');
                const problemsRes = await axios.get('http://localhost:5000/api/problems', config);
                setProblems(problemsRes.data);
                console.log('✅ Problems loaded:', problemsRes.data.length);
            } catch (err) {
                console.error('❌ Problems API failed:', err.response?.status, err.response?.data);
                setProblems([]);
            }

            try {
                console.log('📞 Calling /api/announcements');
                const announcementsRes = await axios.get('http://localhost:5000/api/announcements', config);
                setAnnouncements(announcementsRes.data);
                console.log('✅ Announcements loaded:', announcementsRes.data.length);
            } catch (err) {
                console.error('❌ Announcements API failed:', err.response?.status, err.response?.data);
                setAnnouncements([]);
            }

            try {
                console.log('📞 Calling /api/programs');
                const programsRes = await axios.get('http://localhost:5000/api/programs', config);
                setPrograms(programsRes.data);
                console.log('✅ Programs loaded:', programsRes.data.length);
            } catch (err) {
                console.error('❌ Programs API failed:', err.response?.status, err.response?.data);
                setPrograms([]);
            }

            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch data.', err.response || err);
            
            // Session expired handling
            if (err.response && err.response.status === 401) {
                localStorage.removeItem('userInfo');
                setError('Your session has expired. Please log in again.');
                navigate('/login');
            } else {
                setError('Failed to fetch data.');
            }
            
            setVolunteers([]);
            setLoading(false);
        }
    };


    useEffect(() => {
        if (!userInfo || userInfo.role !== 'user') {
            navigate('/login');
        } else {
            fetchData();
        }
    }, []); // Empty dependency - run once on mount for initial auth check and data fetch


    const handleCreateProblem = async (e) => {
        e.preventDefault();
        
        // Check if user has ward information
        if (!profileData.wardNo || !profileData.wardName) {
            setError('Please update your profile with ward information before submitting problems. Go to the Profile tab and add your Ward No.');
            return;
        }
        
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };
            await axios.post('http://localhost:5000/api/problems', { title, description, problemType }, config);
            setTitle('');
            setDescription('');
            setProblemType('Other');
            fetchData(); // Refresh data to show new problem and update lists
            setSuccessMessage('Problem submitted successfully!');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            console.error('Problem submission error:', err);
            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError('Failed to submit the problem. Please try again.');
            }
            setTimeout(() => setError(null), 5000);
        }
    };

    const handleCreateFeedback = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };
            await axios.post('http://localhost:5000/api/feedback', { title: feedbackTitle, content: feedbackContent }, config);
            setFeedbackTitle('');
            setFeedbackContent('');
            setSuccessMessage('Feedback submitted successfully!');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setError('Failed to submit feedback.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    if (loading) {
        return <div className="dashboard-container">Loading...</div>;
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <div className="welcome-section">
                    <h1>User Dashboard</h1>
                    <p className="welcome-message">Welcome back, {userInfo?.name || 'User'}! 👋</p>
                    {(userInfo?.wardNo || userInfo?.wardName) && (
                        <div className="ward-info">
                            <span className="ward-badge">
                                📍 Ward {userInfo.wardNo}{userInfo.wardName ? ` - ${userInfo.wardName}` : ''}
                            </span>
                        </div>
                    )}
                </div>
                <button onClick={handleLogout} className="logout-button">Logout</button>
            </div>

            <div className="tab-buttons">
                {/* 🔔 Notifications Button */}
                <button className={activeTab === 'notifications' ? 'active' : ''} onClick={() => setActiveTab('notifications')}>
                    🔔 Notifications ({notifications.length}) {/* Display count */}
                </button>
                <button className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}>👤 My Profile</button>
                <button className={activeTab === 'problems' ? 'active' : ''} onClick={() => setActiveTab('problems')}>Your Problems</button>
                <button className={activeTab === 'announcements' ? 'active' : ''} onClick={() => setActiveTab('announcements')}>Announcements</button>
                <button className={activeTab === 'programs' ? 'active' : ''} onClick={() => setActiveTab('programs')}>Programs</button>
                <button className={activeTab === 'volunteers' ? 'active' : ''} onClick={() => setActiveTab('volunteers')}>View Volunteers</button>
                <button className={activeTab === 'feedback' ? 'active' : ''} onClick={() => setActiveTab('feedback')}>Give Feedback</button>
                <button className={activeTab === 'contact' ? 'active' : ''} onClick={() => setActiveTab('contact')}>📞 Contact Us</button>
                <button className={activeTab === 'emergency' ? 'active' : ''} onClick={() => setActiveTab('emergency')}>🚨 Emergency Contact</button>
            </div>

            {error && <p className="error-message">🛑 {error}</p>}
            {successMessage && <p className="success-message">✅ {successMessage}</p>}
            
            {/* 🔔 Notification Tab Content (Now uses the 'notifications' state/memo) 🔔 */}
            {activeTab === 'notifications' && (
                <div className="tab-content">
                    <h3>New Announcements & Updates</h3>
                    <div className="notifications-list">
                        {notifications.length === 0 ? <p>No new announcements or updates available.</p> : notifications.map((n) => (
                            <div key={n.id} className={`notification-item ${n.type.toLowerCase().replace(/[\s\W]+/g, '-')}`}>
                                <h4>{n.title}</h4>
                                <p>{n.content}</p>
                                <div className="notification-meta">
                                    <span className="notification-type">[{n.type}]</span>
                                    <span className="notification-date">{n.date.toLocaleDateString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {/* ----------------------------------- */}

            {/* 👤 Profile Tab Content */}
            {activeTab === 'profile' && (
                <div className="tab-content">
                    <h3>My Profile</h3>
                    <div className="profile-container">
                        {!isEditingProfile ? (
                            // View Mode
                            <div className="profile-view">
                                <div className="profile-info">
                                    <div className="info-item">
                                        <strong>Name:</strong> {profileData.name || 'Not provided'}
                                    </div>
                                    <div className="info-item">
                                        <strong>Email:</strong> {profileData.email || 'Not provided'}
                                    </div>
                                    <div className="info-item">
                                        <strong>Phone:</strong> {profileData.phone || 'Not provided'}
                                    </div>
                                    <div className="info-item">
                                        <strong>Ward No:</strong> {profileData.wardNo || 'Not provided'}
                                    </div>
                                    <div className="info-item">
                                        <strong>Ward Name:</strong> {profileData.wardName || 'Not provided'}
                                    </div>
                                    <div className="info-item">
                                        <strong>Role:</strong> {userInfo?.role || 'User'}
                                    </div>
                                </div>
                                <div className="profile-actions">
                                    <button 
                                        className="edit-button" 
                                        onClick={() => setIsEditingProfile(true)}
                                    >
                                        ✏️ Edit Profile
                                    </button>
                                    <button 
                                        className="delete-button" 
                                        onClick={handleDeleteAccount}
                                    >
                                        🗑️ Delete Account
                                    </button>
                                </div>
                            </div>
                        ) : (
                            // Edit Mode
                            <div className="profile-edit">
                                <form onSubmit={handleUpdateProfile}>
                                    <div className="form-group">
                                        <label htmlFor="name">Full Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            id="name"
                                            value={profileData.name}
                                            onChange={handleProfileChange}
                                            placeholder="Enter your full name"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="email">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            id="email"
                                            value={profileData.email}
                                            onChange={handleProfileChange}
                                            placeholder="Enter your email"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="phone">Phone Number</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            id="phone"
                                            value={profileData.phone}
                                            onChange={handleProfileChange}
                                            placeholder="Enter your phone number"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="wardNo">Ward No.</label>
                                        <input
                                            type="text"
                                            name="wardNo"
                                            id="wardNo"
                                            value={profileData.wardNo}
                                            onChange={handleProfileChange}
                                            placeholder="Enter your ward number (e.g., 5)"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="wardName">Ward Name</label>
                                        <input
                                            type="text"
                                            name="wardName"
                                            id="wardName"
                                            value={profileData.wardName}
                                            onChange={handleProfileChange}
                                            placeholder="Enter your ward name (e.g., Rajajinagar)"
                                            required
                                        />
                                    </div>
                                    <div className="form-actions">
                                        <button type="submit" className="save-button">
                                            💾 Save Changes
                                        </button>
                                        <button 
                                            type="button" 
                                            className="cancel-button"
                                            onClick={() => {
                                                setIsEditingProfile(false);
                                                // Reset form data
                                                setProfileData({
                                                    name: userInfo.name || '',
                                                    email: userInfo.email || '',
                                                    phone: userInfo.phone || '',
                                                    wardNo: userInfo.wardNo || '',
                                                    wardName: userInfo.wardName || ''
                                                });
                                            }}
                                        >
                                            ❌ Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'problems' && (
                <div className="tab-content">
                    <h3>Your Submitted Problems</h3>
                    <div className="form-container">
                        <h4>Submit a New Problem</h4>
                        {(!profileData.wardNo || !profileData.wardName) && (
                            <div style={{
                                backgroundColor: '#fff3cd',
                                border: '1px solid #ffeaa7',
                                borderRadius: '8px',
                                padding: '12px',
                                marginBottom: '15px',
                                color: '#856404'
                            }}>
                                <strong>⚠️ Ward Information Required:</strong> Please update your profile with ward information before submitting problems. 
                                <span style={{ color: '#0066cc', cursor: 'pointer', textDecoration: 'underline', marginLeft: '5px' }}
                                      onClick={() => setActiveTab('profile')}>
                                    Go to Profile →
                                </span>
                            </div>
                        )}
                        <form onSubmit={handleCreateProblem}>
                            <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                            <select 
                                value={problemType} 
                                onChange={(e) => setProblemType(e.target.value)} 
                                required
                                style={{ 
                                    width: '100%', 
                                    padding: '12px', 
                                    marginBottom: '15px', 
                                    border: '1px solid #ddd', 
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    backgroundColor: 'white'
                                }}
                            >
                                <option value="">Select Problem Type</option>
                                <option value="Infrastructure">🏗️ Infrastructure</option>
                                <option value="Water Supply">💧 Water Supply</option>
                                <option value="Electricity">⚡ Electricity</option>
                                <option value="Sanitation">🚽 Sanitation</option>
                                <option value="Road Maintenance">🛣️ Road Maintenance</option>
                                <option value="Street Lighting">💡 Street Lighting</option>
                                <option value="Waste Management">🗑️ Waste Management</option>
                                <option value="Public Safety">🛡️ Public Safety</option>
                                <option value="Health Services">🏥 Health Services</option>
                                <option value="Education">📚 Education</option>
                                <option value="Transportation">🚌 Transportation</option>
                                <option value="Other">📝 Other</option>
                            </select>
                            <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required rows="4"></textarea>
                            <button type="submit" className="submit-button">Submit Problem</button>
                        </form>
                    </div>
                    
                    {/* Problem Type Filter */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
                            Filter by Problem Type:
                        </label>
                        <select 
                            value={problemTypeFilter} 
                            onChange={(e) => setProblemTypeFilter(e.target.value)}
                            style={{ 
                                padding: '8px 12px', 
                                border: '1px solid #ddd', 
                                borderRadius: '6px',
                                fontSize: '14px',
                                backgroundColor: 'white',
                                minWidth: '200px'
                            }}
                        >
                            <option value="All">🔍 All Types</option>
                            <option value="Infrastructure">🏗️ Infrastructure</option>
                            <option value="Water Supply">💧 Water Supply</option>
                            <option value="Electricity">⚡ Electricity</option>
                            <option value="Sanitation">🚽 Sanitation</option>
                            <option value="Road Maintenance">🛣️ Road Maintenance</option>
                            <option value="Street Lighting">💡 Street Lighting</option>
                            <option value="Waste Management">🗑️ Waste Management</option>
                            <option value="Public Safety">🛡️ Public Safety</option>
                            <option value="Health Services">🏥 Health Services</option>
                            <option value="Education">📚 Education</option>
                            <option value="Transportation">🚌 Transportation</option>
                            <option value="Other">📝 Other</option>
                        </select>
                    </div>

                    <div className="problems-list">
                        {problems.filter(p => problemTypeFilter === 'All' || p.problemType === problemTypeFilter).length === 0 ? 
                            <p>{problemTypeFilter === 'All' ? "You haven't submitted any problems yet." : `No ${problemTypeFilter} problems found.`}</p> : 
                            problems.filter(p => problemTypeFilter === 'All' || p.problemType === problemTypeFilter).map((p) => (
                            <div key={p._id} className={`problem-item ${p.isSolved ? 'solved' : 'unsolved'}`}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                    <h4 style={{ margin: 0 }}>{p.title}</h4>
                                    <span className="problem-type-badge" style={{ 
                                        backgroundColor: '#e3f2fd', 
                                        color: '#1976d2', 
                                        padding: '4px 8px', 
                                        borderRadius: '12px', 
                                        fontSize: '12px',
                                        fontWeight: '500'
                                    }}>
                                        {p.problemType || 'Other'}
                                    </span>
                                </div>
                                <p>{p.description}</p>
                                <span className="status-badge">{p.isSolved ? 'Solved' : 'Open'}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'announcements' && (
                <div className="tab-content">
                    <h3>Important Announcements</h3>
                    <div className="announcements-list">
                        {announcements.length === 0 ? <p>No announcements at the moment.</p> : announcements.map((ann) => (
                            <div key={ann._id} className="announcement-item">
                                <h4>{ann.title}</h4>
                                <p>{ann.content}</p>
                                <span className="date-posted">Posted on: {new Date(ann.createdAt).toLocaleDateString()}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'programs' && (
                <div className="tab-content">
                    <h3>Upcoming Programs</h3>
                    <div className="programs-list">
                        {programs.length === 0 ? <p>No programs scheduled at the moment.</p> : programs.map((prog) => (
                            <div key={prog._id} className="program-item">
                                <h4>{prog.programName}</h4>
                                <p>{prog.programDescription}</p>
                                <p>Date: {new Date(prog.programDate).toLocaleDateString()}</p>
                                <p>Time: {new Date(prog.programDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                {prog.posterUrl && <img src={prog.posterUrl} alt={prog.programName} className="program-poster" />}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'volunteers' && (
                <div className="tab-content">
                    <h3>Our Ward Volunteers</h3>
                    <div className="volunteers-list card-view-container">
                        {volunteers.length === 0 ? <p>No volunteers found in your ward at the moment.</p> : volunteers.map((volunteer) => (
                            <div key={volunteer._id} className="volunteer-card">
                                {volunteer.imageUrl && <img src={`http://localhost:5000${volunteer.imageUrl}`} alt={volunteer.name} className="volunteer-image" />}
                                <div className="card-content">
                                    <h4>{volunteer.name}</h4>
                                    <p><strong>Ward No:</strong> {volunteer.wardNo || 'N/A'}</p>
                                    <p><strong>Ward Name:</strong> {volunteer.wardName || 'N/A'}</p>
                                    <p><strong>Address:</strong> {volunteer.address || 'N/A'}</p>
                                    <p><strong>Phone:</strong> {volunteer.phone || 'N/A'}</p>
                                    <p><strong>Email:</strong> {volunteer.email || 'N/A'}</p>
                                    <p><strong>Role:</strong> {volunteer.role || 'Volunteer'}</p>

                                    <div className="volunteer-actions">
                                        {/* 📞 CALL BUTTON */}
                                        <button
                                            className="call-button"
                                            onClick={() => handleCall(volunteer.phone)}
                                            disabled={!volunteer.phone}
                                            title={volunteer.phone ? `Call ${volunteer.name}` : 'Phone number not available'}
                                        >
                                            Call
                                        </button>
                                        
                                        {/* 📧 EMAIL BUTTON */}
                                        <button
                                            className="email-button"
                                            onClick={() => handleEmail(volunteer.email, volunteer.name)}
                                            disabled={!volunteer.email || volunteer.email === 'N/A'}
                                            title={volunteer.email && volunteer.email !== 'N/A' ? `Send email to ${volunteer.name}` : 'Email address not available'}
                                        >
                                            Email
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'feedback' && (
                <div className="tab-content">
                    <div className="feedback-container">
                        <h3>Give Us Feedback</h3>
                        <div className="form-container">
                            <form onSubmit={handleCreateFeedback}>
                                <input 
                                    type="text" 
                                    placeholder="Enter feedback title..." 
                                    value={feedbackTitle} 
                                    onChange={(e) => setFeedbackTitle(e.target.value)} 
                                    required 
                                />
                                <textarea 
                                    placeholder="Share your thoughts, suggestions, or concerns..." 
                                    value={feedbackContent} 
                                    onChange={(e) => setFeedbackContent(e.target.value)} 
                                    required 
                                    rows="6"
                                ></textarea>
                                <button type="submit" className="submit-button">
                                    Submit Feedback
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* 📞 Contact Us Tab Content */}
            {activeTab === 'contact' && (
                <div className="tab-content">
                    <div className="contact-container">
                        <h3>📞 Contact Us</h3>
                        <div className="contact-info">
                            <div className="office-header">
                                <h4>🏛️ Village Office, Kodassery</h4>
                                <p className="office-name-malayalam">(കോടശ്ശേരി വില്ലേജ് ഓഫീസ്)</p>
                            </div>
                            
                            <div className="contact-details">
                                <div className="contact-section">
                                    <h5>📍 Address</h5>
                                    <p>Chattikkulam<br/>
                                    Kerala<br/>
                                    Pincode: 680721</p>
                                </div>

                                <div className="contact-section">
                                    <h5>📱 Contact Information</h5>
                                    <p><strong>Phone:</strong> <a href="tel:8547614334">8547614334</a></p>
                                    <p><strong>Email:</strong> <a href="mailto:votsr.kdsy@kerala.gov.in">votsr.kdsy@kerala.gov.in</a></p>
                                </div>

                                <div className="contact-section">
                                    <h5>🏢 Administrative Details</h5>
                                    <div className="admin-grid">
                                        <div className="admin-item">
                                            <span className="label">District:</span>
                                            <span className="value">THRISSUR</span>
                                        </div>
                                        <div className="admin-item">
                                            <span className="label">Area Type:</span>
                                            <span className="value">Panchayath</span>
                                        </div>
                                        <div className="admin-item">
                                            <span className="label">Block:</span>
                                            <span className="value">Chalakudy</span>
                                        </div>
                                        <div className="admin-item">
                                            <span className="label">Panchayath:</span>
                                            <span className="value">Kodassery</span>
                                        </div>
                                        <div className="admin-item">
                                            <span className="label">Taluk:</span>
                                            <span className="value">Chalakkudy</span>
                                        </div>
                                        <div className="admin-item">
                                            <span className="label">Village:</span>
                                            <span className="value">Kodassery</span>
                                        </div>
                                        <div className="admin-item">
                                            <span className="label">Ward:</span>
                                            <span className="value">4-Chattikk</span>
                                        </div>
                                        <div className="admin-item">
                                            <span className="label">Landmark:</span>
                                            <span className="value">Village Office, Kodassery</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="contact-section">
                                    <h5>📅 Office Information</h5>
                                    <p><strong>Date of Commencement:</strong> November 1, 1970</p>
                                </div>

                                <div className="contact-actions">
                                    <a href="tel:8547614334" className="contact-btn phone-btn">
                                        📞 Call Office
                                    </a>
                                    <a href="mailto:votsr.kdsy@kerala.gov.in" className="contact-btn email-btn">
                                        ✉️ Send Email
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 🚨 Emergency Contact Tab Content */}
            {activeTab === 'emergency' && (
                <div className="tab-content">
                    <div className="emergency-container">
                        <h3>🚨 Emergency Contacts</h3>
                        <div className="emergency-warning">
                            <p>⚠️ <strong>In case of emergency, call immediately!</strong></p>
                        </div>
                        
                        <div className="emergency-services">
                            <div className="emergency-card police">
                                <div className="emergency-icon">🚔</div>
                                <div className="emergency-info">
                                    <h4>Police</h4>
                                    <p className="emergency-description">For crimes, accidents, and security emergencies</p>
                                    <div className="emergency-numbers">
                                        <a href="tel:100" className="emergency-btn primary">
                                            📞 100
                                        </a>
                                        <a href="tel:112" className="emergency-btn secondary">
                                            📞 112 (Universal)
                                        </a>
                                    </div>
                                </div>
                            </div>

                            <div className="emergency-card ambulance">
                                <div className="emergency-icon">🚑</div>
                                <div className="emergency-info">
                                    <h4>Ambulance</h4>
                                    <p className="emergency-description">For medical emergencies and health crises</p>
                                    <div className="emergency-numbers">
                                        <a href="tel:108" className="emergency-btn primary">
                                            📞 108
                                        </a>
                                        <a href="tel:102" className="emergency-btn secondary">
                                            📞 102 (Medical)
                                        </a>
                                    </div>
                                </div>
                            </div>

                            <div className="emergency-card fire">
                                <div className="emergency-icon">🚒</div>
                                <div className="emergency-info">
                                    <h4>Fire Force</h4>
                                    <p className="emergency-description">For fire emergencies and rescue operations</p>
                                    <div className="emergency-numbers">
                                        <a href="tel:101" className="emergency-btn primary">
                                            📞 101
                                        </a>
                                        <a href="tel:112" className="emergency-btn secondary">
                                            📞 112 (Universal)
                                        </a>
                                    </div>
                                </div>
                            </div>

                            <div className="emergency-card child-helpline">
                                <div className="emergency-icon">👶</div>
                                <div className="emergency-info">
                                    <h4>Child Helpline</h4>
                                    <p className="emergency-description">For child protection and welfare issues</p>
                                    <div className="emergency-numbers">
                                        <a href="tel:1098" className="emergency-btn primary">
                                            📞 1098
                                        </a>
                                        <a href="tel:181" className="emergency-btn secondary">
                                            📞 181 (Women/Child)
                                        </a>
                                    </div>
                                </div>
                            </div>

                            <div className="emergency-card disaster">
                                <div className="emergency-icon">⛑️</div>
                                <div className="emergency-info">
                                    <h4>Disaster Management</h4>
                                    <p className="emergency-description">For natural disasters and emergency coordination</p>
                                    <div className="emergency-numbers">
                                        <a href="tel:112" className="emergency-btn primary">
                                            📞 112 (Universal)
                                        </a>
                                        <a href="tel:1077" className="emergency-btn secondary">
                                            📞 1077 (Disaster)
                                        </a>
                                    </div>
                                </div>
                            </div>

                            <div className="emergency-card women-helpline">
                                <div className="emergency-icon">👩</div>
                                <div className="emergency-info">
                                    <h4>Women Helpline</h4>
                                    <p className="emergency-description">For women safety and domestic violence</p>
                                    <div className="emergency-numbers">
                                        <a href="tel:1091" className="emergency-btn primary">
                                            📞 1091
                                        </a>
                                        <a href="tel:181" className="emergency-btn secondary">
                                            📞 181 (Women)
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="emergency-tips">
                            <h4>📋 Emergency Tips:</h4>
                            <ul>
                                <li>Stay calm and speak clearly when calling</li>
                                <li>Provide your exact location and contact number</li>
                                <li>Describe the emergency situation briefly</li>
                                <li>Follow the operator's instructions</li>
                                <li>Keep your phone charged and accessible</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;
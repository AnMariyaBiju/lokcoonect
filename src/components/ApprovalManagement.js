import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ApprovalManagement.css';

const ApprovalManagement = ({ userInfo, onError }) => {
    const [pendingProblems, setPendingProblems] = useState([]);
    const [solvedProblems, setSolvedProblems] = useState([]);
    const [pendingAnnouncements, setPendingAnnouncements] = useState([]);
    const [pendingPrograms, setPendingPrograms] = useState([]);
    const [pendingSolutions, setPendingSolutions] = useState([]);
    const [unsolvedProblems, setUnsolvedProblems] = useState([]);
    const [stats, setStats] = useState({ problems: {}, announcements: {}, programs: {}, solutions: {} });
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState('stats');
    const [processingId, setProcessingId] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [itemToReject, setItemToReject] = useState(null);
    const [showAdminNoteModal, setShowAdminNoteModal] = useState(false);
    const [adminNote, setAdminNote] = useState('');
    const [problemToNote, setProblemToNote] = useState(null);

    const config = {
        headers: {
            Authorization: `Bearer ${userInfo.token}`,
            'Content-Type': 'application/json',
        },
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            console.log('🔍 ApprovalManagement: Starting fetch with token:', userInfo.token ? 'Present' : 'Missing');
            console.log('🔍 Config:', config);

            // Test each admin API call individually
            try {
                console.log('📞 Calling /api/admin/problems/pending');
                const problemsRes = await axios.get('http://localhost:5000/api/admin/problems/pending', config);
                setPendingProblems(problemsRes.data);
                console.log('✅ Pending problems loaded:', problemsRes.data.length);
            } catch (err) {
                console.error('❌ Pending problems API failed:', err.response?.status, err.response?.data);
                setPendingProblems([]);
            }

            try {
                console.log('📞 Calling /api/admin/problems/solved');
                const solvedRes = await axios.get('http://localhost:5000/api/admin/problems/solved', config);
                setSolvedProblems(solvedRes.data);
                console.log('✅ Solved problems loaded:', solvedRes.data.length);
            } catch (err) {
                console.error('❌ Solved problems API failed:', err.response?.status, err.response?.data);
                setSolvedProblems([]);
            }

            try {
                console.log('📞 Calling /api/admin/announcements/pending');
                const announcementsRes = await axios.get('http://localhost:5000/api/admin/announcements/pending', config);
                setPendingAnnouncements(announcementsRes.data);
                console.log('✅ Pending announcements loaded:', announcementsRes.data.length);
            } catch (err) {
                console.error('❌ Pending announcements API failed:', err.response?.status, err.response?.data);
                setPendingAnnouncements([]);
            }

            try {
                console.log('📞 Calling /api/admin/programs/pending');
                const programsRes = await axios.get('http://localhost:5000/api/admin/programs/pending', config);
                setPendingPrograms(programsRes.data);
                console.log('✅ Pending programs loaded:', programsRes.data.length);
            } catch (err) {
                console.error('❌ Pending programs API failed:', err.response?.status, err.response?.data);
                setPendingPrograms([]);
            }

            try {
                console.log('📞 Calling /api/admin/solutions/pending');
                const solutionsRes = await axios.get('http://localhost:5000/api/admin/solutions/pending', config);
                setPendingSolutions(solutionsRes.data);
                console.log('✅ Pending solutions loaded:', solutionsRes.data.length);
            } catch (err) {
                console.error('❌ Pending solutions API failed:', err.response?.status, err.response?.data);
                setPendingSolutions([]);
            }

            try {
                console.log('📞 Calling /api/problems?isSolved=false (unsolved problems)');
                const unsolvedRes = await axios.get('http://localhost:5000/api/problems?isSolved=false', config);
                setUnsolvedProblems(unsolvedRes.data);
                console.log('✅ Unsolved problems loaded:', unsolvedRes.data.length);
            } catch (err) {
                console.error('❌ Unsolved problems API failed:', err.response?.status, err.response?.data);
                setUnsolvedProblems([]);
            }

            try {
                console.log('📞 Calling /api/admin/stats');
                const statsRes = await axios.get('http://localhost:5000/api/admin/stats', config);
                setStats(statsRes.data);
                console.log('✅ Stats loaded:', statsRes.data);
            } catch (err) {
                console.error('❌ Stats API failed:', err.response?.status, err.response?.data);
                setStats({ problems: {}, announcements: {}, programs: {}, solutions: {} });
            }

        } catch (error) {
            console.error('Error fetching approval data:', error);
            onError('Failed to fetch approval data');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (type, id) => {
        try {
            setProcessingId(id);
            const endpoint = `http://localhost:5000/api/admin/${type}/${id}/approve`;
            await axios.put(endpoint, {}, config);
            
            // Remove from pending list
            if (type === 'problems') {
                setPendingProblems(prev => prev.filter(item => item._id !== id));
            } else if (type === 'announcements') {
                setPendingAnnouncements(prev => prev.filter(item => item._id !== id));
            } else if (type === 'programs') {
                setPendingPrograms(prev => prev.filter(item => item._id !== id));
            } else if (type === 'solutions') {
                setPendingSolutions(prev => prev.filter(item => item._id !== id));
            }
            
            // Refresh stats
            fetchData();
        } catch (error) {
            console.error('Error approving item:', error);
            onError('Failed to approve item');
        } finally {
            setProcessingId(null);
        }
    };

    const handleRejectClick = (type, item) => {
        setItemToReject({ type, item });
        setShowRejectModal(true);
        setRejectionReason('');
    };

    const handleRejectConfirm = async () => {
        if (!itemToReject || !rejectionReason.trim()) {
            onError('Please provide a rejection reason');
            return;
        }

        try {
            setProcessingId(itemToReject.item._id);
            const endpoint = `http://localhost:5000/api/admin/${itemToReject.type}/${itemToReject.item._id}/reject`;
            await axios.put(endpoint, { rejectionReason }, config);
            
            // Remove from pending list
            if (itemToReject.type === 'problems') {
                setPendingProblems(prev => prev.filter(item => item._id !== itemToReject.item._id));
            } else if (itemToReject.type === 'announcements') {
                setPendingAnnouncements(prev => prev.filter(item => item._id !== itemToReject.item._id));
            } else if (itemToReject.type === 'programs') {
                setPendingPrograms(prev => prev.filter(item => item._id !== itemToReject.item._id));
            } else if (itemToReject.type === 'solutions') {
                setPendingSolutions(prev => prev.filter(item => item._id !== itemToReject.item._id));
            }
            
            // Close modal and refresh stats
            setShowRejectModal(false);
            setItemToReject(null);
            fetchData();
        } catch (error) {
            console.error('Error rejecting item:', error);
            onError('Failed to reject item');
        } finally {
            setProcessingId(null);
        }
    };

    // Admin actions for unsolved problems
    const handleCloseProblem = async (problemId) => {
        try {
            setProcessingId(problemId);
            await axios.put(`http://localhost:5000/api/admin/problems/${problemId}/close`, {}, config);
            setUnsolvedProblems(prev => prev.filter(problem => problem._id !== problemId));
            fetchData(); // Refresh stats
        } catch (error) {
            console.error('Error closing problem:', error);
            onError('Failed to close problem');
        } finally {
            setProcessingId(null);
        }
    };

    const handleTogglePriority = async (problemId, currentPriority) => {
        try {
            setProcessingId(problemId);
            const newPriority = currentPriority === 'high' ? 'normal' : 'high';
            await axios.put(`http://localhost:5000/api/admin/problems/${problemId}/priority`, 
                { priority: newPriority }, config);
            
            // Update local state
            setUnsolvedProblems(prev => prev.map(problem => 
                problem._id === problemId 
                    ? { ...problem, priority: newPriority }
                    : problem
            ));
        } catch (error) {
            console.error('Error updating priority:', error);
            onError('Failed to update priority');
        } finally {
            setProcessingId(null);
        }
    };

    const handleArchiveProblem = async (problemId) => {
        try {
            setProcessingId(problemId);
            await axios.put(`http://localhost:5000/api/admin/problems/${problemId}/archive`, {}, config);
            setUnsolvedProblems(prev => prev.filter(problem => problem._id !== problemId));
            fetchData(); // Refresh stats
        } catch (error) {
            console.error('Error archiving problem:', error);
            onError('Failed to archive problem');
        } finally {
            setProcessingId(null);
        }
    };

    const handleAddAdminNote = (problem) => {
        setProblemToNote(problem);
        setAdminNote(problem.adminNote || '');
        setShowAdminNoteModal(true);
    };

    const handleSaveAdminNote = async () => {
        if (!problemToNote) return;
        
        try {
            setProcessingId(problemToNote._id);
            await axios.put(`http://localhost:5000/api/admin/problems/${problemToNote._id}/note`, 
                { adminNote }, config);
            
            // Update local state
            setUnsolvedProblems(prev => prev.map(problem => 
                problem._id === problemToNote._id 
                    ? { ...problem, adminNote }
                    : problem
            ));
            
            setShowAdminNoteModal(false);
            setProblemToNote(null);
            setAdminNote('');
        } catch (error) {
            console.error('Error saving admin note:', error);
            onError('Failed to save admin note');
        } finally {
            setProcessingId(null);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return <div className="approval-loading">Loading approval data...</div>;
    }

    return (
        <div className="approval-management">
            <h3>📋 Content Approval Management</h3>
            
            <div className="approval-tabs">
                <button 
                    className={activeSection === 'stats' ? 'active' : ''} 
                    onClick={() => setActiveSection('stats')}
                >
                    📊 Statistics
                </button>
                <button 
                    className={activeSection === 'problems' ? 'active' : ''} 
                    onClick={() => setActiveSection('problems')}
                >
                    ✅ Solved Problems ({solvedProblems.length})
                </button>
                <button 
                    className={activeSection === 'unsolved' ? 'active' : ''} 
                    onClick={() => setActiveSection('unsolved')}
                >
                    ❓ Unsolved Problems ({unsolvedProblems.length})
                </button>
                <button 
                    className={activeSection === 'announcements' ? 'active' : ''} 
                    onClick={() => setActiveSection('announcements')}
                >
                    📢 Pending Announcements ({pendingAnnouncements.length})
                </button>
                <button 
                    className={activeSection === 'programs' ? 'active' : ''} 
                    onClick={() => setActiveSection('programs')}
                >
                    🎯 Pending Programs ({pendingPrograms.length})
                </button>
                <button 
                    className={activeSection === 'solutions' ? 'active' : ''} 
                    onClick={() => setActiveSection('solutions')}
                >
                    🔧 Pending Solutions ({pendingSolutions.length})
                </button>
            </div>

            {/* Statistics Section */}
            {activeSection === 'stats' && (
                <div className="stats-section">
                    <div className="stats-grid">
                        <div className="stat-card">
                            <h4>Problems</h4>
                            <div className="stat-item pending">
                                <span>Pending: {stats.problems.pending || 0}</span>
                            </div>
                            <div className="stat-item approved">
                                <span>Approved: {stats.problems.approved || 0}</span>
                            </div>
                            <div className="stat-item rejected">
                                <span>Rejected: {stats.problems.rejected || 0}</span>
                            </div>
                        </div>
                        
                        <div className="stat-card">
                            <h4>Announcements</h4>
                            <div className="stat-item pending">
                                <span>Pending: {stats.announcements.pending || 0}</span>
                            </div>
                            <div className="stat-item approved">
                                <span>Approved: {stats.announcements.approved || 0}</span>
                            </div>
                            <div className="stat-item rejected">
                                <span>Rejected: {stats.announcements.rejected || 0}</span>
                            </div>
                        </div>
                        
                        <div className="stat-card">
                            <h4>Programs</h4>
                            <div className="stat-item pending">
                                <span>Pending: {stats.programs.pending || 0}</span>
                            </div>
                            <div className="stat-item approved">
                                <span>Approved: {stats.programs.approved || 0}</span>
                            </div>
                            <div className="stat-item rejected">
                                <span>Rejected: {stats.programs.rejected || 0}</span>
                            </div>
                        </div>
                        
                        <div className="stat-card">
                            <h4>Solutions</h4>
                            <div className="stat-item pending">
                                <span>Pending: {stats.solutions.pending || 0}</span>
                            </div>
                            <div className="stat-item approved">
                                <span>Approved: {stats.solutions.approved || 0}</span>
                            </div>
                            <div className="stat-item rejected">
                                <span>Rejected: {stats.solutions.rejected || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <button onClick={fetchData} className="refresh-button">
                🔄 Refresh Data
            </button>
            {activeSection === 'problems' && (
                <div className="pending-section">
                    <h3>✅ Solved Problems</h3>
                    <p className="section-description">View all problems that have been successfully solved by volunteers and approved by admin.</p>
                    {solvedProblems.length === 0 ? (
                        <div className="no-pending">
                            <p>🎉 No solved problems yet!</p>
                        </div>
                    ) : (
                        <div className="pending-items">
                            {solvedProblems.map((problem) => (
                                <div key={problem._id} className="pending-item">
                                    <div className="item-header">
                                        <h4>{problem.title}</h4>
                                        <span className="item-date">
                                            {formatDate(problem.createdAt)}
                                        </span>
                                    </div>
                                    
                                    <div className="item-content">
                                        <p>{problem.description}</p>
                                    </div>
                                    
                                    <div className="item-meta">
                                        <span className="posted-by">
                                            Posted by: {problem.postedBy?.name || problem.postedBy?.email}
                                        </span>
                                        {problem.postedBy?.wardNo && (
                                            <span className="ward-info">
                                                Ward: {problem.postedBy.wardNo} - {problem.postedBy.wardName}
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="item-solution-info">
                                        <div className="solution-details">
                                            <span className="solved-by">
                                                ✅ Solved by: {problem.solvedBy?.name || problem.solvedBy?.email}
                                            </span>
                                            {problem.solutionApprovedAt && (
                                                <span className="solved-date">
                                                    📅 Solved on: {formatDate(problem.solutionApprovedAt)}
                                                </span>
                                            )}
                                            {problem.solutionApprovedBy && (
                                                <span className="approved-by">
                                                    👑 Approved by: {problem.solutionApprovedBy?.name || problem.solutionApprovedBy?.email}
                                                </span>
                                            )}
                                        </div>
                                        <div className="status-badge solved">
                                            ✅ SOLVED
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Unsolved Problems Section - NEW */}
            {activeSection === 'unsolved' && (
                <div className="pending-section">
                    <h3>❓ Unsolved Problems - Volunteer Workload Monitor</h3>
                    <p className="section-description">Monitor problems that need volunteer attention. Same view as volunteers see in their dashboard.</p>
                    {unsolvedProblems.length === 0 ? (
                        <div className="no-pending">
                            <p>🎉 All problems have been solved!</p>
                        </div>
                    ) : (
                        <div className="pending-items">
                            {unsolvedProblems.map((problem) => (
                                <div key={problem._id} className="pending-item unsolved-problem">
                                    <div className="item-header">
                                        <h4>{problem.title}</h4>
                                        <span className="item-date">
                                            Posted: {formatDate(problem.createdAt)}
                                        </span>
                                        {problem.solutionStatus === 'pending' && (
                                            <span className="solution-status pending">
                                                🔄 Solution Pending Review
                                            </span>
                                        )}
                                        {problem.solutionStatus === 'rejected' && (
                                            <span className="solution-status rejected">
                                                ❌ Solution Rejected
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="item-content">
                                        <p>{problem.description}</p>
                                        {problem.solutionStatus === 'pending' && (
                                            <p className="solution-info">
                                                <strong>Solution submitted by:</strong> {problem.solvedBy?.name || problem.solvedBy?.email}
                                                <br />
                                                <strong>Submitted:</strong> {formatDate(problem.solutionSubmittedAt)}
                                            </p>
                                        )}
                                    </div>
                                    
                                    <div className="item-meta">
                                        <span className="posted-by">
                                            Posted by: {problem.postedBy?.name || problem.postedBy?.email}
                                        </span>
                                        {problem.postedBy?.wardNo && (
                                            <span className="ward-info">
                                                Ward: {problem.postedBy.wardNo} - {problem.postedBy.wardName}
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="item-status">
                                        {problem.solutionStatus === 'none' && (
                                            <span className="status-badge awaiting">⏳ Awaiting Volunteer</span>
                                        )}
                                        {problem.solutionStatus === 'pending' && (
                                            <span className="status-badge review">🔍 Solution Under Review</span>
                                        )}
                                        {problem.solutionStatus === 'rejected' && (
                                            <span className="status-badge rejected">🔄 Needs New Solution</span>
                                        )}
                                        {problem.priority === 'high' && (
                                            <span className="status-badge priority">🔥 High Priority</span>
                                        )}
                                        {problem.adminNote && (
                                            <span className="status-badge note">📝 Has Admin Note</span>
                                        )}
                                    </div>
                                    
                                    {/* Simple Actions for Unsolved Problems */}
                                    <div className="item-actions simple-actions">
                                        {problem.solutionStatus === 'pending' && (
                                            <>
                                                <button 
                                                    onClick={() => handleApprove('solutions', problem._id)}
                                                    disabled={processingId === problem._id}
                                                    className="approve-button"
                                                    title="Accept the submitted solution"
                                                >
                                                    {processingId === problem._id ? '⏳' : '✅'} Accept
                                                </button>
                                                <button 
                                                    onClick={() => handleRejectClick('solutions', problem)}
                                                    disabled={processingId === problem._id}
                                                    className="reject-button"
                                                    title="Reject the submitted solution"
                                                >
                                                    {processingId === problem._id ? '⏳' : '❌'} Reject
                                                </button>
                                            </>
                                        )}
                                        {problem.solutionStatus === 'none' && (
                                            <span className="status-info">⏳ Waiting for volunteer to submit solution</span>
                                        )}
                                        {problem.solutionStatus === 'rejected' && (
                                            <span className="status-info">🔄 Solution rejected - waiting for new solution</span>
                                        )}
                                        {problem.solutionStatus === 'approved' && (
                                            <span className="status-info">✅ Solution accepted - problem solved</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Pending Announcements Section */}
            {activeSection === 'announcements' && (
                <div className="pending-section">
                    {pendingAnnouncements.length === 0 ? (
                        <div className="no-pending">
                            <p>🎉 No pending announcements to review!</p>
                        </div>
                    ) : (
                        <div className="pending-items">
                            {pendingAnnouncements.map((announcement) => (
                                <div key={announcement._id} className="pending-item">
                                    <div className="item-header">
                                        <h4>{announcement.title}</h4>
                                        <span className="item-date">
                                            {formatDate(announcement.createdAt)}
                                        </span>
                                    </div>
                                    
                                    <div className="item-content">
                                        <p>{announcement.content}</p>
                                    </div>
                                    
                                    <div className="item-meta">
                                        <span className="posted-by">
                                            Posted by: {announcement.postedBy?.name || announcement.postedBy?.email}
                                        </span>
                                        {announcement.postedBy?.wardNo && (
                                            <span className="ward-info">
                                                Ward: {announcement.postedBy.wardNo} - {announcement.postedBy.wardName}
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="item-actions">
                                        <button 
                                            onClick={() => handleApprove('announcements', announcement._id)}
                                            disabled={processingId === announcement._id}
                                            className="approve-button"
                                        >
                                            {processingId === announcement._id ? '⏳' : '✅'} Approve
                                        </button>
                                        <button 
                                            onClick={() => handleRejectClick('announcements', announcement)}
                                            disabled={processingId === announcement._id}
                                            className="reject-button"
                                        >
                                            {processingId === announcement._id ? '⏳' : '❌'} Reject
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Pending Programs Section */}
            {activeSection === 'programs' && (
                <div className="pending-section">
                    {pendingPrograms.length === 0 ? (
                        <div className="no-pending">
                            <p>🎉 No pending programs to review!</p>
                        </div>
                    ) : (
                        <div className="pending-items">
                            {pendingPrograms.map((program) => (
                                <div key={program._id} className="pending-item">
                                    <div className="item-header">
                                        <h4>{program.programName}</h4>
                                        <span className="item-date">
                                            Submitted: {formatDate(program.createdAt)}
                                        </span>
                                    </div>
                                    
                                    <div className="item-content">
                                        <p><strong>Description:</strong> {program.programDescription}</p>
                                        <p><strong>Program Date:</strong> {new Date(program.programDate).toLocaleDateString()}</p>
                                        {program.posterUrl && (
                                            <div className="program-poster">
                                                <img src={program.posterUrl} alt={program.programName} style={{maxWidth: '200px', maxHeight: '150px'}} />
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className="item-meta">
                                        <span className="posted-by">
                                            Posted by: {program.postedBy?.name || program.postedBy?.email}
                                        </span>
                                        {program.postedBy?.wardNo && (
                                            <span className="ward-info">
                                                Ward: {program.postedBy.wardNo} - {program.postedBy.wardName}
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="item-actions">
                                        <button 
                                            onClick={() => handleApprove('programs', program._id)}
                                            disabled={processingId === program._id}
                                            className="approve-button"
                                        >
                                            {processingId === program._id ? '⏳' : '✅'} Approve
                                        </button>
                                        <button 
                                            onClick={() => handleRejectClick('programs', program)}
                                            disabled={processingId === program._id}
                                            className="reject-button"
                                        >
                                            {processingId === program._id ? '⏳' : '❌'} Reject
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Pending Solutions Section */}
            {activeSection === 'solutions' && (
                <div className="pending-section">
                    {pendingSolutions.length === 0 ? (
                        <div className="no-pending">
                            <p>🎉 No pending solutions to review!</p>
                        </div>
                    ) : (
                        <div className="pending-items">
                            {pendingSolutions.map((solution) => (
                                <div key={solution._id} className="pending-item">
                                    <div className="item-header">
                                        <h4>Solution for: {solution.title}</h4>
                                        <span className="item-date">
                                            Solution Submitted: {formatDate(solution.solutionSubmittedAt)}
                                        </span>
                                    </div>
                                    
                                    <div className="item-content">
                                        <p><strong>Problem:</strong> {solution.description}</p>
                                        <p><strong>Original Problem Posted:</strong> {formatDate(solution.createdAt)}</p>
                                    </div>
                                    
                                    <div className="item-meta">
                                        <span className="posted-by">
                                            Problem Posted by: {solution.postedBy?.name || solution.postedBy?.email}
                                        </span>
                                        <span className="solved-by">
                                            Solution by: {solution.solvedBy?.name || solution.solvedBy?.email}
                                        </span>
                                        {solution.postedBy?.wardNo && (
                                            <span className="ward-info">
                                                Ward: {solution.postedBy.wardNo} - {solution.postedBy.wardName}
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="item-actions">
                                        <button 
                                            onClick={() => handleApprove('solutions', solution._id)}
                                            disabled={processingId === solution._id}
                                            className="approve-button"
                                        >
                                            {processingId === solution._id ? '⏳' : '✅'} Approve Solution
                                        </button>
                                        <button 
                                            onClick={() => handleRejectClick('solutions', solution)}
                                            disabled={processingId === solution._id}
                                            className="reject-button"
                                        >
                                            {processingId === solution._id ? '⏳' : '❌'} Reject Solution
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Rejection Modal */}
            {showRejectModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h4>Reject {
                            itemToReject?.type === 'problems' ? 'Problem' : 
                            itemToReject?.type === 'announcements' ? 'Announcement' : 
                            itemToReject?.type === 'programs' ? 'Program' : 'Solution'
                        }</h4>
                        <p><strong>Title:</strong> {itemToReject?.item?.title || itemToReject?.item?.programName}</p>
                        
                        <div className="form-group">
                            <label htmlFor="rejectionReason">Reason for rejection:</label>
                            <textarea
                                id="rejectionReason"
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="Please provide a reason for rejection..."
                                rows="4"
                                required
                            />
                        </div>
                        
                        <div className="modal-actions">
                            <button 
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setItemToReject(null);
                                    setRejectionReason('');
                                }}
                                className="cancel-button"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleRejectConfirm}
                                disabled={!rejectionReason.trim()}
                                className="confirm-reject-button"
                            >
                                Confirm Rejection
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Admin Note Modal */}
            {showAdminNoteModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h4>Admin Note for: {problemToNote?.title}</h4>
                        
                        <div className="form-group">
                            <label htmlFor="adminNote">Admin Note:</label>
                            <textarea
                                id="adminNote"
                                value={adminNote}
                                onChange={(e) => setAdminNote(e.target.value)}
                                placeholder="Add internal notes about this problem..."
                                rows="4"
                            />
                        </div>
                        
                        <div className="modal-actions">
                            <button 
                                onClick={() => {
                                    setShowAdminNoteModal(false);
                                    setProblemToNote(null);
                                    setAdminNote('');
                                }}
                                className="cancel-button"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleSaveAdminNote}
                                className="confirm-button"
                            >
                                Save Note
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApprovalManagement;

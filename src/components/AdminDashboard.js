import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css'; 
import AddVolunteerForm from './AddVolunteerForm'; // Import the form
import UserManagement from './UserManagement'; // Import the user management component
import ApprovalManagement from './ApprovalManagement'; // Import the approval management component

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [adminProfile, setAdminProfile] = useState(null);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null); // State for success messages
    const [activeTab, setActiveTab] = useState('overview'); // Set default tab

    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        // Authentication Check
        if (!userInfo || userInfo.role !== 'admin') {
            navigate('/login');
            return;
        }

        const fetchAdminData = async () => {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                };
                
                // Fetch admin profile data
                const profileRes = await axios.get('http://localhost:5000/api/users/profile', config);
                setAdminProfile(profileRes.data);
                
                setLoading(false);
            } catch (err) {
                console.error('Failed to fetch admin data.', err);
                setError('Failed to fetch admin data.');
                setLoading(false);
                
                // Logout on fetch failure
                localStorage.removeItem('userInfo');
                navigate('/login');
            }
        };

        fetchAdminData();
    }, [navigate, userInfo?.token]); // Added userInfo.token to dependency array

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    // Helper function to show a temporary success message
    const handleSubmissionSuccess = () => {
        setError(null); // Clear any existing errors
        setSuccessMessage('Volunteer profile details submitted successfully!');
        setTimeout(() => setSuccessMessage(null), 4000); // Clear after 4s
        // Don't redirect automatically - let admin stay on the form to add more profiles
    };

    // Helper function to show a temporary error message
    const handleSubmissionError = (msg) => {
        setSuccessMessage(null); // Clear any existing success messages
        setError(msg || 'An error occurred while processing the request.');
        setTimeout(() => setError(null), 5000); // Clear after 5s
    };

    if (loading) {
        return <div className="dashboard-container">Loading Admin Dashboard...</div>;
    }

    return (
        <div className="dashboard-container admin-dashboard">
            <div className="dashboard-header">
                <h1>Admin Dashboard - {adminProfile?.name || 'Administrator'}</h1>
                <button onClick={handleLogout} className="logout-button">Logout</button>
            </div>

            <div className="tab-buttons">
                <button 
                    className={activeTab === 'overview' ? 'active' : ''} 
                    onClick={() => setActiveTab('overview')}
                >
                    Dashboard Overview
                </button>
                <button 
                    className={activeTab === 'volunteerForm' ? 'active' : ''} 
                    onClick={() => setActiveTab('volunteerForm')}
                >
                    Add/Edit Volunteer Profile
                </button>
                <button 
                    className={activeTab === 'users' ? 'active' : ''} 
                    onClick={() => setActiveTab('users')}
                >
                    Manage Users
                </button>
                <button 
                    className={activeTab === 'approvals' ? 'active' : ''} 
                    onClick={() => setActiveTab('approvals')}
                >
                    Content Approvals
                </button>
            </div>
            
            {/* Message Area */}
            {error && <p className="error-message">{error}</p>}
            {successMessage && <p className="success-message">{successMessage}</p>}

            {/* --- Tab Content Area --- */}

            {/* 1. Overview Tab */}
            {activeTab === 'overview' && (
                <div className="tab-content">
                    <h3>Welcome, Admin {adminProfile?.name}! 👋</h3>
                    <p>Use the navigation tabs above to manage volunteer profiles, accounts, and view system statistics.</p>
                    
                    <div className="admin-info-card">
                        <h4>Admin Account Details</h4>
                        <p><strong>Name:</strong> {adminProfile?.name || 'Admin'}</p>
                        <p><strong>Email:</strong> {adminProfile?.email || 'N/A'}</p>
                        <p><strong>Role:</strong> <span style={{ color: '#dc3545', fontWeight: 'bold' }}>{adminProfile?.role || 'N/A'}</span></p>
                    </div>

                    <div className="quick-actions">
                        <h4>Quick Actions</h4>
                        <button 
                            onClick={() => setActiveTab('volunteerForm')}
                            className="action-button primary"
                        >
                            ➕ Add/Edit Volunteer Profile
                        </button>
                         <button 
                            onClick={() => setActiveTab('users')}
                            className="action-button secondary"
                        >
                            👥 Go to User Management
                        </button>
                        <button 
                            onClick={() => setActiveTab('approvals')}
                            className="action-button primary"
                        >
                            📋 Manage Content Approvals
                        </button>
                    </div>
                </div>
            )}
            
            {/* 2. Add Volunteer Form Tab */}
            {activeTab === 'volunteerForm' && (
                <div className="tab-content">
                    <h3>Create/Update Volunteer Profile</h3>
                    <p>Use the form below to complete or edit professional details for a registered volunteer user. You must know their email address.</p>
                    <AddVolunteerForm
                        userInfo={userInfo}
                        onSuccess={handleSubmissionSuccess}
                        onError={handleSubmissionError}
                    />
                </div>
            )}
            
            {/* 3. Manage Users Tab */}
            {activeTab === 'users' && (
                <div className="tab-content">
                    <UserManagement 
                        userInfo={userInfo}
                        onError={handleSubmissionError}
                    />
                </div>
            )}
            
            {/* 4. Content Approvals Tab */}
            {activeTab === 'approvals' && (
                <div className="tab-content">
                    <ApprovalManagement 
                        userInfo={userInfo}
                        onError={handleSubmissionError}
                    />
                </div>
            )}
            
            {/* 5. Reports Tab */}
            {activeTab === 'reports' && (
                <div className="tab-content">
                    <h3>📊 System Reports & Statistics (Coming Soon)</h3>
                    <p>Detailed analytics on volunteer activity, problem status, and overall platform engagement will be available here.</p>
                    <button className="action-button secondary">Generate Current Report</button>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
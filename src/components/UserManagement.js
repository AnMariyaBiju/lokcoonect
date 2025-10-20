import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './UserManagement.css';

const UserManagement = ({ userInfo, onError }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('all');
    const [selectedUser, setSelectedUser] = useState(null);
    const [showUserDetails, setShowUserDetails] = useState(false);

    // Fetch all users from the backend
    const fetchUsers = async () => {
        try {
            setLoading(true);
            const config = {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            const response = await axios.get('http://localhost:5000/api/admin/users', config);
            setUsers(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching users:', error);
            setLoading(false);
            if (error.response && error.response.status === 401) {
                onError('Session expired. Please log in again.');
            } else {
                onError('Failed to fetch users. Please try again.');
            }
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Filter users based on search term and role
    const filteredUsers = users.filter(user => {
        const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            user.phone?.includes(searchTerm);
        
        const matchesRole = filterRole === 'all' || user.role === filterRole;
        
        return matchesSearch && matchesRole;
    });

    // Handle user selection for detailed view
    const handleUserSelect = (user) => {
        setSelectedUser(user);
        setShowUserDetails(true);
    };

    // Close user details modal
    const closeUserDetails = () => {
        setShowUserDetails(false);
        setSelectedUser(null);
    };

    // Delete user (placeholder - would need backend endpoint)
    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                };
                
                // Note: This endpoint would need to be implemented in the backend
                await axios.delete(`http://localhost:5000/api/users/${userId}`, config);
                
                // Refresh the users list
                fetchUsers();
                closeUserDetails();
            } catch (error) {
                console.error('Error deleting user:', error);
                onError('Failed to delete user. This feature may not be implemented yet.');
            }
        }
    };

    // Get role badge color
    const getRoleBadgeClass = (role) => {
        switch (role) {
            case 'admin':
                return 'role-badge admin';
            case 'volunteer':
                return 'role-badge volunteer';
            case 'user':
                return 'role-badge user';
            default:
                return 'role-badge';
        }
    };

    if (loading) {
        return <div className="user-management-loading">Loading users...</div>;
    }

    return (
        <div className="user-management-container">
            <div className="user-management-header">
                <h3>👥 User Management</h3>
                <p>Manage all registered users, volunteers, and administrators</p>
            </div>

            {/* Search and Filter Controls */}
            <div className="user-controls">
                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search by name, email, or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                
                <div className="filter-container">
                    <select
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                        className="role-filter"
                    >
                        <option value="all">All Roles</option>
                        <option value="user">Users</option>
                        <option value="volunteer">Volunteers</option>
                        <option value="admin">Administrators</option>
                    </select>
                </div>

                <button onClick={fetchUsers} className="refresh-button">
                    🔄 Refresh
                </button>
            </div>

            {/* Users Statistics */}
            <div className="user-stats">
                <div className="stat-card">
                    <span className="stat-number">{users.length}</span>
                    <span className="stat-label">Total Users</span>
                </div>
                <div className="stat-card">
                    <span className="stat-number">{users.filter(u => u.role === 'user').length}</span>
                    <span className="stat-label">Regular Users</span>
                </div>
                <div className="stat-card">
                    <span className="stat-number">{users.filter(u => u.role === 'volunteer').length}</span>
                    <span className="stat-label">Volunteers</span>
                </div>
                <div className="stat-card">
                    <span className="stat-number">{users.filter(u => u.role === 'admin').length}</span>
                    <span className="stat-label">Administrators</span>
                </div>
            </div>

            {/* Users Table */}
            <div className="users-table-container">
                {filteredUsers.length === 0 ? (
                    <p className="no-users">No users found matching your criteria.</p>
                ) : (
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Phone</th>
                                <th>Ward</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr key={user._id}>
                                    <td>
                                        <div className="user-name-cell">
                                            {user.imageUrl && (
                                                <img 
                                                    src={`http://localhost:5000${user.imageUrl}`} 
                                                    alt={user.name}
                                                    className="user-avatar"
                                                />
                                            )}
                                            <span>{user.name || 'N/A'}</span>
                                        </div>
                                    </td>
                                    <td>{user.email}</td>
                                    <td>
                                        <span className={getRoleBadgeClass(user.role)}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td>{user.phone || 'N/A'}</td>
                                    <td>{user.wardNo ? `Ward ${user.wardNo}` : 'N/A'}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                onClick={() => handleUserSelect(user)}
                                                className="view-button"
                                                title="View Details"
                                            >
                                                👁️
                                            </button>
                                            {user.role !== 'admin' && (
                                                <button
                                                    onClick={() => handleDeleteUser(user._id)}
                                                    className="delete-button"
                                                    title="Delete User"
                                                >
                                                    🗑️
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* User Details Modal */}
            {showUserDetails && selectedUser && (
                <div className="modal-overlay" onClick={closeUserDetails}>
                    <div className="user-details-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h4>User Details</h4>
                            <button onClick={closeUserDetails} className="close-button">✕</button>
                        </div>
                        
                        <div className="modal-content">
                            {selectedUser.imageUrl && (
                                <div className="user-image-container">
                                    <img 
                                        src={`http://localhost:5000${selectedUser.imageUrl}`} 
                                        alt={selectedUser.name}
                                        className="user-detail-image"
                                    />
                                </div>
                            )}
                            
                            <div className="user-details-grid">
                                <div className="detail-item">
                                    <strong>Name:</strong> {selectedUser.name || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Email:</strong> {selectedUser.email}
                                </div>
                                <div className="detail-item">
                                    <strong>Role:</strong> 
                                    <span className={getRoleBadgeClass(selectedUser.role)}>
                                        {selectedUser.role}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <strong>Phone:</strong> {selectedUser.phone || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Ward No:</strong> {selectedUser.wardNo || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Ward Name:</strong> {selectedUser.wardName || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Address:</strong> {selectedUser.address || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Age:</strong> {selectedUser.age || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Gender:</strong> {selectedUser.gender || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Marital Status:</strong> {selectedUser.maritalStatus || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Education:</strong> {selectedUser.educationalQualification || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Occupation:</strong> {selectedUser.occupation || 'N/A'}
                                </div>
                                <div className="detail-item">
                                    <strong>Created:</strong> {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : 'N/A'}
                                </div>
                            </div>
                        </div>
                        
                        <div className="modal-actions">
                            {selectedUser.role !== 'admin' && (
                                <button
                                    onClick={() => handleDeleteUser(selectedUser._id)}
                                    className="delete-button-modal"
                                >
                                    🗑️ Delete User
                                </button>
                            )}
                            <button onClick={closeUserDetails} className="close-button-modal">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;

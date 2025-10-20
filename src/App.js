//app.js
// App.js - Updated Code

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import Register from './components/Register';
import UserDashboard from './components/UserDashboard';
import VolunteerDashboard from './components/VolunteerDashboard';
import AdminDashboard from './components/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute'; // 🚨 NEW IMPORT

const getInitialRoute = () => {
    const userInfoString = localStorage.getItem('userInfo');
    if (userInfoString) {
        const userInfo = JSON.parse(userInfoString);
        switch (userInfo.role) {
            case 'admin':
                return '/admin-dashboard';
            case 'volunteer':
                return '/volunteer-dashboard';
            case 'user':
            default:
                return '/user-dashboard';
        }
    }
    // If not logged in, show the landing page
    return '/landing';
};

const App = () => {
    return (
        <Router>
            <Routes>
                {/* 1. Public Routes: Accessible by everyone */}
                <Route path="/landing" element={<LandingPage />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />

                {/* 2. Protected/Role-Based Routes */}
                <Route 
                    path="/user-dashboard" 
                    element={<ProtectedRoute element={UserDashboard} allowedRoles={['user', 'volunteer', 'admin']} />} 
                />
                <Route 
                    path="/volunteer-dashboard" 
                    element={<ProtectedRoute element={VolunteerDashboard} allowedRoles={['volunteer', 'admin']} />} 
                />
                <Route 
                    path="/admin-dashboard" 
                    element={<ProtectedRoute element={AdminDashboard} allowedRoles={['admin']} />} 
                />

                {/* 3. Root Route Fix: Redirects based on login status */}
                <Route path="/" element={<Navigate to={getInitialRoute()} replace />} />
                
                {/* Optional: Catch-all for 404s */}
                <Route path="*" element={<h1>404 Page Not Found</h1>} />
            </Routes>
        </Router>
    );
};

export default App;
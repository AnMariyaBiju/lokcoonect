// src/components/ProtectedRoute.js

import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ element: Component, allowedRoles }) => {
    // 1. Get user info from localStorage
    const userInfoString = localStorage.getItem('userInfo');
    
    if (!userInfoString) {
        // If no token exists, redirect to login
        return <Navigate to="/login" replace />;
    }
    
    const userInfo = JSON.parse(userInfoString);
    const userRole = userInfo.role;

    // 2. Check if the user's role is allowed for this route
    if (allowedRoles && !allowedRoles.includes(userRole)) {
        // If the role is wrong, redirect to a default safe page (e.g., home or unauthorized)
        // For simplicity, we'll redirect them to the home page (which will then redirect them)
        return <Navigate to="/" replace />; 
    }

    // 3. User is authenticated and authorized, render the component
    return <Component />;
};

export default ProtectedRoute;
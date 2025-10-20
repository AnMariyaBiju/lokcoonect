// login.js - Updated Code
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Login.css'; // Import the CSS file

const Login = () => {
      const [email, setEmail] = useState('');
      const [password, setPassword] = useState('');
      const [error, setError] = useState('');
      const [isLoading, setIsLoading] = useState(false);
      const navigate = useNavigate();

      const handleSubmit = async (e) => {
            e.preventDefault();
            setError(''); // Clear previous errors
            setIsLoading(true); // Start loading

            try {
                  const { data } = await axios.post('http://localhost:5000/api/auth/login', {
                        email,
                        password,
                  }, {
                        timeout: 10000 // 10 second timeout
                  });

                  setIsLoading(false); // Stop loading after successful login
                  // --- CRITICAL CHECK ADDED ---
                  if (!data || !data.token || !data.role) {
                        // Should not happen if backend returns 200, but is a fail-safe
                        return setError('Login successful but no user data received.');
                  }
                  // ----------------------------

                  // 1. Store User Data (This is working)
                  localStorage.setItem('userInfo', JSON.stringify(data));

                  // --- REDIRECTION LOGIC ---
                  if (data.role === 'admin') {
                        navigate('/admin-dashboard');
                  } else if (data.role === 'volunteer') {
                        navigate('/volunteer-dashboard');
                  } else {
                        // If user31 is a default user
                        navigate('/');
                  }

            } catch (err) {
                  // Log the full error to the browser console for inspection
                  console.error("LOGIN API ERROR:", err.response || err);
                  
                  if (err.code === 'ECONNABORTED') {
                        setError('Login request timed out. Please check your connection and try again.');
                  } else {
                        setError(err.response?.data?.message || 'Login failed. Please check your network.');
                  }
            } finally {
                  setIsLoading(false); // Stop loading in all cases
            }
      };

     return (
    // 1. Start with the main wrapper: login-container
    <div className="login-container">
        {/* 2. The box wrapper for the animated border/shadow effect */}
        <div className="box"> 
            
            {/* 3. The actual Login card that holds all content */}
            <div className="login-card">
                
                <h2>Login</h2>
                {error && <p className="error-message">{error}</p>}
                
                <form onSubmit={handleSubmit}>
                    
                    {/* Email Input Group */}
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    
                    {/* Password Input Group */}
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autocomplete="current-password"
                        />
                    </div>
                    
                    <button type="submit" className="login-button" disabled={isLoading}>
                        {isLoading ? 'Logging in...' : 'Login'}
                    </button>
                    
                </form>
                
                <p className="register-link">
                    Don't have an account? <a href="/register">Register here</a>
                </p>
                
                {/* ⚠️ REMOVE the duplicated <div> block you pasted here before! */}
                
            </div>
        </div>
    </div>
);
};

export default Login;
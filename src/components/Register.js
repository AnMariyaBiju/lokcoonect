import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    wardNo: '',
    wardName: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const { data } = await axios.post(
        'http://localhost:5000/api/auth/register',
        {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          wardNo: formData.wardNo,
          wardName: formData.wardName,
          password: formData.password,
          role: formData.role,
        }
      );

      localStorage.setItem('userInfo', JSON.stringify(data));
      setSuccess('Registration successful! Redirecting...');
      setError('');

      setTimeout(() => {
        if (data.role === 'admin') navigate('/admin-dashboard');
        else if (data.role === 'volunteer') navigate('/volunteer-dashboard');
        else navigate('/');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
      setSuccess('');
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          
          <h2>Create Account</h2>
          <p className="subtitle">Join us and get started right away</p>
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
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
              value={formData.email}
              onChange={handleChange}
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
              value={formData.phone}
              onChange={handleChange}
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
              value={formData.wardNo}
              onChange={handleChange}
              placeholder="Enter your ward number (e.g., 12)"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="wardName">Ward Name</label>
            <input
              type="text"
              name="wardName"
              id="wardName"
              value={formData.wardName}
              onChange={handleChange}
              placeholder="Enter your ward name (e.g., Rajajinagar)"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              name="password"
              id="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              id="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              required
            />
          </div>

          <div className="form-group">
            <label className="role-label">Register as:</label>
            <div className="role-selection">
              <div 
                className={`role-card ${formData.role === 'user' ? 'active' : ''}`}
                onClick={() => setFormData({...formData, role: 'user'})}
              >
                <div className="role-icon">👤</div>
                <div className="role-info">
                  <h4>User</h4>
                  <p>Access community services and connect with volunteers</p>
                </div>
                <div className="role-check">
                  {formData.role === 'user' && <span>✓</span>}
                </div>
              </div>
              
              <div 
                className={`role-card ${formData.role === 'volunteer' ? 'active' : ''}`}
                onClick={() => setFormData({...formData, role: 'volunteer'})}
              >
                <div className="role-icon">🤝</div>
                <div className="role-info">
                  <h4>Volunteer</h4>
                  <p>Help your community and manage volunteer activities</p>
                </div>
                <div className="role-check">
                  {formData.role === 'volunteer' && <span>✓</span>}
                </div>
              </div>
            </div>
          </div>

          <button type="submit" className="register-button">
            Register
          </button>
        </form>

        <p className="login-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

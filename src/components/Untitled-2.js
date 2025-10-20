// frontend/src/components/UserDashboard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './UserDashboard.css';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [activeTab, setActiveTab] = useState('problems');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackContent, setFeedbackContent] = useState('');
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [loading, setLoading] = useState(true);

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
    } else {
      fetchData();
    }
  }, [navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      if (activeTab === 'volunteers') {
        const { data } = await axios.get('http://localhost:5000/api/users', config);
        const volunteerList = data.filter(user => user.role === 'volunteer');
        setVolunteers(volunteerList);
      } else if (activeTab === 'problems') {
        const problemsRes = await axios.get('http://localhost:5000/api/problems', config);
        setProblems(problemsRes.data);
      } else if (activeTab === 'announcements') {
        const announcementsRes = await axios.get('http://localhost:5000/api/announcements', config);
        setAnnouncements(announcementsRes.data);
      } else if (activeTab === 'programs') {
        const programsRes = await axios.get('http://localhost:5000/api/programs', config);
        setPrograms(programsRes.data);
      }
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch data.');
      setLoading(false);
    }
  };
  
  // Re-fetch data when the active tab changes to ensure fresh data
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleCreateProblem = async (e) => {
    e.preventDefault();
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      await axios.post('http://localhost:5000/api/problems', { title, description }, config);
      setTitle('');
      setDescription('');
      fetchData();
    } catch (err) {
      setError('Failed to submit the problem.');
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
      setTimeout(() => setSuccessMessage(null), 3000); // Clear message after 3 seconds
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
        <h1>User Dashboard</h1>
        <button onClick={handleLogout} className="logout-button">Logout</button>
      </div>

      <div className="tab-buttons">
        <button className={activeTab === 'problems' ? 'active' : ''} onClick={() => setActiveTab('problems')}>Your Problems</button>
        <button className={activeTab === 'announcements' ? 'active' : ''} onClick={() => setActiveTab('announcements')}>Announcements</button>
        <button className={activeTab === 'programs' ? 'active' : ''} onClick={() => setActiveTab('programs')}>Programs</button>
        <button className={activeTab === 'volunteers' ? 'active' : ''} onClick={() => setActiveTab('volunteers')}>View Volunteers</button>
        <button className={activeTab === 'feedback' ? 'active' : ''} onClick={() => setActiveTab('feedback')}>Give Feedback</button>
      </div>

      {error && <p className="error-message">{error}</p>}
      {successMessage && <p className="success-message">{successMessage}</p>}

      {activeTab === 'problems' && (
        <div className="tab-content">
          <h3>Your Submitted Problems</h3>
          <div className="form-container">
            <h4>Submit a New Problem</h4>
            <form onSubmit={handleCreateProblem}>
              <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required rows="4"></textarea>
              <button type="submit" className="submit-button">Submit Problem</button>
            </form>
          </div>
          <div className="problems-list">
            {problems.length === 0 ? <p>You haven't submitted any problems yet.</p> : problems.map((p) => (
              <div key={p._id} className={`problem-item ${p.isSolved ? 'solved' : 'unsolved'}`}>
                <h4>{p.title}</h4>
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
                {prog.posterUrl && <img src={prog.posterUrl} alt={prog.programName} className="program-poster" />}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'volunteers' && (
        <div className="tab-content">
          <h3>Our Volunteers</h3>
          <div className="volunteers-list programs-list">
            {volunteers.length === 0 ? <p>No volunteers found at the moment.</p> : volunteers.map((volunteer) => (
              <div key={volunteer._id} className="volunteer-item program-item">
                <h4>{volunteer.email}</h4>
                <p>Role: {volunteer.role}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="tab-content">
          <h3>Give Us Feedback</h3>
          <div className="form-container">
            <form onSubmit={handleCreateFeedback}>
              <input type="text" placeholder="Title" value={feedbackTitle} onChange={(e) => setFeedbackTitle(e.target.value)} required />
              <textarea placeholder="Your feedback..." value={feedbackContent} onChange={(e) => setFeedbackContent(e.target.value)} required rows="6"></textarea>
              <button type="submit" className="submit-button">Submit Feedback</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;

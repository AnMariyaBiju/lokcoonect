// frontend/src/components/VolunteerDashboard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './VolunteerDashboard.css';

const VolunteerDashboard = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [activeTab, setActiveTab] = useState('unsolved');
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [programName, setProgramName] = useState('');
  const [programDescription, setProgramDescription] = useState('');
  const [programDate, setProgramDate] = useState('');
  const [poster, setPoster] = useState(null);
  const [editingProgramId, setEditingProgramId] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'volunteer') {
      navigate('/login');
    } else {
      fetchData();
    }
  }, [navigate, activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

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

      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch data.', err);
      setError('Failed to fetch data.');
      setLoading(false);
    }
  };

  const handleMarkAsSolved = async (id) => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      await axios.put(`http://localhost:5000/api/problems/${id}/solve`, {}, config);
      fetchData();
    } catch (err) {
      console.error('Failed to mark problem as solved.', err);
      setError('Failed to mark problem as solved.');
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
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
        programDate,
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
      setPoster(null);
      fetchData();
    } catch (err) {
      console.error('Failed to post program.', err);
      setError('Failed to post program.');
    }
  };

  const handleEditProgram = (program) => {
    setEditingProgramId(program._id);
    setProgramName(program.programName);
    setProgramDescription(program.programDescription);
    setProgramDate(program.programDate.split('T')[0]);
    setPoster(null);
    setActiveTab('programs');
  };

  const handleDeleteProgram = async (id) => {
    if (window.confirm('Are you sure you want to delete this program?')) {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };
        await axios.delete(`http://localhost:5000/api/programs/${id}`, config);
        fetchData();
      } catch (err) {
        console.error('Failed to delete program.', err);
        setError('Failed to delete program.');
      }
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
        <h1>Volunteer Dashboard</h1>
        <button onClick={handleLogout} className="logout-button">Logout</button>
      </div>

      <div className="tab-buttons">
        <button className={activeTab === 'unsolved' ? 'active' : ''} onClick={() => setActiveTab('unsolved')}>Unsolved Problems</button>
        <button className={activeTab === 'solved' ? 'active' : ''} onClick={() => setActiveTab('solved')}>Solved Problems</button>
        <button className={activeTab === 'announcements' ? 'active' : ''} onClick={() => setActiveTab('announcements')}>Announcements</button>
        <button className={activeTab === 'programs' ? 'active' : ''} onClick={() => setActiveTab('programs')}>Programs</button>
        <button className={activeTab === 'feedback' ? 'active' : ''} onClick={() => setActiveTab('feedback')}>Feedback</button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {activeTab === 'programs' && (
        <div className="tab-content">
          <h3>{editingProgramId ? 'Edit Program' : 'Post a New Program'}</h3>
          <div className="form-container">
            <form onSubmit={handlePostProgram}>
              <input type="text" placeholder="Program Name" value={programName} onChange={(e) => setProgramName(e.target.value)} required />
              <textarea placeholder="Description" value={programDescription} onChange={(e) => setProgramDescription(e.target.value)} required rows="4"></textarea>
              <input type="date" value={programDate} onChange={(e) => setProgramDate(e.target.value)} required />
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

      {/* Other tabs */}
      {activeTab === 'unsolved' && (
        <div className="tab-content">
          <h3>Unsolved Problems</h3>
          <div className="problems-list">
            {problems.length === 0 ? <p>No unsolved problems at the moment.</p> : problems.map((p) => (
              <div key={p._id} className="problem-item unsolved">
                <h4>{p.title}</h4>
                <p>{p.description}</p>
                <button onClick={() => handleMarkAsSolved(p._id)} className="solve-button">Mark as Solved</button>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'solved' && (
        <div className="tab-content">
          <h3>Solved Problems</h3>
          <div className="problems-list">
            {problems.length === 0 ? <p>No solved problems yet.</p> : problems.map((p) => (
              <div key={p._id} className="problem-item solved">
                <h4>{p.title}</h4>
                <p>{p.description}</p>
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
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'feedback' && (
        <div className="tab-content">
          <h3>User Feedback</h3>
          <div className="feedback-list">
            {feedback.length === 0 ? <p>No feedback received yet.</p> : feedback.map((f) => (
              <div key={f._id} className="feedback-item">
                <h4>{f.title}</h4>
                <p>{f.content}</p>
                <span className="date-posted">By: {f.postedBy.email}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VolunteerDashboard;

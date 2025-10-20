import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPageSimple.css';

const LandingPage = () => {
    const navigate = useNavigate();

    const handleGetStarted = () => {
        navigate('/login');
    };

    const handleRegister = () => {
        navigate('/register');
    };

    return (
        <div className="landing-container">
            {/* Simple Navigation */}
            <nav className="nav-header">
                <div className="nav-content">
                    <div className="logo">
                        <h2>LOK CONNECT</h2>
                    </div>
                    <div className="nav-buttons">
                        <button className="nav-btn" onClick={handleGetStarted}>Sign In</button>
                        <button className="nav-btn-primary" onClick={handleRegister}>Get Started</button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="main-content">
                {/* Hero Section */}
                <section className="hero-section">
                    <div className="hero-content">
                        <div className="hero-text">
                            <h1 className="hero-title">
                                Connect Your Community
                            </h1>
                            <p className="hero-description">
                                Report community issues, connect with volunteers, and help build a better neighborhood together.
                            </p>
                            <div className="hero-buttons">
                                <button className="btn-primary" onClick={handleGetStarted}>
                                    Sign In
                                </button>
                                <button className="btn-secondary" onClick={handleRegister}>
                                    Join Now
                                </button>
                            </div>
                        </div>
                        <div className="hero-image">
                            <img 
                                src="https://content.jdmagicbox.com/v2/comp/athirapally/z8/9999px487.x487.131206105807.g6z8/catalogue/grama-panchayath-kodassery-athirapally-government-organisations-QJfrqhoDzs.jpg" 
                                alt="Community Connection Illustration"
                                className="hero-img"
                                onError={(e) => {
                                    e.target.src = "https://via.placeholder.com/500x400/667eea/ffffff?text=Community+Connect";
                                }}
                            />
                        </div>
                    </div>
                </section>

                {/* Simple Features */}
                <section className="features-section">
                    <h2 className="section-title">How It Works</h2>
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">📝</div>
                            <h3>Report Issues</h3>
                            <p>Easily report community problems and track their progress.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">🤝</div>
                            <h3>Connect</h3>
                            <p>Connect with volunteers and local authorities in your area.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">✅</div>
                            <h3>Get Solutions</h3>
                            <p>Work together to solve problems and improve your community.</p>
                        </div>
                    </div>
                </section>
            </main>

            {/* Simple Footer */}
            <footer className="footer">
                <p>&copy; 2024 LOK CONNECT - Building Better Communities</p>
            </footer>
        </div>
    );
};

export default LandingPage;

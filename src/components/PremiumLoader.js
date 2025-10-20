import React from 'react';
import './PremiumLoader.css';

const PremiumLoader = ({ 
    size = 'medium', 
    type = 'spinner', 
    text = 'Loading...', 
    overlay = false 
}) => {
    const getLoaderContent = () => {
        switch (type) {
            case 'dots':
                return (
                    <div className="premium-dots-loader">
                        <div className="dot"></div>
                        <div className="dot"></div>
                        <div className="dot"></div>
                    </div>
                );
            case 'pulse':
                return <div className="premium-pulse-loader"></div>;
            case 'wave':
                return (
                    <div className="premium-wave-loader">
                        <div className="wave-bar"></div>
                        <div className="wave-bar"></div>
                        <div className="wave-bar"></div>
                        <div className="wave-bar"></div>
                        <div className="wave-bar"></div>
                    </div>
                );
            case 'gradient':
                return <div className="premium-gradient-loader"></div>;
            default:
                return <div className="premium-spinner-loader"></div>;
        }
    };

    const content = (
        <div className={`premium-loader-container ${size}`}>
            {getLoaderContent()}
            {text && <div className="loader-text">{text}</div>}
        </div>
    );

    if (overlay) {
        return (
            <div className="premium-loader-overlay">
                {content}
            </div>
        );
    }

    return content;
};

export default PremiumLoader;

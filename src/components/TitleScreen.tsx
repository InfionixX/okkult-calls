import React from 'react';
import '../index.css';

interface TitleScreenProps {
    onStart: () => void;
}

const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
    return (
        <div className="title-screen">
            <div className="title-content">
                <h1 className="title-main">
                    OKKULT<br />
                    <span className="title-sub">CALLS</span>
                </h1>
                <div className="title-tagline">PARANORMAL INVESTIGATIONS UNIT</div>
                <div className="title-version">v0.1.0 // PROTOTYPE</div>
                <button
                    id="btnStart"
                    className="btn-terminal btn-go pulse"
                    onClick={onStart}
                >
                    ▶ INITIALIZE SYSTEM
                </button>
            </div>
        </div>
    );
};

export default TitleScreen;

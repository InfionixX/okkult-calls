import React from 'react';
import type { MissionResult } from '../game/types';

interface MissionCompleteProps {
    result: MissionResult;
    onReturn: () => void;
}

const MissionComplete: React.FC<MissionCompleteProps> = ({ result, onReturn }) => {
    return (
        <div className="modal-overlay">
            <div className="modal-content terminal-box">
                <div className="modal-header">&gt; MISSION COMPLETE_</div>
                <div className="complete-stats">
                    <div className="complete-stat-row">
                        HOSTILES NEUTRALIZED: <span className="text-green">{result.enemiesKilled} / {result.totalEnemies}</span>
                    </div>
                    <div className="complete-stat-row">
                        XP EARNED: <span className="text-amber">+{result.xpEarned}</span>
                    </div>
                    <div className="complete-stat-row">
                        REWARD: <span className="text-green">+${result.cashEarned}</span>
                    </div>
                    {result.enemiesKilled === result.totalEnemies && (
                        <div className="complete-stat-row text-amber">
                            ★ FULL CLEAR BONUS ★
                        </div>
                    )}
                </div>
                <button className="btn-terminal btn-go" onClick={onReturn}>
                    RETURN TO HUB
                </button>
            </div>
        </div>
    );
};

export default MissionComplete;

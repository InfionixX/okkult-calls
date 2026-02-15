import React from 'react';
import type { MissionNode } from '../game/types';

interface MissionBriefingProps {
    mission: MissionNode;
    onAccept: () => void;
    onDecline: () => void;
}

const MissionBriefing: React.FC<MissionBriefingProps> = ({ mission, onAccept, onDecline }) => {
    const diffBar = '█'.repeat(mission.difficulty) + '░'.repeat(5 - mission.difficulty);

    return (
        <div className="modal-overlay">
            <div className="modal-content terminal-box">
                <div className="modal-header">&gt; MISSION BRIEFING_</div>
                <div className="modal-title">{mission.name}</div>
                <div className="modal-desc">{mission.description}</div>
                <div className="modal-stats">
                    <span>
                        DIFFICULTY: <span className="text-amber">{diffBar}</span>
                    </span>
                    <span>
                        REWARD: <span className="text-green">${mission.reward}</span>
                    </span>
                    <span>
                        HOSTILES: <span className="text-red">{mission.enemyCount}</span>
                    </span>
                    <span>
                        TYPES: <span className="text-amber">
                            {[...new Set(mission.enemyTypes)].map(t => t.toUpperCase()).join(', ')}
                        </span>
                    </span>
                </div>
                <div className="modal-actions">
                    <button className="btn-terminal btn-go" onClick={onAccept}>
                        ACCEPT MISSION
                    </button>
                    <button className="btn-terminal btn-decline" onClick={onDecline}>
                        DECLINE
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MissionBriefing;

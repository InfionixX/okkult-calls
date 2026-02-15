import React from 'react';
import type { Player } from '../game/types';
import { xpProgress } from '../game/progression';

interface HUDProps {
    player: Player;
    ammoDisplay: string;
    showHitMarker: boolean;
    showMuzzleFlash: boolean;
    enemiesRemaining: number;
}

const HUD: React.FC<HUDProps> = ({
    player,
    ammoDisplay,
    showHitMarker,
    showMuzzleFlash,
    enemiesRemaining,
}) => {
    const healthPct = (player.health / player.maxHealth) * 100;
    const xpPct = xpProgress(player.xp, player.level) * 100;
    const healthColor = healthPct > 50 ? '#00ff41' : healthPct > 25 ? '#ffb000' : '#ff0040';

    return (
        <>
            {/* Crosshair */}
            <div className="crosshair">
                <div className="ch-h" />
                <div className="ch-v" />
                <div className="ch-dot" />
            </div>

            {/* Hit Marker */}
            {showHitMarker && (
                <div className="hit-marker">✦</div>
            )}

            {/* Muzzle Flash */}
            {showMuzzleFlash && (
                <div className="muzzle-flash" />
            )}

            {/* HUD Bottom */}
            <div className="hud">
                <div className="hud-left">
                    <div className="hud-label">HEALTH</div>
                    <div className="hud-bar">
                        <div
                            className="hud-bar-fill"
                            style={{ width: `${healthPct}%`, background: healthColor, boxShadow: `0 0 8px ${healthColor}` }}
                        />
                    </div>
                    <div className="hud-label">AMMO</div>
                    <div className="hud-value">{ammoDisplay}</div>
                </div>

                <div className="hud-right">
                    <div className="hud-label">XP</div>
                    <div className="hud-bar">
                        <div className="hud-bar-fill xp" style={{ width: `${xpPct}%` }} />
                    </div>
                    <div className="hud-label">
                        LVL {player.level} &nbsp;|&nbsp; BANK: ${player.bankBalance}
                    </div>
                    <div className="hud-value hud-enemies">
                        HOSTILES: <span className="text-red">{enemiesRemaining}</span>
                    </div>
                </div>
            </div>
        </>
    );
};

export default HUD;

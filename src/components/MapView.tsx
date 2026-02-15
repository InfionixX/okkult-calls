import React, { useRef, useEffect, useCallback } from 'react';
import type { MissionNode } from '../game/types';

interface MapViewProps {
    missions: MissionNode[];
    playerLevel: number;
    bankBalance: number;
    onSelectMission: (mission: MissionNode) => void;
}

const MapView: React.FC<MapViewProps> = ({ missions, playerLevel, bankBalance, onSelectMission }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animRef = useRef<number>(0);
    const timeRef = useRef<number>(0);

    const draw = useCallback((time: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d')!;
        const w = canvas.width;
        const h = canvas.height;
        timeRef.current = time;

        // Clear
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, w, h);

        // Grid
        ctx.strokeStyle = 'rgba(0, 255, 65, 0.08)';
        ctx.lineWidth = 1;
        const gridSize = 40;
        for (let x = 0; x < w; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        for (let y = 0; y < h; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        // "City blocks" - random dark rectangles
        ctx.fillStyle = 'rgba(0, 255, 65, 0.03)';
        const seed = 42;
        for (let i = 0; i < 20; i++) {
            const bx = ((seed * (i + 1) * 7) % w);
            const by = ((seed * (i + 1) * 13) % h);
            const bw = 30 + ((seed * (i + 1) * 3) % 80);
            const bh = 20 + ((seed * (i + 1) * 5) % 60);
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = 'rgba(0, 255, 65, 0.06)';
            ctx.strokeRect(bx, by, bw, bh);
        }

        // "Roads"
        ctx.strokeStyle = 'rgba(0, 255, 65, 0.12)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
            const ry = ((seed * (i + 1) * 17) % h);
            ctx.beginPath();
            ctx.moveTo(0, ry);
            ctx.lineTo(w, ry);
            ctx.stroke();
        }
        for (let i = 0; i < 4; i++) {
            const rx = ((seed * (i + 1) * 23) % w);
            ctx.beginPath();
            ctx.moveTo(rx, 0);
            ctx.lineTo(rx, h);
            ctx.stroke();
        }

        // Player position (center)
        const px = w / 2;
        const py = h / 2;
        const pulsePlayer = Math.sin(time / 500) * 0.3 + 0.7;

        ctx.fillStyle = `rgba(0, 255, 255, ${pulsePlayer})`;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(0, 255, 255, ${pulsePlayer * 0.5})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.stroke();

        // Label
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.fillStyle = 'rgba(0, 255, 255, 0.8)';
        ctx.textAlign = 'center';
        ctx.fillText('YOU', px, py - 18);

        // Mission nodes
        for (const mission of missions) {
            const mx = mission.x * w;
            const my = mission.y * h;
            const pulseMission = Math.sin(time / 400 + mission.x * 10) * 0.4 + 0.6;

            // Outer glow
            const gradient = ctx.createRadialGradient(mx, my, 0, mx, my, 20);
            gradient.addColorStop(0, `rgba(255, 176, 0, ${pulseMission * 0.3})`);
            gradient.addColorStop(1, 'rgba(255, 176, 0, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(mx, my, 20, 0, Math.PI * 2);
            ctx.fill();

            // Inner marker
            ctx.fillStyle = `rgba(255, 176, 0, ${pulseMission})`;
            ctx.beginPath();
            ctx.arc(mx, my, 5, 0, Math.PI * 2);
            ctx.fill();

            // Diamond shape
            ctx.strokeStyle = `rgba(255, 176, 0, ${pulseMission})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(mx, my - 10);
            ctx.lineTo(mx + 10, my);
            ctx.lineTo(mx, my + 10);
            ctx.lineTo(mx - 10, my);
            ctx.closePath();
            ctx.stroke();

            // Difficulty dots
            const diffChars = '█'.repeat(mission.difficulty) + '░'.repeat(5 - mission.difficulty);
            ctx.font = '6px "Press Start 2P", monospace';
            ctx.fillStyle = `rgba(255, 176, 0, ${pulseMission * 0.8})`;
            ctx.textAlign = 'center';
            ctx.fillText(mission.name, mx, my - 16);
            ctx.fillStyle = `rgba(255, 80, 0, ${pulseMission * 0.7})`;
            ctx.fillText(diffChars, mx, my + 22);
        }

        // HUD Overlay at top
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, w, 36);
        ctx.strokeStyle = 'rgba(0, 255, 65, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 36);
        ctx.lineTo(w, 36);
        ctx.stroke();

        ctx.font = '8px "Press Start 2P", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#00ff41';
        ctx.fillText(`LVL ${playerLevel}`, 12, 16);
        ctx.fillText(`BANK: $${bankBalance}`, 12, 28);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffb000';
        ctx.fillText('> SELECT TARGET <', w - 12, 22);

        animRef.current = requestAnimationFrame(draw);
    }, [missions, playerLevel, bankBalance]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);
        animRef.current = requestAnimationFrame(draw);

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animRef.current);
        };
    }, [draw]);

    const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        const w = canvas.width;
        const h = canvas.height;

        for (const mission of missions) {
            const mx = mission.x * w;
            const my = mission.y * h;
            const dist = Math.sqrt((cx - mx) ** 2 + (cy - my) ** 2);
            if (dist < 25) {
                onSelectMission(mission);
                return;
            }
        }
    }, [missions, onSelectMission]);

    return (
        <canvas
            ref={canvasRef}
            id="mapCanvas"
            className="fullscreen-canvas"
            onClick={handleClick}
            style={{ cursor: 'crosshair' }}
        />
    );
};

export default MapView;

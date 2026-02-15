import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { Player, MissionNode, MissionResult } from '../game/types';
import { generateAssets } from '../game/assets';
import type { GLRenderer } from '../game/renderer';
import { initRenderer, loadTextures } from '../game/renderer';
import type { FPSScene } from '../game/fps-engine';
import {
    createScene, handleKeyDown, handleKeyUp, handleMouseMove,
    updateFPS, renderScene,
} from '../game/fps-engine';
import { shoot, allEnemiesDead, getAliveCount, getKillCount } from '../game/combat';
import { awardMissionRewards } from '../game/state';
import { resumeAudio } from '../game/audio';
import { useGameLoop } from '../hooks/useGameLoop';
import HUD from './HUD';

interface FPSViewProps {
    player: Player;
    mission: MissionNode;
    onPlayerUpdate: (player: Player) => void;
    onMissionComplete: (result: MissionResult) => void;
}

const FPS_WIDTH = 320;
const FPS_HEIGHT = 240;

const FPSView: React.FC<FPSViewProps> = ({ player, mission, onPlayerUpdate, onMissionComplete }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const gunCanvasRef = useRef<HTMLCanvasElement>(null);
    const rendererRef = useRef<GLRenderer | null>(null);
    const sceneRef = useRef<FPSScene | null>(null);
    const playerRef = useRef<Player>(player);
    const [active, setActive] = useState(false);
    const [locked, setLocked] = useState(false);
    const [showHitMarker, setShowHitMarker] = useState(false);
    const [showMuzzleFlash, setShowMuzzleFlash] = useState(false);
    const [ammoDisplay, setAmmoDisplay] = useState('--/--');
    const [enemiesRemaining, setEnemiesRemaining] = useState(mission.enemyCount);
    const [hudPlayer, setHudPlayer] = useState(player);
    const hitMarkerTimeout = useRef<number>(0);
    const flashTimeout = useRef<number>(0);
    const missionEndTriggered = useRef(false);

    playerRef.current = player;

    // Initialize WebGL and scene
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const assets = generateAssets();
        const renderer = initRenderer(canvas, FPS_WIDTH, FPS_HEIGHT);
        loadTextures(renderer, assets);
        rendererRef.current = renderer;

        // Draw gun hand onto its canvas
        const gunCanvas = gunCanvasRef.current;
        if (gunCanvas) {
            gunCanvas.width = 256;
            gunCanvas.height = 256;
            const gctx = gunCanvas.getContext('2d')!;
            gctx.imageSmoothingEnabled = false;
            gctx.drawImage(assets.gunHandCanvas, 0, 0, 256, 256);
        }

        const scene = createScene(
            renderer,
            mission.enemyTypes,
            mission.enemyCount,
            mission.difficulty,
            playerRef.current.level
        );
        sceneRef.current = scene;

        setActive(true);
        missionEndTriggered.current = false;

        const updateAmmo = () => {
            const wep = playerRef.current.primary;
            setAmmoDisplay(wep ? `${wep.ammoCurrent} / ${wep.ammoMax}` : '--/--');
        };
        updateAmmo();

        return () => {
            setActive(false);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Keyboard
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (!sceneRef.current) return;
            handleKeyDown(sceneRef.current.state, e.key);
        };
        const onKeyUp = (e: KeyboardEvent) => {
            if (!sceneRef.current) return;
            handleKeyUp(sceneRef.current.state, e.key);
        };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
        };
    }, []);

    // Mouse
    useEffect(() => {
        const onMouseMove = (e: MouseEvent) => {
            if (!sceneRef.current || !locked) return;
            handleMouseMove(sceneRef.current.state, e.movementX, e.movementY);
        };
        document.addEventListener('mousemove', onMouseMove);
        return () => document.removeEventListener('mousemove', onMouseMove);
    }, [locked]);

    // Pointer lock
    useEffect(() => {
        const onChange = () => {
            setLocked(document.pointerLockElement === canvasRef.current);
        };
        document.addEventListener('pointerlockchange', onChange);
        return () => document.removeEventListener('pointerlockchange', onChange);
    }, []);

    const handleCanvasClick = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        resumeAudio();

        if (!locked) {
            canvas.requestPointerLock();
            return;
        }

        // Shoot
        const scene = sceneRef.current;
        if (!scene) return;

        const result = shoot(scene, playerRef.current.primary);

        if (result.hit) {
            setShowHitMarker(true);
            clearTimeout(hitMarkerTimeout.current);
            hitMarkerTimeout.current = window.setTimeout(() => setShowHitMarker(false), 200);
        }

        if (playerRef.current.primary && playerRef.current.primary.ammoCurrent >= 0) {
            setShowMuzzleFlash(true);
            clearTimeout(flashTimeout.current);
            flashTimeout.current = window.setTimeout(() => setShowMuzzleFlash(false), 80);
        }

        // Update ammo display
        const wep = playerRef.current.primary;
        setAmmoDisplay(wep ? `${wep.ammoCurrent} / ${wep.ammoMax}` : '--/--');
        setEnemiesRemaining(getAliveCount(scene));
        setHudPlayer({ ...playerRef.current });

        // Check win condition
        if (allEnemiesDead(scene) && !missionEndTriggered.current) {
            missionEndTriggered.current = true;
            // Award after small delay
            setTimeout(() => {
                const kills = getKillCount(scene);
                const missionResult = awardMissionRewards(playerRef.current, mission, kills);
                onPlayerUpdate({ ...playerRef.current });
                document.exitPointerLock();
                onMissionComplete(missionResult);
            }, 1000);
        }
    }, [locked, mission, onMissionComplete, onPlayerUpdate]);

    // Game loop
    useGameLoop((dt: number) => {
        const scene = sceneRef.current;
        if (!scene) return;
        updateFPS(scene, dt);
        renderScene(scene);

        // Bob gun on move
        const gunCanvas = gunCanvasRef.current;
        if (gunCanvas) {
            const moving = scene.state.moveForward || scene.state.moveBack ||
                scene.state.moveLeft || scene.state.moveRight;
            if (moving) {
                const bob = Math.sin(Date.now() / 120) * 4;
                gunCanvas.style.transform = `translateY(${bob}px)`;
            } else {
                gunCanvas.style.transform = 'translateY(0)';
            }
        }
    }, active);

    return (
        <div className="fps-container">
            <canvas
                ref={canvasRef}
                className="fps-canvas"
                onClick={handleCanvasClick}
            />

            {/* Gun hand overlay */}
            <canvas
                ref={gunCanvasRef}
                className={`gun-hand ${showMuzzleFlash ? 'firing' : ''}`}
            />

            {/* HUD */}
            <HUD
                player={hudPlayer}
                ammoDisplay={ammoDisplay}
                showHitMarker={showHitMarker}
                showMuzzleFlash={showMuzzleFlash}
                enemiesRemaining={enemiesRemaining}
            />

            {/* Pointer lock prompt */}
            {!locked && (
                <div className="fps-prompt">
                    <div className="prompt-text">CLICK TO ENGAGE TARGETING SYSTEMS</div>
                    <div className="prompt-sub">WASD — MOVE &nbsp;|&nbsp; MOUSE — AIM &nbsp;|&nbsp; CLICK — FIRE</div>
                </div>
            )}

            {/* Scanlines */}
            <div className="scanlines" />
        </div>
    );
};

export default FPSView;

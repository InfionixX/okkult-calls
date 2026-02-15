// ============================================================
// OKKULT CALLS — FPS Engine
// 3D room rendering, camera, WASD, mouse-look, billboards
// ============================================================

import type { Enemy, FPSState, ParanormalType } from './types';
import type { GLRenderer } from './renderer';
import {
    clearFrame,
    drawQuad,
    mat4Perspective,
    mat4LookFPS,
    mat4Identity,
    mat4Translate,
    mat4Scale,
    mat4Multiply,
    mat4RotateY,
} from './renderer';
import { spawnEnemy } from './entities';
import { difficultyMultiplier } from './progression';

// ── Room geometry params ──
const ROOM_SIZE = 10;      // half-size
const ROOM_HEIGHT = 3;

export interface FPSScene {
    enemies: Enemy[];
    renderer: GLRenderer;
    projection: Float32Array;
    state: FPSState;
}

export function createScene(
    renderer: GLRenderer,
    enemyTypes: ParanormalType[],
    enemyCount: number,
    missionDifficulty: number,
    playerLevel: number
): FPSScene {
    const enemies: Enemy[] = [];
    const diffMul = difficultyMultiplier(missionDifficulty, playerLevel);

    for (let i = 0; i < enemyCount; i++) {
        const type = enemyTypes[i % enemyTypes.length];
        // Spread enemies around the room
        const angle = (i / enemyCount) * Math.PI * 2;
        const dist = 4 + Math.random() * 4;
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        enemies.push(spawnEnemy(type, x, z, diffMul));
    }

    const aspect = renderer.width / renderer.height;
    const projection = mat4Perspective(Math.PI / 3, aspect, 0.1, 100);

    const state: FPSState = {
        posX: 0,
        posY: 1.0,
        posZ: 0,
        yaw: 0,
        pitch: 0,
        moveForward: false,
        moveBack: false,
        moveLeft: false,
        moveRight: false,
        isFiring: false,
        fireCooldown: 0,
    };

    return { enemies, renderer, projection, state };
}

// ── Input handling ──

export function handleKeyDown(state: FPSState, key: string) {
    switch (key.toLowerCase()) {
        case 'w': state.moveForward = true; break;
        case 's': state.moveBack = true; break;
        case 'a': state.moveLeft = true; break;
        case 'd': state.moveRight = true; break;
    }
}

export function handleKeyUp(state: FPSState, key: string) {
    switch (key.toLowerCase()) {
        case 'w': state.moveForward = false; break;
        case 's': state.moveBack = false; break;
        case 'a': state.moveLeft = false; break;
        case 'd': state.moveRight = false; break;
    }
}

export function handleMouseMove(state: FPSState, dx: number, dy: number) {
    const sensitivity = 0.002;
    state.yaw += dx * sensitivity;
    state.pitch -= dy * sensitivity;
    state.pitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, state.pitch));
}

// ── Update ──

export function updateFPS(scene: FPSScene, dt: number) {
    const { state } = scene;
    const speed = 5.0 * dt;

    // Forward/back
    const sinY = Math.sin(state.yaw);
    const cosY = Math.cos(state.yaw);

    if (state.moveForward) {
        state.posX -= sinY * speed;
        state.posZ -= cosY * speed;
    }
    if (state.moveBack) {
        state.posX += sinY * speed;
        state.posZ += cosY * speed;
    }
    if (state.moveLeft) {
        state.posX -= cosY * speed;
        state.posZ += sinY * speed;
    }
    if (state.moveRight) {
        state.posX += cosY * speed;
        state.posZ -= sinY * speed;
    }

    // Clamp to room bounds
    const bound = ROOM_SIZE - 0.5;
    state.posX = Math.max(-bound, Math.min(bound, state.posX));
    state.posZ = Math.max(-bound, Math.min(bound, state.posZ));

    // Fire cooldown
    if (state.fireCooldown > 0) {
        state.fireCooldown -= dt;
    }

    // Enemy hit flash decay
    for (const enemy of scene.enemies) {
        if (enemy.hitFlash > 0) {
            enemy.hitFlash -= dt * 5;
            if (enemy.hitFlash < 0) enemy.hitFlash = 0;
        }
    }
}

// ── Render ──

export function renderScene(scene: FPSScene) {
    const { renderer, projection, state, enemies } = scene;

    clearFrame(renderer);

    const view = mat4LookFPS(state.posX, state.posY, state.posZ, state.yaw, state.pitch);

    // Draw room walls, floor, ceiling
    drawRoom(renderer, projection, view);

    // Draw enemy billboards
    for (const enemy of enemies) {
        if (!enemy.alive) continue;
        drawBillboard(renderer, projection, view, state, enemy);
    }
}

function drawRoom(renderer: GLRenderer, projection: Float32Array, view: Float32Array) {
    const { program, textures } = renderer;
    const wallTex = textures.get('wall')!;
    const floorTex = textures.get('floor')!;
    const ceilTex = textures.get('ceiling')!;


    const commonUniforms = {
        uAmbient: 0.85,
        uTintColor: [0, 0, 0],
        uTintStrength: 0.0,
    };

    // Floor
    {
        // Scale flat on XZ plane, then rotate to horizontal
        const scaleM = mat4Identity();
        mat4Scale(scaleM, ROOM_SIZE * 2, ROOM_SIZE * 2, 1);
        // Rotate -90 deg around X => lies flat
        const rotated = mat4Multiply(
            rotateXMat(-Math.PI / 2),
            scaleM
        );
        // Position at y=0
        const translated = mat4Identity();
        mat4Translate(translated, 0, 0, 0);
        const finalModel = mat4Multiply(translated, rotated);

        drawQuad(renderer, program, projection, view, finalModel, floorTex, {
            ...commonUniforms,
        });
    }

    // Ceiling
    {
        const scaleM = mat4Identity();
        mat4Scale(scaleM, ROOM_SIZE * 2, ROOM_SIZE * 2, 1);
        const rotated = mat4Multiply(
            rotateXMat(Math.PI / 2),
            scaleM
        );
        const translated = mat4Identity();
        mat4Translate(translated, 0, ROOM_HEIGHT, 0);
        const finalModel = mat4Multiply(translated, rotated);

        drawQuad(renderer, program, projection, view, finalModel, ceilTex, {
            ...commonUniforms,
            uAmbient: 0.5,
        });
    }

    // 4 Walls
    const wallPositions = [
        { x: 0, z: -ROOM_SIZE, ry: 0 },          // back
        { x: 0, z: ROOM_SIZE, ry: Math.PI },      // front
        { x: -ROOM_SIZE, z: 0, ry: Math.PI / 2 }, // left
        { x: ROOM_SIZE, z: 0, ry: -Math.PI / 2 }, // right
    ];

    for (const wall of wallPositions) {
        const scaleM = mat4Identity();
        mat4Scale(scaleM, ROOM_SIZE * 2, ROOM_HEIGHT, 1);
        const rotY = mat4RotateY(wall.ry);
        const rotated = mat4Multiply(rotY, scaleM);
        const translated = mat4Identity();
        mat4Translate(translated, wall.x, ROOM_HEIGHT / 2, wall.z);
        const finalModel = mat4Multiply(translated, rotated);

        drawQuad(renderer, program, projection, view, finalModel, wallTex, commonUniforms);
    }
}

function drawBillboard(
    renderer: GLRenderer,
    projection: Float32Array,
    view: Float32Array,
    camState: FPSState,
    enemy: Enemy
) {
    const { spriteProgram, textures } = renderer;
    const tex = textures.get(enemy.type);
    if (!tex) return;

    // Billboard: always face camera
    const dx = camState.posX - enemy.x;
    const dz = camState.posZ - enemy.z;
    const angle = Math.atan2(dx, dz);

    const scaleM = mat4Identity();
    const spriteHeight = 1.8;
    const spriteWidth = 1.2;
    mat4Scale(scaleM, spriteWidth, spriteHeight, 1);

    const rotY = mat4RotateY(angle);
    const rotated = mat4Multiply(rotY, scaleM);

    const translated = mat4Identity();
    mat4Translate(translated, enemy.x, spriteHeight / 2, enemy.z);
    const finalModel = mat4Multiply(translated, rotated);

    drawQuad(renderer, spriteProgram, projection, view, finalModel, tex, {
        uFlash: enemy.hitFlash,
    });
}

function rotateXMat(angle: number): Float32Array {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    // prettier-ignore
    return new Float32Array([
        1, 0, 0, 0,
        0, c, -s, 0,
        0, s, c, 0,
        0, 0, 0, 1,
    ]);
}

// ── Raycasting for shooting ──

export function raycastCenter(scene: FPSScene): Enemy | null {
    const { state, enemies } = scene;

    const dirX = -Math.sin(state.yaw) * Math.cos(state.pitch);
    const dirY = Math.sin(state.pitch);
    const dirZ = -Math.cos(state.yaw) * Math.cos(state.pitch);

    let closestEnemy: Enemy | null = null;
    let closestDist = Infinity;

    for (const enemy of enemies) {
        if (!enemy.alive) continue;

        // Vector from camera to enemy
        const ex = enemy.x - state.posX;
        const ey = enemy.y - state.posY;
        const ez = enemy.z - state.posZ;

        // Project onto ray direction
        const t = ex * dirX + ey * dirY + ez * dirZ;
        if (t < 0.5 || t > 20) continue;

        // Distance from ray
        const px = state.posX + dirX * t - enemy.x;
        const py = state.posY + dirY * t - enemy.y;
        const pz = state.posZ + dirZ * t - enemy.z;
        const perpDist = Math.sqrt(px * px + py * py + pz * pz);

        // Hit radius (roughly sprite size)
        if (perpDist < 0.8 && t < closestDist) {
            closestDist = t;
            closestEnemy = enemy;
        }
    }

    return closestEnemy;
}

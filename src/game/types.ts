// ============================================================
// OKKULT CALLS — Type Definitions
// ============================================================

export type GameScreen = 'TITLE' | 'WORLD_MAP' | 'LOADOUT' | 'FPS_ACTION' | 'MISSION_COMPLETE';

export type ParanormalType = 'ghost' | 'werewolf' | 'demon';
export type DamageType = 'standard' | 'silver' | 'salt' | 'holy' | 'explosive' | 'stun';
export type ItemCategory = 'firearm' | 'holy' | 'detector';
export type AmmoType = 'standard' | 'silver' | 'salt-rock';
export type DetectorType = 'nightvision' | 'thermal' | 'emf';

export interface Item {
    id: string;
    name: string;
    category: ItemCategory;
    damageType: DamageType;
    damage: number;
    ammoMax: number;
    ammoCurrent: number;
    fireRate: number;     // shots per second
    description: string;
    ammoType?: AmmoType;
    detectorType?: DetectorType;
    aoe?: boolean;
}

export interface Enemy {
    id: string;
    name: string;
    type: ParanormalType;
    hp: number;
    maxHp: number;
    speed: number;
    damage: number;
    x: number;
    y: number;
    z: number;
    alive: boolean;
    hitFlash: number;   // remaining flash frames
}

export interface MissionNode {
    id: string;
    name: string;
    x: number;          // map position (0-1 normalized)
    y: number;
    difficulty: number; // 1-5
    reward: number;
    enemyCount: number;
    enemyTypes: ParanormalType[];
    description: string;
}

export interface Player {
    xp: number;
    level: number;
    bankBalance: number;
    maxHealth: number;
    health: number;
    primary: Item | null;
    secondary: Item | null;
    consumables: (Item | null)[];
    detector: Item | null;
}

export interface FPSState {
    posX: number;
    posY: number;
    posZ: number;
    yaw: number;
    pitch: number;
    moveForward: boolean;
    moveBack: boolean;
    moveLeft: boolean;
    moveRight: boolean;
    isFiring: boolean;
    fireCooldown: number;
}

export interface MissionResult {
    enemiesKilled: number;
    totalEnemies: number;
    xpEarned: number;
    cashEarned: number;
}

// Damage multiplier lookup
export const DAMAGE_MULTIPLIERS: Record<DamageType, Record<ParanormalType, number>> = {
    standard: { ghost: 0.3, werewolf: 0.5, demon: 0.5 },
    silver: { ghost: 0.5, werewolf: 2.5, demon: 1.0 },
    salt: { ghost: 2.5, werewolf: 0.5, demon: 1.0 },
    holy: { ghost: 2.0, werewolf: 1.0, demon: 2.5 },
    explosive: { ghost: 1.5, werewolf: 1.5, demon: 1.5 },
    stun: { ghost: 1.0, werewolf: 1.0, demon: 1.0 },
};

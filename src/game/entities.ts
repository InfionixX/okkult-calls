// ============================================================
// OKKULT CALLS — Entity Definitions (Items + Enemies)
// ============================================================

import type { Item, Enemy, ParanormalType, MissionNode } from './types';

// ── Item Database ──
export const ITEMS: Record<string, Item> = {
    pistol: {
        id: 'pistol', name: 'PISTOL', category: 'firearm',
        damageType: 'standard', damage: 15, ammoMax: 12, ammoCurrent: 12,
        fireRate: 3, description: 'Standard sidearm. Reliable but weak against paranormals.',
    },
    shotgun: {
        id: 'shotgun', name: 'SHOTGUN', category: 'firearm',
        damageType: 'standard', damage: 40, ammoMax: 6, ammoCurrent: 6,
        fireRate: 1.2, description: 'Devastating at close range. Load with special ammo for best results.',
    },
    silverPistol: {
        id: 'silverPistol', name: 'SILVER PISTOL', category: 'firearm',
        damageType: 'silver', damage: 20, ammoMax: 8, ammoCurrent: 8,
        fireRate: 2.5, description: 'Silver rounds. Extremely effective against lycanthropes.',
        ammoType: 'silver',
    },
    saltShotgun: {
        id: 'saltShotgun', name: 'SALT SHOTGUN', category: 'firearm',
        damageType: 'salt', damage: 35, ammoMax: 6, ammoCurrent: 6,
        fireRate: 1.2, description: 'Salt-rock shells. The bane of ghosts and spirits.',
        ammoType: 'salt-rock',
    },
    holyWater: {
        id: 'holyWater', name: 'HOLY WATER', category: 'holy',
        damageType: 'holy', damage: 30, ammoMax: 3, ammoCurrent: 3,
        fireRate: 1, description: 'Blessed water. AoE splash damage, devastating to demons.',
        aoe: true,
    },
    holyGrenade: {
        id: 'holyGrenade', name: 'HOLY HAND GRENADE', category: 'holy',
        damageType: 'explosive', damage: 80, ammoMax: 1, ammoCurrent: 1,
        fireRate: 0.5, description: 'The holiest of hand grenades. Massive AoE.',
        aoe: true,
    },
    bible: {
        id: 'bible', name: 'BIBLE', category: 'holy',
        damageType: 'stun', damage: 5, ammoMax: 5, ammoCurrent: 5,
        fireRate: 2, description: 'Read passages to stun paranormal entities.',
    },
    myrrh: {
        id: 'myrrh', name: 'MYRRH INCENSE', category: 'holy',
        damageType: 'holy', damage: 0, ammoMax: 1, ammoCurrent: 1,
        fireRate: 0, description: 'Burn to create a protective aura. Reduces incoming damage.',
    },
    nightVision: {
        id: 'nightVision', name: 'NIGHT VISION', category: 'detector',
        damageType: 'standard', damage: 0, ammoMax: 0, ammoCurrent: 0,
        fireRate: 0, description: 'Green shader overlay. See in the dark.',
        detectorType: 'nightvision',
    },
    thermal: {
        id: 'thermal', name: 'THERMAL SCOPE', category: 'detector',
        damageType: 'standard', damage: 0, ammoMax: 0, ammoCurrent: 0,
        fireRate: 0, description: 'Blue/Red heat signature overlay. Spot hidden entities.',
        detectorType: 'thermal',
    },
    emfReader: {
        id: 'emfReader', name: 'EMF READER', category: 'detector',
        damageType: 'standard', damage: 0, ammoMax: 0, ammoCurrent: 0,
        fireRate: 0, description: 'Proximity-based. Pitch increases near paranormal activity.',
        detectorType: 'emf',
    },
};

export function getAllItems(): Item[] {
    return Object.values(ITEMS);
}

export function getWeapons(): Item[] {
    return Object.values(ITEMS).filter(i => i.category === 'firearm');
}

export function getConsumables(): Item[] {
    return Object.values(ITEMS).filter(i => i.category === 'holy');
}

export function getDetectors(): Item[] {
    return Object.values(ITEMS).filter(i => i.category === 'detector');
}

// ── Enemy Templates ──
const ENEMY_TEMPLATES: Record<ParanormalType, Omit<Enemy, 'id' | 'x' | 'y' | 'z' | 'alive' | 'hitFlash'>> = {
    ghost: {
        name: 'PHANTOM', type: 'ghost',
        hp: 60, maxHp: 60, speed: 1.5, damage: 10,
    },
    werewolf: {
        name: 'LYCANTHROPE', type: 'werewolf',
        hp: 120, maxHp: 120, speed: 2.5, damage: 25,
    },
    demon: {
        name: 'DEMON', type: 'demon',
        hp: 100, maxHp: 100, speed: 1.8, damage: 20,
    },
};

export function spawnEnemy(type: ParanormalType, x: number, z: number, diffMultiplier: number = 1): Enemy {
    const template = ENEMY_TEMPLATES[type];
    return {
        ...template,
        id: `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        hp: Math.floor(template.hp * diffMultiplier),
        maxHp: Math.floor(template.maxHp * diffMultiplier),
        x,
        y: 1.0,
        z,
        alive: true,
        hitFlash: 0,
    };
}

// ── Mission Generation ──
const MISSION_NAMES = [
    'SECTOR 7-G', 'OLD CHAPEL', 'ABANDONED WARD', 'CRYPT ALPHA',
    'RADIO TOWER', 'SEWAGE WORKS', 'MANOR HOUSE', 'SUBWAY TUNNEL',
    'BELL TOWER', 'POWER STATION', 'DOCK WAREHOUSE', 'ASYLUM WING B',
];

const MISSION_DESCS = [
    'Reports of spectral activity. Investigate and neutralize all threats.',
    'Multiple EMF spikes detected. Extreme caution advised.',
    'Civilian disappearances reported. Clear the area of paranormal entities.',
    'High-energy readings detected. Prepare for heavy resistance.',
];

export function generateMissions(playerLevel: number): MissionNode[] {
    const count = Math.min(3 + Math.floor(playerLevel / 2), 8);
    const missions: MissionNode[] = [];

    for (let i = 0; i < count; i++) {
        const difficulty = Math.min(1 + Math.floor(Math.random() * playerLevel), 5);
        const enemyTypes: ParanormalType[] = [];
        const typePool: ParanormalType[] = ['ghost', 'werewolf', 'demon'];
        const numTypes = 1 + Math.floor(Math.random() * Math.min(difficulty, 3));
        for (let t = 0; t < numTypes; t++) {
            enemyTypes.push(typePool[Math.floor(Math.random() * typePool.length)]);
        }

        missions.push({
            id: `mission_${i}_${Date.now()}`,
            name: MISSION_NAMES[Math.floor(Math.random() * MISSION_NAMES.length)],
            x: 0.15 + Math.random() * 0.7,
            y: 0.15 + Math.random() * 0.7,
            difficulty,
            reward: difficulty * 200 + Math.floor(Math.random() * 300),
            enemyCount: difficulty + Math.floor(Math.random() * 3),
            enemyTypes,
            description: MISSION_DESCS[Math.floor(Math.random() * MISSION_DESCS.length)],
        });
    }

    return missions;
}

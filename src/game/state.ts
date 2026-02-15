// ============================================================
// OKKULT CALLS — Game State Manager
// ============================================================

import type { Player, MissionNode, MissionResult, FPSState, Item } from './types';
import { ITEMS } from './entities';
import { xpForLevel, getRewardMultiplier } from './progression';

export function createInitialPlayer(): Player {
    return {
        xp: 0,
        level: 1,
        bankBalance: 0,
        maxHealth: 100,
        health: 100,
        primary: { ...ITEMS.pistol },
        secondary: null,
        consumables: [{ ...ITEMS.holyWater }, null, null],
        detector: { ...ITEMS.emfReader },
    };
}

export function createFPSState(): FPSState {
    return {
        posX: 0,
        posY: 1.0,   // eye height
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
}

export function awardMissionRewards(
    player: Player,
    mission: MissionNode,
    enemiesKilled: number
): MissionResult {
    const multiplier = getRewardMultiplier(player.level);
    const baseXP = mission.difficulty * 50 * enemiesKilled;
    const xpEarned = Math.floor(baseXP * multiplier);
    const cashEarned = Math.floor(mission.reward * (enemiesKilled / Math.max(mission.enemyCount, 1)) * multiplier);

    player.xp += xpEarned;
    player.bankBalance += cashEarned;

    // Check level up
    while (player.xp >= xpForLevel(player.level + 1)) {
        player.level++;
        player.maxHealth += 10;
    }

    return {
        enemiesKilled,
        totalEnemies: mission.enemyCount,
        xpEarned,
        cashEarned,
    };
}

export function equipItem(player: Player, item: Item, slot: string): Player {
    const copy = { ...player };
    const itemCopy = { ...item, ammoCurrent: item.ammoMax };
    switch (slot) {
        case 'primary':
            copy.primary = itemCopy;
            break;
        case 'secondary':
            copy.secondary = itemCopy;
            break;
        case 'cons1':
            copy.consumables = [itemCopy, copy.consumables[1], copy.consumables[2]];
            break;
        case 'cons2':
            copy.consumables = [copy.consumables[0], itemCopy, copy.consumables[2]];
            break;
        case 'cons3':
            copy.consumables = [copy.consumables[0], copy.consumables[1], itemCopy];
            break;
        case 'detector':
            copy.detector = itemCopy;
            break;
    }
    return copy;
}

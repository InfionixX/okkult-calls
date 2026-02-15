// ============================================================
// OKKULT CALLS — Progression System
// ============================================================

/** XP required to reach a given level */
export function xpForLevel(level: number): number {
    // Quadratic curve: each level costs more
    return Math.floor(100 * level * level);
}

/** XP progress within current level as 0-1 */
export function xpProgress(currentXP: number, currentLevel: number): number {
    const currentReq = xpForLevel(currentLevel);
    const nextReq = xpForLevel(currentLevel + 1);
    const range = nextReq - currentReq;
    if (range <= 0) return 1;
    return Math.min(1, Math.max(0, (currentXP - currentReq) / range));
}

/** Reward multiplier based on player level */
export function getRewardMultiplier(level: number): number {
    return 1.0 + (level - 1) * 0.15;
}

/** How many mission nodes for a given level */
export function missionCountForLevel(level: number): number {
    return Math.min(3 + Math.floor(level / 2), 8);
}

/** Difficulty scaling factor for enemies */
export function difficultyMultiplier(missionDifficulty: number, playerLevel: number): number {
    return 1.0 + (missionDifficulty - 1) * 0.25 + (playerLevel - 1) * 0.1;
}

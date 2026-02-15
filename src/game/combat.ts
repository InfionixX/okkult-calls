// ============================================================
// OKKULT CALLS — Combat System
// Shooting, damage calculation, hit detection
// ============================================================

import type { Enemy, Item } from './types';
import { DAMAGE_MULTIPLIERS } from './types';
import type { FPSScene } from './fps-engine';
import { raycastCenter } from './fps-engine';
import { playGunshot, playHit, playEnemyDeath } from './audio';

export interface ShotResult {
    hit: boolean;
    enemy: Enemy | null;
    killed: boolean;
    damage: number;
}

export function shoot(scene: FPSScene, weapon: Item | null): ShotResult {
    const result: ShotResult = { hit: false, enemy: null, killed: false, damage: 0 };

    if (!weapon || weapon.ammoCurrent <= 0) return result;
    if (scene.state.fireCooldown > 0) return result;

    // Consume ammo
    weapon.ammoCurrent--;

    // Set fire cooldown
    scene.state.fireCooldown = 1.0 / weapon.fireRate;
    scene.state.isFiring = true;

    // Play gunshot
    playGunshot();

    // Raycast
    const target = raycastCenter(scene);
    if (target) {
        // Calculate damage
        const multiplier = DAMAGE_MULTIPLIERS[weapon.damageType]?.[target.type] ?? 1.0;
        const damage = Math.floor(weapon.damage * multiplier);

        target.hp -= damage;
        target.hitFlash = 1.0;
        result.hit = true;
        result.enemy = target;
        result.damage = damage;

        playHit();

        if (target.hp <= 0) {
            target.alive = false;
            result.killed = true;
            playEnemyDeath();
        }
    }

    return result;
}

export function allEnemiesDead(scene: FPSScene): boolean {
    return scene.enemies.every(e => !e.alive);
}

export function getAliveCount(scene: FPSScene): number {
    return scene.enemies.filter(e => e.alive).length;
}

export function getKillCount(scene: FPSScene): number {
    return scene.enemies.filter(e => !e.alive).length;
}

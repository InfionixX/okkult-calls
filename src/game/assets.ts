// ============================================================
// OKKULT CALLS — Procedural Pixel-Art Asset Generator
// ============================================================

/** Generate all textures and sprites procedurally via offscreen canvas */
export interface GameAssets {
    wallTexture: HTMLCanvasElement;
    floorTexture: HTMLCanvasElement;
    ceilingTexture: HTMLCanvasElement;
    gunHandCanvas: HTMLCanvasElement;
    gunFlashCanvas: HTMLCanvasElement;
    ghostSprite: HTMLCanvasElement;
    werewolfSprite: HTMLCanvasElement;
    demonSprite: HTMLCanvasElement;
}

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    return [c, ctx];
}

function drawBrickWall(): HTMLCanvasElement {
    const [c, ctx] = createCanvas(64, 64);
    // Base
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(0, 0, 64, 64);
    // Bricks
    const colors = ['#6b4423', '#7a5033', '#5c3d1e', '#8a6040'];
    for (let row = 0; row < 8; row++) {
        const offset = (row % 2) * 4;
        for (let col = 0; col < 8; col++) {
            ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
            const x = col * 8 + offset;
            const y = row * 8;
            ctx.fillRect(x, y, 7, 7);
            // mortar lines
            ctx.fillStyle = '#3a2510';
            ctx.fillRect(x + 7, y, 1, 8);
            ctx.fillRect(x, y + 7, 8, 1);
        }
    }
    // noise
    for (let i = 0; i < 80; i++) {
        const x = Math.random() * 64 | 0;
        const y = Math.random() * 64 | 0;
        ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.3})`;
        ctx.fillRect(x, y, 1, 1);
    }
    return c;
}

function drawStoneFloor(): HTMLCanvasElement {
    const [c, ctx] = createCanvas(64, 64);
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, 0, 64, 64);
    // Stone tiles
    const tileColors = ['#333333', '#2e2e2e', '#383838', '#252525'];
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            ctx.fillStyle = tileColors[Math.floor(Math.random() * tileColors.length)];
            ctx.fillRect(col * 16 + 1, row * 16 + 1, 14, 14);
        }
    }
    // Cracks
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 64, Math.random() * 64);
        ctx.lineTo(Math.random() * 64, Math.random() * 64);
        ctx.stroke();
    }
    return c;
}

function drawCeiling(): HTMLCanvasElement {
    const [c, ctx] = createCanvas(64, 64);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, 64, 64);
    // Panels
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            ctx.fillStyle = `rgb(${20 + Math.random() * 10 | 0}, ${20 + Math.random() * 10 | 0}, ${20 + Math.random() * 10 | 0})`;
            ctx.fillRect(col * 16 + 1, row * 16 + 1, 14, 14);
        }
    }
    return c;
}

function drawGunHand(): HTMLCanvasElement {
    const [c, ctx] = createCanvas(128, 128);

    // Arm
    ctx.fillStyle = '#d4a574';
    ctx.fillRect(50, 60, 30, 68);
    ctx.fillStyle = '#c49564';
    ctx.fillRect(52, 60, 26, 66);

    // Sleeve
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(46, 100, 38, 28);
    ctx.fillStyle = '#333';
    ctx.fillRect(48, 102, 34, 24);

    // Gun body
    ctx.fillStyle = '#444';
    ctx.fillRect(40, 40, 50, 24);
    ctx.fillStyle = '#555';
    ctx.fillRect(42, 42, 46, 20);

    // Barrel
    ctx.fillStyle = '#333';
    ctx.fillRect(85, 44, 30, 12);
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(87, 46, 26, 8);

    // Barrel hole
    ctx.fillStyle = '#111';
    ctx.fillRect(112, 47, 4, 6);

    // Grip
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(50, 62, 18, 30);
    ctx.fillStyle = '#4a3a2a';
    ctx.fillRect(52, 64, 14, 26);

    // Trigger guard
    ctx.fillStyle = '#444';
    ctx.fillRect(62, 64, 16, 3);
    ctx.fillRect(62, 64, 3, 14);
    ctx.fillRect(62, 75, 16, 3);

    // Trigger
    ctx.fillStyle = '#666';
    ctx.fillRect(70, 67, 3, 8);

    // Hand gripping
    ctx.fillStyle = '#d4a574';
    ctx.fillRect(48, 56, 6, 16);
    ctx.fillRect(66, 56, 8, 12);

    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(42, 42, 46, 4);
    ctx.fillRect(87, 46, 26, 2);

    return c;
}

function drawGunFlash(): HTMLCanvasElement {
    const [c, ctx] = createCanvas(64, 64);
    // Muzzle flash starburst
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.lineTo(36, 24);
    ctx.lineTo(64, 32);
    ctx.lineTo(36, 40);
    ctx.lineTo(32, 64);
    ctx.lineTo(28, 40);
    ctx.lineTo(0, 32);
    ctx.lineTo(28, 24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(32, 32, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffaa00';
    ctx.beginPath();
    ctx.arc(32, 32, 16, 0, Math.PI * 2);
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.globalAlpha = 1;

    return c;
}

function drawGhost(): HTMLCanvasElement {
    const [c, ctx] = createCanvas(32, 48);

    // Body glow
    ctx.fillStyle = 'rgba(150, 200, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(16, 20, 16, 0, Math.PI * 2);
    ctx.fill();

    // Main body
    ctx.fillStyle = '#c8ddf0';
    ctx.beginPath();
    ctx.arc(16, 16, 12, Math.PI, 0);
    ctx.lineTo(28, 40);
    // Wavy bottom
    ctx.quadraticCurveTo(24, 36, 22, 42);
    ctx.quadraticCurveTo(19, 36, 16, 44);
    ctx.quadraticCurveTo(13, 36, 10, 42);
    ctx.quadraticCurveTo(8, 36, 4, 40);
    ctx.lineTo(4, 16);
    ctx.closePath();
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#111';
    ctx.fillRect(10, 16, 4, 5);
    ctx.fillRect(18, 16, 4, 5);

    // Eye glow
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(11, 17, 2, 3);
    ctx.fillRect(19, 17, 2, 3);

    // Mouth
    ctx.fillStyle = '#334';
    ctx.fillRect(13, 24, 6, 3);

    return c;
}

function drawWerewolf(): HTMLCanvasElement {
    const [c, ctx] = createCanvas(32, 48);

    // Body
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(8, 8, 16, 32);
    ctx.fillStyle = '#6b5040';
    ctx.fillRect(10, 10, 12, 28);

    // Head
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(10, 2, 12, 12);
    // Ears
    ctx.fillStyle = '#4a3020';
    ctx.fillRect(8, 0, 4, 6);
    ctx.fillRect(20, 0, 4, 6);

    // Eyes
    ctx.fillStyle = '#ffaa00';
    ctx.fillRect(12, 6, 3, 3);
    ctx.fillRect(18, 6, 3, 3);
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(13, 7, 1, 1);
    ctx.fillRect(19, 7, 1, 1);

    // Snout
    ctx.fillStyle = '#6b5040';
    ctx.fillRect(13, 10, 6, 4);
    ctx.fillStyle = '#111';
    ctx.fillRect(15, 11, 2, 1);

    // Fangs
    ctx.fillStyle = '#fff';
    ctx.fillRect(14, 13, 1, 2);
    ctx.fillRect(17, 13, 1, 2);

    // claws/arms
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(4, 16, 6, 18);
    ctx.fillRect(22, 16, 6, 18);
    ctx.fillStyle = '#ddd';
    ctx.fillRect(4, 32, 2, 3);
    ctx.fillRect(26, 32, 2, 3);

    // Legs
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(10, 38, 5, 10);
    ctx.fillRect(17, 38, 5, 10);

    return c;
}

function drawDemon(): HTMLCanvasElement {
    const [c, ctx] = createCanvas(32, 48);

    // Body
    ctx.fillStyle = '#8b1a1a';
    ctx.fillRect(8, 12, 16, 28);
    ctx.fillStyle = '#a02020';
    ctx.fillRect(10, 14, 12, 24);

    // Head
    ctx.fillStyle = '#8b1a1a';
    ctx.fillRect(10, 4, 12, 12);
    // Horns
    ctx.fillStyle = '#333';
    ctx.fillRect(8, 0, 3, 8);
    ctx.fillRect(21, 0, 3, 8);
    ctx.fillStyle = '#555';
    ctx.fillRect(9, 1, 1, 6);
    ctx.fillRect(22, 1, 1, 6);

    // Eyes
    ctx.fillStyle = '#ff0';
    ctx.fillRect(12, 8, 3, 3);
    ctx.fillRect(18, 8, 3, 3);
    ctx.fillStyle = '#f00';
    ctx.fillRect(13, 9, 1, 1);
    ctx.fillRect(19, 9, 1, 1);

    // Mouth
    ctx.fillStyle = '#300';
    ctx.fillRect(13, 13, 6, 2);
    ctx.fillStyle = '#ff4400';
    ctx.fillRect(14, 13, 1, 1);
    ctx.fillRect(17, 13, 1, 1);

    // Wings (simplified)
    ctx.fillStyle = 'rgba(100, 10, 10, 0.6)';
    ctx.fillRect(0, 14, 10, 20);
    ctx.fillRect(22, 14, 10, 20);
    ctx.fillStyle = 'rgba(120, 20, 20, 0.4)';
    ctx.fillRect(2, 16, 6, 16);
    ctx.fillRect(24, 16, 6, 16);

    // Legs
    ctx.fillStyle = '#8b1a1a';
    ctx.fillRect(10, 38, 5, 10);
    ctx.fillRect(17, 38, 5, 10);
    // Hooves
    ctx.fillStyle = '#333';
    ctx.fillRect(10, 46, 5, 2);
    ctx.fillRect(17, 46, 5, 2);

    return c;
}

let _assets: GameAssets | null = null;

export function generateAssets(): GameAssets {
    if (_assets) return _assets;
    _assets = {
        wallTexture: drawBrickWall(),
        floorTexture: drawStoneFloor(),
        ceilingTexture: drawCeiling(),
        gunHandCanvas: drawGunHand(),
        gunFlashCanvas: drawGunFlash(),
        ghostSprite: drawGhost(),
        werewolfSprite: drawWerewolf(),
        demonSprite: drawDemon(),
    };
    return _assets;
}

export function getSpriteForType(type: string, assets: GameAssets): HTMLCanvasElement {
    switch (type) {
        case 'ghost': return assets.ghostSprite;
        case 'werewolf': return assets.werewolfSprite;
        case 'demon': return assets.demonSprite;
        default: return assets.ghostSprite;
    }
}

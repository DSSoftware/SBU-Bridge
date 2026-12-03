const path = require('path');
const fs = require('fs');
const Canvas = require('@napi-rs/canvas');

const FONT_DIR = path.join(__dirname, 'Fonts');
Canvas.GlobalFonts.registerFromPath(path.join(FONT_DIR, 'MinecraftRegular-Bmg3.ttf'), 'Minecraft');
Canvas.GlobalFonts.registerFromPath(path.join(FONT_DIR, 'unifont.ttf'), 'MinecraftUnicode');

const TEXTURE_DIR = path.join(__dirname, '..', '..', 'assets', 'furfsky');
const TEXTURE_SET = 'hotm';

const GUI_SCALE = 4;
const SLOT = 18 * GUI_SCALE;
const ICON = 32 * GUI_SCALE;
const OVERHANG = (ICON - SLOT) / 2;
const PAD = 16;
const LINE = 28;
const COLUMNS = 7;

const COLOURS = {
    0: '#000000',
    1: '#0000AA',
    2: '#00AA00',
    3: '#00AAAA',
    4: '#AA0000',
    5: '#AA00AA',
    6: '#FFAA00',
    7: '#AAAAAA',
    8: '#555555',
    9: '#5555FF',
    a: '#55FF55',
    b: '#55FFFF',
    c: '#FF5555',
    d: '#FF55FF',
    e: '#FFFF55',
    f: '#FFFFFF'
};
const LEVEL_WORDS = ['locked', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

const textureCache = new Map();
async function loadTexture(set, name) {
    const key = `${set}/${name}`;
    if (!textureCache.has(key)) {
        const file = path.join(TEXTURE_DIR, set, `${name}.png`);
        textureCache.set(key, fs.existsSync(file) ? await Canvas.loadImage(file) : null);
    }
    return textureCache.get(key);
}

const POWDER_PALETTES = {
    mithril: { '#ffffff': [0x53, 0xe8, 0x9f], '#979797': [0x32, 0x6e, 0x6c] },
    gemstone: { '#ffffff': [0xff, 0x00, 0xe9], '#979797': [0x90, 0x0d, 0x85] },
    glacite: { '#ffffff': [0x40, 0xe6, 0xff], '#979797': [0x10, 0x83, 0x94] },
    forest: { '#ffffff': [0x3f, 0xa3, 0x4d], '#979797': [0x1c, 0x52, 0x26] },
    desert: { '#ffffff': [0xf2, 0xc9, 0x4c], '#979797': [0x9a, 0x7a, 0x1e] }
};

const recolourCache = new Map();
function recolour(texture, cacheKey, powder) {
    const palette = POWDER_PALETTES[powder];
    if (!palette) return texture;

    const key = `${cacheKey}/${powder}`;
    if (!recolourCache.has(key)) {
        const canvas = Canvas.createCanvas(texture.width, texture.height);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(texture, 0, 0);
        const image = ctx.getImageData(0, 0, texture.width, texture.height);
        const px = image.data;
        for (let i = 0; i < px.length; i += 4) {
            const hex = `#${[px[i], px[i + 1], px[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
            const colour = palette[hex];
            if (colour && px[i + 3] > 0) [px[i], px[i + 1], px[i + 2]] = colour;
        }
        ctx.putImageData(image, 0, 0);
        recolourCache.set(key, canvas);
    }
    return recolourCache.get(key);
}

const POWDER_IN_NAME = /(mithril|gemstone|glacite)/;
function rowPowder(map, tier) {
    const counts = {};
    for (let column = 1; column <= COLUMNS; column++) {
        const powder = POWDER_IN_NAME.exec(map?.[`${tier}_${column}_unlocked`] ?? '')?.[1];
        if (powder) counts[powder] = (counts[powder] ?? 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

function pipeShape(slots, tier, column) {
    const has = (t, c) => slots.some((perk) => perk.tier === t && perk.column === c);
    const left = has(tier, column - 1);
    const right = has(tier, column + 1);
    const up = has(tier + 1, column);
    const down = has(tier - 1, column);

    if (left && right && up && down) return 'four_fork';
    if (left && right && down) return 'three_fork';
    if (left || right) {
        if (left && right) return 'horizontal';
        return left ? 'horizontal_end_right' : 'horizontal_end_left';
    }
    return 'vertical';
}

function slotMap(set) {
    const file = path.join(TEXTURE_DIR, set, 'slots.json');
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
}

function drawText(ctx, text, x, y, size = 24) {
    let width = 0;
    let colour = COLOURS.f;
    for (const [index, part] of text.split('§').entries()) {
        const code = index === 0 ? null : part[0]?.toLowerCase();
        if (code && COLOURS[code]) colour = COLOURS[code];
        const content = index === 0 ? part : part.slice(1);
        if (content.length === 0) continue;
        ctx.font = `${size}px Minecraft, MinecraftUnicode`;
        ctx.fillStyle = '#131313';
        ctx.fillText(content, x + width + 2, y + 2);
        ctx.fillStyle = colour;
        ctx.fillText(content, x + width, y);
        width += ctx.measureText(content).width;
    }
    return width;
}

function measureText(ctx, text, size = 24) {
    ctx.font = `${size}px Minecraft, MinecraftUnicode`;
    return ctx.measureText(text.replace(/§[0-9a-fk-or]/gi, '')).width;
}

function slotState(slot, tree) {
    if (slot.isCore) return LEVEL_WORDS[Math.min(slot.level, 10)] ?? 'locked';
    if (slot.tier > tree.tier || slot.level === 0) return 'locked';
    if (!slot.enabled) return 'disabled';
    return slot.level >= slot.maxLevel ? 'maxed' : 'unlocked';
}

function drawFallbackNode(ctx, x, y, state, isCore) {
    const fill = { locked: '#2a2a2a', disabled: '#7a1f1f', unlocked: '#b8a82a', maxed: '#3fbf3f' }[state] ?? '#3fbf3f';
    ctx.fillStyle = fill;
    ctx.strokeStyle = isCore ? '#ff55ff' : '#111111';
    ctx.lineWidth = isCore ? 4 : 3;
    ctx.beginPath();
    ctx.arc(x + SLOT / 2, y + SLOT / 2, SLOT / 2 - 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
}

async function hotmTexture(map, slot, state, tier, column) {
    const key = `${tier}_${column + 1}`;
    const lookupState = state === 'maxed' && map?.[`${key}_unlocked`] ? 'unlocked' : state;
    const name = map?.[`${key}_${lookupState}`] ?? map?.[`${key}_maxed`] ?? map?.[`${key}_locked`];
    const texture = name ? await loadTexture(TEXTURE_SET, name) : null;
    if (!texture) return null;

    if (slot.isCore) return recolour(texture, name, 'gemstone');

    if (state === 'maxed' && lookupState === 'maxed') {
        const powder =
            rowPowder(map, tier) ??
            rowPowder(map, tier - 1) ??
            rowPowder(map, tier + 1) ??
            slot.currency?.toLowerCase();
        return recolour(texture, name, powder);
    }

    return texture;
}

async function hotfTexture(map, tree, slot, state, tier, column) {
    const whispers = tier <= 3 ? 'forest' : 'desert';
    const look = state === 'locked' || state === 'disabled' ? state : 'maxed';

    let name;
    if (slot.isCore) {
        name = slot.level > 0 ? `${TEXTURE_SET}_core_ten` : `${TEXTURE_SET}_core_locked`;
    } else if ((slot.ability || tier === 1) && map?.[`${tier}_${column + 1}_${look}`]) {
        name = map[`${tier}_${column + 1}_${look}`];
    } else {
        const shape = pipeShape(tree.slots, tier, column);
        name = shape.startsWith('horizontal_end_')
            ? `${TEXTURE_SET}_horizontal_${look}_${shape.replace('horizontal_end_', '')}`
            : `${TEXTURE_SET}_${shape}_${look}`;
    }

    let texture = await loadTexture(TEXTURE_SET, name);
    if (!texture) return null;

    if (tier === 1 && !slot.isCore) {
        texture = withAxeSymbol(texture, name);
    }

    if (look === 'maxed' || (slot.isCore && slot.level > 0)) {
        return recolour(texture, `${name}${tier === 1 ? '_axe' : ''}`, whispers);
    }
    return texture;
}

const AXE_SYMBOL = ['..FF..D.', '.FFF.D..', '.FFFD...', '..FD....', '..D.....', '.D......'];
const SYMBOL_X = 13;
const SYMBOL_Y = 13;
const NODE_BACKGROUND = [0x2c, 0x2c, 0x2c];
const NODE_FRAME = new Set(['#2c2c2c', '#3f3f3f', '#5a5a5a', '#070404']);

const axeCache = new Map();
function withAxeSymbol(texture, cacheKey) {
    if (!axeCache.has(cacheKey)) {
        const canvas = Canvas.createCanvas(texture.width, texture.height);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(texture, 0, 0);
        const image = ctx.getImageData(0, 0, texture.width, texture.height);
        const px = image.data;
        const at = (x, y) => (y * texture.width + x) * 4;

        const shades = new Map();
        for (let y = SYMBOL_Y; y < SYMBOL_Y + AXE_SYMBOL.length; y++) {
            for (let x = SYMBOL_X; x < SYMBOL_X + 8; x++) {
                const i = at(x, y);
                const rgb = [px[i], px[i + 1], px[i + 2]];
                const hex = `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
                if (px[i + 3] > 0 && !NODE_FRAME.has(hex)) shades.set(hex, rgb);
            }
        }
        const [light, dark] = [...shades.values()].sort((a, b) => b[0] + b[1] + b[2] - (a[0] + a[1] + a[2]));

        if (light) {
            AXE_SYMBOL.forEach((row, dy) =>
                [...row].forEach((cell, dx) => {
                    const i = at(SYMBOL_X + dx, SYMBOL_Y + dy);
                    const colour = cell === 'F' ? light : cell === 'D' ? (dark ?? light) : NODE_BACKGROUND;
                    [px[i], px[i + 1], px[i + 2], px[i + 3]] = [...colour, 255];
                })
            );
            ctx.putImageData(image, 0, 0);
        }
        axeCache.set(cacheKey, canvas);
    }
    return axeCache.get(cacheKey);
}

async function renderHeartTree(tree, header) {
    const map = slotMap(TEXTURE_SET);

    const measure = Canvas.createCanvas(1, 1).getContext('2d');
    const textWidth = Math.max(...header.map((line) => measureText(measure, line)));
    const gridWidth = COLUMNS * SLOT;
    const gridHeight = tree.maxTier * SLOT;
    const width = Math.ceil(Math.max(textWidth, gridWidth + OVERHANG * 2)) + PAD * 2;
    const headerHeight = header.length * LINE + PAD;
    const height = headerHeight + gridHeight + OVERHANG * 2 + PAD * 2;

    const canvas = Canvas.createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = '#100110';
    ctx.fillRect(0, 0, width, height);

    header.forEach((line, index) => drawText(ctx, line, PAD, PAD + 20 + index * LINE));

    const gridX = PAD + OVERHANG;
    const gridY = headerHeight + PAD + OVERHANG;

    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(gridX - OVERHANG / 2, gridY - OVERHANG / 2, gridWidth + OVERHANG, gridHeight + OVERHANG);

    const labels = [];

    for (let row = 0; row < tree.maxTier; row++) {
        const tier = tree.maxTier - row;
        const y = gridY + row * SLOT;

        for (let column = 0; column < COLUMNS; column++) {
            const x = gridX + column * SLOT;
            const slot = tree.slots.find((perk) => perk.tier === tier && perk.column === column);
            if (!slot) continue;

            const state = slotState(slot, tree);
            const texture =
                tree.type === 'hotm'
                    ? await hotmTexture(map, slot, state, tier, column)
                    : await hotfTexture(map, tree, slot, state, tier, column);

            if (texture) {
                ctx.drawImage(texture, x - OVERHANG, y - OVERHANG, ICON, ICON);
            } else {
                drawFallbackNode(ctx, x, y, state, slot.isCore);
            }

            if (slot.level > 0 && slot.maxLevel > 1) {
                labels.push({ x, y, level: slot.level, maxed: slot.level >= slot.maxLevel });
            }
        }
    }

    ctx.font = '24px Minecraft, MinecraftUnicode';
    for (const { x, y, level, maxed } of labels) {
        const label = String(level);
        const labelX = x + SLOT - ctx.measureText(label).width - 2;
        const labelY = y + SLOT - 2;
        ctx.fillStyle = '#3f3f3f';
        ctx.fillText(label, labelX + 2, labelY + 2);
        ctx.fillStyle = maxed ? '#55FF55' : '#FFFFFF';
        ctx.fillText(label, labelX, labelY);
    }

    return canvas.toBuffer('image/png');
}

module.exports = { renderHeartTree };

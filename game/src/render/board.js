// The board: the 12x8 glass field, its terrain drawn tile by tile, and the
// frame that holds it. Pure drawing; it reads the battle and writes pixels.

import { BOARD, COLS, ROWS, TILE, PALETTE, FONT } from '../config.js';
import { terrainAt } from '../terrain.js';

function tileOrigin(x, y) {
  return { px: BOARD.x + x * TILE, py: BOARD.y + y * TILE };
}

function drawFloor(ctx, x, y, t) {
  const { px, py } = tileOrigin(x, y);
  ctx.fillStyle = (x + y) % 2 === 0 ? t.color : shade(t.color, -12);
  ctx.fillRect(px, py, TILE, TILE);
  ctx.strokeStyle = t.edge;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
  ctx.globalAlpha = 1;
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r}, ${g}, ${b})`;
}

function drawGlass(ctx, x, y) {
  const { px, py } = tileOrigin(x, y);
  ctx.save();
  ctx.strokeStyle = '#5c7d8c';
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    const ox = 12 + i * 18 + ((x * 7 + y * 3) % 5);
    ctx.beginPath();
    ctx.moveTo(px + ox, py + TILE - 8);
    ctx.lineTo(px + ox + 14, py + 8);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#8fb0bd';
  ctx.beginPath();
  ctx.moveTo(px + 40, py + 14);
  ctx.lineTo(px + 48, py + 26);
  ctx.lineTo(px + 36, py + 24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAsh(ctx, x, y) {
  const { px, py } = tileOrigin(x, y);
  ctx.save();
  ctx.fillStyle = '#4a4038';
  for (let i = 0; i < 7; i += 1) {
    const ox = (x * 31 + y * 17 + i * 13) % 56;
    const oy = (x * 11 + y * 29 + i * 7) % 56;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(px + 4 + ox, py + 4 + oy, 3, 2);
  }
  ctx.restore();
}

function drawVent(ctx, x, y) {
  const { px, py } = tileOrigin(x, y);
  const cx = px + TILE / 2;
  const cy = py + TILE / 2;
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
  glow.addColorStop(0, 'rgba(232, 120, 60, 0.55)');
  glow.addColorStop(1, 'rgba(232, 120, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(px, py, TILE, TILE);
  ctx.strokeStyle = '#8a4630';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(px + 14 + i * 14, py + 50);
    ctx.lineTo(px + 20 + i * 14, py + 30);
    ctx.lineTo(px + 12 + i * 14, py + 16);
    ctx.stroke();
  }
}

function drawLamp(ctx, x, y, t) {
  const { px, py } = tileOrigin(x, y);
  const cx = px + TILE / 2;
  const cy = py + TILE / 2;
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 30);
  glow.addColorStop(0, 'rgba(242, 212, 121, 0.5)');
  glow.addColorStop(1, 'rgba(242, 212, 121, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(px, py, TILE, TILE);
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#f2d479';
  ctx.fill();
}

function drawPillar(ctx, x, y) {
  const { px, py } = tileOrigin(x, y);
  ctx.save();
  ctx.fillStyle = '#141a24';
  ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
  ctx.strokeStyle = '#3a4a63';
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 4.5, py + 4.5, TILE - 9, TILE - 9);
  ctx.fillStyle = '#1d2634';
  ctx.fillRect(px + 10, py + 10, TILE - 20, TILE - 20);
  ctx.strokeStyle = '#26344a';
  ctx.beginPath();
  ctx.moveTo(px + 10, py + TILE / 2);
  ctx.lineTo(px + TILE - 10, py + TILE / 2);
  ctx.stroke();
  ctx.restore();
}

export function drawBoard(ctx, battle) {
  ctx.save();
  ctx.fillStyle = PALETTE.board;
  ctx.fillRect(BOARD.x, BOARD.y, BOARD.w, BOARD.h);
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const t = terrainAt(battle, x, y);
      drawFloor(ctx, x, y, t);
      if (t.id === 'glass') drawGlass(ctx, x, y);
      else if (t.id === 'ash') drawAsh(ctx, x, y);
      else if (t.id === 'vent') drawVent(ctx, x, y);
      else if (t.id === 'lamp') drawLamp(ctx, x, y, t);
    }
  }
  // Pillars last, so they stand over the floor.
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (terrainAt(battle, x, y).id === 'pillar') drawPillar(ctx, x, y);
    }
  }
  ctx.strokeStyle = '#2c3a4e';
  ctx.lineWidth = 2;
  ctx.strokeRect(BOARD.x - 1, BOARD.y - 1, BOARD.w + 2, BOARD.h + 2);
  // A soft vignette so the field sits in the frame instead of floating on it.
  const vg = ctx.createRadialGradient(
    BOARD.x + BOARD.w / 2, BOARD.y + BOARD.h / 2, BOARD.h * 0.45,
    BOARD.x + BOARD.w / 2, BOARD.y + BOARD.h / 2, BOARD.w * 0.78,
  );
  vg.addColorStop(0, 'rgba(7, 10, 16, 0)');
  vg.addColorStop(1, 'rgba(7, 10, 16, 0.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(BOARD.x, BOARD.y, BOARD.w, BOARD.h);
  ctx.restore();
}

export function tileAtPixel(mx, my) {
  if (mx < BOARD.x || my < BOARD.y) return null;
  const x = Math.floor((mx - BOARD.x) / TILE);
  const y = Math.floor((my - BOARD.y) / TILE);
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  return { x, y };
}

export function tileCenter(x, y) {
  return { x: BOARD.x + x * TILE + TILE / 2, y: BOARD.y + y * TILE + TILE / 2 };
}

export function drawTerrainLegend(ctx, battle, x, y) {
  const items = [
    ['=', 'Shard glass: +cover'],
    ['^', 'Cinder vent: burn'],
    ['o', 'Lamp pool: mend'],
    ['#', 'Pillar: blocks sight'],
  ];
  ctx.save();
  ctx.font = FONT.tiny;
  items.forEach(([ch, label], i) => {
    ctx.fillStyle = '#8f97a5';
    ctx.fillText(`${ch}  ${label}`, x, y + i * 14);
  });
  ctx.restore();
}

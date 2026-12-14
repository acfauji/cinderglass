// Overlays: the move field, the ability's range, the aimed tile and the selected
// unit's ring. Drawn over the board but under the units, always translucent so
// the grid stays readable.

import { BOARD, TILE, PALETTE } from '../config.js';
import { within, manhattan } from '../grid.js';

function tintTile(ctx, x, y, color, edge) {
  const px = BOARD.x + x * TILE;
  const py = BOARD.y + y * TILE;
  ctx.fillStyle = color;
  ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 2.5, py + 2.5, TILE - 5, TILE - 5);
  }
}

export function drawAimLine(ctx, unit, tile) {
  if (!unit || !tile) return;
  const ax = BOARD.x + unit.x * TILE + TILE / 2;
  const ay = BOARD.y + unit.y * TILE + TILE / 2;
  const bx = BOARD.x + tile.x * TILE + TILE / 2;
  const by = BOARD.y + tile.y * TILE + TILE / 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(242, 212, 121, 0.9)';
  ctx.setLineDash([6, 4]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.restore();
}

export function drawMoveField(ctx, tiles) {
  for (const k of tiles.keys()) {
    const [x, y] = k.split(',').map(Number);
    tintTile(ctx, x, y, PALETTE.moveTile, 'rgba(111, 211, 199, 0.65)');
    dot(ctx, x, y, 'rgba(160, 240, 228, 0.9)', 3.2);
  }
}

function dot(ctx, x, y, color, r) {
  const px = BOARD.x + x * TILE + TILE / 2;
  const py = BOARD.y + y * TILE + TILE / 2;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(px, py - r);
  ctx.lineTo(px + r, py);
  ctx.lineTo(px, py + r);
  ctx.lineTo(px - r, py);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawAbilityRange(ctx, battle, unit, ability) {
  if (!unit || !ability) return;
  const range = ability.range ?? 1;
  ctx.save();
  ctx.strokeStyle = 'rgba(224, 96, 79, 0.85)';
  ctx.fillStyle = 'rgba(224, 96, 79, 0.95)';
  ctx.lineWidth = 2;
  for (const p of within(unit, range)) {
    if (p.x === unit.x && p.y === unit.y) continue;
    const px = BOARD.x + p.x * TILE;
    const py = BOARD.y + p.y * TILE;
    ctx.strokeRect(px + 4.5, py + 4.5, TILE - 9, TILE - 9);
    ctx.beginPath();
    ctx.moveTo(px + TILE - 10, py + 10);
    ctx.lineTo(px + TILE - 10, py + 22);
    ctx.lineTo(px + TILE - 22, py + 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawAim(ctx, tile) {
  if (!tile) return;
  tintTile(ctx, tile.x, tile.y, PALETTE.aimTile, PALETTE.select);
}

export function drawSelectedRing(ctx, unit) {
  if (!unit) return;
  const px = BOARD.x + unit.x * TILE;
  const py = BOARD.y + unit.y * TILE;
  ctx.save();
  ctx.strokeStyle = PALETTE.select;
  ctx.lineWidth = 3;
  const c = 14;
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const ox = px + sx * TILE;
    const oy = py + sy * TILE;
    ctx.beginPath();
    ctx.moveTo(ox + (sx ? -c : c), oy);
    ctx.lineTo(ox, oy);
    ctx.lineTo(ox, oy + (sy ? -c : c));
    ctx.stroke();
  }
  // a chevron over the selected unit
  const cx = px + TILE / 2;
  ctx.fillStyle = PALETTE.select;
  ctx.beginPath();
  ctx.moveTo(cx, py - 2);
  ctx.lineTo(cx - 9, py - 15);
  ctx.lineTo(cx + 9, py - 15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawThreatLines(ctx, battle, unit) {
  if (!unit) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 105, 76, 0.35)';
  ctx.setLineDash([3, 5]);
  ctx.lineWidth = 1;
  for (const foe of battle.units.filter((u) => u.alive && u.side !== unit.side && manhattan(u, unit) <= (u.range ?? 1))) {
    const ax = BOARD.x + unit.x * TILE + TILE / 2;
    const ay = BOARD.y + unit.y * TILE + TILE / 2;
    const bx = BOARD.x + foe.x * TILE + TILE / 2;
    const by = BOARD.y + foe.y * TILE + TILE / 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
  ctx.restore();
}

// The boss's threat halo: every tile the Choir Mother's wail reaches, hatched
// so it reads as danger without hiding the ground under it.
export function drawThreatHalo(ctx, battle) {
  const boss = battle.units.find((u) => u.alive && u.cls === 'mother');
  if (!boss) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(224, 96, 79, 0.7)';
  ctx.lineWidth = 1.6;
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 12; x += 1) {
      const d = Math.abs(x - boss.x) + Math.abs(y - boss.y);
      if (d === 0 || d > 2) continue;
      const px = BOARD.x + x * TILE;
      const py = BOARD.y + y * TILE;
      ctx.beginPath();
      ctx.moveTo(px + 6, py + TILE - 6);
      ctx.lineTo(px + TILE - 6, py + 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px + 6, py + TILE / 2);
      ctx.lineTo(px + TILE / 2, py + 6);
      ctx.stroke();
    }
  }
  ctx.restore();
}

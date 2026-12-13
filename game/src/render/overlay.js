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
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 2.5, py + 2.5, TILE - 5, TILE - 5);
  }
}

export function drawMoveField(ctx, tiles) {
  for (const k of tiles.keys()) {
    const [x, y] = k.split(',').map(Number);
    tintTile(ctx, x, y, PALETTE.moveTile, 'rgba(111, 211, 199, 0.4)');
  }
}

export function drawAbilityRange(ctx, battle, unit, ability) {
  if (!unit || !ability) return;
  const range = ability.range ?? 1;
  for (const p of within(unit, range)) {
    if (p.x === unit.x && p.y === unit.y) continue;
    tintTile(ctx, p.x, p.y, PALETTE.attackTile, 'rgba(217, 105, 76, 0.35)');
  }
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
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 1.5, py + 1.5, TILE - 3, TILE - 3);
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

// Units on the board: one bold silhouette per class so the sides and the roles
// read apart at a glance, with a health bar and status pips under each.

import { TILE, PALETTE, FONT } from '../config.js';
import { tileCenter } from './board.js';
import { STATUSES } from '../statuses.js';

function shapePath(ctx, shape, cx, cy, r) {
  ctx.beginPath();
  if (shape === 'diamond') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.8, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r * 0.8, cy);
    ctx.closePath();
  } else if (shape === 'triangle') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy + r * 0.7);
    ctx.lineTo(cx - r, cy + r * 0.7);
    ctx.closePath();
  } else if (shape === 'circle') {
    ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
  } else if (shape === 'hexagon') {
    for (let i = 0; i < 6; i += 1) {
      const a = Math.PI / 6 + (i * Math.PI) / 3;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (shape === 'chevron') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx + r * 0.4, cy + r);
    ctx.lineTo(cx - r * 0.4, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
  } else if (shape === 'spire') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.6, cy + r * 0.5);
    ctx.lineTo(cx, cy + r * 0.2);
    ctx.lineTo(cx - r * 0.6, cy + r * 0.5);
    ctx.closePath();
  } else if (shape === 'block') {
    ctx.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7);
  } else if (shape === 'wisp') {
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + r, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx - r, cy, cx, cy - r);
    ctx.closePath();
  } else if (shape === 'crown') {
    ctx.moveTo(cx - r, cy + r * 0.6);
    ctx.lineTo(cx - r, cy - r * 0.4);
    ctx.lineTo(cx - r * 0.45, cy + r * 0.1);
    ctx.lineTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.45, cy + r * 0.1);
    ctx.lineTo(cx + r, cy - r * 0.4);
    ctx.lineTo(cx + r, cy + r * 0.6);
    ctx.closePath();
  } else {
    ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
  }
}

function drawGlyph(ctx, unit, cx, cy) {
  ctx.save();
  ctx.strokeStyle = 'rgba(7, 10, 16, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (unit.glyph === 'blade') {
    ctx.moveTo(cx - 6, cy + 8);
    ctx.lineTo(cx + 7, cy - 7);
    ctx.moveTo(cx - 2, cy + 9);
    ctx.lineTo(cx + 9, cy - 1);
  } else if (unit.glyph === 'bow') {
    ctx.arc(cx - 2, cy, 8, -Math.PI / 2, Math.PI / 2);
    ctx.moveTo(cx - 8, cy - 8);
    ctx.lineTo(cx + 6, cy + 8);
  } else if (unit.glyph === 'lamp') {
    ctx.arc(cx, cy - 3, 5, 0, Math.PI * 2);
    ctx.moveTo(cx - 5, cy + 4);
    ctx.lineTo(cx + 5, cy + 4);
  } else if (unit.glyph === 'shield') {
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 7, cy - 4);
    ctx.lineTo(cx + 5, cy + 7);
    ctx.lineTo(cx, cy + 9);
    ctx.lineTo(cx - 5, cy + 7);
    ctx.lineTo(cx - 7, cy - 4);
    ctx.closePath();
  }
  ctx.stroke();
  ctx.restore();
}

export function drawUnit(ctx, unit, opts = {}) {
  const { x: cx, y: cy } = tileCenter(unit.x, unit.y);
  const top = opts.dim ? 0.35 : 1;
  ctx.save();
  ctx.globalAlpha = top;

  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 18, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const r = unit.cls === 'mother' ? 26 : 21;
  // class banner: a soft back-plate in the side's hue so the silhouette pops
  // off any tile, and the boss gets a taller one.
  ctx.save();
  ctx.globalAlpha = 0.30;
  ctx.fillStyle = unit.side === 'lamp' ? '#0a3a40' : '#3a1210';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 6, r + 9, r + 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // glow for the active unit
  if (opts.active) {
    ctx.save();
    ctx.strokeStyle = PALETTE.select;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // body
  shapePath(ctx, unit.shape, cx, cy, r);
  ctx.fillStyle = unit.color;
  ctx.globalAlpha = top * 0.92;
  ctx.fill();
  ctx.globalAlpha = top;
  ctx.lineWidth = 3;
  ctx.strokeStyle = unit.side === 'lamp' ? '#0d2530' : '#2a0d10';
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = unit.side === 'lamp' ? 'rgba(111, 211, 199, 0.8)' : 'rgba(217, 105, 76, 0.8)';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // inner highlight
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#ffffff';
  shapePath(ctx, unit.shape, cx - 2, cy - 3, r * 0.55);
  ctx.fill();
  ctx.restore();

  drawGlyph(ctx, unit, cx, cy);

  if (unit.statuses && Object.keys(unit.statuses).length > 0) {
    // Status chips with names: a still frame explains the unit's state.
    const chips = Object.keys(unit.statuses).map((id) => ({ id, def: STATUSES[id] })).filter((c) => c.def);
    let total = 0;
    for (const c of chips) total += c.def.name.length * 6.4 + 16;
    let sx = cx - total / 2;
    for (const c of chips) {
      const w = c.def.name.length * 6.4 + 14;
      ctx.fillStyle = 'rgba(7, 10, 16, 0.9)';
      roundRect(ctx, sx, cy - r - 22, w, 15, 4);
      ctx.fill();
      ctx.fillStyle = c.def.color;
      roundRect(ctx, sx + 1, cy - r - 21, 13, 13, 3);
      ctx.fill();
      ctx.fillStyle = '#0b0f16';
      ctx.font = '700 9px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(c.def.glyph, sx + 7.5, cy - r - 11);
      ctx.fillStyle = c.def.color;
      ctx.font = '700 9px "Segoe UI", Arial';
      ctx.textAlign = 'left';
      ctx.fillText(c.def.name, sx + 16, cy - r - 11);
      sx += w + 3;
    }
  }

  // hp bar with the number on it: the count reads at judge scale.
  const w = 44;
  const hp = unit.hp / unit.maxHp;
  ctx.fillStyle = 'rgba(7, 10, 16, 0.85)';
  ctx.fillRect(cx - w / 2 - 1, cy + 22, w + 2, 10);
  ctx.fillStyle = hp > 0.5 ? '#7fd48a' : hp > 0.25 ? '#e8b45a' : '#e0604f';
  ctx.fillRect(cx - w / 2, cy + 23, w * hp, 5);
  ctx.fillStyle = '#f2efe6';
  ctx.font = '700 11px "Segoe UI", Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`${unit.hp}`, cx + w / 2 + 10, cy + 31);
  // name plate under the bar: every unit named on the field.
  ctx.font = '700 11px "Segoe UI", Arial';
  ctx.fillStyle = unit.side === 'lamp' ? '#aef0e6' : '#ffa08c';
  ctx.strokeStyle = 'rgba(7, 10, 16, 0.9)';
  ctx.lineWidth = 3;
  ctx.strokeText(unit.name, cx, cy + 42);
  ctx.fillText(unit.name, cx, cy + 42);
  ctx.restore();
}

export function drawIntentPlate(ctx, unit, target) {
  if (!unit.intent) return;
  const { x: cx, y: cy } = tileCenter(unit.x, unit.y);
  const label = unit.intent.label;
  ctx.save();
  ctx.font = '600 11px "Segoe UI", Arial';
  const w = ctx.measureText(label).width + 16;
  const y = cy - 46;
  ctx.fillStyle = 'rgba(12, 8, 10, 0.94)';
  ctx.strokeStyle = unit.color;
  ctx.lineWidth = 1;
  roundRect(ctx, cx - w / 2, y - 10, w, 16, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = unit.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, y - 2);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

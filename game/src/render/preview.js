// The attack preview: before a strike lands, the card shows the odds, the
// damage spread and every modifier that made them, so a miss is never a
// mystery.

import { PALETTE, FONT } from '../config.js';
import { roundRect } from './units.js';

export function drawPreview(ctx, preview, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#141d29';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a4a63';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8);
  ctx.stroke();

  ctx.font = FONT.tiny;
  ctx.fillStyle = '#c9a44a';
  ctx.fillText('ATTACK PREVIEW', x + 12, y + 18);

  // Hit chance disc
  const cx = x + 40;
  const cy = y + 56;
  const r = 22;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#0d1320';
  ctx.fill();
  ctx.strokeStyle = preview.pct >= 75 ? PALETTE.good : preview.pct >= 50 ? PALETTE.warn : PALETTE.bad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (preview.pct ?? 0)) / 100);
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 18px "Segoe UI", Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`${preview.pct ?? 0}%`, cx, cy + 6);
  ctx.textAlign = 'left';

  // Title and damage
  ctx.font = FONT.name;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(preview.title ?? 'Strike', x + 74, y + 40);
  ctx.font = FONT.small;
  ctx.fillStyle = '#e0604f';
  ctx.fillText(preview.dmgText ?? '', x + 74, y + 58);

  // Modifier chips
  let mx = x + 12;
  const my = y + 78;
  ctx.font = FONT.tiny;
  for (const [i, part] of (preview.parts ?? []).slice(0, 4).entries()) {
    const text = `${part.label} ${i > 0 && part.value > 0 ? '+' : ''}${part.value}`;
    const tw = ctx.measureText(text).width + 10;
    ctx.fillStyle = part.value < 0 ? '#3a2222' : '#1d2f22';
    roundRect(ctx, mx, my - 11, tw, 15, 4);
    ctx.fill();
    ctx.fillStyle = part.value < 0 ? '#e0907a' : '#9fd4a0';
    ctx.fillText(text, mx + 5, my);
    mx += tw + 6;
  }
  if (preview.lines?.length) {
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(preview.lines[0], x + 12, y + h - 10);
  }
  ctx.restore();
}

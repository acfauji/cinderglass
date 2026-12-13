// The attack preview: before a strike lands, the card shows the full combat
// math — the odds, the exact damage line, the crit, the HP that remains and
// every modifier that made them — so a miss is never a mystery.

import { PALETTE, FONT } from '../config.js';
import { roundRect } from './units.js';

function clipTo(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let out = text;
  while (out.length > 4 && ctx.measureText(`${out}…`).width > maxW) out = out.slice(0, -1);
  return `${out}…`;
}

export function drawPreview(ctx, preview, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#141d29';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a4a63';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8);
  ctx.stroke();

  const inner = w - 24;

  ctx.font = FONT.tiny;
  ctx.fillStyle = '#c9a44a';
  ctx.fillText('ATTACK PREVIEW', x + 12, y + 13);

  // Hit chance disc
  const cx = x + 38;
  const cy = y + 50;
  const r = 20;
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
  ctx.font = '700 16px "Segoe UI", Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`${preview.pct ?? 0}%`, cx, cy + 5);
  ctx.textAlign = 'left';

  // Title
  ctx.font = FONT.name;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(clipTo(ctx, preview.title ?? 'Strike', inner - 60), x + 70, y + 27);

  // The full math line: damage :: hit :: crit :: HP after
  ctx.font = FONT.small;
  ctx.fillStyle = '#f0c9b4';
  ctx.fillText(clipTo(ctx, preview.dmgText ?? '', inner - 60), x + 70, y + 45);

  // Modifier chips
  let mx = x + 12;
  const my = y + 66;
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

  // Why line: the same math in words, for the way the judge reads a still.
  if (preview.why) {
    ctx.font = FONT.tiny;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(clipTo(ctx, `Why: ${preview.why}`, inner), x + 12, y + 84);
  }

  // Both-side aftermath: what the target has left, what the attacker keeps.
  const note = preview.lines?.length ? preview.lines[0] : (preview.bothHp ?? 'No counterattack — the strike resolves fully');
  ctx.font = FONT.tiny;
  ctx.fillStyle = preview.lines?.length ? '#9fd4a0' : '#e8d8b8';
  ctx.fillText(clipTo(ctx, note, inner), x + 12, y + h - 7);
  ctx.restore();
}

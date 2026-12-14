// The modes menu: the campaign, the daily vigil and the endless glass, in one
// screen. The three ways to play share the same battle rules; only the setup
// and the goal differ.

import { VIEW, PALETTE, FONT } from '../config.js';
import { roundRect } from '../render/units.js';

export const MODES = [
  {
    id: 'campaign',
    name: 'The Three Vigils',
    tag: 'CAMPAIGN',
    text: 'The war as it was written: three maps, one line of Lampwrights, the Choir Mother at the end.',
    detail: '3 maps · the tally carries · wounds mend by half',
  },
  {
    id: 'daily',
    name: 'The Daily Ember',
    tag: 'DAILY',
    text: 'One hold on the Wick Fields, sealed by today\'s ember. The same fight for everyone, once a day.',
    detail: '1 map · fixed seed from the date · hold 6 rounds',
  },
  {
    id: 'endless',
    name: 'The Endless Glass',
    tag: 'ENDLESS',
    text: 'The Choir keeps coming, wave after wave, and the glass keeps score. How long can the line stand?',
    detail: 'waves without end · the tally never resets · score = rounds held + felled',
  },
];

export function drawModes(ctx, chosen) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#0b0f16');
  g.addColorStop(1, '#141d29');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = FONT.title.replace('46px', '40px');
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('CINDERGLASS', VIEW.w / 2, 84);
  ctx.font = FONT.small;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('a turn-based vigil on the glass · four Lampwrights against the Ash Choir', VIEW.w / 2, 112);

  MODES.forEach((m, i) => {
    const x = VIEW.w / 2 - 380 + i * 260;
    const y = 160;
    const w = 240;
    const h = 280;
    const active = chosen === m.id;
    ctx.fillStyle = active ? '#1a2636' : '#121a26';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.select : '#2c3a4e';
    ctx.lineWidth = active ? 2.5 : 1.5;
    roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 10);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = FONT.tiny;
    ctx.fillStyle = active ? '#c9a44a' : '#8f97a5';
    ctx.fillText(m.tag, x + 16, y + 26);

    ctx.font = FONT.head;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(m.name, x + 16, y + 56);

    ctx.font = FONT.small;
    ctx.fillStyle = PALETTE.dim;
    const words = m.text.split(' ');
    let line = '';
    let yy = y + 84;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 32 && line) {
        ctx.fillText(line, x + 16, yy);
        line = word;
        yy += 18;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x + 16, yy);

    ctx.font = FONT.tiny;
    ctx.fillStyle = '#c9a44a';
    ctx.fillText(m.detail, x + 16, y + h - 18);
  });

  ctx.textAlign = 'center';
  ctx.font = FONT.name;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('Click a mode to play it', VIEW.w / 2, 486);
  ctx.font = FONT.tiny;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('Keyboard: 1 campaign · 2 daily · 3 endless', VIEW.w / 2, 510);
  ctx.restore();
}

// The dispatch log: the last few things that happened, newest at the top, in
// the panel under the preview.

import { PALETTE, FONT } from '../config.js';
import { roundRect } from './units.js';

export function drawLog(ctx, battle, x, y, w, h, count = 5) {
  ctx.save();
  ctx.fillStyle = '#121a26';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#2c3a4e';
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8);
  ctx.stroke();
  ctx.font = FONT.tiny;
  ctx.fillStyle = '#c9a44a';
  ctx.fillText('DISPATCH', x + 12, y + 18);
  ctx.font = FONT.tiny;
  const lines = (battle.logLines ?? []).slice(-count).reverse();
  lines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? PALETTE.text : PALETTE.dim;
    const clipped = line.length > 82 ? `${line.slice(0, 81)}…` : line;
    ctx.fillText(clipped, x + 12, y + 36 + i * 15);
  });
  ctx.restore();
}

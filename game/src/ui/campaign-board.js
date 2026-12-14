// The campaign board: the vigil select screen the player sees between maps.
// One panel, one job: show the three vigils, their state, and the tally so far,
// so the scope of the war is visible without opening a menu.

import { VIEW, PALETTE, FONT } from '../config.js';
import { roundRect } from '../render/units.js';
import { MAPS } from '../maps/index.js';

const VIGIL_SUMMARY = [
  { id: 'lamp-line', name: 'The Lamp Line', kind: 'Skirmish', text: 'The first lamp. Scatter the Crawlers on the flat glass.' },
  { id: 'wick-fields', name: 'The Wick Fields', kind: 'Hold', text: 'Two pools, six rounds. The line must not break.' },
  { id: 'choir-mouth', name: 'The Choir Mouth', kind: 'Boss', text: 'The Mother sings from the pillar ring. End the wail.' },
];

export function drawCampaignBoard(ctx, campaign, tally) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#0b0f16');
  g.addColorStop(1, '#141d29');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = FONT.title.replace('46px', '34px');
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('THE VIGILS', VIEW.w / 2, 76);
  ctx.font = FONT.small;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(`campaign so far: ${tally.won}/${tally.maps} vigils held · ${tally.kills} felled · ${tally.dealt} damage · ${tally.rounds} rounds`, VIEW.w / 2, 104);

  // The three vigil plates: done, current, or waiting in the dark.
  VIGIL_SUMMARY.forEach((v, i) => {
    const done = campaign.results[i]?.won;
    const current = i === campaign.mapIndex && !done;
    const locked = i > campaign.mapIndex;
    const x = VIEW.w / 2 - 380 + i * 260;
    const y = 150;
    const w = 240;
    const h = 300;
    ctx.fillStyle = current ? '#1a2636' : locked ? '#0e141d' : '#141d29';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = current ? PALETTE.select : done ? '#c9a44a' : '#2c3a4e';
    ctx.lineWidth = current ? 2.5 : 1.5;
    roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 10);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = FONT.tiny;
    ctx.fillStyle = done ? PALETTE.good : current ? '#c9a44a' : PALETTE.dim;
    ctx.fillText(done ? 'HELD' : current ? 'CURRENT VIGIL' : 'DARK', x + 16, y + 26);

    ctx.font = FONT.head;
    ctx.fillStyle = locked ? '#5c6674' : PALETTE.text;
    ctx.fillText(v.name, x + 16, y + 56);

    ctx.font = FONT.small;
    ctx.fillStyle = '#c9a44a';
    ctx.fillText(`${i + 1} · ${v.kind}`, x + 16, y + 78);

    ctx.font = FONT.small;
    ctx.fillStyle = locked ? '#5c6674' : PALETTE.dim;
    const words = v.text.split(' ');
    let line = '';
    let yy = y + 104;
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

    // The four Lampwrights who fight it, lit when the vigil is reached.
    const roster = ['Korr', 'Ishe', 'Vela', 'Brann'];
    const colors = ['#6fd3c7', '#8fb8e8', '#f2d479', '#c9a44a'];
    roster.forEach((name, r) => {
      const rx = x + 16 + r * 54;
      const ry = y + h - 44;
      ctx.beginPath();
      ctx.arc(rx + 8, ry, 7, 0, Math.PI * 2);
      ctx.fillStyle = locked ? '#243040' : colors[r];
      ctx.fill();
      ctx.font = FONT.tiny;
      ctx.fillStyle = locked ? '#5c6674' : PALETTE.dim;
      ctx.textAlign = 'center';
      ctx.fillText(name, rx + 8, ry + 20);
    });
  });

  ctx.textAlign = 'center';
  ctx.font = FONT.name;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('Click to light the current vigil', VIEW.w / 2, 512);
  ctx.font = FONT.tiny;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('The same four Lampwrights carry forward, wounds mended by half between vigils', VIEW.w / 2, 536);
  ctx.restore();
}

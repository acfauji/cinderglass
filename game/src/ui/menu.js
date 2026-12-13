// The screens around the fight: the title vigil, the field report after a map,
// and the closing tally when the three vigils are done.

import { VIEW, PALETTE, FONT } from '../config.js';
import { roundRect } from '../render/units.js';
import { finalTally } from '../campaign.js';

function backdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#0b0f16');
  g.addColorStop(1, '#141d29');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 137) % VIEW.w;
    const y = (i * 89) % VIEW.h;
    ctx.strokeStyle = '#2c3a4e';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 18, y - 26);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTitle(ctx) {
  backdrop(ctx);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = FONT.title;
  ctx.fillText('CINDERGLASS', VIEW.w / 2, 220);
  ctx.font = FONT.head;
  ctx.fillStyle = '#c9a44a';
  ctx.fillText('a turn-based vigil on the glass', VIEW.w / 2, 258);
  ctx.font = FONT.small;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('Four Lampwrights. Three vigils. The Ash Choir at the door.', VIEW.w / 2, 288);
  ctx.font = FONT.name;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('Click or press Enter to light the first lamp', VIEW.w / 2, 380);
  const classes = ['Korr · Glassblade', 'Ishe · Emberarc', 'Vela · Lampwright', 'Brann · Ironshell'];
  ctx.font = FONT.small;
  classes.forEach((c, i) => {
    ctx.fillStyle = ['#6fd3c7', '#8fb8e8', '#f2d479', '#c9a44a'][i];
    ctx.fillText(c, VIEW.w / 2 + (i - 1.5) * 200, 470);
  });
  ctx.restore();
}

function statLine(ctx, label, value, x, y, w) {
  ctx.font = FONT.small;
  ctx.fillStyle = PALETTE.dim;
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.text;
  ctx.font = FONT.name;
  ctx.fillText(String(value), x + w, y);
}

export function drawResult(ctx, battle, won, campaign) {
  backdrop(ctx);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = FONT.title.replace('46px', '40px');
  ctx.fillStyle = won ? PALETTE.good : PALETTE.bad;
  ctx.fillText(won ? 'THE LAMP HOLDS' : 'THE LAMP GOES OUT', VIEW.w / 2, 190);
  ctx.font = FONT.head;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(battle.map.name, VIEW.w / 2, 228);

  const box = { x: VIEW.w / 2 - 220, y: 270, w: 440, h: 200 };
  ctx.fillStyle = '#121a26';
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#2c3a4e';
  roundRect(ctx, box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1, 10);
  ctx.stroke();
  const rows = [
    ['Rounds fought', battle.stats.rounds],
    ['Damage dealt', battle.stats.dealt],
    ['Damage taken', battle.stats.taken],
    ['Choir felled', battle.stats.kills],
    ['Lampwrights lost', battle.stats.losses],
    ['Hits / misses', `${battle.stats.hits} / ${battle.stats.misses}`],
  ];
  rows.forEach(([l, v], i) => statLine(ctx, l, v, box.x + 24, box.y + 40 + i * 26, box.w - 48));

  ctx.font = FONT.name;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(won ? 'Click to march on' : 'Click to try the vigil again', VIEW.w / 2, 510);
  if (campaign) {
    const t = finalTally(campaign);
    ctx.font = FONT.small;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`campaign so far: ${t.won}/${t.maps} vigils held · ${t.kills} felled · ${t.dealt} damage`, VIEW.w / 2, 542);
  }
  ctx.restore();
}

export function drawEnding(ctx, campaign) {
  backdrop(ctx);
  const t = finalTally(campaign);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = FONT.title.replace('46px', '40px');
  ctx.fillStyle = t.complete ? PALETTE.good : PALETTE.bad;
  ctx.fillText(t.complete ? 'THE GLASS IS STILL' : 'THE CHOIR ENDURES', VIEW.w / 2, 220);
  ctx.font = FONT.head;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(`${t.won} of ${t.maps} vigils held`, VIEW.w / 2, 268);
  ctx.font = FONT.small;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(`${t.kills} Choir felled · ${t.dealt} damage dealt · ${t.rounds} rounds`, VIEW.w / 2, 300);
  ctx.font = FONT.name;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('Click to begin again', VIEW.w / 2, 380);
  ctx.restore();
}

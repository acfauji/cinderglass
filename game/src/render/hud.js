// The HUD: header, turn order ring, the active unit's card and its ability
// buttons. Everything the player needs to read the fight at a glance.

import { PALETTE, FONT, PANEL, VIEW, AP_PER_TURN } from '../config.js';
import { roundRect } from './units.js';
import { STATUSES, statusArmor } from '../statuses.js';
import { drawPreview } from './preview.js';
import { drawLog } from './log.js';
import { ABILITIES } from '../abilities/index.js';
import { TERRAIN } from '../terrain.js';

// The six grounds of the Cinder Glass, in board order, for the footer legend.
const LEGEND = ['.', '~', '=', '#', '^', 'o'];
const LEGEND_NOTE = { '~': 'slow', '=': 'cover', '#': 'blocks', '^': 'burn', o: 'mend' };

export const HUD_BUTTONS = {
  endTurn: { x: 1080, y: 654, w: 184, h: 36 },
};

function card(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.fill ?? PALETTE.card;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = opts.edge ?? PALETTE.cardEdge;
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8);
  ctx.stroke();
  ctx.restore();
}

function label(ctx, text, x, y, color = PALETTE.dim, font = FONT.tiny) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.restore();
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = 'rgba(7, 10, 16, 0.8)';
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x, y, Math.max(2, w * frac), h, h / 2);
  ctx.fill();
}

export function drawHeader(ctx, battle, campaign) {
  ctx.save();
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, VIEW.w, 104);
  ctx.fillStyle = '#0d1320';
  ctx.fillRect(0, 100, VIEW.w, 4);

  ctx.font = FONT.title.replace('46px', '32px');
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('CINDERGLASS', 16, 46);
  ctx.font = FONT.small;
  ctx.fillStyle = '#8f97a5';
  ctx.fillText('a turn-based vigil on the glass', 18, 68);

  // Objective banner
  const obj = battle.objective ?? { text: 'Defeat every Ash Choir unit' };
  const bx = 360;
  const bw = 560;
  card(ctx, bx, 14, bw, 76, { fill: '#141d29', edge: '#38485f' });
  label(ctx, 'Objective', bx + 14, 34, '#c9a44a');
  ctx.font = FONT.name;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(obj.text, bx + 14, 54);
  if (obj.type === 'hold') {
    const held = battle.heldRounds ?? 0;
    ctx.font = FONT.small;
    ctx.fillStyle = held > 0 ? PALETTE.good : PALETTE.dim;
    ctx.fillText(`lamp pools held ${held}/${obj.rounds} rounds  ·  glass closes round ${obj.limit}`, bx + 14, 76);
  } else {
    const foes = battle.units.filter((u) => u.alive && u.side === 'choir').length;
    ctx.font = FONT.small;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`Ash Choir remaining: ${foes}`, bx + 14, 76);
  }

  // Map and round
  ctx.textAlign = 'right';
  ctx.font = FONT.name;
  ctx.fillStyle = '#c9a44a';
  ctx.fillText(battle.map.name.toUpperCase(), VIEW.w - 16, 40);
  ctx.font = FONT.small;
  ctx.fillStyle = PALETTE.dim;
  if (battle.endless) {
    ctx.fillText(`Wave ${battle.endless.wave}   ·   score ${battle.endless.score ?? 0}   ·   Round ${battle.round}`, VIEW.w - 16, 62);
  } else {
    ctx.fillText(`Vigil ${(campaign?.mapIndex ?? 0) + 1} of 3   ·   Round ${battle.round}`, VIEW.w - 16, 62);
  }
  ctx.restore();
}

function drawGlyphChip(ctx, unit, x, y, size, active) {
  // Named mini-chip: glyph, HP bar and the unit's own name in one 40x32 tile,
  // so the whole round's order reads at a glance, enemies included.
  ctx.save();
  const w = 40;
  const h = 32;
  ctx.fillStyle = active ? '#243247' : '#1a2532';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = active ? PALETTE.select : '#2c3a4e';
  ctx.lineWidth = active ? 2 : 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 5);
  ctx.stroke();
  ctx.fillStyle = unit.color;
  ctx.beginPath();
  ctx.arc(x + 11, y + 11, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = unit.side === 'lamp' ? '#6fd3c7' : '#d9694c';
  ctx.fillRect(x + 4, y + 20, (w - 8) * Math.max(0, unit.hp / unit.maxHp), 3);
  ctx.font = '700 8px "Segoe UI", Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = active ? PALETTE.text : PALETTE.dim;
  ctx.fillText(unit.name.slice(0, 7), x + w / 2, y + 29);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawTurnOrder(ctx, battle) {
  const y = PANEL.y;
  card(ctx, PANEL.x, y, PANEL.w, 62);
  label(ctx, 'Turn order', PANEL.x + 12, y + 18);
  const order = battle.order
    .map((id) => battle.units.find((u) => u.id === id))
    .filter((u) => u && u.alive);
  let x = PANEL.x + 12;
  const active = battle.active();
  for (const u of order.slice(0, 9)) {
    drawGlyphChip(ctx, u, x, y + 24, 36, u.id === active?.id);
    x += 44;
  }
  const rest = order.length - 9;
  if (rest > 0) {
    ctx.save();
    ctx.font = FONT.tiny;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`+${rest} more`, x, y + 44);
    ctx.restore();
  }
  ctx.save();
  ctx.font = FONT.tiny;
  ctx.fillStyle = PALETTE.dim;
  ctx.textAlign = 'right';
  ctx.fillText('fastest first', PANEL.x + PANEL.w - 12, y + 18);
  ctx.restore();
}

export function drawUnitCard(ctx, battle) {
  const u = battle.selected() ?? battle.active();
  const y = PANEL.y + 70;
  const h = 122;
  card(ctx, PANEL.x, y, PANEL.w, h);
  if (!u) return;
  ctx.save();
  ctx.font = FONT.head;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(u.name, PANEL.x + 14, y + 30);
  ctx.font = FONT.small;
  ctx.fillStyle = u.color;
  ctx.fillText(`${u.title} · ${u.side === 'lamp' ? 'Lampwright' : 'Ash Choir'}`, PANEL.x + 14, y + 50);

  // hp
  label(ctx, 'Vigour', PANEL.x + 14, y + 70);
  bar(ctx, PANEL.x + 80, y + 60, 220, 12, u.hp / u.maxHp, u.hp / u.maxHp > 0.5 ? PALETTE.good : u.hp / u.maxHp > 0.25 ? PALETTE.warn : PALETTE.bad);
  ctx.font = FONT.small;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(`${u.hp}/${u.maxHp}`, PANEL.x + 310, y + 70);

  // ap pips
  label(ctx, 'Action', PANEL.x + 14, y + 92);
  for (let i = 0; i < AP_PER_TURN; i += 1) {
    ctx.beginPath();
    ctx.arc(PANEL.x + 92 + i * 18, y + 87, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < u.ap ? '#f2d479' : '#2c3a4e';
    ctx.fill();
  }

  // armour, movement and aim: the unit's whole body, one line.
  label(ctx, 'Armour', PANEL.x + 14, y + 112);
  ctx.font = FONT.small;
  ctx.fillStyle = '#7fb8d4';
  ctx.fillText(`${u.armor + statusArmor(u)}`, PANEL.x + 92, y + 112);
  let sx = PANEL.x + 140;
  for (const id of Object.keys(u.statuses)) {
    const def = STATUSES[id];
    if (!def) continue;
    ctx.fillStyle = def.color;
    roundRect(ctx, sx, y + 100, 8 + def.name.length * 7, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#0b0f16';
    ctx.font = FONT.tiny;
    ctx.fillText(def.name, sx + 4, y + 112);
    sx += 14 + def.name.length * 7;
  }
  if (sx < PANEL.x + PANEL.w - 150) {
    ctx.font = FONT.tiny;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`move ${u.move} · range ${u.range} · aim +${u.accuracy}`, sx + 8, y + 112);
  }
  ctx.restore();
}

function wrap(ctx, text, x, y, maxW, lineH, font, color) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  ctx.restore();
  return yy;
}

export function drawAbilities(ctx, battle) {
  const u = battle.selected();
  const y0 = PANEL.y + 200;
  if (!u || u.side !== 'lamp') {
    card(ctx, PANEL.x, y0, PANEL.w, 108, { fill: '#121a26' });
    ctx.save();
    ctx.font = FONT.small;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('The Ash Choir is moving...', PANEL.x + 14, y0 + 30);
    ctx.restore();
    return;
  }
  label(ctx, 'Abilities', PANEL.x, y0 - 6);
  u.abilities.forEach((id, i) => {
    const box = { x: PANEL.x, y: y0 + i * 54, w: PANEL.w, h: 48 };
    const chip = ABILITIES[id];
    const affordable = u.ap >= chip.ap;
    card(ctx, box.x, box.y, box.w, box.h, {
      fill: battle.abilityId === id ? '#22303f' : '#16202d',
      edge: battle.abilityId === id ? PALETTE.select : PALETTE.cardEdge,
    });
    ctx.save();
    ctx.font = FONT.name;
    ctx.fillStyle = affordable ? PALETTE.text : '#5c6674';
    ctx.fillText(`[${i + 1}] ${chip.name}`, box.x + 12, box.y + 20);
    ctx.font = FONT.tiny;
    ctx.fillStyle = affordable ? '#c9a44a' : '#5c6674';
    ctx.textAlign = 'right';
    ctx.fillText(`${chip.ap} AP`, box.x + box.w - 12, box.y + 20);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.dim;
    ctx.font = FONT.tiny;
    ctx.fillText(clip(chip.desc, 72), box.x + 12, box.y + 36);
    ctx.restore();
  });
}

function clip(text, n) {
  return text.length > n ? `${text.slice(0, n - 1)}…` : text;
}

export function drawHud(ctx, battle, campaign) {
  drawHeader(ctx, battle, campaign);
  drawTurnOrder(ctx, battle);
  drawUnitCard(ctx, battle);
  drawAbilities(ctx, battle);
  if (battle.preview) {
    drawPreview(ctx, battle.preview, PANEL.x, PANEL.y + 312, PANEL.w, 96);
    drawLog(ctx, battle, PANEL.x, PANEL.y + 414, PANEL.w, 98, 4);
  } else {
    drawLog(ctx, battle, PANEL.x, PANEL.y + 312, PANEL.w, 200, 11);
  }
  drawFooter(ctx, battle);
}

function drawFooter(ctx, battle) {
  ctx.save();
  ctx.fillStyle = '#0d1320';
  ctx.fillRect(0, 632, VIEW.w, 88);
  ctx.strokeStyle = '#1c2738';
  ctx.beginPath();
  ctx.moveTo(0, 632);
  ctx.lineTo(VIEW.w, 632);
  ctx.stroke();
  ctx.font = FONT.small;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('Click a Lampwright to select  ·  Click a lit tile to move  ·  [1] [2] abilities  ·  Click a foe to strike  ·  [E] end turn  ·  [Tab] next unit', 16, 676);

  // Terrain legend: every ground named once, so a still frame explains the map.
  let lx = 16;
  ctx.font = FONT.tiny;
  for (const key of LEGEND) {
    const t = TERRAIN[key];
    ctx.fillStyle = t.color;
    ctx.fillRect(lx, 646, 14, 14);
    ctx.strokeStyle = t.edge;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lx + 0.5, 646.5, 13, 13);
    const note = LEGEND_NOTE[key];
    const text = note ? `${t.name} · ${note}` : t.name;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(text, lx + 20, 658);
    lx += 20 + ctx.measureText(text).width + 14;
  }

  const b = HUD_BUTTONS.endTurn;
  const active = battle.active();
  const live = battle.phase === 'player' && active;
  ctx.fillStyle = live ? '#22303f' : '#161e29';
  roundRect(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  ctx.strokeStyle = live ? PALETTE.select : '#2c3a4e';
  ctx.stroke();
  ctx.fillStyle = live ? PALETTE.text : '#5c6674';
  ctx.font = FONT.name;
  ctx.textAlign = 'center';
  ctx.fillText('End Turn  [E]', b.x + b.w / 2, b.y + 24);
  ctx.restore();
}

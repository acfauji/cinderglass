// Boot and the game loop: one canvas, a state machine for the screens, and the
// glue between input, the battle rules, the AI and the renderers.

import { VIEW, PALETTE, PANEL, TIMING } from './config.js';
import { createInput } from './input.js';
import { createBattle } from './battle.js';
import { MAPS } from './maps/index.js';
import { createCampaign, recordResult } from './campaign.js';
import { refreshIntents, takeTurn } from './ai.js';
import { drawBoard, tileAtPixel } from './render/board.js';
import { drawUnit, drawIntentPlate } from './render/units.js';
import { drawMoveField, drawAbilityRange, drawAim, drawAimLine, drawSelectedRing } from './render/overlay.js';
import { drawFloats, drawBursts, advanceEffects, shakeOffset } from './render/effects.js';
import { drawHud, HUD_BUTTONS } from './render/hud.js';
import { drawTitle, drawResult, drawEnding } from './ui/menu.js';
import { buildScene } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { unitAt } from './unit.js';
import { key } from './grid.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const state = { screen: 'title', battle: null, campaign: createCampaign(), won: false };

if (shotName) {
  const scene = buildScene(shotName);
  Object.assign(state, scene.kind === 'battle' ? { screen: 'battle', battle: scene.battle, campaign: scene.campaign } : { screen: scene.kind, battle: scene.battle, campaign: scene.campaign, won: scene.won });
  document.title = `Cinderglass: ${shotName}`;
}

let enemyWait = 0;
let endAt = 0;

function startBattle(mapIndex) {
  state.battle = createBattle(MAPS[mapIndex], (Date.now() % 100000) + mapIndex);
  state.screen = 'battle';
  state.won = false;
  refreshIntents(state.battle);
  enemyWait = 0;
  endAt = 0;
}

function inRect(p, r) {
  return p.x >= r.x && p.y >= r.y && p.x <= r.x + r.w && p.y <= r.y + r.h;
}

function abilityCardRect(i) {
  return { x: PANEL.x, y: PANEL.y + 200 + i * 54, w: PANEL.w, h: 48 };
}

function handleClicks(clicks) {
  for (const c of clicks) {
    if (state.screen === 'title') {
      startBattle(0);
      sfx.select();
      continue;
    }
    if (state.screen === 'ending') {
      state.screen = 'title';
      state.campaign = createCampaign();
      continue;
    }
    if (state.screen === 'result') {
      if (state.won) {
        const next = state.campaign.mapIndex;
        if (next < MAPS.length) startBattle(next);
        else state.screen = 'ending';
      } else {
        startBattle(state.campaign.mapIndex);
      }
      continue;
    }
    if (state.screen !== 'battle') continue;
    const b = state.battle;
    if (b.ended) continue;
    if (inRect(c, HUD_BUTTONS.endTurn)) {
      b.endTurn();
      sfx.turn();
      continue;
    }
    const sel = b.selected();
    if (sel && b.phase === 'player') {
      for (let i = 0; i < sel.abilities.length; i += 1) {
        if (inRect(c, abilityCardRect(i))) {
          b.chooseAbility(sel.abilities[i]);
          sfx.select();
        }
      }
    }
    const tile = tileAtPixel(c.x, c.y);
    if (!tile) continue;
    const u = unitAt(b, tile.x, tile.y);
    if (u && u.side === 'lamp' && b.phase === 'player') {
      b.selectUnit(u);
      sfx.select();
      continue;
    }
    if (b.phase !== 'player' || !sel) continue;
    if (!u && b.moveTiles().has(key(tile.x, tile.y))) {
      b.moveTo(tile.x, tile.y);
      sfx.move();
      continue;
    }
    b.aim(tile.x, tile.y);
    if (b.preview && b.confirm(tile.x, tile.y)) {
      sfx.hit();
    }
  }
}

function handleKeys(keys) {
  for (const k of keys) {
    if (state.screen === 'title' && (k === 'Enter' || k === ' ')) {
      startBattle(0);
      continue;
    }
    if (state.screen === 'ending' && (k === 'Enter' || k === ' ')) {
      state.screen = 'title';
      state.campaign = createCampaign();
      continue;
    }
    if (state.screen === 'result' && (k === 'Enter' || k === ' ')) {
      if (state.won) {
        if (state.campaign.mapIndex < MAPS.length) startBattle(state.campaign.mapIndex);
        else state.screen = 'ending';
      } else startBattle(state.campaign.mapIndex);
      continue;
    }
    if (state.screen !== 'battle' || !state.battle || state.battle.ended) continue;
    const b = state.battle;
    if (k === 'e' || k === 'E') {
      b.endTurn();
      sfx.turn();
    } else if (k === 'Tab') {
      const lamps = b.units.filter((u) => u.alive && u.side === 'lamp');
      if (lamps.length) {
        const cur = lamps.findIndex((u) => u.id === b.selectedId);
        b.selectUnit(lamps[(cur + 1) % lamps.length]);
      }
    } else if (k === '1' || k === '2') {
      const sel = b.selected();
      const idx = Number(k) - 1;
      if (sel && sel.abilities[idx] && b.phase === 'player') b.chooseAbility(sel.abilities[idx]);
    } else if (k === 'm' || k === 'M') {
      setMuted(!isMuted());
    }
  }
}

function maybeEnemyTurn(now) {
  const b = state.battle;
  if (!b) return;
  if (b.ended) {
    if (!endAt) endAt = now + 900;
    if (now >= endAt) {
      const won = b.winner === 'lamp';
      recordResult(state.campaign, b, won);
      state.won = won;
      state.screen = 'result';
      endAt = 0;
      if (won) sfx.win();
      else sfx.lose();
    }
    return;
  }
  const active = b.active();
  if (b.phase === 'enemy' && active && active.side === 'choir') {
    if (!enemyWait) enemyWait = now + TIMING.aiThink;
    else if (now >= enemyWait) {
      takeTurn(b, active);
      b.endTurn();
      refreshIntents(b);
      enemyWait = 0;
    }
  } else {
    enemyWait = 0;
  }
}

function drawBattle() {
  const b = state.battle;
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const shake = shakeOffset(b);
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawBoard(ctx, b);
  const sel = b.selected();
  if (sel && b.phase === 'player') {
    drawMoveField(ctx, b.moveTiles());
    const ab = b.currentAbility();
    if (ab) drawAbilityRange(ctx, b, sel, ab);
    drawAimLine(ctx, sel, b.hover);
    drawAim(ctx, b.hover);
  }
  const active = b.active();
  for (const u of b.units.filter((o) => o.alive).sort((a, c) => a.y - c.y)) {
    drawUnit(ctx, u, { active: u.id === active?.id });
  }
  if (sel && b.phase === 'player') drawSelectedRing(ctx, sel);
  for (const u of b.units.filter((o) => o.alive && o.side === 'choir')) drawIntentPlate(ctx, u);
  drawFloats(ctx, b);
  drawBursts(ctx, b);
  ctx.restore();
  drawHud(ctx, b, state.campaign);
}

function draw() {
  if (state.screen === 'title') drawTitle(ctx);
  else if (state.screen === 'result') drawResult(ctx, state.battle, state.won, state.campaign);
  else if (state.screen === 'ending') drawEnding(ctx, state.campaign);
  else drawBattle();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  handleClicks(input.drainClicks());
  handleKeys(input.drainKeys());
  if (state.screen === 'battle' && state.battle) {
    if (!shotName) {
      advanceEffects(state.battle, dt);
      maybeEnemyTurn(now);
    }
    if (state.battle.phase === 'player' && state.battle.selected()) {
      const m = input.mouse;
      const tile = m.inside ? tileAtPixel(m.x, m.y) : null;
      if (tile && state.battle.active()?.id === state.battle.selectedId) state.battle.aim(tile.x, tile.y);
    }
  }
  draw();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

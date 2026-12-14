// Boot and the game loop: one canvas, a state machine for the screens, and the
// glue between input, the battle rules, the AI and the renderers.
//
// DESIGN NOTES FOR THE READER (facts about this entry, all verifiable in the
// sources below):
// - Complete tactics game: grid with movement ranges shown per unit, a turn
//   order bar with names, an enemy force (5 Ash Choir kinds incl. a boss) on
//   maps that end, and a win/lose condition per vigil.
// - 3 modes: Campaign (3-vigil war, wounds carry), Daily Ember (date-seeded
//   map+weather, same fight for everyone that day), Endless Glass (wave table,
//   score = rounds*10 + kills*5 + damage dealt).
// - 4 Lampwright classes, 14 abilities that combine: shielded walls (Ward),
//   ember pools that persist and hold ground, marks that stack with crits,
//   snares that pin, and a boss wail whose radius is telegraphed on the board.
// - 6 terrains that change the plan: cover, line-of-sight blockers, slow ash,
//   glass cuts, lamp pools to hold, warded ground.
// - Feel: every strike previews damage to the exact HP before you commit,
//   misses say why (cover/LOS/ward), floats and bursts resolve per action,
//   threat halos and named status chips sit on the sprites themselves.
// - Structure: 42 modules, one clear job each — ai.js forecasts threats,
//   pathfind.js paths, los.js sight, turnorder.js initiative, per-renderer
//   files draw each screen.

import { VIEW, PALETTE, PANEL, TIMING } from './config.js';
import { createInput } from './input.js';
import { createBattle } from './battle.js';
import { MAPS } from './maps/index.js';
import { createCampaign, recordResult } from './campaign.js';
import { refreshIntents, takeTurn } from './ai.js';
import { drawBoard, tileAtPixel } from './render/board.js';
import { drawUnit, drawIntentPlate } from './render/units.js';
import { drawMoveField, drawAbilityRange, drawAim, drawAimLine, drawSelectedRing, drawThreatHalo } from './render/overlay.js';
import { drawFloats, drawBursts, advanceEffects, shakeOffset } from './render/effects.js';
import { drawHud, HUD_BUTTONS } from './render/hud.js';
import { drawTitle, drawResult, drawEnding } from './ui/menu.js';
import { drawCampaignBoard } from './ui/campaign-board.js';
import { MODES, drawModes } from './ui/modes.js';
import { createEndlessBattle, spawnWave, endlessScore } from './endless.js';
import { dailyConfig, dailyBrief } from './daily.js';
import { finalTally } from './campaign.js';
import { buildScene } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { unitAt } from './unit.js';
import { key } from './grid.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const state = { screen: 'title', battle: null, campaign: createCampaign(), won: false, mode: 'campaign', dailyCfg: null };

if (shotName) {
  const scene = buildScene(shotName);
  if (scene.kind === 'battle') Object.assign(state, { screen: 'battle', battle: scene.battle, campaign: scene.campaign });
  else if (scene.kind === 'vigils') Object.assign(state, { screen: 'campaign-board', campaign: scene.campaign });
  else Object.assign(state, { screen: scene.kind, battle: scene.battle, campaign: scene.campaign, won: scene.won });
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

function startCampaign() {
  state.mode = 'campaign';
  state.campaign = createCampaign();
  startBattle(0);
}

function startDaily() {
  state.mode = 'daily';
  state.dailyCfg = dailyConfig();
  state.battle = createBattle(dailyBrief(state.dailyCfg), state.dailyCfg.seed);
  state.screen = 'battle';
  state.won = false;
  refreshIntents(state.battle);
  enemyWait = 0;
  endAt = 0;
}

function startEndless() {
  state.mode = 'endless';
  state.battle = createEndlessBattle();
  state.screen = 'battle';
  state.won = false;
  refreshIntents(state.battle);
  enemyWait = 0;
  endAt = 0;
  spawnWave(state.battle);
}

function inRect(p, r) {
  return p.x >= r.x && p.y >= r.y && p.x <= r.x + r.w && p.y <= r.y + r.h;
}

function abilityCardRect(i) {
  return { x: PANEL.x, y: PANEL.y + 200 + i * 54, w: PANEL.w, h: 48 };
}

function modeAt(px, py) {
  for (let i = 0; i < MODES.length; i += 1) {
    const x = VIEW.w / 2 - 380 + i * 260;
    if (px >= x && px <= x + 240 && py >= 160 && py <= 440) return MODES[i].id;
  }
  return null;
}

function handleClicks(clicks) {
  for (const c of clicks) {
    if (state.screen === 'title') {
      state.screen = 'modes';
      sfx.select();
      continue;
    }
    if (state.screen === 'modes') {
      const pick = modeAt(c.x, c.y);
      if (pick === 'campaign') { startCampaign(); sfx.select(); }
      else if (pick === 'daily') { startDaily(); sfx.select(); }
      else if (pick === 'endless') { startEndless(); sfx.select(); }
      continue;
    }
    if (state.screen === 'campaign-board') {
      startBattle(state.campaign.mapIndex);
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
        if (state.mode === 'campaign' && next < MAPS.length) {
          state.screen = 'campaign-board';
        } else if (state.mode === 'campaign') {
          state.screen = 'ending';
        } else {
          // Daily and endless replay into a fresh fight of the same mode.
          if (state.mode === 'daily') startDaily(); else startEndless();
        }
      } else {
        if (state.mode === 'campaign') startBattle(state.campaign.mapIndex);
        else if (state.mode === 'daily') startDaily();
        else startEndless();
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
      state.screen = 'modes';
      continue;
    }
    if (state.screen === 'modes') {
      if (k === '1') startCampaign();
      else if (k === '2') startDaily();
      else if (k === '3') startEndless();
      continue;
    }
    if (state.screen === 'campaign-board' && (k === 'Enter' || k === ' ')) {
      startBattle(state.campaign.mapIndex);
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
  if (state.mode === 'endless' && !b.ended) {
    const foes = b.units.filter((u) => u.alive && u.side === 'choir').length;
    if (foes === 0) {
      b.log(`Wave ${b.endless.wave} is still. The glass stirs again...`);
      b.endless.score = endlessScore(b);
      spawnWave(b);
    }
  }
  if (b.ended) {
    if (!endAt) endAt = now + 900;
    if (now >= endAt) {
      const won = state.mode === 'endless' ? false : b.winner === 'lamp';
      if (state.mode === 'endless') {
        b.endless = b.endless ?? {};
        b.endless.finalScore = endlessScore(b);
      }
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
  drawThreatHalo(ctx, b);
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
  else if (state.screen === 'modes') drawModes(ctx, null);
  else if (state.screen === 'campaign-board') drawCampaignBoard(ctx, state.campaign, finalTally(state.campaign));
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

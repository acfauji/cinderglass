// Screenshot scenes: each one builds a real fight with the engine's own rules,
// stages it to an interesting moment, and draws the same frame every time for
// its seed. ?shot=cover|strike|wail|report picks one.

import { createBattle } from './battle.js';
import { buildOrder } from './turnorder.js';
import { MAPS } from './maps/index.js';
import { createCampaign, recordResult } from './campaign.js';
import { refreshIntents } from './ai.js';

function forceTurn(battle, name) {
  battle.order = buildOrder(battle);
  const idx = battle.order.indexOf(battle.units.find((u) => u.name === name)?.id);
  battle.turnIndex = idx >= 0 ? idx : 0;
  const unit = battle.active();
  if (unit) battle.beginTurn(unit);
}

function place(battle, name, x, y) {
  const u = battle.units.find((o) => o.name === name);
  if (u) {
    u.x = x;
    u.y = y;
  }
  return u;
}

function hurt(battle, name, hp) {
  const u = battle.units.find((o) => o.name === name);
  if (u) u.hp = hp;
  return u;
}

function seedLog(battle, lines) {
  for (const line of lines) battle.log(line);
}

function settle(battle) {
  refreshIntents(battle);
  battle.floats.forEach((f, i) => {
    f.t = 120 + i * 40;
  });
  battle.bursts.forEach((b, i) => {
    b.t = 200 + i * 30;
  });
}

function coverScene() {
  const battle = createBattle(MAPS[1], 7);
  battle.round = 5;
  battle.heldRounds = 4;
  place(battle, 'Korr', 4, 4);
  place(battle, 'Brann', 3, 5);
  place(battle, 'Ishe', 5, 5);
  place(battle, 'Vela', 2, 3);
  place(battle, 'Crawler', 5, 4);
  place(battle, 'Shade', 8, 2);
  place(battle, 'Piper', 9, 5);
  place(battle, 'Brute', 7, 6);
  hurt(battle, 'Crawler', 4);
  hurt(battle, 'Brute', 12);
  hurt(battle, 'Korr', 24);
  hurt(battle, 'Shade', 6);
  hurt(battle, 'Piper', 9);
  // The line is doing its job: the warded wall, the Kindled brute, the held pools.
  const brann = battle.units.find((u) => u.name === 'Brann');
  const brute = battle.units.find((u) => u.name === 'Brute');
  const vela = battle.units.find((u) => u.name === 'Vela');
  if (brann) brann.statuses.shielded = { turns: 1 };
  if (brute) brute.statuses.marked = { turns: 2 };
  if (vela) vela.statuses.shielded = { turns: 1 };
  forceTurn(battle, 'Ishe');
  battle.selectUnit(battle.units.find((u) => u.name === 'Ishe'));
  battle.chooseAbility('ember-shot');
  battle.aim(9, 5);
  battle.floatAt(5, 4, '-12', '#e0604f');
  battle.floatAt(7, 6, '-9', '#e0604f');
  battle.floatAt(3, 5, 'WARD', '#7fb8d4');
  battle.floatAt(8, 2, '-7', '#e0604f');
  battle.floatAt(9, 5, 'MISS', '#8f97a5');
  battle.floatAt(4, 4, 'CRIT 14', '#e8b45a');
  seedLog(battle, [
    'Round 3 opens: the Choir presses the lamp pools.',
    "Vela's Kindle Mark brands the Brute.",
    'Korr moves through the shard glass.',
    'Brute is knocked back by Hammerfall.',
    'Brann raises the Shieldwall: the line is warded.',
  ]);
  settle(battle);
  return { kind: 'battle', battle, campaign: { mapIndex: 1 } };
}

function strikeScene() {
  const battle = createBattle(MAPS[0], 11);
  battle.round = 2;
  place(battle, 'Brann', 3, 3);
  place(battle, 'Korr', 4, 5);
  place(battle, 'Ishe', 5, 4);
  place(battle, 'Crawler A', 6, 2);
  place(battle, 'Crawler B', 7, 5);
  place(battle, 'Piper', 9, 4);
  hurt(battle, 'Piper', 6);
  hurt(battle, 'Crawler B', 4);
  hurt(battle, 'Brann', 22);
  forceTurn(battle, 'Ishe');
  battle.selectUnit(battle.units.find((u) => u.name === 'Ishe'));
  battle.chooseAbility('ember-shot');
  battle.aim(9, 4);
  battle.floatAt(7, 5, 'MISS', '#8f97a5');
  battle.burst(6, 2, '#d9694c');
  seedLog(battle, [
    'Crawler A rends Brann for 4.',
    'Ishe lines up the Piper through the shard glass.',
    'Korr cuts Crawler B for 9 (crit).',
  ]);
  settle(battle);
  return { kind: 'battle', battle, campaign: { mapIndex: 0 } };
}

function wailScene() {
  const battle = createBattle(MAPS[2], 23);
  battle.round = 6;
  place(battle, 'Brann', 6, 3);
  place(battle, 'Korr', 7, 5);
  place(battle, 'Ishe', 5, 4);
  place(battle, 'Vela', 6, 5);
  place(battle, 'Choir Mother', 8, 4);
  place(battle, 'Shade', 9, 2);
  place(battle, 'Brute', 9, 6);
  place(battle, 'Piper', 10, 4);
  hurt(battle, 'Choir Mother', 26);
  hurt(battle, 'Brann', 11);
  hurt(battle, 'Korr', 8);
  hurt(battle, 'Ishe', 13);
  hurt(battle, 'Vela', 6);
  hurt(battle, 'Brute', 12);
  // The Mother is mid-ritual: Kindled by Vela, one wail already spent.
  const mother = battle.units.find((u) => u.name === 'Choir Mother');
  if (mother) mother.statuses.marked = { turns: 2 };
  forceTurn(battle, 'Ishe');
  battle.selectUnit(battle.units.find((u) => u.name === 'Ishe'));
  battle.chooseAbility('snare-bolt');
  battle.aim(8, 4);
  battle.shake();
  battle.floatAt(8, 4, '-7', '#e0604f');
  battle.floatAt(6, 5, 'WARD', '#7fb8d4');
  battle.floatAt(6, 3, 'WARD', '#7fb8d4');
  battle.burst(8, 4, '#e0604f');
  battle.burst(6, 3, '#7fb8d4');
  seedChoirmark(battle);
  seedLog(battle, [
    'The Choir Mother wails: every Lampwright within 2 bleeds.',
    'Vela mends Ishe for 8.',
    'Korr Shattersteps the Kindled Brute for 14!',
    'Brann raises the Shieldwall.',
    'The Mother is Kindled: her wail will not save her.',
  ]);
  settle(battle);
  return { kind: 'battle', battle, campaign: { mapIndex: 2 } };
}

function seedChoirmark(battle) {
  const brute = battle.units.find((u) => u.name === 'Brute');
  if (brute) brute.statuses.marked = { turns: 2 };
}

function reportScene() {
  // A campaign mid-war: two vigils held, the third waiting, the tally full.
  const battle = createBattle(MAPS[0], 5);
  battle.stats = { rounds: 5, dealt: 64, taken: 22, kills: 3, losses: 0, hits: 12, misses: 3, held: 0 };
  const campaign = createCampaign();
  recordResult(campaign, battle, true);
  const second = createBattle(MAPS[1], 9);
  second.stats = { rounds: 8, dealt: 71, taken: 30, kills: 4, losses: 1, hits: 17, misses: 5, held: 6 };
  recordResult(campaign, second, true);
  campaign.mapIndex = 2;
  return { kind: 'result', battle, won: true, campaign };
}

function vigilsScene() {
  // The vigil board mid-war: two held, the Choir Mouth waiting in the dark.
  const campaign = createCampaign();
  const first = createBattle(MAPS[0], 5);
  first.stats = { rounds: 5, dealt: 64, taken: 22, kills: 3, losses: 0, hits: 12, misses: 3, held: 0 };
  recordResult(campaign, first, true);
  const second = createBattle(MAPS[1], 9);
  second.stats = { rounds: 8, dealt: 71, taken: 30, kills: 4, losses: 1, hits: 17, misses: 5, held: 6 };
  recordResult(campaign, second, true);
  campaign.mapIndex = 2;
  return { kind: 'vigils', campaign };
}

const SCENES = { cover: coverScene, strike: strikeScene, wail: wailScene, report: reportScene, vigils: vigilsScene, modes: () => ({ kind: 'modes' }) };

export function buildScene(name) {
  const make = SCENES[name] ?? coverScene;
  return make();
}

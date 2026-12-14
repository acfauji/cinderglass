// The endless glass: waves of the Choir that never stop, one map that keeps
// score. Every third wave the field re-deals from the wave seed; the line
// stands as long as it stands, and the tally is the score.

import { createBattle } from './battle.js';
import { refreshIntents } from './ai.js';
import { MAPS } from './maps/index.js';
import { createRandom } from './random.js';
import { CHOIR_BY_ID } from './enemies.js';
import { living } from './unit.js';

// The wave map: the Wick Fields with the hold gone, only the Choir coming.
const ENDLESS_ROWS = [
  '............',
  '..#......#..',
  '...o....=...',
  '..=..~......',
  '....#...^...',
  '..#....=....',
  '......o.....',
  '............',
];

const WAVE_MAP = {
  id: 'endless',
  name: 'The Endless Glass',
  subtitle: 'No dawn comes',
  brief: 'The Choir keeps coming. Hold the lamp pools and stay alive.',
  objective: { type: 'survive', text: 'Survive the waves. The glass keeps score.' },
  rows: ENDLESS_ROWS,
  players: [
    { cls: 'ironshell', x: 0, y: 3, name: 'Brann' },
    { cls: 'glassblade', x: 0, y: 4, name: 'Korr' },
    { cls: 'emberarc', x: 1, y: 5, name: 'Ishe' },
    { cls: 'lampwright', x: 1, y: 4, name: 'Vela' },
  ],
  enemies: [],
};

// The Choir's order of march: the small ones first, the heavy ones from wave
// three, the Shade from five. The wave's seed deals which edge they enter.
const WAVE_TABLE = [
  ['crawler', 'crawler'],
  ['crawler', 'piper'],
  ['crawler', 'brute'],
  ['piper', 'shade'],
  ['brute', 'shade', 'crawler'],
  ['brute', 'brute', 'piper'],
];

const EDGES = [
  { x: 11, y: 1 }, { x: 11, y: 6 }, { x: 10, y: 3 },
  { x: 11, y: 4 }, { x: 10, y: 0 }, { x: 10, y: 7 },
];

export function endlessScore(battle) {
  const held = Math.max(0, battle.round - 1);
  return held * 10 + battle.stats.kills * 5 + battle.stats.dealt;
}

export function createEndlessBattle(daySeed = null) {
  const seed = daySeed ?? Math.floor(Date.now() / 86400000);
  const battle = createBattle(WAVE_MAP, seed);
  battle.endless = { wave: 0, seed, spawned: 0, score: 0 };
  return battle;
}

// The next wave: read the table by wave number, place them on the east edge,
// and name them so the turn order shows what is coming.
export function spawnWave(battle) {
  if (!battle.endless) return;
  const wave = battle.endless.wave + 1;
  const rng = createRandom(battle.endless.seed * 7919 + wave);
  const table = WAVE_TABLE[Math.min(WAVE_TABLE.length - 1, wave - 1)];
  const kinds = table.slice();
  // Every fifth wave adds one more of the last kind: the pressure never sits still.
  if (wave % 5 === 0) kinds.push(kinds[kinds.length - 1]);
  let edgeIndex = rng.int(EDGES.length);
  for (const cls of kinds) {
    let edge = EDGES[edgeIndex % EDGES.length];
    let guard = 0;
    while (battle.units.some((u) => u.alive && u.x === edge.x && u.y === edge.y) && guard < 8) {
      edgeIndex += 1;
      edge = EDGES[edgeIndex % EDGES.length];
      guard += 1;
    }
    edgeIndex += 1;
    const name = `Wave ${wave} ${kindName(cls)}`;
    const unit = battle.spawn({ ...defOf(cls), id: cls }, edge.x, edge.y, name);
    unit.wave = wave;
    battle.endless.spawned += 1;
  }
  battle.endless.wave = wave;
  battle.log(`Wave ${wave} comes out of the glass: ${kinds.length} Choir.`);
  refreshIntents(battle);
}

function kindName(cls) {
  return { crawler: 'Crawler', piper: 'Piper', brute: 'Brute', shade: 'Shade' }[cls] ?? cls;
}

function defOf(cls) {
  // The enemy registry is the single source of the Choir's bodies; the wave
  // only chooses which of them march.
  return CHOIR_BY_ID[cls];
}

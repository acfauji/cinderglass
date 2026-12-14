// The daily vigil: one fixed fight per day, the same for everyone who opens
// the game that day. The date alone picks the map, the weather (which terrain
// burns or mends) and the enemy detail, so a day has one shared puzzle.

import { MAPS } from './maps/index.js';
import { createRandom } from './random.js';

// The ember's three moods, read from the day. Each rewrites one ground rule of
// the Wick Fields, so the same map plays differently across the week.
const EMBERS = [
  { id: 'dry', name: 'The Dry Ember', note: 'Cinder vents bite deeper: standing in one costs 2 at the end of a turn.' },
  { id: 'wet', name: 'The Wet Ember', note: 'The glass is slick: every unit moves 1 further, shots fly 1 truer.' },
  { id: 'hungry', name: 'The Hungry Ember', note: 'The lamp pools give less: mending restores 1, not 2.' },
];

export function dayNumber(now = new Date()) {
  return Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86400000);
}

export function dailyConfig(now = new Date()) {
  const day = dayNumber(now);
  const rng = createRandom(day);
  const mapIndex = rng.int(3);
  const ember = EMBERS[rng.int(EMBERS.length)];
  const detail = rng.int(2);
  return { day, mapIndex, ember, detail, seed: day * 31 + 7 };
}

export function dailyBrief(cfg) {
  const map = MAPS[cfg.mapIndex];
  return {
    ...map,
    id: `daily-${cfg.day}`,
    name: `${map.name} · ${cfg.ember.name}`,
    subtitle: 'Daily Vigil',
    brief: `${cfg.ember.note}`,
    daily: cfg,
  };
}

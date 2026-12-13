// The Ash Choir's attacks: plain strikes for the small ones, a wail and a brood
// call for the Choir Mother.

import { manhattan } from '../grid.js';
import { CHOIR_BY_ID } from '../enemies.js';
import { heal } from '../unit.js';
import { enemyAt, strikePreview, reportStrike } from './common.js';

function basic(id, name, power, range, desc) {
  return {
    id,
    name,
    ap: 1,
    range,
    target: 'enemy',
    desc,
    valid(battle, unit, target) {
      return Boolean(enemyAt(battle, unit, target.x, target.y)) && manhattan(unit, target) <= range;
    },
    preview(battle, unit, target) {
      const foe = enemyAt(battle, unit, target.x, target.y);
      const p = strikePreview(battle, unit, foe, power);
      return { ...p, title: `${name} -> ${foe.name}`, lines: [] };
    },
    execute(battle, unit, target) {
      const foe = enemyAt(battle, unit, target.x, target.y);
      if (!foe) return;
      battle.spend(unit, 1);
      reportStrike(battle, unit, foe, power);
    },
  };
}

export const rend = basic('rend', 'Rend', 5, 1, 'Tearing claws. 5 power.');
export const cinderNote = basic('cinder-note', 'Cinder Note', 5, 3, 'A burning chord. 5 power at range.');
export const slagSmash = basic('slag-smash', 'Slag Smash', 9, 1, 'A molten hammer blow. 9 power.');

export const veilStep = {
  id: 'veil-step',
  name: 'Veil Step',
  ap: 2,
  range: 4,
  target: 'enemy',
  desc: 'Slip through shadow beside a foe and strike for 6.',
  valid(battle, unit, target) {
    const foe = enemyAt(battle, unit, target.x, target.y);
    if (!foe) return false;
    if (manhattan(unit, foe) > 4) return false;
    return battle.freeAdjacent(unit, foe) !== null;
  },
  preview(battle, unit, target) {
    const foe = enemyAt(battle, unit, target.x, target.y);
    const p = strikePreview(battle, unit, foe, 6);
    return { ...p, title: `Veil Step -> ${foe.name}`, lines: [] };
  },
  execute(battle, unit, target) {
    const foe = enemyAt(battle, unit, target.x, target.y);
    if (!foe) return;
    const spot = battle.freeAdjacent(unit, foe);
    if (!spot) return;
    battle.spend(unit, 2);
    battle.teleport(unit, spot.x, spot.y);
    reportStrike(battle, unit, foe, 6);
  },
};

export const choirWail = {
  id: 'choir-wail',
  name: 'Choir Wail',
  ap: 2,
  range: 2,
  target: 'self',
  desc: 'Every Lampwright within 2 takes 5 power. The Mother heals 3.',
  valid() {
    return true;
  },
  preview(battle, unit) {
    const caught = battle.units.filter((u) => u.alive && u.side !== unit.side && manhattan(u, unit) <= 2);
    return {
      pct: 100,
      parts: [],
      dmg: { min: 5, max: 5, avg: 5, crit: 5 },
      dmgText: '5 power each',
      title: 'Choir Wail',
      lines: caught.map((u) => `${u.name} (${u.hp} HP) in the wail`),
    };
  },
  execute(battle, unit) {
    battle.spend(unit, 2);
    battle.shake();
    for (const foe of battle.units.filter((u) => u.alive && u.side !== unit.side && manhattan(u, unit) <= 2)) {
      battle.attack(unit, foe, 5, { alwaysHits: true });
    }
    const healed = heal(unit, 3);
    if (healed > 0) battle.float(unit, `+${healed}`, '#7fd48a');
    battle.log('The Choir Mother wails, and the glass rings.');
  },
};

export const broodCall = {
  id: 'brood-call',
  name: 'Brood Call',
  ap: 2,
  range: 1,
  target: 'self',
  desc: 'Summon a Cinder Crawler on a free tile beside the Mother.',
  valid(battle, unit) {
    return battle.units.some((u) => !u.alive || true) && battle.freeAdjacent(unit, unit) !== null;
  },
  preview() {
    return {
      pct: 100,
      parts: [],
      dmg: { min: 0, max: 0, avg: 0, crit: 0 },
      dmgText: 'summon',
      title: 'Brood Call',
      lines: ['A Cinder Crawler joins the choir'],
    };
  },
  execute(battle, unit) {
    const spot = battle.freeAdjacent(unit, unit);
    if (!spot) return;
    battle.spend(unit, 2);
    battle.spawn(CHOIR_BY_ID.crawler, spot.x, spot.y);
    battle.log('The Choir Mother calls, and a Crawler crawls out of the glass.');
  },
};

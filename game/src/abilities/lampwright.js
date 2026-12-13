// Vela's kit: the mark that everything else cashes in, and the mend that keeps
// the line standing.

import { manhattan } from '../grid.js';
import { addStatus, heal } from '../unit.js';
import { enemyAt, allyAt } from './common.js';

export const kindleMark = {
  id: 'kindle-mark',
  name: 'Kindle Mark',
  ap: 1,
  range: 3,
  target: 'enemy',
  desc: 'Brand a foe: Kindled takes +3 damage from every hit for 2 turns. 1 chip damage.',
  valid(battle, unit, target) {
    return Boolean(enemyAt(battle, unit, target.x, target.y)) && manhattan(unit, target) <= 3;
  },
  preview(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    return {
      pct: 100,
      parts: [],
      dmg: { min: 1, max: 1, avg: 1, crit: 1 },
      dmgText: '1 dmg + Kindled',
      title: `Kindle Mark -> ${enemy.name}`,
      lines: ['Kindled: +3 damage taken, 2 turns'],
    };
  },
  execute(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    if (!enemy) return;
    battle.spend(unit, 1);
    battle.attack(unit, enemy, 1, { alwaysHits: true });
    if (enemy.alive) {
      addStatus(enemy, 'marked');
      battle.log(`${enemy.name} is Kindled: the next hits land harder.`);
      battle.float(enemy, 'KINDLED', '#f0a04a');
    }
  },
};

export const mend = {
  id: 'mend',
  name: 'Mend',
  ap: 2,
  range: 3,
  target: 'ally',
  desc: 'Restore 8 HP to an ally within 3 and clear Frayed.',
  valid(battle, unit, target) {
    return Boolean(allyAt(battle, unit, target.x, target.y)) && manhattan(unit, target) <= 3;
  },
  preview(battle, unit, target) {
    const ally = allyAt(battle, unit, target.x, target.y);
    return {
      pct: 100,
      parts: [],
      dmg: { min: 8, max: 8, avg: 8, crit: 8 },
      dmgText: 'heal 8',
      title: `Mend -> ${ally.name}`,
      lines: [`${ally.name}: ${ally.hp}/${ally.maxHp} HP`],
    };
  },
  execute(battle, unit, target) {
    const ally = allyAt(battle, unit, target.x, target.y);
    if (!ally) return;
    battle.spend(unit, 2);
    const healed = heal(ally, 8);
    delete ally.statuses.bleeding;
    battle.log(`Vela mends ${ally.name} for ${healed}.`);
    battle.float(ally, `+${healed}`, '#7fd48a');
    battle.burst(ally.x, ally.y, '#7fd48a');
  },
};

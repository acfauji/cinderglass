// Ishe's kit: long shots that punish open ground, and a snare that holds a
// target still for the blade.

import { manhattan } from '../grid.js';
import { addStatus } from '../unit.js';
import { enemyAt, strikePreview, reportStrike } from './common.js';

export const emberShot = {
  id: 'ember-shot',
  name: 'Ember Shot',
  ap: 1,
  range: 4,
  target: 'enemy',
  desc: 'A burning arrow. 6 power up to 4 tiles.',
  valid(battle, unit, target) {
    return Boolean(enemyAt(battle, unit, target.x, target.y)) && manhattan(unit, target) <= 4;
  },
  preview(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    const p = strikePreview(battle, unit, enemy, 6);
    return { ...p, title: `Ember Shot -> ${enemy.name}`, lines: [] };
  },
  execute(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    if (!enemy) return;
    battle.spend(unit, 1);
    reportStrike(battle, unit, enemy, 6);
  },
};

export const snareBolt = {
  id: 'snare-bolt',
  name: 'Snare Bolt',
  ap: 2,
  range: 4,
  target: 'enemy',
  desc: '3 power, and the target is Snared: it cannot move, and is easier to hit.',
  valid(battle, unit, target) {
    return Boolean(enemyAt(battle, unit, target.x, target.y)) && manhattan(unit, target) <= 4;
  },
  preview(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    const p = strikePreview(battle, unit, enemy, 3);
    return { ...p, title: `Snare Bolt -> ${enemy.name}`, lines: ['On hit: Snared (no move, +10% to hit)'] };
  },
  execute(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    if (!enemy) return;
    battle.spend(unit, 2);
    const res = reportStrike(battle, unit, enemy, 3);
    if (res.hit && enemy.alive) {
      addStatus(enemy, 'rooted');
      battle.log(`${enemy.name} is Snared.`);
    }
  },
};

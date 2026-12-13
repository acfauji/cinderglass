// Korr's kit: a fast blade that turns a Kindled mark into a killing stroke.

import { manhattan } from '../grid.js';
import { addStatus } from '../unit.js';
import { enemyAt, strikePreview, reportStrike } from './common.js';

export const glassCut = {
  id: 'glass-cut',
  name: 'Glass Cut',
  ap: 1,
  range: 1,
  target: 'enemy',
  desc: 'A clean cut with the shard edge. 7 power.',
  valid(battle, unit, target) {
    return Boolean(enemyAt(battle, unit, target.x, target.y)) && manhattan(unit, target) <= 1;
  },
  preview(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    const p = strikePreview(battle, unit, enemy, 7);
    return { ...p, title: `Glass Cut -> ${enemy.name}`, lines: [] };
  },
  execute(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    if (!enemy) return;
    battle.spend(unit, 1);
    reportStrike(battle, unit, enemy, 7);
  },
};

export const shatterstep = {
  id: 'shatterstep',
  name: 'Shatterstep',
  ap: 2,
  range: 3,
  target: 'enemy',
  desc: 'Dash to a foe within 3 and strike for 8; +6 more against a Kindled target.',
  valid(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    if (!enemy) return false;
    if (manhattan(unit, enemy) > 3) return false;
    return battle.freeAdjacent(unit, enemy) !== null;
  },
  preview(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    const bonus = enemy?.statuses.marked ? 6 : 0;
    const p = strikePreview(battle, unit, enemy, 8 + bonus);
    return {
      ...p,
      title: `Shatterstep -> ${enemy?.name ?? '?'}`,
      lines: bonus ? ['Kindled target: +6 power'] : ['Tip: Kindle the target first for +6'],
    };
  },
  execute(battle, unit, target, rng) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    if (!enemy) return;
    const spot = battle.freeAdjacent(unit, enemy);
    if (!spot) return;
    battle.spend(unit, 2);
    battle.teleport(unit, spot.x, spot.y);
    const bonus = enemy.statuses.marked ? 6 : 0;
    if (bonus) battle.log(`${enemy.name} is Kindled: Shatterstep bites deeper.`);
    reportStrike(battle, unit, enemy, 8 + bonus);
    if (enemy.alive && rng.chance(0.5)) {
      addStatus(enemy, 'bleeding');
      battle.log(`${enemy.name} is Frayed.`);
    }
  },
};

// Brann's kit: the hammer that clears a tile and the ward that makes a line
// hold.

import { manhattan, inBounds } from '../grid.js';
import { addStatus } from '../unit.js';
import { occupied } from '../pathfind.js';
import { passable } from '../terrain.js';
import { enemyAt, strikePreview, reportStrike } from './common.js';

export const hammerfall = {
  id: 'hammerfall',
  name: 'Hammerfall',
  ap: 1,
  range: 1,
  target: 'enemy',
  desc: '7 power and knock the target back one tile.',
  valid(battle, unit, target) {
    return Boolean(enemyAt(battle, unit, target.x, target.y)) && manhattan(unit, target) <= 1;
  },
  preview(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    const p = strikePreview(battle, unit, enemy, 7);
    return { ...p, title: `Hammerfall -> ${enemy.name}`, lines: ['On hit: knocked back 1 tile'] };
  },
  execute(battle, unit, target) {
    const enemy = enemyAt(battle, unit, target.x, target.y);
    if (!enemy) return;
    battle.spend(unit, 1);
    const res = reportStrike(battle, unit, enemy, 7);
    if (!res.hit || !enemy.alive) return;
    const dx = Math.sign(enemy.x - unit.x);
    const dy = Math.sign(enemy.y - unit.y);
    const nx = enemy.x + dx;
    const ny = enemy.y + dy;
    if (inBounds(nx, ny) && passable(battle, nx, ny) && !occupied(battle, nx, ny, enemy.id)) {
      enemy.x = nx;
      enemy.y = ny;
      battle.log(`${enemy.name} is knocked back.`);
      battle.burst(nx, ny, '#c9a44a');
    }
  },
};

export const shieldwall = {
  id: 'shieldwall',
  name: 'Shieldwall',
  ap: 2,
  range: 1,
  target: 'self',
  desc: 'Ward Brann and every ally beside him: +3 armour for 2 turns.',
  valid() {
    return true;
  },
  preview(battle, unit) {
    const beside = battle.units.filter((u) => u.alive && u.side === unit.side && manhattan(u, unit) <= 1);
    return {
      pct: 100,
      parts: [],
      dmg: { min: 0, max: 0, avg: 0, crit: 0 },
      dmgText: 'ward',
      title: 'Shieldwall',
      lines: beside.map((u) => `${u.name}: Warded (+3 armour)`),
    };
  },
  execute(battle, unit) {
    battle.spend(unit, 2);
    const beside = battle.units.filter((u) => u.alive && u.side === unit.side && manhattan(u, unit) <= 1);
    for (const u of beside) {
      addStatus(u, 'shielded', 2);
      battle.float(u, 'WARD', '#7fb8d4');
    }
    battle.log(`Brann raises the Shieldwall: ${beside.map((u) => u.name).join(', ')} Warded.`);
  },
};

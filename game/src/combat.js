// Combat maths: hit chance with every modifier spelled out, damage spread and
// the one resolved strike every ability and enemy attack goes through. The
// preview card and the real roll read the same numbers, so what you see is what
// the dice get.

import { manhattan } from './grid.js';
import { sightLine } from './los.js';
import { damage, addStatus } from './unit.js';
import { statusArmor, statusTaken } from './statuses.js';

export function hitChance(battle, attacker, defender) {
  const dist = manhattan(attacker, defender);
  const sight = sightLine(battle, attacker, defender);
  const parts = [{ label: 'base aim', value: 92 + attacker.accuracy }];
  let pct = 92 + attacker.accuracy;
  const rangePen = Math.max(0, dist - 1) * 4;
  if (rangePen > 0) {
    pct -= rangePen;
    parts.push({ label: `${dist} tiles away`, value: -rangePen });
  }
  if (sight.cover > 0) {
    const c = sight.cover * 6;
    pct -= c;
    parts.push({ label: 'shard glass cover', value: -c });
  }
  if (defender.statuses.rooted) {
    pct += 10;
    parts.push({ label: 'target snared', value: 10 });
  }
  if (defender.statuses.frenzied) {
    pct += 5;
    parts.push({ label: 'target reckless', value: 5 });
  }
  pct = Math.max(25, Math.min(98, Math.round(pct)));
  return { pct, parts, blocked: sight.blocked, cover: sight.cover, dist };
}

export function damageRange(attacker, defender, power) {
  const raw = power + Math.floor(attacker.attack / 2) - defender.armor - statusArmor(defender) + statusTaken(defender);
  const base = Math.max(1, Math.round(raw));
  return { min: Math.max(1, base - 1), max: base + 1, avg: base, crit: Math.max(2, Math.round(base * 1.6)) };
}

export function strike(battle, attacker, defender, power, rng) {
  const { pct, blocked, cover } = hitChance(battle, attacker, defender);
  if (blocked) {
    return { hit: false, dmg: 0, reason: 'an obsidian pillar blocks the line', pct };
  }
  if (rng.int(100) >= pct) {
    const why = cover > 0 ? `shard glass cover (-${cover * 6}%)` : `${manhattan(attacker, defender)} tiles is a long shot`;
    return { hit: false, dmg: 0, reason: why, pct };
  }
  const spread = damageRange(attacker, defender, power);
  const crit = rng.chance(0.15);
  const roll = rng.int(spread.max - spread.min + 1) + spread.min;
  const amount = crit ? Math.max(roll, spread.crit) : roll;
  const dealt = damage(defender, amount);
  if (!defender.alive) battle.onKill?.(defender, attacker);
  return { hit: true, dmg: dealt, crit, pct };
}

export function applyMark(unit) {
  addStatus(unit, 'marked');
}

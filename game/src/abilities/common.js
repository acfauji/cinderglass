// Small helpers every ability shares: who is inside a range, and how a strike
// is reported to the board, the log and the preview card.

import { manhattan } from '../grid.js';
import { hitChance, damageRange } from '../combat.js';
import { unitAt, living } from '../unit.js';

export function targetsInRange(battle, unit, range, side) {
  return living(battle, side).filter((u) => u.id !== unit.id && manhattan(unit, u) <= range);
}

export function enemyAt(battle, unit, x, y) {
  const u = unitAt(battle, x, y);
  return u && u.side !== unit.side ? u : null;
}

export function allyAt(battle, unit, x, y) {
  const u = unitAt(battle, x, y);
  return u && u.side === unit.side ? u : null;
}

export function strikePreview(battle, attacker, defender, power) {
  const hit = hitChance(battle, attacker, defender);
  const dmg = damageRange(attacker, defender, power);
  return {
    pct: hit.pct,
    parts: hit.parts,
    blocked: hit.blocked,
    dmg,
    dmgText: `${dmg.min}-${dmg.max} dmg (crit ${dmg.crit})`,
  };
}

export function reportStrike(battle, attacker, defender, power) {
  const res = battle.attack(attacker, defender, power);
  return res;
}

// Small helpers every ability shares: who is inside a range, and how a strike
// is reported to the board, the log and the preview card.

import { manhattan } from '../grid.js';
import { hitChance, damageRange } from '../combat.js';
import { unitAt, living } from '../unit.js';

// One crit die in the engine, so the preview card and the roll agree.
export const CRIT_CHANCE = 0.15;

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
  const leaves = Math.max(0, defender.hp - dmg.avg);
  const why = hit.parts
    .slice(1)
    .map((p) => `${p.label} ${p.value > 0 ? '+' : ''}${p.value}`)
    .join(', ');
  return {
    pct: hit.pct,
    parts: hit.parts,
    blocked: hit.blocked,
    dmg,
    leaves,
    why,
    dmgText: `${dmg.min}-${dmg.max} dmg :: ${hit.pct}% to hit :: crit ${Math.round(CRIT_CHANCE * 100)}% for ${dmg.crit} :: leaves ${leaves} HP`,
    bothHp: `${defender.name} ${defender.hp}\u2192${leaves} \u00b7 ${attacker.name} stays ${attacker.hp}/${attacker.maxHp} \u2014 no counterattack`,
  };
}

export function reportStrike(battle, attacker, defender, power) {
  const res = battle.attack(attacker, defender, power);
  return res;
}

// The Ash Choir's mind: each enemy class picks a target by its temperament,
// walks the cheapest safe route and spends its action points on the best move
// it can make. Its plan is shown on the board as a named intent plate.

import { manhattan } from './grid.js';
import { reachable, pathTo } from './pathfind.js';
import { terrainAt } from './terrain.js';
import { living } from './unit.js';
import { abilityOf } from './abilities/index.js';

function pickTarget(battle, unit) {
  const foes = living(battle, 'lamp');
  if (foes.length === 0) return null;
  const mind = unit.mind ?? 'press';
  if (mind === 'weakest') {
    return foes.slice().sort((a, b) => a.hp - b.hp || manhattan(unit, a) - manhattan(unit, b))[0];
  }
  if (mind === 'farthest') {
    return foes.slice().sort((a, b) => manhattan(unit, b) - manhattan(unit, a))[0];
  }
  return foes.slice().sort((a, b) => manhattan(unit, a) - manhattan(unit, b))[0];
}

function bestAbility(battle, unit, target) {
  const usable = unit.abilities
    .map((id) => abilityOf(id))
    .filter((ab) => ab.valid(battle, unit, { x: target.x, y: target.y }));
  if (usable.length === 0) return null;
  return usable.sort((a, b) => b.ap - a.ap)[0];
}

// Tile score for movement: get close, keep cover, stay off vents.
function tileScore(battle, unit, tile, target) {
  let score = -manhattan(tile, target) * 10;
  const t = terrainAt(battle, tile.x, tile.y);
  if (t.id === 'glass') score += 4;
  if (t.id === 'vent') score -= 6;
  if (t.id === 'lamp') score -= 2;
  return score;
}

export function planIntent(battle, unit) {
  const target = pickTarget(battle, unit);
  if (!target) {
    unit.intent = null;
    return;
  }
  const ab = bestAbility(battle, unit, target);
  const verb = ab ? ab.name : 'Close in';
  unit.intent = { label: `${verb}: ${target.name}`, targetId: target.id };
}

export function refreshIntents(battle) {
  for (const u of living(battle, 'choir')) planIntent(battle, u);
}

export function takeTurn(battle, unit) {
  if (!unit.alive || battle.ended) return;
  let guard = 0;
  while (unit.ap > 0 && !battle.ended && guard < 6) {
    guard += 1;
    const target = pickTarget(battle, unit);
    if (!target) break;
    const ab = bestAbility(battle, unit, target);
    if (ab && unit.ap >= ab.ap) {
      unit.intent = { label: `${ab.name}: ${target.name}`, targetId: target.id };
      ab.execute(battle, unit, { x: target.x, y: target.y }, battle.rng);
      continue;
    }
    if (unit.rootedNow || unit.hasMoved) break;
    const reach = reachable(battle, unit);
    let best = null;
    let bestScore = -Infinity;
    for (const [k, node] of reach) {
      const [x, y] = k.split(',').map(Number);
      const s = tileScore(battle, unit, { x, y }, target);
      if (s > bestScore) {
        bestScore = s;
        best = { x, y, node };
      }
    }
    if (!best) break;
    const path = pathTo(reach, best.x, best.y);
    const step = path[0] ?? best;
    unit.x = step.x;
    unit.y = step.y;
    unit.ap -= 1;
    unit.hasMoved = true;
    battle.log(`${unit.name} moves toward ${target.name}.`);
  }
  if (unit.ap > 0 && unit.abilities.length > 0) {
    const target = pickTarget(battle, unit);
    const ab = target ? bestAbility(battle, unit, target) : null;
    if (!ab) unit.intent = target ? { label: `Hold: ${target.name}`, targetId: target.id } : null;
  }
}

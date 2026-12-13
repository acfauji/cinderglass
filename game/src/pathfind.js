// Movement search: a cost-bounded Dijkstra over the board gives every tile a
// unit can reach this turn, and the path the AI walks back to its target.

import { key, parseKey, neighbors } from './grid.js';
import { passable, terrainAt } from './terrain.js';

export function occupied(battle, x, y, exceptId = null) {
  return battle.units.some((u) => u.alive && u.x === x && u.y === y && u.id !== exceptId);
}

// Map of "x,y" -> { cost, from } for every tile reachable within budget.
export function reachable(battle, unit) {
  const start = key(unit.x, unit.y);
  const best = new Map([[start, { cost: 0, from: null }]]);
  const frontier = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (frontier.length > 0) {
    frontier.sort((a, b) => a.cost - b.cost);
    const cur = frontier.shift();
    for (const n of neighbors(cur.x, cur.y)) {
      if (!passable(battle, n.x, n.y)) continue;
      if (occupied(battle, n.x, n.y, unit.id)) continue;
      const next = cur.cost + terrainAt(battle, n.x, n.y).cost;
      if (next > unit.move) continue;
      const k = key(n.x, n.y);
      const known = best.get(k);
      if (!known || next < known.cost) {
        best.set(k, { cost: next, from: key(cur.x, cur.y) });
        frontier.push({ x: n.x, y: n.y, cost: next });
      }
    }
  }
  best.delete(start);
  return best;
}

export function pathTo(reach, x, y) {
  const out = [];
  let k = key(x, y);
  while (reach.has(k)) {
    const node = reach.get(k);
    const [px, py] = parseKey(k);
    out.push({ x: px, y: py });
    k = node.from;
    if (!k) break;
  }
  return out.reverse();
}

// Line of sight and cover: a straight line between two tiles is walked tile by
// tile; obsidian pillars stop it, shard glass along the way grants cover.

import { inBounds } from './grid.js';
import { terrainAt } from './terrain.js';

function lineTiles(a, b) {
  const out = [];
  let x0 = a.x;
  let y0 = a.y;
  const x1 = b.x;
  const y1 = b.y;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  for (let guard = 0; guard < 64; guard += 1) {
    out.push({ x: x0, y: y0 });
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }
  return out;
}

// Returns { blocked, cover, wallAt }: the reason a shot cannot land, or the
// cover bonus its target enjoys from the tiles between.
export function sightLine(battle, from, to) {
  const line = lineTiles(from, to);
  let cover = 0;
  for (let i = 1; i < line.length - 1; i += 1) {
    const p = line[i];
    if (!inBounds(p.x, p.y)) continue;
    const t = terrainAt(battle, p.x, p.y);
    if (t.blocks) return { blocked: true, cover: 0, wallAt: p };
    if (t.cover > 0) cover = Math.max(cover, t.cover);
  }
  const target = terrainAt(battle, to.x, to.y);
  if (target.cover > 0) cover = Math.max(cover, target.cover);
  return { blocked: false, cover, wallAt: null };
}

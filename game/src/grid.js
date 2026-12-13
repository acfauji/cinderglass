// Grid coordinates: tile keys, bounds, distance and neighbourhoods.
// Every board question ("what is next to what") goes through these helpers.

import { COLS, ROWS } from './config.js';

export const key = (x, y) => `${x},${y}`;
export const parseKey = (k) => k.split(',').map(Number);
export const inBounds = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;

export function manhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function neighbors(x, y) {
  return [
    { x: x + 1, y },
    { x: x - 1, y },
    { x, y: y + 1 },
    { x, y: y - 1 },
  ].filter((p) => inBounds(p.x, p.y));
}

export function* eachTile() {
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) yield { x, y };
  }
}

// A ring of tiles exactly `r` steps away (Manhattan), for range overlays.
export function ring(center, r) {
  const out = [];
  for (const p of eachTile()) {
    if (manhattan(center, p) === r) out.push(p);
  }
  return out;
}

export function within(center, r) {
  const out = [];
  for (const p of eachTile()) {
    if (manhattan(center, p) <= r) out.push(p);
  }
  return out;
}

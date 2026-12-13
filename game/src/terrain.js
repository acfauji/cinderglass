// Terrain: what each tile of the Cinder Glass costs, covers and does at the end
// of a unit's turn. Maps are written as rows of these single characters.

export const TERRAIN = {
  '.': { id: 'floor', name: 'Glass Flat', cost: 1, cover: 0, blocks: false, color: '#2e3d52', edge: '#4a617f' },
  '~': { id: 'ash', name: 'Ash Drift', cost: 2, cover: 0, blocks: false, color: '#3a332b', edge: '#5c5044' },
  '=': { id: 'glass', name: 'Shard Glass', cost: 1, cover: 2, blocks: false, color: '#28424f', edge: '#6f97a8' },
  '#': { id: 'pillar', name: 'Obsidian Pillar', cost: 99, cover: 0, blocks: true, color: '#141a24', edge: '#3a4a63' },
  '^': { id: 'vent', name: 'Cinder Vent', cost: 1, cover: 0, blocks: false, color: '#33221c', edge: '#7a3d2a', endTurn: 'burn' },
  o: { id: 'lamp', name: 'Lamp Pool', cost: 1, cover: 0, blocks: false, color: '#2f2a1c', edge: '#c9a44a', endTurn: 'mend' },
};

export function parseTerrain(rows) {
  const grid = [];
  for (const row of rows) {
    const line = [];
    for (const ch of row) line.push(TERRAIN[ch] ?? TERRAIN['.']);
    grid.push(line);
  }
  return grid;
}

export function terrainAt(battle, x, y) {
  return battle.terrain[y][x];
}

export function passable(battle, x, y) {
  const t = battle.terrain[y]?.[x];
  return Boolean(t) && !t.blocks;
}

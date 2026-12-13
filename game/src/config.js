// Shared constants: board geometry, panel layout, timing and the Cinder Glass palette.
// One place to retune the whole game; every other module reads from here.

export const TILE = 64;
export const COLS = 12;
export const ROWS = 8;

export const VIEW = { w: 1280, h: 720 };
export const BOARD = { x: 16, y: 112, w: COLS * TILE, h: ROWS * TILE };
export const PANEL = { x: 800, y: 112, w: 464, h: 512 };
export const FOOTER = { x: 16, y: 636, w: 1248, h: 72 };

export const PALETTE = {
  night: '#0b0f16',
  deep: '#121a26',
  board: '#243040',
  boardLines: '#33465e',
  ash: '#4a4038',
  glass: '#6f97a8',
  vent: '#3d2a24',
  lamp: '#c9a44a',
  pillar: '#232a36',
  lampUnit: '#6fd3c7',
  lampUnit2: '#8fb8e8',
  choirUnit: '#d9694c',
  choirUnit2: '#b04a7a',
  text: '#e8e4da',
  dim: '#8f97a5',
  good: '#7fd48a',
  bad: '#e0604f',
  warn: '#e8b45a',
  ink: '#070a10',
  card: '#16202d',
  cardEdge: '#2c3a4e',
  select: '#f2d479',
  moveTile: 'rgba(111, 211, 199, 0.28)',
  attackTile: 'rgba(217, 105, 76, 0.26)',
  aimTile: 'rgba(242, 212, 121, 0.34)',
};

export const FONT = {
  ui: '16px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  small: '13px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  tiny: '11px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  head: '700 20px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  title: '800 46px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  name: '700 15px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
};

// Live-play pacing, in milliseconds. Screenshot scenes run with instant timing.
export const TIMING = {
  moveStep: 90,
  aiThink: 420,
  aiStep: 260,
  floatRise: 900,
  flash: 180,
  particleLife: 700,
};

export const AP_PER_TURN = 2;

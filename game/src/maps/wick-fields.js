// Map 2, The Wick Fields: a hold. Both lamp pools must stand lit at the end of
// six different rounds, before the glass closes at round ten.

export default {
  id: 'wick-fields',
  name: 'The Wick Fields',
  subtitle: 'Second Vigil',
  brief: 'Two lamp pools, one line. Stand in both at the end of six rounds.',
  objective: { type: 'hold', text: 'Hold both lamp pools for 6 rounds (by round 10)', tiles: [[3, 2], [8, 6]], rounds: 6, limit: 10 },
  rows: [
    '............',
    '..#......#..',
    '...o....=...',
    '..=..~......',
    '....#...^...',
    '..#....=....',
    '......o.....',
    '............',
  ],
  players: [
    { cls: 'ironshell', x: 0, y: 3, name: 'Brann' },
    { cls: 'glassblade', x: 0, y: 4, name: 'Korr' },
    { cls: 'emberarc', x: 1, y: 5, name: 'Ishe' },
    { cls: 'lampwright', x: 1, y: 4, name: 'Vela' },
  ],
  enemies: [
    { cls: 'crawler', x: 11, y: 1, name: 'Crawler' },
    { cls: 'shade', x: 11, y: 6, name: 'Shade' },
    { cls: 'piper', x: 10, y: 3, name: 'Piper' },
    { cls: 'brute', x: 11, y: 4, name: 'Brute' },
  ],
};

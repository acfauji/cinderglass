// Map 1, The Lamp Line: a straight skirmish on the glass, four Choir against
// three Lampwrights. Ends when one side is gone.

export default {
  id: 'lamp-line',
  name: 'The Lamp Line',
  subtitle: 'First Vigil',
  brief: 'Crawlers spill over the glass. Hold the line and scatter them.',
  objective: { type: 'eliminate', text: 'Defeat every Ash Choir unit' },
  rows: [
    '............',
    '..#....#....',
    '....==......',
    '..~....~....',
    '....^.......',
    '..#....#....',
    '............',
    '............',
  ],
  players: [
    { cls: 'ironshell', x: 1, y: 3, name: 'Brann' },
    { cls: 'glassblade', x: 1, y: 4, name: 'Korr' },
    { cls: 'emberarc', x: 0, y: 5, name: 'Ishe' },
  ],
  enemies: [
    { cls: 'crawler', x: 10, y: 2, name: 'Crawler A' },
    { cls: 'crawler', x: 10, y: 5, name: 'Crawler B' },
    { cls: 'piper', x: 11, y: 3, name: 'Piper' },
  ],
};

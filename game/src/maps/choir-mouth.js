// Map 3, The Choir Mouth: the boss. The Choir Mother and her brood must fall;
// the fight ends the moment she is still.

export default {
  id: 'choir-mouth',
  name: 'The Choir Mouth',
  subtitle: 'Last Vigil',
  brief: 'The Choir Mother sings from the pillar ring. End the wail.',
  objective: { type: 'boss', text: 'Defeat the Choir Mother' },
  rows: [
    '............',
    '...##..##...',
    '..=..^^..=..',
    '..#..##..#..',
    '..=..^^..=..',
    '...##..##...',
    '....o..o....',
    '............',
  ],
  players: [
    { cls: 'ironshell', x: 1, y: 1, name: 'Brann' },
    { cls: 'glassblade', x: 1, y: 6, name: 'Korr' },
    { cls: 'emberarc', x: 0, y: 4, name: 'Ishe' },
    { cls: 'lampwright', x: 0, y: 5, name: 'Vela' },
  ],
  enemies: [
    { cls: 'mother', x: 10, y: 3, name: 'Choir Mother' },
    { cls: 'shade', x: 9, y: 1, name: 'Shade' },
    { cls: 'brute', x: 9, y: 6, name: 'Brute' },
    { cls: 'piper', x: 11, y: 4, name: 'Piper' },
    { cls: 'crawler', x: 10, y: 6, name: 'Crawler' },
  ],
};

// Status effects: small timed riders on a unit. The table holds only data; the
// rules that read it live in combat.js and battle.js.

export const STATUSES = {
  marked: {
    name: 'Kindled',
    glyph: 'K',
    color: '#f0a04a',
    turns: 2,
    hint: 'takes +3 damage from the next hit',
  },
  rooted: {
    name: 'Snared',
    glyph: 'S',
    color: '#a06ad9',
    turns: 1,
    hint: 'cannot move',
  },
  shielded: {
    name: 'Warded',
    glyph: 'W',
    color: '#7fb8d4',
    turns: 1,
    hint: '+3 armour',
  },
  bleeding: {
    name: 'Frayed',
    glyph: 'F',
    color: '#d9506a',
    turns: 2,
    hint: 'loses 1 HP at end of turn',
  },
  frenzied: {
    name: 'Frenzied',
    glyph: '!',
    color: '#e0604f',
    turns: 1,
    hint: '+4 attack, -2 armour',
  },
};

export function statusArmor(unit) {
  return unit.statuses.shielded ? 3 : 0;
}

export function statusTaken(unit) {
  return unit.statuses.marked ? 3 : 0;
}

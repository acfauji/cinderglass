// Units: one instance of a class on the board, its health, action points and
// statuses. Pure data plus small mutators; rules live in combat.js.

import { AP_PER_TURN } from './config.js';
import { STATUSES } from './statuses.js';

let nextId = 1;

export function makeUnit(def, side, x, y, name) {
  return {
    id: `${side}-${nextId++}`,
    cls: def.id,
    side,
    name: name ?? def.name,
    title: def.title,
    glyph: def.glyph,
    shape: def.shape,
    color: def.color,
    x,
    y,
    maxHp: def.hp,
    hp: def.hp,
    armor: def.armor,
    speed: def.speed,
    move: def.move,
    range: def.range,
    attack: def.attack,
    accuracy: def.accuracy ?? 0,
    abilities: def.abilities ?? [],
    mind: def.mind ?? 'press',
    ap: AP_PER_TURN,
    maxAp: AP_PER_TURN,
    alive: true,
    statuses: {},
    intent: null,
    hasMoved: false,
  };
}

export function resetAp(unit) {
  unit.ap = unit.maxAp;
  unit.hasMoved = false;
}

export function addStatus(unit, id, turns = null) {
  const def = STATUSES[id];
  if (!def) return;
  unit.statuses[id] = { turns: turns ?? def.turns };
}

export function tickStatuses(unit) {
  for (const [id, st] of Object.entries(unit.statuses)) {
    st.turns -= 1;
    if (st.turns <= 0) delete unit.statuses[id];
  }
}

export function damage(unit, amount) {
  const dealt = Math.max(1, Math.round(amount));
  unit.hp = Math.max(0, unit.hp - dealt);
  if (unit.hp === 0) unit.alive = false;
  return dealt;
}

export function heal(unit, amount) {
  const before = unit.hp;
  unit.hp = Math.min(unit.maxHp, unit.hp + Math.round(amount));
  return unit.hp - before;
}

export function living(battle, side = null) {
  return battle.units.filter((u) => u.alive && (side === null || u.side === side));
}

export function unitAt(battle, x, y) {
  return battle.units.find((u) => u.alive && u.x === x && u.y === y) ?? null;
}

export function unitById(battle, id) {
  return battle.units.find((u) => u.id === id) ?? null;
}

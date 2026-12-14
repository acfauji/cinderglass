// The battle: one fight on one map. It owns the units, the round and turn ring,
// what is selected, the log and the little effects the renderer plays. The UI
// and the AI both drive it through the methods here, and nothing else mutates
// a fight.

import { AP_PER_TURN } from './config.js';
import { createRandom } from './random.js';
import { parseTerrain, terrainAt } from './terrain.js';
import { makeUnit, living, unitAt, resetAp, tickStatuses, damage, heal } from './unit.js';
import { ROSTER_BY_ID } from './roster.js';
import { CHOIR_BY_ID } from './enemies.js';
import { ABILITIES, abilityOf } from './abilities/index.js';
import { buildOrder, advanceTurn } from './turnorder.js';
import { reachable } from './pathfind.js';
import { strike } from './combat.js';
import { inBounds, manhattan } from './grid.js';
import { occupied } from './pathfind.js';
import { passable } from './terrain.js';

export function createBattle(map, seed = 1) {
  const battle = {
    map,
    terrain: parseTerrain(map.rows),
    units: [],
    round: 1,
    order: [],
    turnIndex: -1,
    phase: 'player',
    selectedId: null,
    abilityId: null,
    hover: null,
    preview: null,
    log: [],
    floats: [],
    bursts: [],
    shakeT: 0,
    winner: null,
    ended: false,
    rng: createRandom(seed),
    stats: { rounds: 0, dealt: 0, taken: 0, kills: 0, losses: 0, hits: 0, misses: 0, held: 0 },
    objective: map.objective,
    heldRounds: 0,
  };

  for (const p of map.players) {
    const def = ROSTER_BY_ID[p.cls];
    battle.units.push(makeUnit(def, 'lamp', p.x, p.y, p.name));
  }
  for (const e of map.enemies) {
    const def = CHOIR_BY_ID[e.cls];
    battle.units.push(makeUnit(def, 'choir', e.x, e.y, e.name));
  }

  battle.onKill = (dead, killer) => {
    battle.log(`${dead.name} falls.`);
    battle.burst(dead.x, dead.y, dead.color);
    if (dead.side === 'choir') battle.stats.kills += 1;
    else battle.stats.losses += 1;
    battle.checkOutcome();
  };

  attachRules(battle);
  battle.log(map.brief ?? 'The glass is quiet. Hold the lamp line.');
  battle.startRound();
  return battle;
}

function attachRules(b) {
  b.log = (text) => {
    b.logLines = b.logLines ?? [];
    b.logLines.push(text);
    if (b.logLines.length > 60) b.logLines.shift();
  };
  b.logLines = [];

  b.float = (unit, text, color = '#e8e4da') => {
    b.floats.push({ x: unit.x, y: unit.y, text, color, t: 0 });
  };
  b.floatAt = (x, y, text, color = '#e8e4da') => {
    b.floats.push({ x, y, text, color, t: 0 });
  };
  b.burst = (x, y, color = '#e8e4da') => {
    b.bursts.push({ x, y, color, t: 0, seed: b.rng.int(1000) });
  };
  b.shake = () => {
    b.shakeT = 1;
  };

  b.active = () => {
    const id = b.order[b.turnIndex];
    return b.units.find((u) => u.id === id && u.alive) ?? null;
  };

  b.startRound = () => {
    b.order = buildOrder(b);
    b.turnIndex = -1;
    b.stats.rounds = b.round;
    const next = advanceTurn(b);
    if (next) b.beginTurn(next);
    else b.checkOutcome();
  };

  b.beginTurn = (unit) => {
    if (b.ended) return;
    resetAp(unit);
    unit.hasMoved = false;
    b.abilityId = null;
    b.hover = null;
    b.preview = null;
    if (unit.statuses.rooted) {
      unit.rootedNow = true;
    } else {
      unit.rootedNow = false;
    }
    b.selectedId = unit.side === 'lamp' ? unit.id : null;
    b.phase = unit.side === 'lamp' ? 'player' : 'enemy';
    if (unit.side === 'choir') {
      b.log(`${unit.name} stirs (${unit.title}).`);
    }
  };

  b.endTurn = () => {
    if (b.ended) return;
    const unit = b.active();
    if (!unit) return;
    const t = terrainAt(b, unit.x, unit.y);
    if (t.endTurn === 'burn') {
      const dealt = damage(unit, 1);
      b.float(unit, `-${dealt} vent`, '#e0604f');
      b.log(`${unit.name} stands in a Cinder Vent and takes ${dealt}.`);
    } else if (t.endTurn === 'mend') {
      const healed = heal(unit, 2);
      if (healed > 0) {
        b.float(unit, `+${healed} lamp`, '#7fd48a');
        b.log(`${unit.name} drinks from a Lamp Pool and mends ${healed}.`);
      }
    }
    if (unit.statuses.bleeding) {
      const dealt = damage(unit, 1);
      b.float(unit, `-${dealt} frayed`, '#d9506a');
    }
    tickStatuses(unit);
    if (!unit.alive) {
      b.onKill(unit, null);
      if (b.ended) return;
    }
    b.selectedId = null;
    b.abilityId = null;
    b.hover = null;
    b.preview = null;
    const next = advanceTurn(b);
    if (next) {
      b.beginTurn(next);
    } else {
      b.round += 1;
      b.countHold();
      b.checkOutcome();
      if (b.ended) return;
      b.startRound();
    }
  };

  b.countHold = () => {
    if (b.objective?.type !== 'hold') return;
    const tiles = b.objective.tiles;
    const held = tiles.filter(([x, y]) => living(b, 'lamp').some((u) => u.x === x && u.y === y)).length;
    if (held === tiles.length) {
      b.heldRounds += 1;
      b.stats.held = b.heldRounds;
      b.log(`The lamp holds: ${b.heldRounds}/${b.objective.rounds} rounds lit.`);
    } else if (b.heldRounds > 0) {
      b.log(`The lamp line breaks: ${b.heldRounds} rounds held.`);
      b.heldRounds = Math.max(0, b.heldRounds - 1);
    }
  };

  b.checkOutcome = () => {
    if (b.ended) return;
    const players = living(b, 'lamp');
    const foes = living(b, 'choir');
    if (players.length === 0) {
      b.ended = true;
      b.winner = 'choir';
      b.phase = 'over';
      b.log('The lamp line goes out.');
      return;
    }
    const obj = b.objective ?? { type: 'eliminate' };
    if (obj.type === 'eliminate' && foes.length === 0) {
      b.ended = true;
      b.winner = 'lamp';
      b.log('The Ash Choir is scattered. The field is ours.');
    } else if (obj.type === 'boss') {
      const boss = b.units.find((u) => u.cls === 'mother');
      if (!boss || !boss.alive) {
        b.ended = true;
        b.winner = 'lamp';
        b.log('The Choir Mother is still. The wail ends.');
      }
    } else if (obj.type === 'survive') {
      // The endless glass never ends by the objective; the line falling is the
      // only loss, and the score is read when it falls.
      b.endless = b.endless ?? null;
      if (b.endless) b.endless.score = Math.max(0, b.round - 1) * 10 + b.stats.kills * 5 + b.stats.dealt;
    } else if (obj.type === 'hold') {
      if (b.heldRounds >= obj.rounds) {
        b.ended = true;
        b.winner = 'lamp';
        b.log('Both lamp pools burn bright: the hold is complete.');
      } else if (b.round > obj.limit) {
        b.ended = true;
        b.winner = 'choir';
        b.log('The glass goes dark before the lamps are lit.');
      }
    }
  };

  b.spend = (unit, ap) => {
    unit.ap = Math.max(0, unit.ap - ap);
  };

  b.attack = (attacker, defender, power, opts = {}) => {
    let res;
    if (opts.alwaysHits) {
      const spread = Math.max(1, Math.round(power + Math.floor(attacker.attack / 2) - defender.armor));
      const dealt = damage(defender, spread);
      res = { hit: true, dmg: dealt, crit: false, pct: 100 };
    } else {
      res = strike(b, attacker, defender, power, b.rng);
    }
    if (res.hit) {
      b.stats.hits += 1;
      if (attacker.side === 'lamp') b.stats.dealt += res.dmg;
      else b.stats.taken += res.dmg;
      b.float(defender, `-${res.dmg}${res.crit ? '!' : ''}`, res.crit ? '#f2d479' : '#e0604f');
      b.burst(defender.x, defender.y, res.crit ? '#f2d479' : attacker.color);
      b.log(`${attacker.name}'s ${opts.label ?? 'blow'} hits ${defender.name} for ${res.dmg}${res.crit ? ' (crit)' : ''}.`);
    } else {
      b.stats.misses += 1;
      b.floatAt(defender.x, defender.y, 'MISS', '#8f97a5');
      b.log(`${attacker.name} misses ${defender.name}: ${res.reason}.`);
    }
    if (!defender.alive) b.onKill(defender, attacker);
    return res;
  };

  b.teleport = (unit, x, y) => {
    unit.x = x;
    unit.y = y;
  };

  b.spawn = (def, x, y) => {
    const u = makeUnit(def, 'choir', x, y, `${def.name} ${b.units.filter((o) => o.cls === def.id).length + 1}`);
    b.units.push(u);
    b.burst(x, y, def.color);
    return u;
  };

  b.freeAdjacent = (unit, target) => {
    const spots = [
      { x: target.x + 1, y: target.y },
      { x: target.x - 1, y: target.y },
      { x: target.x, y: target.y + 1 },
      { x: target.x, y: target.y - 1 },
    ];
    for (const s of spots) {
      if (!inBounds(s.x, s.y)) continue;
      if (!passable(b, s.x, s.y)) continue;
      if (occupied(b, s.x, s.y, unit.id)) continue;
      if (s.x === unit.x && s.y === unit.y) continue;
      return s;
    }
    return null;
  };

  // ---- player-facing selection helpers, used by the input and the renderer ----

  b.selected = () => b.units.find((u) => u.id === b.selectedId) ?? null;

  b.selectUnit = (u) => {
    if (b.phase !== 'player' || !u || u.side !== 'lamp') return;
    b.selectedId = u.id;
    b.abilityId = null;
    b.hover = null;
    b.preview = null;
  };

  b.moveTiles = () => {
    const u = b.selected();
    if (!u || u.ap < 1 || u.hasMoved || u.rootedNow) return new Map();
    return reachable(b, u);
  };

  b.currentAbility = () => {
    const u = b.selected();
    if (!u) return null;
    if (b.abilityId) return ABILITIES[b.abilityId] ?? null;
    return abilityOf(u.abilities[0]);
  };

  b.moveTo = (x, y) => {
    const u = b.selected();
    if (!u) return false;
    const tiles = b.moveTiles();
    if (!tiles.has(`${x},${y}`)) return false;
    u.x = x;
    u.y = y;
    u.ap -= 1;
    u.hasMoved = true;
    b.log(`${u.name} moves.`);
    b.hover = null;
    b.preview = null;
    return true;
  };

  b.chooseAbility = (id) => {
    const u = b.selected();
    if (!u) return;
    const ab = ABILITIES[id];
    if (!ab || !u.abilities.includes(id) || u.ap < ab.ap) return;
    b.abilityId = id;
    b.hover = null;
    b.preview = null;
    if (ab.target === 'self') {
      ab.execute(b, u, { x: u.x, y: u.y }, b.rng);
      b.abilityId = null;
    }
  };

  b.aim = (x, y) => {
    const u = b.selected();
    const ab = b.currentAbility();
    if (!u || !ab) {
      b.preview = null;
      b.hover = null;
      return;
    }
    b.hover = { x, y };
    const valid = ab.valid(b, u, { x, y });
    b.preview = valid ? { ...ab.preview(b, u, { x, y }), abilityName: ab.name, ap: ab.ap } : null;
    if (!valid && ab.id === u.abilities[0]) {
      const target = unitAt(b, x, y);
      if (target && target.side !== u.side) {
        b.preview = { title: `${ab.name}: out of range`, pct: 0, parts: [], dmgText: '', lines: [`Move closer: range ${ab.range}`] };
      }
    }
  };

  b.confirm = (x, y) => {
    const u = b.selected();
    const ab = b.currentAbility();
    if (!u || !ab) return false;
    if (!ab.valid(b, u, { x, y })) return false;
    if (u.ap < ab.ap) return false;
    ab.execute(b, u, { x, y }, b.rng);
    b.abilityId = null;
    b.hover = null;
    b.preview = null;
    if (!b.ended && u.alive && u.ap <= 0) b.endTurn();
    return true;
  };
}

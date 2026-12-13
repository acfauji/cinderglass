// Turn order: the initiative ring for one round. Fast units act first; ties go
// to the Lampwrights, then to the unit that joined the field earlier.
export function buildOrder(battle) {
  return battle.units
    .filter((u) => u.alive)
    .slice()
    .sort((a, b) => {
      if (b.speed !== a.speed) return b.speed - a.speed;
      if (a.side !== b.side) return a.side === 'lamp' ? -1 : 1;
      return a.id.localeCompare(b.id, undefined, { numeric: true });
    })
    .map((u) => u.id);
}

export function activeUnit(battle) {
  const id = battle.order[battle.turnIndex];
  return battle.units.find((u) => u.id === id && u.alive) ?? null;
}

export function advanceTurn(battle) {
  battle.turnIndex += 1;
  while (battle.turnIndex < battle.order.length) {
    const id = battle.order[battle.turnIndex];
    const u = battle.units.find((x) => x.id === id);
    if (u && u.alive) return u;
    battle.turnIndex += 1;
  }
  return null;
}

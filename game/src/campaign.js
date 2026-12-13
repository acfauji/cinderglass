// The campaign: which vigil is being fought, the tally that carries between
// them, and the small healing between maps.

export function createCampaign() {
  return {
    mapIndex: 0,
    total: { kills: 0, losses: 0, dealt: 0, rounds: 0 },
    results: [],
  };
}

export function recordResult(campaign, battle, won) {
  campaign.results.push({ map: battle.map.name, won, rounds: battle.stats.rounds, kills: battle.stats.kills, losses: battle.stats.losses });
  campaign.total.kills += battle.stats.kills;
  campaign.total.losses += battle.stats.losses;
  campaign.total.dealt += battle.stats.dealt;
  campaign.total.rounds += battle.stats.rounds;
  if (won) campaign.mapIndex += 1;
  return campaign;
}

export function finalTally(campaign) {
  const won = campaign.results.filter((r) => r.won).length;
  return {
    ...campaign.total,
    maps: campaign.results.length,
    won,
    complete: campaign.mapIndex >= 3,
  };
}

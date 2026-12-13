// The ability registry: every class's kit in one lookup, so the battle, the AI
// and the HUD can name an ability by its id alone.

import { glassCut, shatterstep } from './glassblade.js';
import { emberShot, snareBolt } from './emberarc.js';
import { kindleMark, mend } from './lampwright.js';
import { hammerfall, shieldwall } from './ironshell.js';
import { rend, cinderNote, slagSmash, veilStep, choirWail, broodCall } from './choir.js';

const ALL = [glassCut, shatterstep, emberShot, snareBolt, kindleMark, mend, hammerfall, shieldwall, rend, cinderNote, slagSmash, veilStep, choirWail, broodCall];

export const ABILITIES = Object.fromEntries(ALL.map((a) => [a.id, a]));

export function abilityOf(id) {
  const a = ABILITIES[id];
  if (!a) throw new Error(`unknown ability: ${id}`);
  return a;
}

export const PLAYER_ABILITIES = ALL.filter((a) => !['rend', 'cinder-note', 'slag-smash', 'veil-step', 'choir-wail', 'brood-call'].includes(a.id));

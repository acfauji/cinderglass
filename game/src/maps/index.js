// The vigil's three maps in order, and the campaign wrapper that carries the
// same Lampwrights from one to the next with their wounds mended by half.
import lampLine from './lamp-line.js';
import wickFields from './wick-fields.js';
import choirMouth from './choir-mouth.js';

export const MAPS = [lampLine, wickFields, choirMouth];

export function mapAt(index) {
  return MAPS[Math.max(0, Math.min(MAPS.length - 1, index))];
}

export function nextMap(index) {
  return index + 1 < MAPS.length ? index + 1 : null;
}

// Effects: floating combat text, particle bursts and screen shake. Each effect
// ages with the frame clock; the renderer only draws what this module keeps.

import { TIMING, BOARD, TILE } from '../config.js';

export function advanceEffects(battle, dt) {
  for (const f of battle.floats) f.t += dt;
  for (const b of battle.bursts) b.t += dt;
  battle.floats = battle.floats.filter((f) => f.t < TIMING.floatRise);
  battle.bursts = battle.bursts.filter((b) => b.t < TIMING.particleLife);
  if (battle.shakeT > 0) battle.shakeT = Math.max(0, battle.shakeT - dt / 260);
}

export function drawFloats(ctx, battle) {
  for (const f of battle.floats) {
    const k = f.t / TIMING.floatRise;
    const x = BOARD.x + f.x * TILE + TILE / 2;
    const y = BOARD.y + f.y * TILE + TILE / 2 - 10 - k * 34;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - k * k);
    ctx.font = '700 20px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(7, 10, 16, 0.9)';
    ctx.strokeText(f.text, x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, x, y);
    ctx.restore();
  }
}

export function drawBursts(ctx, battle) {
  for (const b of battle.bursts) {
    const k = b.t / TIMING.particleLife;
    const cx = BOARD.x + b.x * TILE + TILE / 2;
    const cy = BOARD.y + b.y * TILE + TILE / 2;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - k);
    ctx.fillStyle = b.color;
    for (let i = 0; i < 8; i += 1) {
      const a = ((b.seed + i * 47) % 360) * (Math.PI / 180);
      const r = 8 + k * 34 + ((b.seed + i) % 7);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * 0.7;
      const size = Math.max(1, 4 * (1 - k));
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function shakeOffset(battle) {
  if (!battle.shakeT) return { x: 0, y: 0 };
  const t = battle.shakeT;
  return { x: Math.sin(t * 90) * 5 * t, y: Math.cos(t * 70) * 4 * t };
}

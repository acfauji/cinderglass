// Sound: every cue is synthesised with WebAudio, so the game ships no audio
// files and plays offline. A cue is a short shaped tone, or two for a hit.
let ctx = null;
let muted = false;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  return ctx;
}

function tone(freq, dur, type = 'triangle', gain = 0.06, when = 0) {
  const a = audio();
  if (!a || muted) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.7), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  select() {
    tone(520, 0.08, 'square', 0.03);
  },
  move() {
    tone(300, 0.1, 'sine', 0.05);
  },
  hit() {
    tone(160, 0.14, 'sawtooth', 0.06);
    tone(90, 0.18, 'square', 0.04, 0.02);
  },
  crit() {
    tone(240, 0.2, 'sawtooth', 0.07);
    tone(120, 0.26, 'square', 0.05, 0.03);
  },
  miss() {
    tone(220, 0.12, 'sine', 0.03);
    tone(180, 0.14, 'sine', 0.03, 0.08);
  },
  heal() {
    tone(660, 0.16, 'sine', 0.04);
    tone(880, 0.18, 'sine', 0.03, 0.06);
  },
  turn() {
    tone(420, 0.06, 'square', 0.025);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.05, i * 0.12));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'sine', 0.05, i * 0.14));
  },
};

export function setMuted(v) {
  muted = v;
}

export function isMuted() {
  return muted;
}

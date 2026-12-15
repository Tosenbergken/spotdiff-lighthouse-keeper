// WebAudio synthesized sound effects. No audio files: every sound is an
// oscillator + gain envelope, created on demand. The context starts after the
// first user gesture (browser autoplay policy).

let ctx = null;
let master = null;
let muted = false;

function ac() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', vol = 0.3, endFreq = null) {
  const a = ac();
  const t0 = a.currentTime + start;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const audio = {
  unlock() {
    ac();
  },
  setMuted(m) {
    muted = m;
    if (master) master.gain.value = m ? 0 : 0.5;
  },
  isMuted() {
    return muted;
  },
  /** Warm rising arpeggio: a difference found. */
  found(step = 0) {
    const base = 523.25 * Math.pow(2, Math.min(step, 7) / 12);
    tone(base, 0, 0.16, 'triangle', 0.32);
    tone(base * 1.26, 0.07, 0.18, 'triangle', 0.28);
    tone(base * 1.5, 0.14, 0.24, 'sine', 0.24);
  },
  /** Dull low buzz: a wrong spot. */
  wrong() {
    tone(196, 0, 0.16, 'sawtooth', 0.14, 130);
    tone(185, 0.05, 0.18, 'square', 0.08, 120);
  },
  /** Shimmering sweep: hint used. */
  hint() {
    tone(880, 0, 0.3, 'sine', 0.18, 1760);
    tone(1320, 0.1, 0.3, 'sine', 0.12, 2200);
  },
  /** Little fanfare: level cleared. */
  levelClear() {
    const seq = [523.25, 659.25, 783.99, 1046.5];
    seq.forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.3));
    tone(1318.5, 0.52, 0.5, 'sine', 0.22);
  },
  /** Descending phrase: time ran out. */
  timeUp() {
    const seq = [440, 392, 330, 262];
    seq.forEach((f, i) => tone(f, i * 0.16, 0.3, 'sawtooth', 0.12));
  },
  /** Soft tick for the final ten seconds. */
  tick() {
    tone(1200, 0, 0.05, 'square', 0.06);
  },
  /** Select / move blip for keyboard cursor. */
  blip() {
    tone(660, 0, 0.05, 'sine', 0.1);
  },
};

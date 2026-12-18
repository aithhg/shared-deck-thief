// audio.js — synthesized WebAudio: card snaps, coin chimes, chain rises.
// No audio files, so the game stays offline and self-contained.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur = 0.15, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (muted || !ensureAudio()) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur = 0.08, gain = 0.08, when = 0) {
  if (muted || !ensureAudio()) return;
  const t = ctx.currentTime + when;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2400;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  deal() { noise(0.07, 0.1); tone(520, 0.06, 'triangle', 0.05); },
  play(chain = 1) {
    noise(0.09, 0.14);
    tone(440 + chain * 90, 0.16, 'triangle', 0.12, 0.02, 220);
  },
  steal() { tone(880, 0.12, 'sine', 0.1); tone(1320, 0.18, 'sine', 0.1, 0.09); },
  coin() { tone(1568, 0.1, 'square', 0.045); tone(2093, 0.22, 'square', 0.04, 0.07); },
  hurt() { tone(180, 0.25, 'sawtooth', 0.1, 0, -90); noise(0.12, 0.06); },
  shield() { tone(330, 0.2, 'sine', 0.1, 0, 160); },
  seal() { tone(196, 0.3, 'triangle', 0.14); tone(98, 0.4, 'sine', 0.12, 0.05); },
  chain(n) { for (let i = 0; i < Math.min(n, 6); i++) tone(523 * Math.pow(1.2, i), 0.14, 'triangle', 0.09, i * 0.06); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0.12, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, i * 0.18)); },
  click() { tone(700, 0.05, 'triangle', 0.06); },
};

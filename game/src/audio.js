// audio.js — tiny synthesized WebAudio SFX. No files, no network.
// The context is created lazily on the first user gesture.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur = 0.12, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur = 0.15, gain = 0.12, delay = 0) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const amp = ctx.createGain();
    amp.gain.value = gain;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start(t0);
  }

  play(name) {
    switch (name) {
      case 'draw': this.noise(0.08, 0.06); this.tone(520, 0.07, 'triangle', 0.05, 760); break;
      case 'play': this.noise(0.1, 0.1); this.tone(340, 0.1, 'triangle', 0.12, 520); break;
      case 'ember': this.noise(0.28, 0.16); this.tone(180, 0.3, 'sawtooth', 0.1, 60); break;
      case 'tide': this.tone(420, 0.25, 'sine', 0.12, 840); this.tone(630, 0.25, 'sine', 0.07, 1050, 0.06); break;
      case 'thorn': this.tone(880, 0.14, 'square', 0.05, 440); this.noise(0.12, 0.07); break;
      case 'coin': [1320, 1760, 2210].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.1, null, i * 0.05)); break;
      case 'moon': this.tone(990, 0.3, 'sine', 0.11, 495); this.tone(1480, 0.22, 'sine', 0.06, 740, 0.08); break;
      case 'key': this.tone(740, 0.08, 'square', 0.07); this.tone(1100, 0.16, 'square', 0.07, null, 0.09); break;
      case 'chain': [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, 0.13, 'triangle', 0.11, null, i * 0.055)); break;
      case 'hurt': this.tone(220, 0.2, 'sawtooth', 0.13, 110); break;
      case 'win': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.14, null, i * 0.11)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.12, null, i * 0.14)); break;
      case 'click': this.tone(700, 0.05, 'triangle', 0.07); break;
      default: break;
    }
  }
}

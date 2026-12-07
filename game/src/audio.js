// audio.js — every sound is synthesized with WebAudio; no audio files at all.
// Crickets, drips, a bucket pop, a cat meow and a warm ending chord.

export class SoundBox {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientStarted = false;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.ambientStarted) { this.ambientStarted = true; this.crickets(); }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol = 0.15, freq = 800, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  crickets() {
    const chirp = () => {
      if (!this.ctx) return;
      if (!this.muted) {
        const base = 4200 + Math.random() * 600;
        for (let i = 0; i < 3; i += 1) this.tone(base, 0.06, 'sine', 0.012, null, i * 0.09);
      }
      this.cricketTimer = setTimeout(chirp, 700 + Math.random() * 1600);
    };
    chirp();
  }

  click() { this.tone(660, 0.07, 'triangle', 0.12, 440); }
  step() { this.noise(0.05, 0.03, 300); }
  blip() { this.tone(880 + Math.random() * 220, 0.04, 'square', 0.015); }
  drip() { this.tone(1200, 0.18, 'sine', 0.1, 300); }
  creak() { this.tone(140, 0.35, 'sawtooth', 0.05, 90); }
  meow() { this.tone(620, 0.42, 'sawtooth', 0.06, 380); this.tone(930, 0.42, 'triangle', 0.08, 560); }
  purr() { for (let i = 0; i < 6; i += 1) this.tone(55, 0.12, 'triangle', 0.12, 48, i * 0.13); }
  pop() { this.noise(0.12, 0.25, 500); this.tone(220, 0.25, 'sine', 0.25, 660); }
  clang() { this.tone(523, 0.7, 'triangle', 0.2); this.tone(784, 0.55, 'triangle', 0.14); this.tone(1318, 0.4, 'sine', 0.08); }
  jingle() { [1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.07, null, i * 0.07)); }
  unlock() { this.noise(0.06, 0.15, 1800); this.tone(340, 0.12, 'square', 0.08, 220, 0.07); }
  pickup() { this.tone(523, 0.12, 'triangle', 0.14); this.tone(784, 0.18, 'triangle', 0.14, null, 0.09); }
  ghostHum() { this.tone(392, 0.9, 'sine', 0.06, 370); this.tone(587, 0.9, 'sine', 0.04, 554, 0.1); }
  snore() { this.noise(0.5, 0.06, 220); this.tone(82, 0.5, 'triangle', 0.08, 65); }
  endingChord() {
    [262, 330, 392, 523, 659].forEach((f, i) => this.tone(f, 2.4, 'triangle', 0.1, null, i * 0.14));
    this.jingle();
  }
}

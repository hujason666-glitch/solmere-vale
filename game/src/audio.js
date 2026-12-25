// Audio: a tiny original WebAudio score — soft plucked notes over a warm pad,
// plus chimes for pickups, quest beats and the dusk bell. No audio files.

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export class ValeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.nextNoteAt = 0;
    this.noteIndex = 0;
  }

  start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.ctx = new AudioCtor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startPad();
    this.startWind();
  }

  startWind() {
    // Filtered noise breathing through the vale, swelling and easing.
    const length = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 520;
    filter.Q.value = 0.55;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.016;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.009;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    const sweep = this.ctx.createOscillator();
    sweep.frequency.value = 0.05;
    const sweepGain = this.ctx.createGain();
    sweepGain.gain.value = 190;
    sweep.connect(sweepGain);
    sweepGain.connect(filter.frequency);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start();
    lfo.start();
    sweep.start();
  }

  birdsong() {
    if (!this.ctx || this.muted) return;
    const base = 2100 + Math.random() * 700;
    for (let chirp = 0; chirp < 3; chirp++) {
      setTimeout(() => {
        if (!this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.18);
        gain.gain.setValueAtTime(0.028, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.24);
      }, chirp * 230);
    }
  }

  step(riding) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(riding ? 118 : 92, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);
    gain.gain.setValueAtTime(riding ? 0.07 : 0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  startPad() {
    // Two detuned triangle waves a fifth apart: the vale breathing.
    for (const freq of [130.81, 196.0]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = 0.035;
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.07;
      lfoGain.gain.value = 0.016;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start();
      lfo.start();
    }
  }

  pluck(freq, volume = 0.12, decay = 1.6) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + decay + 0.05);
  }

  // A wandering pentatonic melody, one note every couple of seconds.
  update(time) {
    if (!this.ctx || this.muted || time < this.nextNoteAt) return;
    this.nextNoteAt = time + 1.4 + Math.random() * 1.8;
    const steps = [0, 1, 2, 1, -1, 2, -2, 1];
    this.noteIndex = Math.max(0, Math.min(SCALE.length - 1,
      this.noteIndex + steps[(Math.random() * steps.length) | 0]));
    this.pluck(SCALE[this.noteIndex], 0.07, 2.4);
    if (Math.random() < 0.22) this.birdsong();
    // A soft harmony fifth under every fourth melody note.
    if (this.noteIndex % 4 === 0) {
      setTimeout(() => this.pluck(SCALE[this.noteIndex] / 2, 0.045, 3.2), 420);
    }
  }

  pickup() {
    this.pluck(880, 0.14, 0.9);
    setTimeout(() => this.pluck(1318.5, 0.12, 1.2), 90);
  }

  questDone() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      setTimeout(() => this.pluck(freq, 0.13, 1.8), i * 130);
    });
  }

  bell() {
    if (!this.ctx || this.muted) return;
    for (const [freq, volume] of [[196, 0.22], [392, 0.12], [587.33, 0.06]]) {
      this.pluck(freq, volume, 4.5);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
}

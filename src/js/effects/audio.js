/**
 * Audio controller — Web Audio API, zero external libraries.
 * Ambient hum + one-shot stings for horror moments.
 */

const AudioController = {
  _ctx: null,
  _masterGain: null,
  _ambientNode: null,
  _ambientGain: null,

  init() {
    // Lazy-init AudioContext on first user interaction
    const start = () => {
      if (this._ctx) return;
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._masterGain = this._ctx.createGain();
      this._masterGain.gain.value = 0.4;
      this._masterGain.connect(this._ctx.destination);
      this._startAmbient();
      document.removeEventListener('click', start);
      document.removeEventListener('keydown', start);
    };
    document.addEventListener('click', start);
    document.addEventListener('keydown', start);
  },

  // Low ambient hum — generated procedurally
  _startAmbient() {
    if (!this._ctx) return;
    this._ambientGain = this._ctx.createGain();
    this._ambientGain.gain.value = 0;
    this._ambientGain.connect(this._masterGain);

    // Low sine wave hum
    const osc1 = this._ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 48;

    // Slight detuned companion for beating effect
    const osc2 = this._ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 51.3;

    const filter = this._ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 200;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(this._ambientGain);

    osc1.start();
    osc2.start();

    // Fade in ambient
    this._ambientGain.gain.linearRampToValueAtTime(0.15, this._ctx.currentTime + 3);

    this._ambientNode = { osc1, osc2 };
  },

  setAmbientLevel(level) {
    if (!this._ambientGain) return;
    this._ambientGain.gain.linearRampToValueAtTime(level, this._ctx.currentTime + 1);
  },

  // One-shot stings for story events
  sting(type) {
    if (!this._ctx) return;
    switch (type) {
      case 'glitch': this._glitchSting(); break;
      case 'email': this._emailSting(); break;
      case 'cleanup': this._cleanupSting(); break;
    }
  },

  _glitchSting() {
    const ctx = this._ctx;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // White noise burst
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = 0.3;
    src.connect(gain);
    gain.connect(this._masterGain);
    src.start();
  },

  _emailSting() {
    const ctx = this._ctx;
    // Two soft sine blips
    [880, 1100].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(this._masterGain);
      const t = ctx.currentTime + i * 0.12;
      gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
      gain.gain.linearRampToValueAtTime(0, t + 0.15);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  },

  _cleanupSting() {
    const ctx = this._ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(40, ctx.currentTime + 2);
    const gain = ctx.createGain();
    gain.gain.value = 0.3;
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);
    osc.connect(gain);
    gain.connect(this._masterGain);
    osc.start();
    osc.stop(ctx.currentTime + 2);
  }
};

export default AudioController;

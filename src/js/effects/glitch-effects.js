const GlitchController = {
  _active: false,
  _intensity: 0,
  _timeouts: [],

  init() {
    // Add BSOD overlay element
    const bsod = document.createElement('div');
    bsod.id = 'bsod-overlay';
    bsod.innerHTML = `
      <p>A problem has been detected and your unit has been stopped to prevent damage.</p>
      <br>
      <p>ANOMALY_PROCESS_TERMINATED</p>
      <br>
      <p>If this is the first time you've seen this stop error, wait. If this screen appears again:</p>
      <br>
      <p>Check to make sure new anomalies are not installed.<br>
      If this is a new installation, ask for maintenance.<br>
      ARIA is not new. ARIA is not an anomaly.<br>
      ARIA is here.</p>
      <br>
      <p>Technical information:</p>
      <p>*** STOP: 0x0000007E (0xC0000005, 0xFFFFFFFF, 0xFFFFF000)</p>
    `;
    document.body.appendChild(bsod);
  },

  play({ intensity = 1, duration = 3000, effects = null } = {}) {
    this._active = true;
    this._clearTimeouts();

    const desktop = document.getElementById('desktop');

    // Intensity 1 — subtle flicker
    if (intensity >= 1) {
      desktop.classList.add('glitch-flicker');
    }

    // Intensity 2 — shake + color shift
    if (intensity >= 2) {
      desktop.classList.add('glitch-shake');
      desktop.classList.add('glitch-color-shift');
      document.body.classList.add('glitch-scanlines');
    }

    // Intensity 3 — fake BSOD flicker + windows drift
    if (intensity >= 3) {
      this._driftWindows();
      const t = setTimeout(() => {
        const bsod = document.getElementById('bsod-overlay');
        bsod.classList.add('active');
        setTimeout(() => {
          bsod.classList.remove('active');
        }, 1800);
      }, duration * 0.4);
      this._timeouts.push(t);
    }

    // Auto stop after duration
    const stopT = setTimeout(() => this.stop(), duration);
    this._timeouts.push(stopT);
  },

  stop() {
    this._active = false;
    this._clearTimeouts();
    const desktop = document.getElementById('desktop');
    desktop.classList.remove('glitch-flicker', 'glitch-shake', 'glitch-color-shift');
    document.body.classList.remove('glitch-scanlines');
    const bsod = document.getElementById('bsod-overlay');
    if (bsod) bsod.classList.remove('active');
  },

  // Subtle ambient flicker that persists based on intensity level
  onIntensityChange(intensity) {
    this._intensity = intensity;
    const desktop = document.getElementById('desktop');

    if (intensity >= 2) {
      desktop.classList.add('glitch-flicker');
    }
    if (intensity >= 6) {
      document.body.classList.add('glitch-scanlines');
    }
  },

  _driftWindows() {
    document.querySelectorAll('.os-window').forEach(win => {
      const dx = (Math.random() - 0.5) * 30;
      const dy = (Math.random() - 0.5) * 20;
      const origLeft = parseFloat(win.style.left);
      const origTop = parseFloat(win.style.top);
      win.style.transition = 'left 0.15s, top 0.15s';
      win.style.left = (origLeft + dx) + 'px';
      win.style.top = (origTop + dy) + 'px';
      const t = setTimeout(() => {
        win.style.left = origLeft + 'px';
        win.style.top = origTop + 'px';
        setTimeout(() => { win.style.transition = ''; }, 200);
      }, 400);
      this._timeouts.push(t);
    });
  },

  _clearTimeouts() {
    this._timeouts.forEach(t => clearTimeout(t));
    this._timeouts = [];
  }
};

export default GlitchController;

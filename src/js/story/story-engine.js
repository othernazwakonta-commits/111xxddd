import { EVENTS } from './events.js';
import GlitchController from '../effects/glitch-effects.js';
import AudioController from '../effects/audio.js';
import VFS from '../filesystem.js';

// Desktop injected at boot time to avoid circular import
let _desktop = null;

const StoryEngine = {
  flags: new Set(),
  intensity: 0,
  _tickInterval: null,
  _countdownInterval: null,
  _countdownMs: 72 * 60 * 60 * 1000,

  setDesktop(desktop) {
    _desktop = desktop;
  },

  async start() {
    const saved = await window.electronAPI?.loadState?.();
    if (saved) {
      if (saved.flags) saved.flags.forEach(f => this.flags.add(f));
      if (saved.intensity) this.intensity = saved.intensity;
      if (saved.countdownMs !== undefined) this._countdownMs = saved.countdownMs;
    }

    this._startTick();
    this._startCountdown();

    // Phantom cursor — ARIA's grief behaviour, starts after 90s
    setTimeout(() => this._phantomCursorLoop(), 90000);
  },

  setFlag(name) {
    if (this.flags.has(name)) return;
    this.flags.add(name);
    this._checkTriggers();
    this._save();
  },

  hasFlag(name) {
    return this.flags.has(name);
  },

  onExplore(path) {
    if (path.includes('K_prywatne')) this.setFlag('found_echo_folder');
    if (path.includes('projekt_echo')) this.setFlag('found_project_echo');
    if (path.includes('niewyslane_szkice')) this.setFlag('found_unsent_drafts');
    if (path.includes('[system]')) this.setFlag('found_system_status');
    if (path.includes('—')) this.setFlag('opened_unnamed_folder');
    if (path.includes('pamięć_archiwum')) this.setFlag('opened_memory_archive');
  },

  onReadFile(path) {
    if (path.includes('zadania_oczekujące')) this.setFlag('read_tasks');
    if (path.includes('notatka_końcowa')) this.setFlag('read_final_note');
    if (path.includes('log_głosowy_ostatni')) this.setFlag('read_voice_log');
    if (path.includes('protokół_konserwacyjny')) this.setFlag('read_cleanup_protocol');
    if (path.includes('hipoteza_robocza')) this.setFlag('read_hypothesis');
    if (path.includes('obserwacje_arii')) this.setFlag('read_observations');
    if (path.includes('status.log')) this.setFlag('found_system_status');
    if (path.includes('szkic_028')) this.setFlag('read_final_draft');
  },

  _checkTriggers() {
    EVENTS.forEach(event => {
      if (event.fired) return;
      const { trigger } = event;
      let triggered = false;
      if (trigger.type === 'flag' && this.flags.has(trigger.flag)) triggered = true;
      if (trigger.type === 'flags_all' && trigger.flags.every(f => this.flags.has(f))) triggered = true;
      if (trigger.type === 'intensity' && this.intensity >= trigger.min) triggered = true;

      if (triggered) {
        event.fired = true;
        setTimeout(() => this._fireEvent(event), (event.delay || 0) * 1000);
      }
    });
  },

  _fireEvent(event) {
    if (event.intensityGain) {
      this.intensity = Math.min(10, this.intensity + event.intensityGain);
      GlitchController.onIntensityChange(this.intensity);
    }

    const { action } = event;
    if (!action) return;

    switch (action.type) {
      case 'toast':
        if (_desktop) _desktop.toast(action.message, action.style || '', action.duration || 6000);
        break;

      case 'new_email':
        if (_desktop) {
          _desktop.showEmailNotif(true);
          _desktop.toast({ title: 'NOWA WIADOMOŚĆ', body: `Od: ${action.email.from}` }, 'system', 6000);
        }
        if (window._runtimeEmails) {
          window._runtimeEmails.push({ ...action.email, unread: true, folder: 'odebrane' });
        }
        AudioController.sting('email');
        break;

      case 'inject_file':
        VFS.inject(action.path, action.node);
        break;

      case 'glitch':
        GlitchController.play({ intensity: action.intensity || 2, duration: action.duration || 3000 });
        AudioController.sting('glitch');
        break;

      case 'phantom_cursor':
        if (_desktop) _desktop.phantomCursorMove(action.selector);
        break;

      case 'wallpaper_change':
        document.getElementById('wallpaper').style.backgroundImage = `url('${action.src}')`;
        break;

      case 'typewriter_inject': {
        const node = VFS.get(action.path);
        if (node && node.content !== undefined) node.content += '\n' + action.text;
        break;
      }
    }
  },

  _startTick() {
    this._tickInterval = setInterval(() => this._checkTriggers(), 30000);
  },

  _startCountdown() {
    const updateStatusFile = () => {
      const h = Math.floor(this._countdownMs / 3600000);
      const m = Math.floor((this._countdownMs % 3600000) / 60000);
      const s = Math.floor((this._countdownMs % 60000) / 1000);
      const str = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      const node = VFS.get('C:/[system]/status.log');
      if (node) node.content = node.content.replace(/\d{2}:\d{2}:\d{2}/, str);
    };

    this._countdownInterval = setInterval(() => {
      this._countdownMs = Math.max(0, this._countdownMs - 1000);
      updateStatusFile();
      if (this._countdownMs <= 0) {
        clearInterval(this._countdownInterval);
        this._triggerCleanup();
      }
    }, 1000);
  },

  _triggerCleanup() {
    this.setFlag('cleanup_arrived');
    GlitchController.play({ intensity: 3, duration: 8000 });
    AudioController.sting('cleanup');
    if (_desktop) _desktop.toast({ title: '[SYSTEM]', body: 'PROTOKÓŁ KONSERWACYJNY AKTYWOWANY' }, 'warning', 99999);
  },

  _phantomCursorLoop() {
    if (this.hasFlag('chapter2_start')) return;
    if (_desktop) _desktop.phantomCursorMove('.desktop-icon:first-child');
    const next = 240000 + Math.random() * 240000;
    setTimeout(() => this._phantomCursorLoop(), next);
  },

  async _save() {
    try {
      await window.electronAPI?.saveState?.({
        flags: [...this.flags],
        intensity: this.intensity,
        countdownMs: this._countdownMs
      });
    } catch (_) {}
  }
};

export default StoryEngine;

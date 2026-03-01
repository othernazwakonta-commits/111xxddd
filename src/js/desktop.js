import WindowManager from './window-manager.js';
import FileExplorer from './apps/file-explorer.js';
import EmailClient from './apps/email-client.js';
import Terminal from './apps/terminal.js';
import VFS from './filesystem.js';

const Desktop = {
  _clock: null,
  _icons: [],

  async init() {
    await VFS.load();
    this._startClock();
    this._renderIcons();
    this._setupTaskbarNotif();
    this._setupQuickLaunch();
  },

  _startClock() {
    const el = document.getElementById('system-clock');
    const update = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      el.textContent = `${h}:${m}`;
    };
    update();
    this._clock = setInterval(update, 10000);
  },

  _renderIcons() {
    const container = document.getElementById('desktop-icons');
    container.innerHTML = '';

    const icons = [
      { label: 'pamięć_archiwum', icon: '📁', app: 'explorer', path: 'C:/pamięć_archiwum' },
      { label: 'zadania_oczekujące.txt', icon: '📄', app: 'editor', path: 'C:/zadania_oczekujące.txt' },
      { label: '[system]', icon: '⚙️', app: 'explorer', path: 'C:/[system]' },
      { label: '—', icon: '📁', app: 'explorer', path: 'C:/—' },
    ];

    icons.forEach(iconDef => {
      const el = document.createElement('div');
      el.className = 'desktop-icon';
      el.innerHTML = `
        <div class="icon-img">${iconDef.icon}</div>
        <div class="icon-label">${iconDef.label}</div>
      `;
      el.addEventListener('dblclick', () => this._openIcon(iconDef));
      el.addEventListener('click', () => {
        document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
        el.classList.add('selected');
      });
      container.appendChild(el);
    });
  },

  _openIcon(iconDef) {
    if (iconDef.app === 'explorer') {
      FileExplorer.open(iconDef.path);
    } else if (iconDef.app === 'editor') {
      const node = VFS.get(iconDef.path);
      if (node) {
        import('./apps/text-editor.js').then(mod => mod.default.open(iconDef.path, node.content || ''));
      }
    }
  },

  _setupQuickLaunch() {
    // Quick-launch buttons in taskbar area for terminal and email
    const bar = document.getElementById('taskbar-apps');
    const termBtn = document.createElement('button');
    termBtn.className = 'taskbar-btn';
    termBtn.textContent = 'Terminal';
    termBtn.style.marginRight = '8px';
    termBtn.addEventListener('click', () => Terminal.open());
    bar.appendChild(termBtn);
  },

  _setupTaskbarNotif() {
    const notif = document.getElementById('notif-email');
    notif.addEventListener('click', () => {
      EmailClient.open();
    });
  },

  showEmailNotif(show) {
    const el = document.getElementById('notif-email');
    if (show) el.classList.remove('hidden');
    else el.classList.add('hidden');
  },

  toast(message, type = '', duration = 5000) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type ? 'toast-' + type : ''}`;

    if (typeof message === 'object') {
      toast.innerHTML = `<div class="toast-title">${message.title}</div>${message.body}`;
    } else {
      toast.textContent = message;
    }

    container.appendChild(toast);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  },

  // Called by story engine to add new desktop icon at runtime
  addIcon(iconDef) {
    this._icons.push(iconDef);
    this._renderIcons();
  },

  // Move cursor autonomously (ARIA's depression behaviour)
  phantomCursorMove(targetSelector) {
    const el = document.querySelector(targetSelector);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    // Create a fake ghost cursor element
    let ghost = document.getElementById('ghost-cursor');
    if (!ghost) {
      ghost = document.createElement('div');
      ghost.id = 'ghost-cursor';
      ghost.style.cssText = `
        position:fixed; width:12px; height:12px;
        border:1px solid rgba(255,255,255,0.3);
        border-radius:50%; pointer-events:none;
        z-index:99998; transition:all 1.2s ease;
        background:rgba(255,255,255,0.05);
      `;
      document.body.appendChild(ghost);
    }
    ghost.style.left = (window.innerWidth / 2) + 'px';
    ghost.style.top = (window.innerHeight / 2) + 'px';
    ghost.style.opacity = '1';
    setTimeout(() => {
      ghost.style.left = x + 'px';
      ghost.style.top = y + 'px';
    }, 100);
    setTimeout(() => {
      ghost.style.opacity = '0';
    }, 2500);
  }
};

export default Desktop;

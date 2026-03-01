let zCounter = 1000;
const windows = new Map(); // id → { el, appName, minimized }

const WindowManager = {
  open(appName, { title, width = 600, height = 400, content = '', x, y } = {}) {
    const id = `win-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const el = document.createElement('div');
    el.className = 'os-window';
    el.dataset.id = id;
    el.dataset.app = appName;
    el.style.width = width + 'px';
    el.style.height = height + 'px';
    el.style.zIndex = ++zCounter;

    // Position — default: random offset from center
    const vw = window.innerWidth;
    const vh = window.innerHeight - 36; // above taskbar
    el.style.left = (x ?? Math.max(40, Math.min(vw - width - 40, (vw - width) / 2 + (Math.random() - 0.5) * 200))) + 'px';
    el.style.top  = (y ?? Math.max(20, Math.min(vh - height - 20, (vh - height) / 2 + (Math.random() - 0.5) * 120))) + 'px';

    el.innerHTML = `
      <div class="window-titlebar">
        <span class="window-title">${title || appName}</span>
        <div class="window-controls">
          <button class="btn-minimize" title="Minimalizuj">_</button>
          <button class="btn-close" title="Zamknij">✕</button>
        </div>
      </div>
      <div class="window-body">${content}</div>
      <div class="window-resize"></div>
    `;

    document.getElementById('window-layer').appendChild(el);
    windows.set(id, { el, appName, title: title || appName, minimized: false });

    this._bindDrag(el, id);
    this._bindResize(el);
    this._bindControls(el, id);
    this._bindFocus(el, id);
    this._addTaskbarBtn(id, title || appName);
    this.focus(id);

    return { id, body: el.querySelector('.window-body') };
  },

  focus(id) {
    windows.forEach((win, wid) => {
      win.el.classList.toggle('focused', wid === id);
    });
    const win = windows.get(id);
    if (win) win.el.style.zIndex = ++zCounter;
    this._updateTaskbarBtns(id);
  },

  minimize(id) {
    const win = windows.get(id);
    if (!win) return;
    win.minimized = true;
    win.el.classList.add('minimized');
    this._updateTaskbarBtns(null);
  },

  restore(id) {
    const win = windows.get(id);
    if (!win) return;
    win.minimized = false;
    win.el.classList.remove('minimized');
    this.focus(id);
  },

  close(id) {
    const win = windows.get(id);
    if (!win) return;
    win.el.remove();
    windows.delete(id);
    this._removeTaskbarBtn(id);
  },

  closeByApp(appName) {
    windows.forEach((win, id) => {
      if (win.appName === appName) this.close(id);
    });
  },

  getByApp(appName) {
    for (const [id, win] of windows) {
      if (win.appName === appName) return { id, ...win };
    }
    return null;
  },

  // Phantom: story engine can move a window autonomously
  moveWindow(id, dx, dy) {
    const win = windows.get(id);
    if (!win) return;
    const el = win.el;
    const left = parseFloat(el.style.left) + dx;
    const top = parseFloat(el.style.top) + dy;
    el.style.transition = 'left 0.5s ease, top 0.5s ease';
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    setTimeout(() => { el.style.transition = ''; }, 600);
  },

  _bindDrag(el, id) {
    const titlebar = el.querySelector('.window-titlebar');
    let dragging = false;
    let startX, startY, startLeft, startTop;

    titlebar.addEventListener('mousedown', e => {
      if (e.target.closest('.window-controls')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      startLeft = parseFloat(el.style.left) || 0;
      startTop = parseFloat(el.style.top) || 0;
      this.focus(id);
      e.preventDefault();
    });

    document.addEventListener('mousemove', e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      el.style.left = Math.max(0, startLeft + dx) + 'px';
      el.style.top = Math.max(0, startTop + dy) + 'px';
    });

    document.addEventListener('mouseup', () => { dragging = false; });
  },

  _bindResize(el) {
    const handle = el.querySelector('.window-resize');
    let resizing = false;
    let startX, startY, startW, startH;

    handle.addEventListener('mousedown', e => {
      resizing = true;
      startX = e.clientX;
      startY = e.clientY;
      startW = el.offsetWidth;
      startH = el.offsetHeight;
      e.preventDefault();
      e.stopPropagation();
    });

    document.addEventListener('mousemove', e => {
      if (!resizing) return;
      const w = Math.max(280, startW + (e.clientX - startX));
      const h = Math.max(160, startH + (e.clientY - startY));
      el.style.width = w + 'px';
      el.style.height = h + 'px';
    });

    document.addEventListener('mouseup', () => { resizing = false; });
  },

  _bindControls(el, id) {
    el.querySelector('.btn-minimize').addEventListener('click', () => this.minimize(id));
    el.querySelector('.btn-close').addEventListener('click', () => this.close(id));
  },

  _bindFocus(el, id) {
    el.addEventListener('mousedown', () => this.focus(id));
  },

  _addTaskbarBtn(id, title) {
    const bar = document.getElementById('taskbar-apps');
    const btn = document.createElement('button');
    btn.className = 'taskbar-btn';
    btn.dataset.winId = id;
    btn.textContent = title;
    btn.addEventListener('click', () => {
      const win = windows.get(id);
      if (!win) return;
      if (win.minimized) {
        this.restore(id);
      } else {
        this.minimize(id);
      }
    });
    bar.appendChild(btn);
  },

  _removeTaskbarBtn(id) {
    const btn = document.querySelector(`[data-win-id="${id}"]`);
    if (btn) btn.remove();
  },

  _updateTaskbarBtns(focusedId) {
    document.querySelectorAll('.taskbar-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.winId === focusedId);
    });
  }
};

export default WindowManager;

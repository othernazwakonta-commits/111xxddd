import WindowManager from '../window-manager.js';
import VFS from '../filesystem.js';
import TextEditor from './text-editor.js';
import StoryEngine from '../story/story-engine.js';

const FileExplorer = {
  open(startPath = 'C:') {
    // Reuse existing explorer window if open
    const existing = WindowManager.getByApp('explorer');
    if (existing) {
      WindowManager.restore(existing.id);
      this._navigate(existing.id, startPath);
      return;
    }

    const { id, body } = WindowManager.open('explorer', {
      title: 'Eksplorator plików',
      width: 520,
      height: 380
    });

    body.innerHTML = `
      <div class="file-explorer">
        <div class="explorer-toolbar">
          <button class="btn-back" title="Wstecz">◄</button>
          <span class="explorer-path">${startPath}</span>
        </div>
        <div class="explorer-list"></div>
      </div>
    `;

    // State
    const state = { path: startPath, history: [startPath] };

    body.querySelector('.btn-back').addEventListener('click', () => {
      if (state.history.length > 1) {
        state.history.pop();
        const prev = state.history[state.history.length - 1];
        this._renderDir(id, body, state, prev, false);
      }
    });

    this._renderDir(id, body, state, startPath, false);
    this._winState.set(id, { body, state });
  },

  _winState: new Map(),

  _navigate(id, path) {
    const ws = this._winState.get(id);
    if (!ws) return;
    this._renderDir(id, ws.body, ws.state, path, true);
  },

  _renderDir(id, body, state, path, addToHistory) {
    state.path = path;
    if (addToHistory) state.history.push(path);

    body.querySelector('.explorer-path').textContent = path;

    const list = body.querySelector('.explorer-list');
    list.innerHTML = '';

    const entries = VFS.list(path);

    if (entries.length === 0) {
      list.innerHTML = '<div class="explorer-empty">[pusty folder]</div>';
      return;
    }

    // Sort: dirs first, then files
    entries.sort((a, b) => {
      if (a.node.type !== b.node.type) return a.node.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name, 'pl');
    });

    entries.forEach(({ name, node }) => {
      // Skip hidden nodes unless player has the flag
      if (node.hidden && !StoryEngine.hasFlag('found_echo_folder')) return;

      const isDir = node.type === 'dir';
      const icon = isDir ? '📁' : this._fileIcon(name);
      const meta = node.meta ? (node.meta.size || node.meta.lastAccess || '') : '';

      const el = document.createElement('div');
      el.className = 'explorer-item';
      el.innerHTML = `
        <span class="item-icon">${icon}</span>
        <span class="item-name">${name}</span>
        <span class="item-meta">${meta}</span>
      `;

      el.addEventListener('click', () => {
        list.querySelectorAll('.explorer-item').forEach(i => i.classList.remove('selected'));
        el.classList.add('selected');
      });

      el.addEventListener('dblclick', () => {
        const fullPath = path.endsWith('/') ? path + name : path + '/' + name;
        if (isDir) {
          this._renderDir(id, body, state, fullPath, true);
          StoryEngine.onExplore(fullPath);
        } else {
          const content = VFS.read(fullPath);
          if (content !== null) {
            TextEditor.open(fullPath, content);
            StoryEngine.onReadFile(fullPath);
          }
        }
      });

      list.appendChild(el);
    });
  },

  _fileIcon(name) {
    if (name.endsWith('.log')) return '📋';
    if (name.endsWith('.txt')) return '📄';
    if (name.endsWith('.jpg') || name.endsWith('.png')) return '🖼';
    if (name.endsWith('.mp3')) return '🎵';
    return '📄';
  }
};

export default FileExplorer;

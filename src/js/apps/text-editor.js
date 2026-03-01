import WindowManager from '../window-manager.js';

const TextEditor = {
  open(path, content, options = {}) {
    const filename = path.split('/').pop();
    const { typewriter = false, title } = options;

    const { id, body } = WindowManager.open('editor', {
      title: title || filename,
      width: 560,
      height: 420
    });

    body.innerHTML = `
      <div class="text-editor">
        <div class="editor-toolbar">
          <span>${filename}</span>
          <span style="margin-left:auto;color:#333">TYLKO DO ODCZYTU</span>
        </div>
        <div class="editor-content"></div>
      </div>
    `;

    const contentEl = body.querySelector('.editor-content');

    if (typewriter) {
      this._typewrite(contentEl, content);
    } else {
      contentEl.textContent = content;
    }

    return { id, contentEl };
  },

  // Append text to an existing editor window
  appendTo(id, text) {
    const win = document.querySelector(`[data-id="${id}"]`);
    if (!win) return;
    const contentEl = win.querySelector('.editor-content');
    if (!contentEl) return;
    contentEl.textContent += '\n' + text;
    contentEl.scrollTop = contentEl.scrollHeight;
  },

  _typewrite(el, text, speed = 18) {
    el.innerHTML = '';
    const cursor = document.createElement('span');
    cursor.className = 'typewriter-cursor';
    el.appendChild(cursor);

    let i = 0;
    const interval = setInterval(() => {
      if (i >= text.length) {
        clearInterval(interval);
        cursor.remove();
        return;
      }
      const ch = text[i++];
      const textNode = document.createTextNode(ch);
      el.insertBefore(textNode, cursor);
      el.scrollTop = el.scrollHeight;
    }, speed);

    return interval;
  }
};

export default TextEditor;

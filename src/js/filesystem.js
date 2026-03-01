/**
 * Virtual File System (VFS)
 * JSON-backed in-memory filesystem.
 * Paths use forward slashes: "C:/pamięć_archiwum/2023/log.txt"
 */

let _tree = null;

const GLITCH_CHARS = '█▓▒░▄▀■□▪▫◘◙◆◇▲▼►◄ÿÿ¿¡';

const VFS = {
  async load() {
    const res = await fetch('../data/filesystem.json');
    _tree = await res.json();
  },

  // Get node at path (file or dir)
  get(path) {
    const parts = normalizePath(path);
    let node = _tree;
    for (const part of parts) {
      if (!node || node.type !== 'dir' || !node.children) return null;
      node = node.children[part];
    }
    return node || null;
  },

  // List directory contents — returns array of { name, node }
  list(path) {
    const node = this.get(path);
    if (!node || node.type !== 'dir') return [];
    return Object.entries(node.children || {}).map(([name, n]) => ({ name, node: n }));
  },

  // Read file content
  read(path) {
    const node = this.get(path);
    if (!node || node.type !== 'file') return null;
    return node.content || '';
  },

  // Inject a new node at path (story engine runtime injection)
  inject(path, nodeData) {
    const parts = normalizePath(path);
    const filename = parts.pop();
    let dir = _tree;
    for (const part of parts) {
      if (!dir.children) dir.children = {};
      if (!dir.children[part]) dir.children[part] = { type: 'dir', children: {} };
      dir = dir.children[part];
    }
    if (!dir.children) dir.children = {};
    dir.children[filename] = nodeData;
  },

  // Corrupt file content — replace random chars with glitch chars
  corrupt(path, level = 1) {
    const node = this.get(path);
    if (!node || node.type !== 'file' || !node.content) return;
    const ratio = level * 0.08;
    node.content = node.content.split('').map(ch => {
      if (ch === '\n') return ch;
      return Math.random() < ratio
        ? GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
        : ch;
    }).join('');
  },

  // Check if path exists
  exists(path) {
    return this.get(path) !== null;
  },

  // Delete a node (used by story events, NOT player-deletable tasks)
  delete(path) {
    const parts = normalizePath(path);
    const name = parts.pop();
    const parent = this.get(parts.join('/') || 'C:');
    if (parent && parent.children) delete parent.children[name];
  }
};

function normalizePath(path) {
  // "C:/pamięć_archiwum/2023/log.txt" → ["C:", "pamięć_archiwum", "2023", "log.txt"]
  return path.split('/').filter(Boolean);
}

export default VFS;

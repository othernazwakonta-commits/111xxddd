const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getBuildType: () => ipcRenderer.invoke('get-build-type'),
  saveState: (state) => ipcRenderer.invoke('save-state', state),
  loadState: () => ipcRenderer.invoke('load-state'),
  isChapterUnlocked: (chapter) => ipcRenderer.invoke('is-chapter-unlocked', chapter),
  unlockChapter: (chapter) => ipcRenderer.invoke('unlock-chapter', chapter),
  getUnlockedChapters: () => ipcRenderer.invoke('get-unlocked-chapters')
});

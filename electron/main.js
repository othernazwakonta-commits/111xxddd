const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const Store = require('electron-store').default;

const IS_DEMO = app.getName() === 'NULL-Demo';
const store = new Store();
const isDev = process.env.NODE_ENV === 'development';

let mainWindow;

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width,
    height,
    frame: false,
    fullscreen: !isDev,
    resizable: isDev,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '../src/index.html'));

  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC handlers
ipcMain.handle('get-build-type', () => IS_DEMO ? 'demo' : 'full');

ipcMain.handle('save-state', (event, state) => {
  store.set('gameState', state);
  return true;
});

ipcMain.handle('load-state', () => {
  return store.get('gameState', null);
});

ipcMain.handle('is-chapter-unlocked', (event, chapter) => {
  if (IS_DEMO && chapter > 1) return false;
  const unlocked = store.get('unlockedChapters', [1]);
  return unlocked.includes(chapter);
});

ipcMain.handle('unlock-chapter', (event, chapter) => {
  if (IS_DEMO) return false;
  const unlocked = store.get('unlockedChapters', [1]);
  if (!unlocked.includes(chapter)) {
    store.set('unlockedChapters', [...unlocked, chapter]);
  }
  return true;
});

ipcMain.handle('get-unlocked-chapters', () => {
  if (IS_DEMO) return [1];
  return store.get('unlockedChapters', [1]);
});

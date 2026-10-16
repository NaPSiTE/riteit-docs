const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function createWindow() {
  const iconPath = path.join(__dirname, '../public/icon.ico');
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 850,
    minWidth: 700,
    minHeight: 500,
    title: 'RiteIt Docs',
    icon: iconPath,
    backgroundColor: '#090d16',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false
    },
    autoHideMenuBar: true,
  });

  Menu.setApplicationMenu(null);

  const indexPath = path.join(__dirname, '../dist/index.html');
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(indexPath).catch((err) => {
      console.error('Failed to load file:', err);
    });
  }

  mainWindow.webContents.on('did-fail-load', (e, errorCode, errorDescription) => {
    console.error('did-fail-load:', errorCode, errorDescription);
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

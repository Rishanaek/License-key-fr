const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs-extra');
const remoteMain = require('@electron/remote/main');

remoteMain.initialize();

const TOKEN_FILE = path.join(app.getPath("userData"), "token.json");

function createWindow() {
    const win = new BrowserWindow({
        width: 600,
        height: 400,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true, // important for renderer
        }
    });

    // Enable @electron/remote for this window
    remoteMain.enable(win.webContents);

    // Decide which page to load based on token
    if (fs.existsSync(TOKEN_FILE)) {
        win.loadFile('home.html');
    } else {
        win.loadFile('license.html');
    }
}

app.whenReady().then(createWindow);

// Quit when all windows are closed (macOS handling optional)
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

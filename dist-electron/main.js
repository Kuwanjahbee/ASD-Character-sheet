"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const isDev = !electron_1.app.isPackaged;
function createWindow() {
    const win = new electron_1.BrowserWindow({
        width: 1280,
        height: 900,
        minWidth: 900,
        minHeight: 600,
        webPreferences: {
            preload: path_1.default.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
        titleBarStyle: 'default',
        title: 'ASD Character Sheet',
    });
    if (isDev) {
        win.loadURL('http://localhost:5173');
        win.webContents.openDevTools();
    }
    else {
        win.loadFile(path_1.default.join(__dirname, '../dist/index.html'));
    }
}
electron_1.app.whenReady().then(createWindow);
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        electron_1.app.quit();
});
electron_1.app.on('activate', () => {
    if (electron_1.BrowserWindow.getAllWindows().length === 0)
        createWindow();
});
// ── Persistence IPC ──────────────────────────────────────────────────────────
const dataDir = path_1.default.join(electron_1.app.getPath('userData'), 'characters');
electron_1.ipcMain.handle('fs:ensureDir', () => {
    fs_1.default.mkdirSync(dataDir, { recursive: true });
    return dataDir;
});
electron_1.ipcMain.handle('fs:list', () => {
    fs_1.default.mkdirSync(dataDir, { recursive: true });
    return fs_1.default.readdirSync(dataDir).filter(f => f.endsWith('.json'));
});
electron_1.ipcMain.handle('fs:read', (_e, filename) => {
    const file = path_1.default.join(dataDir, filename);
    if (!fs_1.default.existsSync(file))
        return null;
    return fs_1.default.readFileSync(file, 'utf-8');
});
electron_1.ipcMain.handle('fs:write', (_e, filename, data) => {
    fs_1.default.mkdirSync(dataDir, { recursive: true });
    fs_1.default.writeFileSync(path_1.default.join(dataDir, filename), data, 'utf-8');
});
electron_1.ipcMain.handle('fs:delete', (_e, filename) => {
    const file = path_1.default.join(dataDir, filename);
    if (fs_1.default.existsSync(file))
        fs_1.default.unlinkSync(file);
});

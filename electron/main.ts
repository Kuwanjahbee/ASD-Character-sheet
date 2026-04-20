import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import fs from 'fs'

const isDev = !app.isPackaged

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'default',
    title: 'ASD Character Sheet',
  })

  if (isDev) {
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

// ── Persistence IPC ──────────────────────────────────────────────────────────

const dataDir = path.join(app.getPath('userData'), 'characters')

ipcMain.handle('fs:ensureDir', () => {
  fs.mkdirSync(dataDir, { recursive: true })
  return dataDir
})

ipcMain.handle('fs:list', () => {
  fs.mkdirSync(dataDir, { recursive: true })
  return fs.readdirSync(dataDir).filter(f => f.endsWith('.json'))
})

ipcMain.handle('fs:read', (_e, filename: string) => {
  const file = path.join(dataDir, filename)
  if (!fs.existsSync(file)) return null
  return fs.readFileSync(file, 'utf-8')
})

ipcMain.handle('fs:write', (_e, filename: string, data: string) => {
  fs.mkdirSync(dataDir, { recursive: true })
  fs.writeFileSync(path.join(dataDir, filename), data, 'utf-8')
})

ipcMain.handle('fs:delete', (_e, filename: string) => {
  const file = path.join(dataDir, filename)
  if (fs.existsSync(file)) fs.unlinkSync(file)
})

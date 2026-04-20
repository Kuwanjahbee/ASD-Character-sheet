import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronFS', {
  list: () => ipcRenderer.invoke('fs:list'),
  read: (filename: string) => ipcRenderer.invoke('fs:read', filename),
  write: (filename: string, data: string) => ipcRenderer.invoke('fs:write', filename, data),
  delete: (filename: string) => ipcRenderer.invoke('fs:delete', filename),
})

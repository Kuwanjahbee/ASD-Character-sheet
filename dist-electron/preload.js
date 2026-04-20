"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronFS', {
    list: () => electron_1.ipcRenderer.invoke('fs:list'),
    read: (filename) => electron_1.ipcRenderer.invoke('fs:read', filename),
    write: (filename, data) => electron_1.ipcRenderer.invoke('fs:write', filename, data),
    delete: (filename) => electron_1.ipcRenderer.invoke('fs:delete', filename),
});

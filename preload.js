const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  login: (username, password) =>
    ipcRenderer.invoke('login', { username, password }),

  register: (username, password) =>
    ipcRenderer.invoke('register', { username, password }),

  openFolderDialog: () => ipcRenderer.invoke('open-folder-dialog'),

  uploadFile: (filePath) => ipcRenderer.invoke('upload-file', filePath),

  downloadFile: (filename, savePath) =>
    ipcRenderer.invoke('download-file', { filename, savePath }),

  getFileList: () => ipcRenderer.invoke('get-file-list'),

  deleteFile: (filename) => ipcRenderer.invoke('delete-file', filename),

  startSync: (folderPath) => ipcRenderer.invoke('start-sync', folderPath),
});

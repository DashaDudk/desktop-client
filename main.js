const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const chokidar = require('chokidar');

const SERVER_URL = 'http://localhost:3000';

// --------------------------
// ОКНО
// --------------------------
function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  win.loadFile('public/login.html');
}

app.whenReady().then(createWindow);

// --------------------------
// API ЗАПИТИ
// --------------------------
ipcMain.handle('login', async (event, { username, password }) => {
  const response = await axios.post(`${SERVER_URL}/api/auth/login`, {
    username,
    password,
  });
  return response.data;
});

ipcMain.handle('register', async (event, { username, password }) => {
  const response = await axios.post(`${SERVER_URL}/api/auth/register`, {
    username,
    password,
  });
  return response.data;
});

ipcMain.handle('open-folder-dialog', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    properties: ['openDirectory'],
  });
  return canceled ? null : filePaths[0];
});

ipcMain.handle('get-file-list', async () => {
  const response = await axios.get(`${SERVER_URL}/api/files`);
  return response.data.files;
});

ipcMain.handle('upload-file', async (event, filePath) => {
  const form = new FormData();
  form.append('file', fs.createReadStream(filePath));

  const response = await axios.post(`${SERVER_URL}/api/files/upload`, form, {
    headers: form.getHeaders(),
  });

  return response.data;
});

ipcMain.handle('download-file', async (event, { filename, savePath }) => {
  const response = await axios.get(
    `${SERVER_URL}/api/files/download/${filename}`,
    { responseType: 'arraybuffer' }
  );

  fs.writeFileSync(savePath, response.data);
  return { success: true };
});

ipcMain.handle('delete-file', async (event, filename) => {
  const response = await axios.delete(`${SERVER_URL}/api/files/${filename}`);
  return response.data;
});

// --------------------------
// СИНХРОНІЗАЦІЯ
// --------------------------
ipcMain.handle('start-sync', async (event, folderPath) => {
  const watcher = chokidar.watch(folderPath, { ignoreInitial: true });

  watcher.on('add', async (filePath) => {
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));
    await axios.post(`${SERVER_URL}/api/files/upload`, form, {
      headers: form.getHeaders(),
    });
  });

  // Синхронізація файлів з сервера у локальну папку
  const response = await axios.get(`${SERVER_URL}/api/files`);
  const files = response.data.files;

  for (const file of files) {
    const savePath = path.join(folderPath, file.name);

    const fileResponse = await axios.get(
      `${SERVER_URL}/api/files/download/${file.name}`,
      { responseType: 'arraybuffer' }
    );

    fs.writeFileSync(savePath, fileResponse.data);
  }

  return { success: true };
});

const token = localStorage.getItem('token');
const username = localStorage.getItem('username');

if (!token || !username) {
  window.location.href = 'login.html';
}

document.getElementById('username').textContent = `Привіт, ${username}!`;

let allFiles = [];
let syncFolderPath = null;

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  window.location.href = 'login.html';
});

async function loadFiles() {
  const result = await window.electron.apiRequest('GET', '/files', null, token);

  if (result.success) {
    allFiles = result.data;
    applyFiltersAndSort();
  } else {
    alert('Помилка завантаження файлів');
  }
}

function applyFiltersAndSort() {
  const fileTypeFilter = document.getElementById('fileTypeFilter').value;
  const sortOrder = document.getElementById('sortOrder').value;

  let filteredFiles = allFiles;
  if (fileTypeFilter !== 'all') {
    filteredFiles = allFiles.filter((file) =>
      file.name.endsWith(fileTypeFilter)
    );
  }

  filteredFiles.sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
  });

  displayFiles(filteredFiles);
}

function displayFiles(files) {
  const filesList = document.getElementById('filesList');
  filesList.innerHTML = '';

  if (files.length === 0) {
    filesList.innerHTML =
      '<tr><td colspan="6" style="text-align: center;">Файлів немає</td></tr>';
    return;
  }

  files.forEach((file) => {
    const row = document.createElement('tr');
    row.innerHTML = `
            <td><a href="#" class="file-link" data-filename="${file.name}">${
      file.name
    }</a></td>
            <td class="optional-column">${new Date(
              file.createdAt
            ).toLocaleString('uk-UA')}</td>
            <td class="optional-column">${new Date(
              file.updatedAt
            ).toLocaleString('uk-UA')}</td>
            <td class="optional-column">${file.uploadedBy}</td>
            <td class="optional-column">${file.editedBy || '-'}</td>
            <td>
                <button class="btn btn-sm btn-info download-btn" data-filename="${
                  file.name
                }">⬇️</button>
                <button class="btn btn-sm btn-danger delete-btn" data-filename="${
                  file.name
                }">🗑️</button>
            </td>
        `;
    filesList.appendChild(row);
  });

  document.querySelectorAll('.file-link').forEach((link) => {
    link.addEventListener('click', handleFileView);
  });

  document.querySelectorAll('.download-btn').forEach((btn) => {
    btn.addEventListener('click', handleDownload);
  });

  document.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', handleDelete);
  });
}

async function handleFileView(e) {
  e.preventDefault();
  const filename = e.target.dataset.filename;
  const fileExtension = filename.split('.').pop().toLowerCase();

  if (
    fileExtension !== 'c' &&
    fileExtension !== 'jpg' &&
    fileExtension !== 'jpeg'
  ) {
    alert('Перегляд доступний тільки для .c та .jpg');
    return;
  }

  const modal = document.getElementById('fileModal');
  const modalFileName = document.getElementById('modalFileName');
  const fileContent = document.getElementById('fileContent');

  modalFileName.textContent = filename;
  fileContent.innerHTML = '<p>Завантаження...</p>';
  modal.style.display = 'block';

  const result = await window.electron.apiRequest(
    'GET',
    `/view/${filename}`,
    null,
    token
  );

  if (result.success) {
    if (fileExtension === 'c') {
      fileContent.innerHTML = `<pre>${escapeHtml(result.data.content)}</pre>`;
    } else {
      fileContent.innerHTML = `<img src="data:image/jpeg;base64,${result.data.content}" alt="${filename}">`;
    }
  } else {
    fileContent.innerHTML = `<p>Помилка: ${result.error}</p>`;
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

document.querySelector('.close').addEventListener('click', () => {
  document.getElementById('fileModal').style.display = 'none';
});

window.addEventListener('click', (e) => {
  const modal = document.getElementById('fileModal');
  if (e.target === modal) {
    modal.style.display = 'none';
  }
});

document.getElementById('uploadBtn').addEventListener('click', async () => {
  const fileResult = await window.electron.selectFile();

  if (fileResult.success) {
    const uploadResult = await window.electron.uploadFile(
      fileResult.path,
      token
    );

    if (uploadResult.success) {
      alert('Файл успішно завантажено!');
      loadFiles();
    } else {
      alert('Помилка завантаження');
    }
  }
});

const dropZone = document.getElementById('dropZone');

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', async (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');

  const files = Array.from(e.dataTransfer.files);

  for (const file of files) {
    const uploadResult = await window.electron.uploadFile(file.path, token);

    if (!uploadResult.success) {
      console.error(`Помилка завантаження ${file.name}`);
    }
  }

  alert('Файли завантажено!');
  loadFiles();
});

async function handleDownload(e) {
  const filename = e.target.dataset.filename;
  const saveResult = await window.electron.selectSaveLocation(filename);

  if (saveResult.success) {
    const downloadResult = await window.electron.downloadFile(
      filename,
      saveResult.path,
      token
    );

    if (downloadResult.success) {
      alert('Файл успішно збережено!');
    } else {
      alert('Помилка збереження');
    }
  }
}

async function handleDelete(e) {
  const filename = e.target.dataset.filename;

  if (!confirm(`Видалити ${filename}?`)) {
    return;
  }

  const result = await window.electron.apiRequest(
    'DELETE',
    `/files/${filename}`,
    null,
    token
  );

  if (result.success) {
    alert('Файл видалено!');
    loadFiles();
  } else {
    alert('Помилка видалення');
  }
}

document.getElementById('showAllColumns').addEventListener('change', (e) => {
  const columns = document.querySelectorAll('.optional-column');
  columns.forEach((col) => {
    col.style.display = e.target.checked ? '' : 'none';
  });
});

document
  .getElementById('fileTypeFilter')
  .addEventListener('change', applyFiltersAndSort);
document
  .getElementById('sortOrder')
  .addEventListener('change', applyFiltersAndSort);

// СИНХРОНІЗАЦІЯ
document
  .getElementById('selectSyncFolderBtn')
  .addEventListener('click', async () => {
    const result = await window.electron.selectSyncFolder();

    if (result.success) {
      syncFolderPath = result.path;
      document.getElementById(
        'syncFolderPath'
      ).textContent = `📂 ${syncFolderPath}`;
      document.getElementById('startSyncBtn').disabled = false;
      document.getElementById('syncFromServerBtn').disabled = false;
    }
  });

document.getElementById('startSyncBtn').addEventListener('click', async () => {
  if (!syncFolderPath) return;

  const result = await window.electron.startSync(syncFolderPath, token);

  if (result.success) {
    document.getElementById('startSyncBtn').disabled = true;
    document.getElementById('stopSyncBtn').disabled = false;
    document.getElementById('syncStatus').innerHTML =
      '<span class="success">✅ Синхронізація активна</span>';
  } else {
    alert('Помилка запуску синхронізації');
  }
});

document.getElementById('stopSyncBtn').addEventListener('click', async () => {
  const result = await window.electron.stopSync();

  if (result.success) {
    document.getElementById('startSyncBtn').disabled = false;
    document.getElementById('stopSyncBtn').disabled = true;
    document.getElementById('syncStatus').innerHTML =
      '<span class="error">⏸️ Синхронізація зупинена</span>';
  }
});

document
  .getElementById('syncFromServerBtn')
  .addEventListener('click', async () => {
    if (!syncFolderPath) return;

    document.getElementById('syncStatus').innerHTML =
      '<span class="info">⏳ Завантаження...</span>';

    const result = await window.electron.syncFromServer(syncFolderPath, token);

    if (result.success) {
      document.getElementById('syncStatus').innerHTML =
        '<span class="success">✅ Готово!</span>';
      setTimeout(() => {
        document.getElementById('syncStatus').innerHTML = '';
      }, 3000);
    } else {
      alert('Помилка синхронізації');
    }
  });

window.electron.onSyncStatus((data) => {
  const status = document.getElementById('syncStatus');
  status.innerHTML = `<span class="info">${data.file} - ${data.status}</span>`;
  loadFiles();
});

loadFiles();

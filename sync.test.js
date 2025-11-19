// Тести для синхронізації файлів

describe('File Synchronization', () => {
  const localFiles = [
    { name: 'local1.c', modifiedAt: '2024-01-15T10:00:00Z' },
    { name: 'local2.jpg', modifiedAt: '2024-01-16T11:00:00Z' },
    { name: 'shared.c', modifiedAt: '2024-01-17T12:00:00Z' },
  ];

  const serverFiles = [
    { name: 'server1.c', updatedAt: '2024-01-14T09:00:00Z' },
    { name: 'server2.jpg', updatedAt: '2024-01-13T08:00:00Z' },
    { name: 'shared.c', updatedAt: '2024-01-18T13:00:00Z' },
  ];

  function getFilesToUpload(local, server) {
    const serverNames = server.map((f) => f.name);
    return local.filter((file) => !serverNames.includes(file.name));
  }

  function getFilesToDownload(local, server) {
    const localNames = local.map((f) => f.name);
    return server.filter((file) => !localNames.includes(file.name));
  }

  function detectConflicts(local, server) {
    const conflicts = [];
    local.forEach((lf) => {
      const sf = server.find((s) => s.name === lf.name);
      if (sf) {
        const localDate = new Date(lf.modifiedAt).getTime();
        const serverDate = new Date(sf.updatedAt).getTime();
        if (localDate !== serverDate) {
          conflicts.push({ name: lf.name, conflict: true });
        }
      }
    });
    return conflicts;
  }

  // ТЕСТ 1: Знайти файли для завантаження на сервер
  test('Sync: should identify files to upload to server', () => {
    const toUpload = getFilesToUpload(localFiles, serverFiles);
    expect(toUpload.length).toBe(2);
    expect(toUpload.map((f) => f.name)).toEqual(['local1.c', 'local2.jpg']);
  });

  // ТЕСТ 2: Знайти файли для завантаження з сервера
  test('Sync: should identify files to download from server', () => {
    const toDownload = getFilesToDownload(localFiles, serverFiles);
    expect(toDownload.length).toBe(2);
    expect(toDownload.map((f) => f.name)).toEqual(['server1.c', 'server2.jpg']);
  });

  // ТЕСТ 3: Виявити конфлікти
  test('Sync: should detect file conflicts', () => {
    const conflicts = detectConflicts(localFiles, serverFiles);
    expect(conflicts.length).toBe(1);
    expect(conflicts[0].name).toBe('shared.c');
  });

  // ТЕСТ 4: Синхронізація з порожнім сервером
  test('Sync: should handle empty server', () => {
    const toUpload = getFilesToUpload(localFiles, []);
    expect(toUpload.length).toBe(3);
  });

  // ТЕСТ 5: Синхронізація з порожньою локальною папкою
  test('Sync: should handle empty local folder', () => {
    const toDownload = getFilesToDownload([], serverFiles);
    expect(toDownload.length).toBe(3);
  });
});

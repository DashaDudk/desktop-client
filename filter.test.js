// Тести для фільтрації та сортування файлів (індивідуальна операція варіант 7)

describe('File Filtering and Sorting Operations', () => {
  const testFiles = [
    {
      name: 'test.c',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
      uploadedBy: 'user1',
    },
    {
      name: 'photo.jpg',
      createdAt: '2024-01-20T15:30:00Z',
      updatedAt: '2024-01-20T15:30:00Z',
      uploadedBy: 'user2',
    },
    {
      name: 'program.c',
      createdAt: '2024-01-10T08:00:00Z',
      updatedAt: '2024-01-12T09:00:00Z',
      uploadedBy: 'user1',
    },
    {
      name: 'image.jpg',
      createdAt: '2024-01-25T12:00:00Z',
      uploadedBy: 'user3',
    },
  ];

  function filterByType(files, type) {
    if (type === 'all') return files;
    return files.filter((file) => file.name.endsWith(type));
  }

  function sortByDate(files, order) {
    return [...files].sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return order === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }

  // ТЕСТ 1: Фільтрація файлів типу .c
  test('Filter: should show only .c files', () => {
    const filtered = filterByType(testFiles, '.c');
    expect(filtered.length).toBe(2);
    expect(filtered.every((f) => f.name.endsWith('.c'))).toBe(true);
  });

  // ТЕСТ 2: Фільтрація файлів типу .jpg
  test('Filter: should show only .jpg files', () => {
    const filtered = filterByType(testFiles, '.jpg');
    expect(filtered.length).toBe(2);
    expect(filtered.every((f) => f.name.endsWith('.jpg'))).toBe(true);
  });

  // ТЕСТ 3: Сортування за датою (спадання)
  test('Sort: should sort files by creation date descending (newest first)', () => {
    const sorted = sortByDate(testFiles, 'desc');
    expect(sorted[0].name).toBe('image.jpg');
    expect(sorted[sorted.length - 1].name).toBe('program.c');
  });

  // ТЕСТ 4: Сортування за датою (зростання)
  test('Sort: should sort files by creation date ascending (oldest first)', () => {
    const sorted = sortByDate(testFiles, 'asc');
    expect(sorted[0].name).toBe('program.c');
    expect(sorted[sorted.length - 1].name).toBe('image.jpg');
  });

  // ТЕСТ 5: Комбінація фільтру та сортування
  test('Combined: filter .jpg and sort ascending', () => {
    const filtered = filterByType(testFiles, '.jpg');
    const sorted = sortByDate(filtered, 'asc');
    expect(sorted.length).toBe(2);
    expect(sorted[0].name).toBe('photo.jpg');
    expect(sorted[1].name).toBe('image.jpg');
  });
});

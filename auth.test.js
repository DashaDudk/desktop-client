// Тести для авторизації

describe('Authentication', () => {
  function validateCredentials(username, password) {
    const errors = [];
    if (!username || username.trim().length === 0)
      errors.push('Username required');
    if (username && username.length < 3) errors.push('Username too short');
    if (!password || password.length === 0) errors.push('Password required');
    if (password && password.length < 4) errors.push('Password too short');
    return { valid: errors.length === 0, errors };
  }

  function validateToken(token) {
    if (!token || token.length < 10) {
      return { valid: false, error: 'Invalid token' };
    }
    return { valid: true };
  }

  // ТЕСТ 1: Валідні credentials
  test('Auth: should accept valid credentials', () => {
    const result = validateCredentials('testuser', 'password123');
    expect(result.valid).toBe(true);
    expect(result.errors.length).toBe(0);
  });

  // ТЕСТ 2: Пустий username
  test('Auth: should reject empty username', () => {
    const result = validateCredentials('', 'password123');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Username required');
  });

  // ТЕСТ 3: Валідний токен
  test('Auth: should validate correct token', () => {
    const result = validateToken('valid_token_1234567890');
    expect(result.valid).toBe(true);
  });

  // ТЕСТ 4: Невалідний токен
  test('Auth: should reject short token', () => {
    const result = validateToken('short');
    expect(result.valid).toBe(false);
  });

  // ТЕСТ 5: Короткий пароль
  test('Auth: should reject password shorter than 4 characters', () => {
    const result = validateCredentials('user123', '123');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password too short');
  });
});

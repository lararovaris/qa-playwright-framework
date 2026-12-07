import { test, expect } from '@playwright/test';
import { users } from '../../data/users';

test.describe('POST /api/login', () => {
  test('returns a token for valid credentials', async ({ request }) => {
    const res = await request.post('/api/login', { data: users.standard });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ token: expect.stringMatching(/^[0-9a-f-]{36}$/), user: users.standard.username });
  });

  const negative = [
    { name: 'wrong password', data: users.invalid, status: 401 },
    { name: 'locked user', data: users.locked, status: 403 },
    { name: 'missing password', data: { username: 'standard_user' }, status: 400 },
    { name: 'empty body', data: {}, status: 400 },
  ];
  for (const c of negative) {
    test(`rejects ${c.name} with ${c.status}`, async ({ request }) => {
      const res = await request.post('/api/login', { data: c.data });
      expect(res.status()).toBe(c.status);
      expect(await res.json()).toHaveProperty('error');
    });
  }

  test('protected endpoints require a token', async ({ request }) => {
    for (const path of ['/api/cart', '/api/orders']) {
      const res = path === '/api/cart' ? await request.get(path) : await request.post(path, { data: {} });
      expect(res.status(), path).toBe(401);
    }
  });
});

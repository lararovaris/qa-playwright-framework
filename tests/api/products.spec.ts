import { test, expect } from '@playwright/test';

test.describe('Products API', () => {
  test('GET /api/products returns a well-formed catalogue', async ({ request }) => {
    const res = await request.get('/api/products');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');
    const products = await res.json();
    expect(products.length).toBeGreaterThan(0);
    // Contract check: every item has the expected shape and sane values.
    for (const p of products) {
      expect(p).toEqual({
        id: expect.any(Number),
        name: expect.any(String),
        price: expect.any(Number),
        stock: expect.any(Number),
      });
      expect(p.price).toBeGreaterThan(0);
      expect(p.stock).toBeGreaterThanOrEqual(0);
    }
  });

  test('GET /api/products/:id returns one product', async ({ request }) => {
    const res = await request.get('/api/products/1');
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ id: 1, name: 'Stethoscope Pro' });
  });

  test('GET /api/products/:id returns 404 for unknown ids', async ({ request }) => {
    const res = await request.get('/api/products/9999');
    expect(res.status()).toBe(404);
  });
});

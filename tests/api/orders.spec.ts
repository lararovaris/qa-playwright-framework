import { test, expect } from '@playwright/test';
import { apiLogin } from '../../fixtures/test';
import { validCustomer } from '../../data/customers';

test.describe('Cart and orders API', () => {
  let headers: Record<string, string>;

  test.beforeEach(async ({ request }) => {
    headers = { Authorization: `Bearer ${await apiLogin(request)}` };
  });

  test('full order flow: add to cart, place order, cart is cleared', async ({ request }) => {
    const add = await request.post('/api/cart', { headers, data: { productId: 2, qty: 3 } });
    expect(add.status()).toBe(201);
    expect(await add.json()).toMatchObject({ total: 58.5, items: [{ productId: 2, qty: 3 }] });

    const order = await request.post('/api/orders', { headers, data: validCustomer });
    expect(order.status()).toBe(201);
    expect(await order.json()).toMatchObject({ total: 58.5, customer: validCustomer });

    const cart = await request.get('/api/cart', { headers });
    expect(await cart.json()).toEqual({ items: [], total: 0 });
  });

  test('cannot add more than available stock', async ({ request }) => {
    const res = await request.post('/api/cart', { headers, data: { productId: 4, qty: 8 } });
    expect(res.status()).toBe(409);
  });

  test('cannot add an out-of-stock product', async ({ request }) => {
    const res = await request.post('/api/cart', { headers, data: { productId: 3 } });
    expect(res.status()).toBe(409);
  });

  for (const qty of [0, -1, 1.5, '2']) {
    test(`rejects invalid quantity ${JSON.stringify(qty)}`, async ({ request }) => {
      const res = await request.post('/api/cart', { headers, data: { productId: 1, qty } });
      expect(res.status()).toBe(400);
    });
  }

  test('cannot place an order with an empty cart', async ({ request }) => {
    const res = await request.post('/api/orders', { headers, data: validCustomer });
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'Cart is empty' });
  });
});

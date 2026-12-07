// Minimal, dependency-free demo shop used as the system under test.
// Keeping the app inside the repo makes the suite deterministic in CI
// (no flaky third-party demo sites, no rate limits).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT ?? 3000);
const PUBLIC_DIR = join(fileURLToPath(new URL('.', import.meta.url)), 'public');

const USERS = {
  standard_user: { password: 'secret_sauce', locked: false },
  locked_user: { password: 'secret_sauce', locked: true },
};

export const PRODUCTS = [
  { id: 1, name: 'Stethoscope Pro', price: 89.9, stock: 12 },
  { id: 2, name: 'Digital Thermometer', price: 19.5, stock: 40 },
  { id: 3, name: 'Pulse Oximeter', price: 34.0, stock: 0 },
  { id: 4, name: 'Blood Pressure Monitor', price: 59.99, stock: 7 },
];

const sessions = new Map(); // token -> { user, cart: Map<productId, qty> }
const orders = new Map();

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function auth(req) {
  const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
  return sessions.get(token) ? { token, session: sessions.get(token) } : null;
}

function cartView(session) {
  const items = [...session.cart.entries()].map(([id, qty]) => {
    const p = PRODUCTS.find((x) => x.id === id);
    return { productId: id, name: p.name, price: p.price, qty, subtotal: +(p.price * qty).toFixed(2) };
  });
  const total = +items.reduce((s, i) => s + i.subtotal, 0).toFixed(2);
  return { items, total };
}

async function handleApi(req, res, url) {
  const { pathname } = url;

  if (req.method === 'GET' && pathname === '/api/health') return json(res, 200, { status: 'ok' });

  if (req.method === 'POST' && pathname === '/api/login') {
    const body = await readBody(req);
    if (!body || !body.username || !body.password) return json(res, 400, { error: 'username and password are required' });
    const user = USERS[body.username];
    if (!user || user.password !== body.password) return json(res, 401, { error: 'Username and password do not match any user' });
    if (user.locked) return json(res, 403, { error: 'Sorry, this user has been locked out' });
    const token = randomUUID();
    sessions.set(token, { user: body.username, cart: new Map() });
    return json(res, 200, { token, user: body.username });
  }

  if (req.method === 'GET' && pathname === '/api/products') return json(res, 200, PRODUCTS);

  const productMatch = pathname.match(/^\/api\/products\/(\d+)$/);
  if (req.method === 'GET' && productMatch) {
    const p = PRODUCTS.find((x) => x.id === Number(productMatch[1]));
    return p ? json(res, 200, p) : json(res, 404, { error: 'Product not found' });
  }

  // Everything below requires a session.
  const a = auth(req);
  if (pathname.startsWith('/api/cart') || pathname.startsWith('/api/orders')) {
    if (!a) return json(res, 401, { error: 'Missing or invalid token' });
  }

  if (req.method === 'GET' && pathname === '/api/cart') return json(res, 200, cartView(a.session));

  if (req.method === 'POST' && pathname === '/api/cart') {
    const body = await readBody(req);
    const qty = body?.qty ?? 1;
    const p = PRODUCTS.find((x) => x.id === body?.productId);
    if (!p) return json(res, 404, { error: 'Product not found' });
    if (!Number.isInteger(qty) || qty < 1) return json(res, 400, { error: 'qty must be a positive integer' });
    const current = a.session.cart.get(p.id) ?? 0;
    if (current + qty > p.stock) return json(res, 409, { error: 'Not enough stock' });
    a.session.cart.set(p.id, current + qty);
    return json(res, 201, cartView(a.session));
  }

  const cartItem = pathname.match(/^\/api\/cart\/(\d+)$/);
  if (req.method === 'DELETE' && cartItem) {
    a.session.cart.delete(Number(cartItem[1]));
    return json(res, 200, cartView(a.session));
  }

  if (req.method === 'POST' && pathname === '/api/orders') {
    const body = await readBody(req);
    const missing = ['firstName', 'lastName', 'postalCode'].filter((f) => !body?.[f]);
    if (missing.length) return json(res, 400, { error: `Missing fields: ${missing.join(', ')}` });
    const cart = cartView(a.session);
    if (!cart.items.length) return json(res, 400, { error: 'Cart is empty' });
    const order = { id: randomUUID(), ...cart, customer: body, createdAt: new Date().toISOString() };
    orders.set(order.id, order);
    a.session.cart.clear();
    return json(res, 201, order);
  }

  return json(res, 404, { error: 'Not found' });
}

async function handleStatic(res, pathname) {
  const file = pathname === '/' ? '/index.html' : pathname.includes('.') ? pathname : `${pathname}.html`;
  const safe = normalize(file).replace(/^(\.\.[/\\])+/, '');
  try {
    const content = await readFile(join(PUBLIC_DIR, safe));
    res.writeHead(200, { 'Content-Type': MIME[extname(safe)] ?? 'application/octet-stream' });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);
  return handleStatic(res, url.pathname);
}).listen(PORT, () => console.log(`Demo shop running on http://localhost:${PORT}`));

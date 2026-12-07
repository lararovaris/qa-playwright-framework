const api = async (path, opts = {}) => {
  const token = sessionStorage.getItem('token');
  const res = await fetch(path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
};
const requireLogin = () => { if (!sessionStorage.getItem('token')) location.href = '/'; };
const showError = (el, msg) => { el.textContent = msg; el.hidden = false; };
const money = (n) => `€${n.toFixed(2)}`;
async function refreshBadge() {
  const badge = document.querySelector('[data-test="cart-count"]');
  if (!badge) return;
  const cart = await api('/api/cart');
  badge.textContent = cart.items.reduce((s, i) => s + i.qty, 0);
}
document.addEventListener('click', (e) => {
  if (e.target.matches('[data-test="logout"]')) { sessionStorage.clear(); location.href = '/'; }
});

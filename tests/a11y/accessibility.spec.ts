import AxeBuilder from '@axe-core/playwright';
import { test, expect, apiLogin } from '../../fixtures/test';

// WCAG 2.2 AA scan on every key page. Any violation fails the build and
// the full axe report is attached to the HTML report for triage.
const pages = [
  { name: 'Login', path: '/', auth: false },
  { name: 'Products', path: '/inventory', auth: true, ready: 'product-list' },
  { name: 'Cart', path: '/cart', auth: true },
  { name: 'Checkout', path: '/checkout', auth: true },
];

for (const p of pages) {
  test(`${p.name} page has no WCAG 2.2 AA violations`, async ({ page, request }, testInfo) => {
    if (p.auth) {
      const token = await apiLogin(request);
      await page.addInitScript((t) => sessionStorage.setItem('token', t), token);
    }
    await page.goto(p.path);
    if (p.ready) await expect(page.getByTestId(p.ready).locator('li').first()).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    await testInfo.attach('axe-results', { body: JSON.stringify(results, null, 2), contentType: 'application/json' });
    const summary = results.violations.map((v) => `${v.impact}: ${v.id} (${v.nodes.length} nodes) - ${v.help}`);
    expect(summary, 'accessibility violations').toEqual([]);
  });
}

test('login form is fully usable with the keyboard', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Username')).toBeFocused();
  await page.keyboard.type('standard_user');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Password')).toBeFocused();
  await page.keyboard.type('secret_sauce');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/inventory$/);
});

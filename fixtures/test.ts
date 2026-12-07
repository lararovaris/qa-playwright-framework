import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { CompletePage } from '../pages/CompletePage';
import { users } from '../data/users';

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  completePage: CompletePage;
  /** Inventory page with a logged-in session created through the API (fast, no UI login). */
  loggedInPage: InventoryPage;
};

export async function apiLogin(request: APIRequestContext, user = users.standard) {
  const res = await request.post('/api/login', { data: user });
  expect(res.ok(), `login failed: ${await res.text()}`).toBeTruthy();
  return (await res.json()).token as string;
}

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  completePage: async ({ page }, use) => use(new CompletePage(page)),
  loggedInPage: async ({ page, request }, use) => {
    // Log in via API and inject the token: UI login is covered once in login.spec.ts,
    // every other test skips it to stay fast and independent.
    const token = await apiLogin(request);
    await page.addInitScript((t) => sessionStorage.setItem('token', t), token);
    const inventory = new InventoryPage(page);
    await inventory.goto();
    await expect(inventory.heading).toBeVisible();
    await use(inventory);
  },
});

export { expect };

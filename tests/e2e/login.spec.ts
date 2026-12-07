import { test, expect } from '../../fixtures/test';
import { users } from '../../data/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user logs in and lands on products @smoke', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(users.standard);
    await expect(page).toHaveURL(/\/inventory$/);
    await expect(inventoryPage.heading).toBeVisible();
  });

  test('locked user sees a lockout message', async ({ loginPage, page }) => {
    await loginPage.login(users.locked);
    await expect(loginPage.error).toHaveText('Sorry, this user has been locked out');
    await expect(page).toHaveURL(/\/$/);
  });

  test('wrong password is rejected', async ({ loginPage }) => {
    await loginPage.login(users.invalid);
    await expect(loginPage.error).toHaveText('Username and password do not match any user');
  });

  test('empty form shows a validation message', async ({ loginPage }) => {
    await loginPage.submit.click();
    await expect(loginPage.error).toHaveText('username and password are required');
  });

  test('protected pages redirect anonymous users to login', async ({ page, loginPage }) => {
    await page.goto('/cart');
    await expect(loginPage.submit).toBeVisible();
  });

  // Uses the real UI login on purpose: the loggedInPage fixture re-injects the
  // token on every navigation, which would mask a broken logout.
  test('logout clears the session', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(users.standard);
    await expect(inventoryPage.heading).toBeVisible();
    await inventoryPage.logout();
    await expect(loginPage.submit).toBeVisible();
    await page.goto('/inventory');
    await expect(page).toHaveURL(/\/$/);
  });
});
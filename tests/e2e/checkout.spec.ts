import { test, expect } from '../../fixtures/test';
import { validCustomer } from '../../data/customers';

test.describe('Checkout', () => {
  test.beforeEach(async ({ loggedInPage, cartPage }) => {
    await loggedInPage.addToCart('Stethoscope Pro');
    await loggedInPage.openCart();
    await cartPage.checkoutButton.click();
  });

  test('customer completes a purchase end to end @smoke', async ({ checkoutPage, completePage }) => {
    await checkoutPage.submit(validCustomer);
    await expect(completePage.header).toBeVisible();
    await expect(completePage.orderId).toHaveText(/^[0-9a-f-]{36}$/);
    await expect(completePage.orderTotal).toHaveText('€89.90');
    await expect(completePage.cartCount).toHaveText('0');
  });

  // Data-driven negative cases: one test per missing required field.
  for (const field of ['firstName', 'lastName', 'postalCode'] as const) {
    test(`order is blocked when ${field} is missing`, async ({ checkoutPage, page }) => {
      await checkoutPage.submit({ ...validCustomer, [field]: '' });
      await expect(checkoutPage.error).toContainText(`Missing fields: ${field}`);
      await expect(page).toHaveURL(/\/checkout$/);
    });
  }
});
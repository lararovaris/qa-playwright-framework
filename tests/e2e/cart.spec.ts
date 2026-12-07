import { test, expect } from '../../fixtures/test';

test.describe('Cart', () => {
  test('adding products updates the badge and the cart total', async ({ loggedInPage, cartPage }) => {
    await loggedInPage.addToCart('Stethoscope Pro', 'Digital Thermometer');
    await expect(loggedInPage.cartCount).toHaveText('2');

    await loggedInPage.openCart();
    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.total).toHaveText('€109.40');
  });

  test('adding the same product twice increases quantity, not lines', async ({ loggedInPage, cartPage }) => {
    await loggedInPage.addToCart('Digital Thermometer', 'Digital Thermometer');
    await loggedInPage.openCart();
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.items.first().getByTestId('item-qty')).toHaveText('Qty: 2');
    await expect(cartPage.total).toHaveText('€39.00');
  });

  test('out-of-stock products cannot be added', async ({ loggedInPage }) => {
    await expect(loggedInPage.addToCartButton('Pulse Oximeter')).toBeDisabled();
    await expect(loggedInPage.addToCartButton('Pulse Oximeter')).toHaveText('Out of stock');
  });

  test('removing the last item empties the cart and blocks checkout', async ({ loggedInPage, cartPage }) => {
    await loggedInPage.addToCart('Blood Pressure Monitor');
    await loggedInPage.openCart();
    await cartPage.remove('Blood Pressure Monitor');
    await expect(cartPage.emptyMessage).toBeVisible();
    await expect(cartPage.total).toHaveText('€0.00');
    await expect(cartPage.checkoutButton).toBeDisabled();
    await expect(cartPage.cartCount).toHaveText('0');
  });
});
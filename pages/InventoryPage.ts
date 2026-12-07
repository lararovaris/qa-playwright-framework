import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  readonly path = '/inventory';
  readonly heading: Locator;
  readonly products: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Products' });
    this.products = page.getByTestId('product');
  }

  product(name: string) {
    return this.products.filter({ has: this.page.getByRole('heading', { name, exact: true }) });
  }

  addToCartButton(name: string) {
    return this.product(name).getByTestId('add-to-cart');
  }

  async addToCart(...names: string[]) {
    for (const name of names) {
      const before = Number(await this.cartCount.innerText());
      await this.addToCartButton(name).click();
      // Wait for the badge so the next action never races the API call.
      await this.page.getByTestId('cart-count').filter({ hasText: String(before + 1) }).waitFor();
    }
  }

  async openCart() {
    await this.page.getByTestId('cart-link').click();
  }
}

import { type Locator, type Page } from '@playwright/test';

export abstract class BasePage {
  readonly cartCount: Locator;
  readonly logoutButton: Locator;

  constructor(protected readonly page: Page) {
    this.cartCount = page.getByTestId('cart-count');
    this.logoutButton = page.getByTestId('logout');
  }

  abstract readonly path: string;

  async goto() {
    await this.page.goto(this.path);
  }

  async logout() {
    await this.logoutButton.click();
  }
}

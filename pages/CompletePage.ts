import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CompletePage extends BasePage {
  readonly path = '/complete';
  readonly header: Locator;
  readonly orderId: Locator;
  readonly orderTotal: Locator;

  constructor(page: Page) {
    super(page);
    this.header = page.getByRole('heading', { name: 'Thank you for your order!' });
    this.orderId = page.getByTestId('order-id');
    this.orderTotal = page.getByTestId('order-total');
  }
}

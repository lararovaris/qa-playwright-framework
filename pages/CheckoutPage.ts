import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

type Customer = { firstName: string; lastName: string; postalCode: string };

export class CheckoutPage extends BasePage {
  readonly path = '/checkout';
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly placeOrder: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.getByLabel('First name');
    this.lastName = page.getByLabel('Last name');
    this.postalCode = page.getByLabel('Postal code');
    this.placeOrder = page.getByRole('button', { name: 'Place order' });
    this.error = page.getByRole('alert');
  }

  async fill(customer: Partial<Customer>) {
    if (customer.firstName) await this.firstName.fill(customer.firstName);
    if (customer.lastName) await this.lastName.fill(customer.lastName);
    if (customer.postalCode) await this.postalCode.fill(customer.postalCode);
  }

  async submit(customer: Partial<Customer>) {
    await this.fill(customer);
    await this.placeOrder.click();
  }
}

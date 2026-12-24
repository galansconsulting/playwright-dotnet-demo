import type { Locator, Page } from '@playwright/test';
import { toCents } from '../support/money.js';

export class BasketPage {
  readonly heading: Locator;
  readonly emptyMessage: Locator;
  readonly errorSummary: Locator;
  private readonly updateButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Review' });
    this.emptyMessage = page.getByText('Basket is empty.');
    this.errorSummary = page.getByRole('alert');
    this.updateButton = page.getByRole('button', { name: 'Update' });
  }

  async open() {
    await this.page.goto('/Basket');
  }

  quantity(productName: string): Locator {
    return this.page.getByRole('spinbutton', { name: `Quantity for ${productName}`, exact: true });
  }

  async update() {
    const saved = this.page.waitForResponse((response) => response.request().method() === 'POST');
    await this.updateButton.click();
    await saved;
  }

  /** Skips the browser's own checks, as a direct request would, so the server has to validate. */
  async updateWithoutBrowserValidation() {
    await this.updateButton.evaluate((button: HTMLButtonElement) => (button.formNoValidate = true));
    await this.update();
  }

  /** Basket total in cents. The total is the last highlighted amount on the page. */
  async totalInCents(): Promise<number> {
    return toCents(await this.page.locator('.esh-basket-item--mark').last().innerText());
  }

  async goToCheckout() {
    await this.page.getByRole('link', { name: 'Checkout' }).click();
  }

  async pay() {
    await this.page.getByRole('button', { name: 'Pay Now' }).click();
  }
}

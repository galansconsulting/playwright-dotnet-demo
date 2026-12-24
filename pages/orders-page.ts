import type { Locator, Page } from '@playwright/test';

export class OrdersPage {
  readonly orders: Locator;

  constructor(private readonly page: Page) {
    this.orders = page.locator('.esh-orders-items');
  }

  async open() {
    await this.page.goto('/order/my-orders');
  }

  /** Opens the details of the only order in the list and returns its URL. */
  async openOnlyOrder(): Promise<string> {
    await this.orders.getByRole('link', { name: 'Detail' }).click();
    await this.page.waitForURL(/\/order\/detail\/\d+$/i);
    return this.page.url();
  }
}

import { randomUUID } from 'node:crypto';
import { test as base } from '@playwright/test';
import { AccountPage } from '../pages/account-page.js';
import { BasketPage } from '../pages/basket-page.js';
import { CatalogPage } from '../pages/catalog-page.js';
import { OrdersPage } from '../pages/orders-page.js';

interface Pages {
  account: AccountPage;
  basket: BasketPage;
  catalog: CatalogPage;
  orders: OrdersPage;
}

export const test = base.extend<Pages>({
  account: async ({ page }, use) => use(new AccountPage(page)),
  basket: async ({ page }, use) => use(new BasketPage(page)),
  catalog: async ({ page }, use) => use(new CatalogPage(page)),
  orders: async ({ page }, use) => use(new OrdersPage(page)),
});

export { expect } from '@playwright/test';

/** A new address for each test, so tests that run in parallel never share a basket or orders. */
export const uniqueEmail = () => `pw-${randomUUID()}@example.test`;

import type { Locator, Page } from '@playwright/test';

export class CatalogPage {
  readonly products: Locator;
  readonly productNames: Locator;
  readonly basketCount: Locator;
  readonly emptyMessage: Locator;

  constructor(private readonly page: Page) {
    this.products = page.locator('.esh-catalog-item');
    this.productNames = page.locator('.esh-catalog-name');
    this.basketCount = page.locator('.esh-basketstatus-badge');
    this.emptyMessage = page.getByText('THERE ARE NO RESULTS THAT MATCH YOUR SEARCH');
  }

  async open() {
    await this.page.goto('/');
  }

  /** Applies the filters. The labels must match the options in the two lists exactly. */
  async filter({ brand, type }: { brand?: string; type?: string }) {
    if (brand) await this.page.locator('#CatalogModel_BrandFilterApplied').selectOption({ label: brand });
    if (type) await this.page.locator('#CatalogModel_TypesFilterApplied').selectOption({ label: type });
    await this.page.locator('.esh-catalog-send').click();
    await this.page.waitForURL(/BrandFilterApplied=/);
  }

  async nextPage() {
    // The pager is rendered above and below the products. Both links do the same.
    await this.page.getByRole('link', { name: 'Next' }).first().click();
    await this.page.waitForURL(/pageId=1/);
  }

  /** Adds one unit. The application then opens the basket. */
  async addToBasket(productName: string) {
    await this.products
      .filter({ has: this.page.getByText(productName, { exact: true }) })
      .getByRole('button', { name: 'ADD TO BASKET' })
      .click();
    await this.page.waitForURL(/\/Basket/i);
  }
}

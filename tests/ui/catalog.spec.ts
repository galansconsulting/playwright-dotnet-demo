import { expect, test } from '../../support/fixtures.js';

test('shows the whole catalog across two pages, without repeating products', async ({ catalog }) => {
  await catalog.open();
  await expect(catalog.products).toHaveCount(10);
  const firstPage = await catalog.productNames.allTextContents();

  await catalog.nextPage();
  await expect(catalog.products).toHaveCount(2);
  const secondPage = await catalog.productNames.allTextContents();

  expect(new Set([...firstPage, ...secondPage]).size).toBe(12);
});

test('filters by brand and type together', async ({ catalog }) => {
  await catalog.open();
  await catalog.filter({ brand: '.NET', type: 'T-Shirt' });

  await expect(catalog.products).toHaveCount(3);
  expect((await catalog.productNames.allTextContents()).map((name) => name.trim()).sort()).toEqual([
    '.NET Blue Sweatshirt',
    '.NET Bot Black Sweatshirt',
    '.NET Foundation Sweatshirt',
  ]);
});

test('tells the shopper when no product matches the filters', async ({ catalog }) => {
  await catalog.open();
  await catalog.filter({ brand: 'Azure', type: 'Mug' });

  await expect(catalog.emptyMessage).toBeVisible();
  await expect(catalog.products).toHaveCount(0);
});

import { expect, test } from '../../support/fixtures.js';

const MUG = '.NET Black & White Mug'; // 8.50
const SWEATSHIRT = '.NET Bot Black Sweatshirt'; // 19.50

test('recalculates the total when quantities change', async ({ basket, catalog }) => {
  await catalog.open();
  await catalog.addToBasket(MUG);
  await catalog.open();
  await catalog.addToBasket(SWEATSHIRT);
  expect(await basket.totalInCents()).toBe(850 + 1950);

  await basket.quantity(MUG).fill('3');
  await basket.update();

  await expect(basket.quantity(MUG)).toHaveValue('3');
  expect(await basket.totalInCents()).toBe(3 * 850 + 1950);
  await expect(catalog.basketCount).toHaveText('4');
});

test('adds a unit to the same line when a product is added twice', async ({ basket, catalog }) => {
  await catalog.open();
  await catalog.addToBasket(MUG);
  await catalog.open();
  await catalog.addToBasket(MUG);

  await expect(basket.quantity(MUG)).toHaveCount(1);
  await expect(basket.quantity(MUG)).toHaveValue('2');
});

test('removes a product when its quantity is set to zero', async ({ basket, catalog }) => {
  await catalog.open();
  await catalog.addToBasket(MUG);

  await basket.quantity(MUG).fill('0');
  await basket.update();

  await expect(basket.emptyMessage).toBeVisible();
});

test('the server rejects a quantity above the limit and keeps the saved basket', async ({ basket, catalog }) => {
  await catalog.open();
  await catalog.addToBasket(MUG);

  await basket.quantity(MUG).fill('1000');
  await basket.updateWithoutBrowserValidation();
  await expect(basket.errorSummary).toContainText('Your basket was not updated');

  await basket.open();
  await expect(basket.quantity(MUG)).toHaveValue('1');
});

import { DEMO_PASSWORD } from '../../support/env.js';
import { expect, test, uniqueEmail } from '../../support/fixtures.js';
import { AccountPage } from '../../pages/account-page.js';

const MUG = '.NET Black & White Mug'; // 8.50

test('a guest keeps the basket after signing in, pays, and sees the order', async ({
  account, basket, browser, catalog, orders, page,
}) => {
  const email = uniqueEmail();

  await test.step('create the account in a separate session', async () => {
    const context = await browser.newContext();
    await new AccountPage(await context.newPage()).register(email, DEMO_PASSWORD);
    await context.close();
  });

  await test.step('fill the basket as a guest', async () => {
    await catalog.open();
    await catalog.addToBasket(MUG);
    await basket.quantity(MUG).fill('2');
    await basket.update();
  });

  await test.step('checkout asks the guest to sign in', async () => {
    await basket.goToCheckout();
    await expect(page).toHaveURL(/\/Identity\/Account\/Login/);
    await account.login(email, DEMO_PASSWORD);
  });

  await test.step('the basket is still there, and can be paid', async () => {
    await expect(basket.heading).toBeVisible();
    expect(await basket.totalInCents()).toBe(2 * 850);
    await basket.pay();
    await expect(page.getByRole('heading', { name: 'Thanks for your Order!' })).toBeVisible();
    await expect(catalog.basketCount).toHaveText('0');
  });

  await test.step('the order is in the history, with the right lines', async () => {
    await orders.open();
    await expect(orders.orders).toHaveCount(1);
    await orders.openOnlyOrder();
    const line = page.locator('.esh-orders-detail-items--border');
    await expect(line).toHaveCount(1);
    await expect(line).toContainText(MUG);
    await expect(line).toContainText('$ 17.00');
  });
});

test('a customer cannot open the order of another customer', async ({ account, basket, browser, catalog, orders, page }) => {
  await account.register(uniqueEmail(), DEMO_PASSWORD);
  await catalog.open();
  await catalog.addToBasket(MUG);
  await basket.goToCheckout();
  await basket.pay();
  await orders.open();
  const orderUrl = await orders.openOnlyOrder();
  expect((await page.request.get(orderUrl)).status()).toBe(200);

  const otherContext = await browser.newContext();
  const otherPage = await otherContext.newPage();
  await new AccountPage(otherPage).register(uniqueEmail(), DEMO_PASSWORD);
  const response = await otherPage.goto(orderUrl);

  expect(response?.status()).toBe(400);
  await expect(otherPage.getByText('No such order found for this user.')).toBeVisible();
  await expect(otherPage.getByText(MUG)).toHaveCount(0);
  await otherContext.close();
});

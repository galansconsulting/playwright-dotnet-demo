import { DEMO_PASSWORD, DEMO_USERS } from '../../support/env.js';
import { expect, test, uniqueEmail } from '../../support/fixtures.js';

test('rejects a login with unknown credentials', async ({ account, page }) => {
  await account.openLogin();
  await account.login(uniqueEmail(), 'Wrong-password-1');

  await expect(account.error).toContainText('Invalid login attempt.');
  await page.goto('/order/my-orders');
  await expect(page).toHaveURL(/\/Identity\/Account\/Login/);
});

test('a customer cannot open the admin area', async ({ account, page }) => {
  await account.register(uniqueEmail(), DEMO_PASSWORD);

  await page.goto('/admin');

  // This check runs in the Blazor client. tests/api/catalog.spec.ts proves that the server also enforces the role.
  await expect(page.getByRole('heading', { name: 'Not Authorized' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Manage Product Catalog' })).toHaveCount(0);
});

test('an administrator can open the admin catalog', async ({ account, page }) => {
  await account.openLogin();
  await account.login(DEMO_USERS.administrator, DEMO_PASSWORD);
  await expect(account.signedInAs).toHaveText(DEMO_USERS.administrator);

  await page.goto('/admin');

  // The admin area is a Blazor WebAssembly client that loads its data from the API.
  await expect(page.getByRole('heading', { name: 'Manage Product Catalog' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('row', { name: /Roslyn Red Sheet/ })).toBeVisible();
});

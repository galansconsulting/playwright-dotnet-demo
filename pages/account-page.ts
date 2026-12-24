import type { Locator, Page } from '@playwright/test';

export class AccountPage {
  readonly error: Locator;
  readonly signedInAs: Locator;

  constructor(private readonly page: Page) {
    this.error = page.locator('.validation-summary-errors');
    this.signedInAs = page.locator('#logoutForm .esh-identity-name').first();
  }

  async openLogin() {
    await this.page.goto('/Identity/Account/Login');
  }

  async login(email: string, password: string) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password', { exact: true }).fill(password);
    await this.page.getByRole('button', { name: 'Log in' }).click();
  }

  async register(email: string, password: string) {
    await this.page.goto('/Identity/Account/Register');
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password', { exact: true }).fill(password);
    await this.page.getByLabel('Confirm password').fill(password);
    await this.page.getByRole('button', { name: 'Register' }).click();
    await this.signedInAs.waitFor({ state: 'attached' });
  }
}

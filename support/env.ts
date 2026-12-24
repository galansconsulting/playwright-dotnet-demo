import { resolve } from 'node:path';

export const WEB_URL = process.env.WEB_URL ?? 'https://localhost:5001';
export const API_URL = process.env.API_URL ?? 'https://localhost:5099';

/** Folder that holds the sample application. `npm run app:setup` creates it. */
export const APP_DIR = resolve(process.env.APP_DIR ?? '.app');

/**
 * Demo accounts that the sample application seeds in development mode. The application
 * prints the password on its own login page, so nothing here is a secret.
 */
export const DEMO_PASSWORD = 'Pass@word1';
export const DEMO_USERS = {
  customer: 'demouser@eshop.test',
  productManager: 'productmgr@eshop.test',
  administrator: 'admin@eshop.test',
} as const;

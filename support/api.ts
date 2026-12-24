import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { DEMO_PASSWORD } from './env.js';

export interface CatalogItem {
  id: number;
  name: string;
  description: string;
  price: number;
  catalogBrandId: number;
  catalogTypeId: number;
}

export async function getToken(request: APIRequestContext, username: string): Promise<string> {
  const response = await request.post('/api/authenticate', { data: { username, password: DEMO_PASSWORD } });
  expect(response.status()).toBe(200);
  const { result, token } = await response.json();
  expect(result, `login of ${username}`).toBe(true);
  return token;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

/** A valid new product. The name is unique, and stays under the 50 characters the API allows. */
export const newItem = (overrides: Partial<CatalogItem> = {}) => ({
  name: `Test item ${randomUUID()}`,
  description: 'Created by an automated test',
  price: 25.5,
  catalogBrandId: 2,
  catalogTypeId: 1,
  ...overrides,
});

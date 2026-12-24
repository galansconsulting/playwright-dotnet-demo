import { expect, test } from '@playwright/test';
import { bearer, getToken, newItem, type CatalogItem } from '../../support/api.js';
import { DEMO_USERS } from '../../support/env.js';

const ITEMS = '/api/catalog-items';

test.describe('reading the catalog', () => {
  test('filters by brand and type', async ({ request }) => {
    // Brand 5 is "Other" and type 3 is "Sheet". Tests that create products never use this pair.
    const response = await request.get(ITEMS, { params: { catalogBrandId: 5, catalogTypeId: 3 } });

    expect(response.status()).toBe(200);
    const { catalogItems } = (await response.json()) as { catalogItems: CatalogItem[] };
    expect(catalogItems.map((item) => item.name)).toEqual(['Roslyn Red Sheet']);
  });

  for (const params of [{ pageSize: 0 }, { pageSize: 101 }, { pageIndex: -1 }] as Record<string, number>[]) {
    test(`rejects invalid paging ${JSON.stringify(params)}`, async ({ request }) => {
      const response = await request.get(ITEMS, { params });
      expect(response.status()).toBe(400);
    });
  }
});

test.describe('changing the catalog', () => {
  test('needs a token', async ({ request }) => {
    const response = await request.post(ITEMS, { data: newItem() });
    expect(response.status()).toBe(401);
  });

  test('needs the product manager role', async ({ request }) => {
    const headers = bearer(await getToken(request, DEMO_USERS.customer));
    const item = newItem();

    const response = await request.post(ITEMS, { headers, data: item });

    expect(response.status()).toBe(403);
    const list = await (await request.get(ITEMS)).json();
    expect(list.catalogItems.map((existing: CatalogItem) => existing.name)).not.toContain(item.name);
  });

  test('a product manager can create, read, update and delete a product', async ({ request }) => {
    const headers = bearer(await getToken(request, DEMO_USERS.productManager));
    const item = newItem();

    const created = await request.post(ITEMS, { headers, data: item });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()).catalogItem as CatalogItem;

    const read = await request.get(`${ITEMS}/${id}`);
    expect((await read.json()).catalogItem).toMatchObject({ id, ...item });

    const updated = await request.put(ITEMS, { headers, data: { ...item, id, price: 30.25 } });
    expect(updated.status()).toBe(200);
    const reread = await request.get(`${ITEMS}/${id}`);
    expect((await reread.json()).catalogItem).toMatchObject({ id, ...item, price: 30.25 });

    expect((await request.delete(`${ITEMS}/${id}`, { headers })).status()).toBe(204);
    expect((await request.get(`${ITEMS}/${id}`)).status()).toBe(404);
  });

  test('rejects a duplicate name', async ({ request }) => {
    const headers = bearer(await getToken(request, DEMO_USERS.productManager));
    const item = newItem();
    const created = await request.post(ITEMS, { headers, data: item });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()).catalogItem as CatalogItem;

    try {
      const duplicate = await request.post(ITEMS, { headers, data: item });
      expect(duplicate.status()).toBe(409);
    } finally {
      await request.delete(`${ITEMS}/${id}`, { headers });
    }
  });

  for (const [problem, overrides] of [
    ['a price of zero', { price: 0 }],
    ['an empty name', { name: '' }],
    ['a name over 50 characters', { name: 'x'.repeat(51) }],
    ['a brand that does not exist', { catalogBrandId: 9999 }],
  ] as const) {
    test(`rejects ${problem}`, async ({ request }) => {
      const headers = bearer(await getToken(request, DEMO_USERS.productManager));
      const response = await request.post(ITEMS, { headers, data: newItem(overrides) });
      expect(response.status()).toBe(400);
    });
  }
});

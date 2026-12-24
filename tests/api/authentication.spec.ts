import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { getToken } from '../../support/api.js';
import { DEMO_USERS } from '../../support/env.js';

test('issues a token for valid credentials', async ({ request }) => {
  const token = await getToken(request, DEMO_USERS.customer);
  expect(token.split('.')).toHaveLength(3);
});

test('does not issue a token for unknown credentials', async ({ request }) => {
  const response = await request.post('/api/authenticate', {
    data: { username: `${randomUUID()}@example.test`, password: 'Wrong-password-1' },
  });

  // This API answers 200 with result=false, so the status code alone does not prove anything.
  expect(await response.json()).toMatchObject({ result: false, token: '' });
});

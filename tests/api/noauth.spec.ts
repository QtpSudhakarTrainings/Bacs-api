import { test, expect } from '@playwright/test';

test.describe('with a wrong password', () => {
  test.use({ httpCredentials: { username: 'admin', password: 'wrong' } });
  test('returns 401 and asks for Basic auth', async ({ request }) => {
    const res = await request.get('/api/members');
    expect(res.status()).toBe(401);
    expect(res.headers()['www-authenticate']).toContain('Basic');
  });
});

// tests/api/members.crud.spec.ts
import { test, expect } from '@playwright/test';

test.describe.serial('Members CRUD', () => {
  let memberId: number;
  const newMember = { name: 'Asha Verma', gender: 'female' };

  test('POST creates a member', async ({ request }) => {
    const res = await request.post('/api/members', { data: newMember });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body).toMatchObject(newMember);       // the server added an id
    expect(body.id).toEqual(expect.any(Number));
    memberId = body.id;
  });

  test('GET reads the member', async ({ request }) => {
    const res = await request.get(`/api/members/${memberId}`);
    expect(res.status()).toBe(200);
    const body = await res.json();               // this API returns an array with one member
    expect(body[0]).toEqual({ id: memberId, ...newMember });
  });

  test('PUT updates the member', async ({ request }) => {
    const res = await request.put(`/api/members/${memberId}`, { data: { name: 'Asha Kumar' } });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.msg).toBe(`Member with id ${memberId} is updated successfully`);
    expect(body.member).toEqual({ id: memberId, name: 'Asha Kumar', gender: 'female' });
  });

  test('DELETE removes the member', async ({ request }) => {
    const res = await request.delete(`/api/members/${memberId}`);
    expect(res.status()).toBe(200);
    const check = await request.get(`/api/members/${memberId}`);
    expect(check.status()).toBe(404);
  });
});

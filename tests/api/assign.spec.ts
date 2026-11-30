import { test, expect } from '@playwright/test';
import memberData from '../../test-data/member.json';
import type { Member } from './types';

test.describe.serial('Members API', () => {
  let id: number;

  test('create', async ({ request }) => {
    const res = await request.post('/api/members', { data: memberData });
    expect(res.status()).toBe(201);
    expect(res.headers()['content-type']).toContain('application/json');
    const body: Member = await res.json();
    expect(body.id).toEqual(expect.any(Number));
    expect(body).toMatchObject(memberData);
    id = body.id;
  });

  test('filter', async ({ request }) => {
    const res = await request.get('/api/members', { params: { gender: 'female' } });
    const list: Member[] = await res.json();
    expect(list.map(m => m.id)).toContain(id);
  });

  test('update the name only', async ({ request }) => {
    const res = await request.put(`/api/members/${id}`, { data: { name: 'Asha Kumar' } });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.msg).toBe(`Member with id ${id} is updated successfully`);
    expect(body.member).toEqual({ id, name: 'Asha Kumar', gender: memberData.gender });
  });

  test('update gender only keeps name', async ({ request }) => {
    const res = await request.put(`/api/members/${id}`, { data: { gender: 'male' } });
    expect((await res.json()).member).toEqual({ id, name: 'Asha Kumar', gender: 'male' });
  });

  test.afterAll(async ({ request }) => {
    if (id) await request.delete(`/api/members/${id}`);   // leave the data as you found it
  });
});

test('boundaries', async ({ request }) => {
  for (const [name, ok] of [['Abc', false], ['Abcd', true], ['Abcdefghijklmnopqrstuvwxy', true], ['Abcdefghijklmnopqrstuvwxyz', false]] as const) {
    const res = await request.post('/api/members', { data: { name, gender: 'male' } });
    expect(res.status(), name).toBe(ok ? 201 : 400);
    if (ok) await request.delete(`/api/members/${(await res.json()).id}`);
  }
});

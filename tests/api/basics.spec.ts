import { test, expect, request as playwrightRequest } from '@playwright/test';
import fs from 'fs';

test('get one member', async ({ request }) => {
  const response = await request.get('/api/members/3');
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  console.log(body[0].name);
  expect(body[0].name).toBe('Ramona Offerins');
});

test('custom context', async () => {
  const api = await playwrightRequest.newContext({
    baseURL: 'http://localhost:5002',
    httpCredentials: { username: 'admin', password: 'admin' },
    extraHTTPHeaders: { 'x-team': 'bacs' },
    timeout: 15_000,
  });
  const res = await api.get('/api/members/1');
  expect(res.status()).toBe(200);
  await api.dispose();
});

test('query parameter filters', async ({ request }) => {
  const res = await request.get('/api/members', { params: { gender: 'female' } });
  const members = await res.json();
  expect(members.every((m: { gender: string }) => m.gender.toLowerCase() === 'female')).toBeTruthy();
});

test('form body and upload', async ({ request }) => {
  const form = await request.post('/api/members', { form: { name: 'Form Member', gender: 'male' } });
  expect(form.status()).toBe(201);
  const id = (await form.json()).id;
  await request.delete(`/api/members/${id}`);

  const up = await request.post('/api/upload', {
    multipart: {
      file: { name: 'profile.png', mimeType: 'image/png', buffer: fs.readFileSync('test-data/profile.png') },
    },
  });
  expect(up.status()).toBe(201);
  expect((await up.json()).message).toBe('File uploaded successfully!');

  const bad = await request.post('/api/upload', {
    multipart: { file: { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') } },
  });
  expect(bad.status()).toBe(400);
  expect((await bad.json()).message).toBe('Unsupported extension!');
});

test('reading the response', async ({ request }) => {
  const res = await request.get('/api/members/3');
  expect(res.statusText()).toBe('OK');
  expect(res.headers()['content-type']).toContain('application/json');
  expect(typeof (await res.text())).toBe('string');
  expect(res.url()).toBe('http://localhost:5002/api/members/3');
});

test('validate a member response', async ({ request }) => {
  const res = await request.get('/api/members/3');
  expect(res.status()).toBe(200);
  await expect(res).toBeOK();
  expect(res.headers()['content-type']).toContain('application/json');
  const [member] = await res.json();
  expect(member.id).toBe(3);
  expect(member.name).toBe('Ramona Offerins');
  expect(member).toEqual({ id: expect.any(Number), name: expect.any(String), gender: expect.stringMatching(/^(male|female)$/i) });
  expect(member).toMatchObject({ gender: 'Female' });
});

test('arrays', async ({ request }) => {
  const res = await request.get('/api/members');
  const members = await res.json();
  expect(members.length).toBeGreaterThan(0);
  expect(members[0]).toHaveProperty('name');
  expect(members.map((m: { id: number }) => m.id)).toContain(3);
});

test.describe('negative', () => {
  test('unknown member returns 404', async ({ request }) => {
    const res = await request.get('/api/members/99999');
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({ msg: "Member with id 99999 doesn't exist" });
  });
  test('name shorter than 4 characters is rejected', async ({ request }) => {
    const res = await request.post('/api/members', { data: { name: 'Asa', gender: 'female' } });
    expect(res.status()).toBe(400);
    expect((await res.json()).msg).toBe('Name should be 4 to 25 characters long');
  });
  test('missing gender', async ({ request }) => {
    const res = await request.post('/api/members', { data: { name: 'Asha Verma' } });
    expect(res.status()).toBe(400);
    expect((await res.json()).msg).toBe('Please provide a name and gender');
  });
  test('extra field', async ({ request }) => {
    const res = await request.post('/api/members', { data: { name: 'Asha Verma', gender: 'female', age: 30 } });
    expect(res.status()).toBe(400);
    expect((await res.json()).msg).toBe('Please provide only name and gender');
  });
  test('digits in name', async ({ request }) => {
    const res = await request.post('/api/members', { data: { name: 'Asha 123', gender: 'female' } });
    expect((await res.json()).msg).toBe('Name should only contain Alphabets');
  });
  test('bad gender', async ({ request }) => {
    const res = await request.post('/api/members', { data: { name: 'Asha Verma', gender: 'other' } });
    expect((await res.json()).msg).toBe('Gender should be either male or female only');
  });
  test('PATCH not supported', async ({ request }) => {
    const res = await request.patch('/api/members/3', { data: { name: 'Ramona' } });
    expect(res.status()).toBe(404);
  });
  test('gender with no members returns 404', async ({ request }) => {
    const res = await request.get('/api/members', { params: { gender: 'other' } });
    expect(res.status()).toBe(404);
  });
});

test('basic header by hand', async () => {
  const api = await playwrightRequest.newContext({ baseURL: 'http://localhost:5002' });
  const encoded = Buffer.from('admin:admin').toString('base64');
  expect(encoded).toBe('YWRtaW46YWRtaW4=');
  const res = await api.get('/api/members', { headers: { Authorization: `Basic ${encoded}` } });
  expect(res.status()).toBe(200);
  await api.dispose();
});

test('api key', async () => {
  const api = await playwrightRequest.newContext({ baseURL: 'http://localhost:5003' });
  expect((await api.get('/api/members')).status()).toBe(401);
  const res = await api.get('/api/members', { headers: { 'x-api-key': 'demo-api-key-12345' } });
  expect(res.status()).toBe(200);
  await api.dispose();
});

test('bearer', async () => {
  const api = await playwrightRequest.newContext({ baseURL: 'http://localhost:5004' });
  const login = await api.post('/api/auth/login', { data: { username: 'admin', password: 'admin' } });
  expect(login.status()).toBe(200);
  const { access_token } = await login.json();
  const res = await api.get('/api/members', { headers: { Authorization: `Bearer ${access_token}` } });
  expect(res.status()).toBe(200);
  const noToken = await api.get('/api/members');
  expect(noToken.status()).toBe(401);
  expect((await noToken.json()).message).toBe('Missing Bearer token');
  const bad = await api.get('/api/members', { headers: { Authorization: 'Bearer abc' } });
  expect((await bad.json()).message).toBe('Invalid or expired token');
  const wrong = await api.post('/api/auth/login', { data: { username: 'admin', password: 'nope' } });
  expect(wrong.status()).toBe(401);
  await api.dispose();
});

test('oauth2', async () => {
  const api = await playwrightRequest.newContext({ baseURL: 'http://localhost:5005' });
  const tokenRes = await api.post('/oauth/token', {
    data: { grant_type: 'client_credentials', client_id: 'demo-client', client_secret: 'demo-secret' },
  });
  const { access_token } = await tokenRes.json();
  const res = await api.get('/api/members', { headers: { Authorization: `Bearer ${access_token}` } });
  expect(res.status()).toBe(200);
  await api.dispose();
});

test('response time', async ({ request }) => {
  const start = Date.now();
  await request.get('/api/members');
  expect(Date.now() - start).toBeLessThan(2000);
});

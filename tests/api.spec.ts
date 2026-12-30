import { test, expect } from '@playwright/test';

// ---------- POSITIVE ----------

test('get post 1 returns the right data @regression @api', async ({ request }) => {
  const response = await request.get('/posts/1');

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.id).toBe(1);
  expect(body).toHaveProperty('title');
});

test('get all posts returns a list of 100 @regression @api', async ({ request }) => {
  const response = await request.get('/posts');
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(Array.isArray(body)).toBe(true);
  expect(body).toHaveLength(100);
});

test('post has the correct fields and types @regression @api', async ({ request }) => {
  const response = await request.get('/posts/1');
  const body = await response.json();

  expect(typeof body.userId).toBe('number');
  expect(typeof body.id).toBe('number');
  expect(typeof body.title).toBe('string');
  expect(typeof body.body).toBe('string');
});

test('filter by userId returns only that user posts @regression @api', async ({ request }) => {
  const response = await request.get('/posts?userId=1');
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.length).toBeGreaterThan(0);
  for (const post of body) {
    expect(post.userId).toBe(1);
  }
});

test('create a post returns 201 and echoes the data @regression @api', async ({ request }) => {
  const response = await request.post('/posts', {
    data: { title: 'my title', body: 'my body', userId: 1 },
  });
  expect(response.status()).toBe(201);

  const body = await response.json();
  expect(body.title).toBe('my title');
  expect(body.userId).toBe(1);
  expect(body).toHaveProperty('id');
});

// ---------- NEGATIVE ----------

test('non-existing post returns 404 @regression @api', async ({ request }) => {
  const response = await request.get('/posts/99999');
  expect(response.status()).toBe(404);
});

test('filter with a user that does not exist returns an empty list @regression @api', async ({ request }) => {
  const response = await request.get('/posts?userId=9999');
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body).toEqual([]);
});

// ---------- EDGE ----------

test('special characters and unicode survive the round trip @regression @api', async ({ request }) => {
  const title = 'مرحبا <b>"quotes"</b> & émoji 😀';
  const response = await request.post('/posts', {
    data: { title, body: 'b', userId: 1 },
  });
  const body = await response.json();
  expect(body.title).toBe(title);
});

// ---------- SECURITY ----------

test('SQL injection in the path does not cause a server error @regression @api @security', async ({ request }) => {
  const response = await request.get("/posts/1' OR '1'='1");
  expect(response.status()).toBeLessThan(500);
  expect(response.status()).not.toBe(200);
});

test('error response does not leak internals @regression @api @security', async ({ request }) => {
  const response = await request.get('/posts/99999');
  const text = (await response.text()).toLowerCase();

  expect(text).not.toContain('stack');
  expect(text).not.toContain('exception');
  expect(text).not.toContain('sql');
});
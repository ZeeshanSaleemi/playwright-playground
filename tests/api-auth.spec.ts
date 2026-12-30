import { test, expect } from '@playwright/test';

const BOOKER = 'https://restful-booker.herokuapp.com';

const newBooking = {
  firstname: 'Test',
  lastname: 'User',
  totalprice: 100,
  depositpaid: true,
  bookingdates: { checkin: '2026-01-01', checkout: '2026-01-05' },
  additionalneeds: 'None',
};

async function createBooking(request: any) {
  const response = await request.post(`${BOOKER}/booking`, {
    data: newBooking,
    headers: { Accept: 'application/json' },
  });
  const body = await response.json();
  return body.bookingid as number;
}

test('login with valid credentials returns a token @regression @api @security', async ({ request }) => {
  const response = await request.post(`${BOOKER}/auth`, {
    data: { username: 'admin', password: 'password123' },
  });
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body).toHaveProperty('token');
});

test('login with wrong password does not return a token @regression @api @security', async ({ request }) => {
  const response = await request.post(`${BOOKER}/auth`, {
    data: { username: 'admin', password: 'wrong-password' },
  });

  // This API quirk: it answers 200 with an error message instead of 401.
  const body = await response.json();
  expect(body).not.toHaveProperty('token');
  expect(body.reason).toBe('Bad credentials');
});

test('delete without a token is forbidden @regression @api @security', async ({ request }) => {
  const id = await createBooking(request);

  const response = await request.delete(`${BOOKER}/booking/${id}`);
  expect(response.status()).toBe(403);
});

test('delete with a valid token works, then the booking is gone @regression @api @security', async ({ request }) => {
  const id = await createBooking(request);

  const login = await request.post(`${BOOKER}/auth`, {
    data: { username: 'admin', password: 'password123' },
  });
  const { token } = await login.json();

  const deleted = await request.delete(`${BOOKER}/booking/${id}`, {
    headers: { Cookie: `token=${token}` },
  });
  expect(deleted.status()).toBe(201);

  const after = await request.get(`${BOOKER}/booking/${id}`);
  expect(after.status()).toBe(404);
});
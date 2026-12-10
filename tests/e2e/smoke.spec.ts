import { expect, test } from '@playwright/test';

test('home renders the main heading', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: 'Reservas' })).toBeVisible();
});

test('health endpoint answers ok with a UTC timestamp', async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.status).toBe('ok');
  expect(body.checkedAt).toMatch(/Z$/);
});

import { test } from '@playwright/test';

const SCREENS_DIR = 'artifacts/screens';

test('captures the home screen', async ({ page }, testInfo) => {
  await page.goto('/');

  await page.screenshot({
    path: `${SCREENS_DIR}/${testInfo.project.name}-home.png`,
    fullPage: true,
  });
});

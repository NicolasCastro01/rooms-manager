import { expect, test } from '@playwright/test';
import { EMAIL_USUARIO_E2E, SENHA_USUARIO_E2E } from './global-setup';

test('botao de entrar mostra indicador de carregamento durante o envio', async ({ page }) => {
  await page.goto('/login');
  await page.route('**/api/auth/login', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });

  await page.getByLabel('E-mail').fill(EMAIL_USUARIO_E2E);
  await page.getByLabel('Senha').fill(SENHA_USUARIO_E2E);
  await page.getByRole('button', { name: 'Entrar' }).click();

  const botao = page.getByRole('button', { name: 'Entrando...' });
  await expect(botao).toBeVisible();
  await expect(botao.locator('.animate-spin')).toBeVisible();
  await expect(page).toHaveURL(/\/reservar$/);
});

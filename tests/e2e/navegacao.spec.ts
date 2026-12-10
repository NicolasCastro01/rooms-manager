import { expect, test, type Page } from '@playwright/test';
import {
  EMAIL_ADMIN_E2E,
  EMAIL_USUARIO_E2E,
  SENHA_ADMIN_E2E,
  SENHA_USUARIO_E2E,
} from './global-setup';

async function login(page: Page, email: string, senha: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill(senha);
  await page.getByRole('button', { name: 'Entrar' }).click();
}

test('login leva direto para a agenda', async ({ page }) => {
  await login(page, EMAIL_USUARIO_E2E, SENHA_USUARIO_E2E);

  await expect(page).toHaveURL(/\/agenda$/);
});

test('navegacao mostra Agenda e Minhas reservas, mas nao Salas, para usuario comum', async ({
  page,
}) => {
  await login(page, EMAIL_USUARIO_E2E, SENHA_USUARIO_E2E);

  const navegacao = page.getByRole('navigation');
  await expect(navegacao.getByRole('link', { name: 'Agenda' })).toBeVisible();
  await expect(navegacao.getByRole('link', { name: 'Minhas reservas' })).toBeVisible();
  await expect(navegacao.getByRole('link', { name: 'Salas' })).toHaveCount(0);
});

test('navegacao mostra o link Salas para admin', async ({ page }) => {
  await login(page, EMAIL_ADMIN_E2E, SENHA_ADMIN_E2E);

  await expect(page.getByRole('navigation').getByRole('link', { name: 'Salas' })).toBeVisible();
});

test('clicar em Sair desloga e bloqueia acesso a telas autenticadas', async ({ page }) => {
  await login(page, EMAIL_USUARIO_E2E, SENHA_USUARIO_E2E);

  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.goto('/agenda');
  await expect(page).toHaveURL(/\/login$/);
});

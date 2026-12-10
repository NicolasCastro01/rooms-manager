import { expect, test, type Page, type TestInfo } from '@playwright/test';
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
  await expect(page).toHaveURL(/\/reservar$/);
}

function nomeDeSalaUnico(testInfo: TestInfo): string {
  return `Sala ${testInfo.project.name}-${Date.now()}`;
}

test('admin cadastra sala e a ve na lista', async ({ page }, testInfo) => {
  await login(page, EMAIL_ADMIN_E2E, SENHA_ADMIN_E2E);
  const nomeDaSala = nomeDeSalaUnico(testInfo);

  await page.goto('/admin/salas');
  await page.getByLabel('Nome da sala').fill(nomeDaSala);
  await page.getByLabel('Capacidade').fill('5');
  await page.getByRole('button', { name: 'Cadastrar sala' }).click();

  await expect(page.getByRole('status')).toContainText('Sala cadastrada');
  await expect(page.getByRole('listitem').filter({ hasText: nomeDaSala })).toContainText(
    'Capacidade: 5',
  );
});

test('mensagem de sala cadastrada desaparece sozinha', async ({ page }, testInfo) => {
  await login(page, EMAIL_ADMIN_E2E, SENHA_ADMIN_E2E);
  const nomeDaSala = nomeDeSalaUnico(testInfo);

  await page.goto('/admin/salas');
  await page.getByLabel('Nome da sala').fill(nomeDaSala);
  await page.getByLabel('Capacidade').fill('5');
  await page.getByRole('button', { name: 'Cadastrar sala' }).click();

  await expect(page.getByRole('status')).toContainText('Sala cadastrada');
  await expect(page.getByRole('status')).toBeHidden({ timeout: 6000 });
});

test('cadastro com dados invalidos mostra erro de validacao e nao cadastra', async ({ page }) => {
  await login(page, EMAIL_ADMIN_E2E, SENHA_ADMIN_E2E);

  await page.goto('/admin/salas');
  await page.getByLabel('Nome da sala').fill('');
  await page.getByLabel('Capacidade').fill('0');
  await page.getByRole('button', { name: 'Cadastrar sala' }).click();

  await expect(page.getByRole('alert').filter({ hasText: 'vazio' })).toBeVisible();
});

test('campo capacidade mostra texto de ajuda', async ({ page }) => {
  await login(page, EMAIL_ADMIN_E2E, SENHA_ADMIN_E2E);

  await page.goto('/admin/salas');

  const capacidade = page.getByLabel('Capacidade');
  await expect(page.getByText('Numero de pessoas.')).toBeVisible();
  await expect(capacidade).toHaveAttribute('aria-describedby', /.+/);
});

test('botao de cadastrar sala mostra indicador de carregamento durante o envio', async ({
  page,
}, testInfo) => {
  await login(page, EMAIL_ADMIN_E2E, SENHA_ADMIN_E2E);
  const nomeDaSala = nomeDeSalaUnico(testInfo);

  await page.goto('/admin/salas');
  await page.route('**/api/salas', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'sala-mock', nome: nomeDaSala, capacidade: 5 }),
    });
  });
  await page.getByLabel('Nome da sala').fill(nomeDaSala);
  await page.getByLabel('Capacidade').fill('5');
  await page.getByRole('button', { name: 'Cadastrar sala' }).click();

  const botao = page.getByRole('button', { name: 'Cadastrando...' });
  await expect(botao).toBeVisible();
  await expect(botao.locator('.animate-spin')).toBeVisible();
});

test('usuario comum nao acessa a tela de cadastro de salas', async ({ page }) => {
  await login(page, EMAIL_USUARIO_E2E, SENHA_USUARIO_E2E);

  await page.goto('/admin/salas');

  await expect(page).not.toHaveURL(/\/admin\/salas$/);
  await expect(page.getByRole('heading', { name: 'Cadastrar sala' })).toHaveCount(0);
});

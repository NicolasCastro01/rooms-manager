import { expect, test, type Page, type TestInfo } from '@playwright/test';
import {
  EMAIL_ADMIN_E2E,
  EMAIL_USUARIO_E2E,
  SENHA_ADMIN_E2E,
  SENHA_USUARIO_E2E,
} from './global-setup';

const UMA_HORA_EM_MS = 60 * 60 * 1000;
const OFFSET_EM_MINUTOS_POR_TESTE: Record<string, number> = {
  'usuario ve e cancela a propria reserva, liberando o horario para nova reserva': 0,
  'usuario nao cancela reserva de outro usuario e nada muda': 180,
};
const OFFSET_EM_MINUTOS_POR_PROJETO: Record<string, number> = { desktop: 0, mobile: 1000 };
const OFFSET_EM_MINUTOS_POR_RETRY = 2000;

function paraInputLocal(data: Date): string {
  return data.toISOString().slice(0, 16);
}

function horarioLivre(testInfo: TestInfo): { inicio: string; fim: string } {
  const offsetEmMinutos =
    (OFFSET_EM_MINUTOS_POR_TESTE[testInfo.title] ?? 0) +
    (OFFSET_EM_MINUTOS_POR_PROJETO[testInfo.project.name] ?? 0) +
    testInfo.retry * OFFSET_EM_MINUTOS_POR_RETRY;
  const inicio = new Date(Date.now() + offsetEmMinutos * 60_000);
  inicio.setUTCFullYear(inicio.getUTCFullYear() + 4);
  inicio.setUTCSeconds(0, 0);
  const fim = new Date(inicio.getTime() + UMA_HORA_EM_MS);
  return { inicio: paraInputLocal(inicio), fim: paraInputLocal(fim) };
}

async function login(page: Page, email: string, senha: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill(senha);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/reservar$/);
}

async function reservarViaFormulario(
  page: Page,
  horario: { inicio: string; fim: string },
): Promise<string> {
  await page.goto('/reservar');
  const [resposta] = await Promise.all([
    page.waitForResponse(
      (resp) => resp.url().includes('/api/reservas') && resp.request().method() === 'POST',
    ),
    (async () => {
      await page.getByLabel('Inicio').fill(horario.inicio);
      await page.getByLabel('Fim').fill(horario.fim);
      await page.getByRole('button', { name: 'Reservar horario' }).click();
    })(),
  ]);
  const corpo = (await resposta.json()) as { id: string };
  return corpo.id;
}

test('usuario ve e cancela a propria reserva, liberando o horario para nova reserva', async ({
  page,
}, testInfo) => {
  await login(page, EMAIL_USUARIO_E2E, SENHA_USUARIO_E2E);
  const horario = horarioLivre(testInfo);
  const reservaId = await reservarViaFormulario(page, horario);

  await page.goto('/minhas-reservas');
  const item = page.locator(`[data-reserva-id="${reservaId}"]`);
  await expect(item).toBeVisible();

  await item.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('status')).toContainText('Reserva cancelada');
  await expect(item).toHaveCount(0);

  await page.goto('/reservar');
  await page.getByLabel('Inicio').fill(horario.inicio);
  await page.getByLabel('Fim').fill(horario.fim);
  await page.getByRole('button', { name: 'Reservar horario' }).click();
  await expect(page.getByRole('status')).toContainText('Reserva confirmada');
});

test('usuario nao cancela reserva de outro usuario e nada muda', async ({ page }, testInfo) => {
  await login(page, EMAIL_ADMIN_E2E, SENHA_ADMIN_E2E);
  const horario = horarioLivre(testInfo);
  const reservaId = await reservarViaFormulario(page, horario);

  await login(page, EMAIL_USUARIO_E2E, SENHA_USUARIO_E2E);
  const tentativa = await page.request.delete(`/api/reservas/${reservaId}`);
  expect(tentativa.status()).toBe(403);

  await login(page, EMAIL_ADMIN_E2E, SENHA_ADMIN_E2E);
  await page.goto('/minhas-reservas');
  await expect(page.locator(`[data-reserva-id="${reservaId}"]`)).toBeVisible();
});

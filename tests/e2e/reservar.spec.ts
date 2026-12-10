import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { EMAIL_USUARIO_E2E, SENHA_USUARIO_E2E } from './global-setup';

const UMA_HORA_EM_MS = 60 * 60 * 1000;
const OFFSET_EM_MINUTOS_POR_TESTE: Record<string, number> = {
  'login e reserva um horario livre com sucesso': 0,
  'reservar um horario sobreposto mostra mensagem de conflito': 180,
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
  inicio.setUTCFullYear(inicio.getUTCFullYear() + 2);
  inicio.setUTCSeconds(0, 0);
  const fim = new Date(inicio.getTime() + UMA_HORA_EM_MS);
  return { inicio: paraInputLocal(inicio), fim: paraInputLocal(fim) };
}

async function login(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(EMAIL_USUARIO_E2E);
  await page.getByLabel('Senha').fill(SENHA_USUARIO_E2E);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/agenda$/);
  await page.goto('/reservar');
}

async function preencherHorario(page: Page, horario: { inicio: string; fim: string }): Promise<void> {
  await page.getByLabel('Inicio').fill(horario.inicio);
  await page.getByLabel('Fim').fill(horario.fim);
  await page.getByRole('button', { name: 'Reservar horario' }).click();
}

test('login e reserva um horario livre com sucesso', async ({ page }, testInfo) => {
  await login(page);

  await preencherHorario(page, horarioLivre(testInfo));

  await expect(page.getByRole('status')).toContainText('Reserva confirmada');
});

test('reservar um horario sobreposto mostra mensagem de conflito', async ({ page }, testInfo) => {
  await login(page);
  const horario = horarioLivre(testInfo);

  await preencherHorario(page, horario);
  await expect(page.getByRole('status')).toContainText('Reserva confirmada');

  await preencherHorario(page, horario);

  await expect(page.getByRole('alert').filter({ hasText: 'reservado' })).toContainText(
    'ja esta reservado',
  );
});

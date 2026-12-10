import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { EMAIL_USUARIO_E2E, SENHA_USUARIO_E2E } from './global-setup';

const HORA_RESERVADA = 9;
const OFFSET_EM_DIAS_POR_TESTE: Record<string, number> = {
  'abre a agenda do dia, reserva um horario livre e ele aparece ocupado': 0,
  'abre a agenda da semana e mostra a reserva no dia certo': 50,
  'reservar um horario ocupado mostra mensagem especifica de conflito': 400,
  'erro de rede ao reservar mostra mensagem diferente da de conflito': 440,
  'mensagem de reserva confirmada desaparece sozinha': 480,
  'celula ocupada da agenda e focavel por teclado e tem aria-label descritivo': 520,
};
const OFFSET_EM_DIAS_POR_PROJETO: Record<string, number> = { desktop: 0, mobile: 100 };
const OFFSET_EM_DIAS_POR_RETRY = 1000;

function diaDeTeste(testInfo: TestInfo): Date {
  const offsetEmDias =
    (OFFSET_EM_DIAS_POR_TESTE[testInfo.title] ?? 0) +
    (OFFSET_EM_DIAS_POR_PROJETO[testInfo.project.name] ?? 0) +
    testInfo.retry * OFFSET_EM_DIAS_POR_RETRY;
  const dia = new Date();
  dia.setUTCFullYear(dia.getUTCFullYear() + 3);
  dia.setUTCHours(0, 0, 0, 0);
  dia.setUTCDate(dia.getUTCDate() + offsetEmDias);
  return dia;
}

function paraValorDeData(dia: Date): string {
  return dia.toISOString().slice(0, 10);
}

function rotuloDeHora(hora: number): string {
  const inicio = String(hora).padStart(2, '0');
  const fim = String(hora + 1).padStart(2, '0');
  return `${inicio}:00 - ${fim}:00`;
}

async function login(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(EMAIL_USUARIO_E2E);
  await page.getByLabel('Senha').fill(SENHA_USUARIO_E2E);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/reservar$/);
}

async function abrirAgendaNoDia(page: Page, dia: Date): Promise<void> {
  await page.goto('/agenda');
  await page.getByLabel('Data').fill(paraValorDeData(dia));
}

test('abre a agenda do dia, reserva um horario livre e ele aparece ocupado', async ({ page }, testInfo) => {
  await login(page);
  const dia = diaDeTeste(testInfo);

  await abrirAgendaNoDia(page, dia);
  await page.getByRole('button', { name: `${rotuloDeHora(HORA_RESERVADA)} - Livre` }).click();

  await expect(page.getByRole('status')).toContainText('Reserva confirmada');
  await expect(page.getByText(`${rotuloDeHora(HORA_RESERVADA)} - Ocupado`)).toBeVisible();
});

test('abre a agenda da semana e mostra a reserva no dia certo', async ({ page }, testInfo) => {
  await login(page);
  const dia = diaDeTeste(testInfo);

  await abrirAgendaNoDia(page, dia);
  await page.getByRole('button', { name: `${rotuloDeHora(HORA_RESERVADA)} - Livre` }).click();
  await expect(page.getByRole('status')).toContainText('Reserva confirmada');

  await page.getByRole('button', { name: 'Semana' }).click();

  await expect(
    page.locator('li.bg-surface-muted').filter({ hasText: rotuloDeHora(HORA_RESERVADA) }),
  ).toBeVisible();
});

test('cabecalho da agenda empilha os controles em telas pequenas', async ({ page }, testInfo) => {
  await login(page);
  await page.goto('/agenda');

  const cabecalho = page.getByLabel('Data').locator('..');
  const direcaoEsperada = testInfo.project.name === 'mobile' ? 'column' : 'row';

  await expect(cabecalho).toHaveCSS('flex-direction', direcaoEsperada);
});

test('reservar um horario ocupado mostra mensagem especifica de conflito', async ({ page }, testInfo) => {
  await login(page);
  const dia = diaDeTeste(testInfo);
  await abrirAgendaNoDia(page, dia);

  await page.route('**/api/reservas', (route) =>
    route.fulfill({
      status: 409,
      contentType: 'application/json',
      body: JSON.stringify({
        error: 'Esse horario ja esta reservado nesta sala. Escolha outro intervalo.',
      }),
    }),
  );
  await page.getByRole('button', { name: `${rotuloDeHora(HORA_RESERVADA)} - Livre` }).click();

  await expect(page.getByRole('alert').filter({ hasText: 'Erro' })).toContainText(
    'ja esta reservado nesta sala',
  );
});

test('erro de rede ao reservar mostra mensagem diferente da de conflito', async ({ page }, testInfo) => {
  await login(page);
  const dia = diaDeTeste(testInfo);
  await abrirAgendaNoDia(page, dia);

  await page.route('**/api/reservas', (route) => route.abort('failed'));
  await page.getByRole('button', { name: `${rotuloDeHora(HORA_RESERVADA)} - Livre` }).click();

  const alerta = page.getByRole('alert').filter({ hasText: 'Erro' });
  await expect(alerta).toBeVisible();
  await expect(alerta).not.toContainText('ja esta reservado');
});

test('mensagem de reserva confirmada desaparece sozinha', async ({ page }, testInfo) => {
  await login(page);
  const dia = diaDeTeste(testInfo);
  await abrirAgendaNoDia(page, dia);

  await page.getByRole('button', { name: `${rotuloDeHora(HORA_RESERVADA)} - Livre` }).click();

  await expect(page.getByRole('status')).toContainText('Reserva confirmada');
  await expect(page.getByRole('status')).toBeHidden({ timeout: 6000 });
});

test('celula ocupada da agenda e focavel por teclado e tem aria-label descritivo', async ({
  page,
}, testInfo) => {
  await login(page);
  const dia = diaDeTeste(testInfo);
  await abrirAgendaNoDia(page, dia);

  await page.getByRole('button', { name: `${rotuloDeHora(HORA_RESERVADA)} - Livre` }).click();
  await expect(page.getByRole('status')).toContainText('Reserva confirmada');

  const celulaOcupada = page.getByText(`${rotuloDeHora(HORA_RESERVADA)} - Ocupado`);
  await expect(celulaOcupada).toHaveAttribute('tabindex', '0');
  await expect(celulaOcupada).toHaveAttribute('aria-label', /ocupad/i);
});

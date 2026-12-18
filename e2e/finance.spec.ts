import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

test('login leva ao dashboard com os indicadores', async ({ page }) => {
  await page.goto('/');
  // credenciais já vêm preenchidas na tela de login
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await expect(page.getByText('Saldo total')).toBeVisible();
  await expect(page.getByText('Receitas')).toBeVisible();
});

test('cria uma transação e ela aparece na lista', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Transações' }).click();

  await page.getByRole('button', { name: 'Nova transação' }).click();
  await page.getByLabel('Descrição').fill('Teste E2E Playwright');
  await page.getByLabel('Valor (R$)').fill('123');
  // seleciona a categoria (Radix Select) — obrigatória
  await page.getByRole('combobox').first().click();
  await page.getByRole('option').first().click();
  await page.getByRole('button', { name: 'Salvar' }).click();

  await expect(page.getByText('Teste E2E Playwright').first()).toBeVisible();
});

test('navega até metas', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Metas' }).click();
  await expect(page.getByRole('heading', { name: 'Metas financeiras' })).toBeVisible();
});

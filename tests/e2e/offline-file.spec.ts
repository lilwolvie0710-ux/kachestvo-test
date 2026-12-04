import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

// Офлайн-файл для Telegram: открывается как file:// без сети, всё внутри одного HTML.
const FILE = pathToFileURL(resolve('docs/Kachestvo_offline.html')).href;

test('офлайн-файл: тренировка и пробный тест без сети', async ({ browser }, testInfo) => {
  const ctx = await browser.newContext({ ...testInfo.project.use, offline: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) external.push(r.url());
  });

  await page.goto(FILE);
  await expect(page.getByText('Качество медпомощи — офлайн')).toBeVisible();

  // теория: все 15 тем, конспект со схемами, переход к тренировке по теме
  await page.getByRole('button', { name: /Теория/ }).click();
  await expect(page.locator('.opt')).toHaveCount(15);
  await page.locator('.opt', { hasText: /^10/ }).click();
  const theory = page.getByTestId('theory');
  await expect(theory.locator('h3').first()).toBeVisible();
  await expect(theory.locator('table').first()).toBeVisible();
  const img = theory.locator('img').first();
  await img.scrollIntoViewIfNeeded();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('button', { name: /Тренировка по этой теме/ }).click();
  await expect(page.locator('.opt.selected .mark')).toHaveText('10');
  await page.getByRole('button', { name: 'Назад' }).click();

  // тренировка по теме 4
  await page.getByRole('button', { name: /Тренировка/ }).click();
  await page.locator('.opt', { hasText: 'фокус на системе и процессе' }).click();
  await page.getByRole('button', { name: 'Начать' }).click();
  await expect(page.locator('[data-qtype]')).toBeVisible();

  // пробный тест: 30 вопросов, отвечаем на первый и сдаём
  await page.getByRole('button', { name: 'Назад', exact: true }).click();
  await page.getByRole('button', { name: 'Назад', exact: true }).click();
  await page.getByRole('button', { name: /Пробный тест/ }).click();
  await page.getByRole('button', { name: 'Начать' }).click();
  await expect(page.locator('.badge').first()).toHaveText('1/30');
  await expect(page.locator('.timer')).toHaveText(/^(40:00|39:5\d)$/);
  const opt = page.locator('.opt').first();
  if (await opt.isVisible()) await opt.click();
  for (let i = 0; i < 29; i++) await page.getByRole('button', { name: 'Далее →' }).click();
  await page.getByRole('button', { name: 'Сдать тест' }).click();
  await page.locator('.modal').getByRole('button', { name: 'Сдать тест' }).click();
  const grade = Number(await page.getByTestId('offline-grade').textContent());
  expect(grade).toBeGreaterThanOrEqual(0);
  expect(grade).toBeLessThanOrEqual(2);

  // картинки встроены: в разборе находим задание с рисунком
  const imgs = await page.evaluate(() => Object.values((globalThis as { __INLINE_IMAGES?: Record<string, string> }).__INLINE_IMAGES ?? {}).length);
  expect(imgs).toBeGreaterThanOrEqual(22);

  expect(errors).toEqual([]);
  expect(external).toEqual([]);
  await ctx.close();
});

import { test, expect } from '@playwright/test';
import { gotoReady, isIgnorableConsoleError } from './helpers';

test.describe('smoke', () => {
  for (const path of ['/', '/en']) {
    test(`carga ${path} sin fallos y con el preloader completo`, async ({ page }) => {
      await gotoReady(page, path);
      await expect(page).toHaveTitle(/hyper\s?reality/i);
      await expect(page.getByRole('button', { name: /men[uú]/i }).first()).toBeVisible();
      const preloaderDone = await page.evaluate(
        () => document.documentElement.dataset.preloaderDone === 'true',
      );
      expect(preloaderDone).toBe(true);
    });
  }

  test('no hay errores críticos de consola', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !isIgnorableConsoleError(msg.text())) errors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      if (!isIgnorableConsoleError(err.message)) errors.push(err.message);
    });
    await gotoReady(page, '/en');
    await page.mouse.wheel(0, 2000);
    await page.waitForTimeout(800);
    expect(errors, `Errores de consola:\n${errors.join('\n')}`).toEqual([]);
  });

  test('el indicador de exploraciÃ³n conserva la fuente del proyecto en ambos idiomas', async ({
    page,
  }) => {
    const verifyHint = async (path: string, copy: string) => {
      await gotoReady(page, path);
      const hint = page.locator('.scroll-hint__label').first();
      await expect(hint).toHaveText(copy);
      const fontFamily = await hint.evaluate((element) => getComputedStyle(element).fontFamily);
      expect(fontFamily).toContain('Clash Grotesk');
    };

    await verifyHint('/en', 'SCROLL TO EXPLORE');
    await page.evaluate(() => localStorage.setItem('hr-lang', 'es'));
    await verifyHint('/', 'DESLIZA PARA EXPLORAR');
  });

  test('el preloader tÃ¡ctil siempre completa sin depender de WebGL', async ({ page }) => {
    const isTouch = await page.evaluate(() => window.matchMedia('(hover: none)').matches);
    test.skip(!isTouch, 'solo aplica a mobile y tablet');

    await page.goto('/en', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.preloaderDone === 'true', {
      timeout: 6_000,
    });
  });
});

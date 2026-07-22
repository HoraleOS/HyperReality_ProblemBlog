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

  test('el botón de bienvenida conserva el mismo texto y fuente en ambos idiomas', async ({
    page,
  }) => {
    const verifyWelcome = async (path: string, locale: 'en' | 'es') => {
      await page.goto('/en', { waitUntil: 'domcontentloaded' });
      await page.evaluate((value) => localStorage.setItem('hr-lang', value), locale);
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const welcome = page.locator('[data-preload-welcome]').first();
      await expect(welcome).toContainText('READY FOR');
      await expect(welcome).toContainText('HYPERREALITY?');
      const fontFamily = await welcome.evaluate((element) => getComputedStyle(element).fontFamily);
      expect(fontFamily).toContain('Clash Grotesk');
    };

    await verifyWelcome('/en', 'en');
    await verifyWelcome('/', 'es');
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

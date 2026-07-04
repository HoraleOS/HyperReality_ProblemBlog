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
});

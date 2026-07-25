import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { MODEL_URL } from '../../src/features/three/config';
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

test('la estatua GLB llega íntegra y renderiza cuando WebGL 2 está disponible', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'la estatua solo se carga en desktop');

  const modelResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === MODEL_URL,
  );
  await page.goto('/en', { waitUntil: 'domcontentloaded' });

  const response = await modelResponse;
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('model/gltf-binary');

  const expectedModel = await readFile(
    new URL('../../public/models/statue-humanoid.glb', import.meta.url),
  );
  const deployedModel = await page.request.get(MODEL_URL);
  const deployedBytes = await deployedModel.body();
  const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

  expect(deployedModel.status()).toBe(200);
  expect(deployedBytes.subarray(0, 4).toString()).toBe('glTF');
  expect(digest(deployedBytes)).toBe(digest(expectedModel));

  const webGL2Available = await page.evaluate(() =>
    Boolean(document.createElement('canvas').getContext('webgl2')),
  );
  await page.waitForFunction(() => document.documentElement.dataset.statueReady === 'true');

  const status = await page.evaluate(() => document.documentElement.dataset.statueStatus);
  expect(status).toBe(webGL2Available ? 'ready' : 'skipped');
  if (webGL2Available) {
    await expect(page.locator('[data-statue-figure] canvas')).toBeVisible();
  }
});

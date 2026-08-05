import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { MODEL_URL } from '../../src/features/three/config';
import { gotoReady, isIgnorableConsoleError } from './helpers';

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|lavapipe|softpipe|basic render|software/i;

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

  const renderer = await page.evaluate(() => {
    const context = document.createElement('canvas').getContext('webgl2');
    if (!context) return { available: false, name: '' };

    const info = context.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return { available: true, name };
  });
  await page.waitForFunction(() => document.documentElement.dataset.statueReady === 'true');

  const status = await page.evaluate(() => document.documentElement.dataset.statueStatus);
  expect(status).toBe(renderer.available ? 'ready' : 'skipped');
  if (renderer.available) {
    const canvas = page.locator('[data-statue-figure] canvas');
    await expect(canvas).toBeVisible();

    const measureVisiblePixelRatio = async () => {
      const isolationStyle = await page.addStyleTag({
        content:
          'html, body { background: #000 !important; } body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; } [data-statue-canvas-host], [data-statue-canvas-host] * { visibility: visible !important; }',
      });
      const screenshot = await canvas.screenshot();
      await isolationStyle.evaluate((element) => element.remove());
      return page.evaluate(
        async (source) => {
          const image = new Image();
          image.src = source;
          await image.decode();

          const copy = document.createElement('canvas');
          copy.width = image.naturalWidth;
          copy.height = image.naturalHeight;
          const context = copy.getContext('2d', { willReadFrequently: true });
          if (!context) return 0;

          context.drawImage(image, 0, 0);
          const pixels = context.getImageData(0, 0, copy.width, copy.height).data;
          let visiblePixels = 0;
          for (let index = 0; index < pixels.length; index += 4) {
            if (pixels[index] > 8 || pixels[index + 1] > 8 || pixels[index + 2] > 8) {
              visiblePixels += 1;
            }
          }
          return visiblePixels / (copy.width * copy.height);
        },
        `data:image/png;base64,${screenshot.toString('base64')}`,
      );
    };

    const initialSize = await canvas.evaluate((element) => {
      const context = element.getContext('webgl2');
      return {
        clientWidth: element.clientWidth,
        drawingBufferWidth: context?.drawingBufferWidth ?? 0,
      };
    });
    expect(initialSize.clientWidth).toBeGreaterThan(0);
    expect(initialSize.drawingBufferWidth).toBeGreaterThan(0);

    const hardwareRenderer = renderer.name !== '' && !SOFTWARE_RENDERER.test(renderer.name);

    if (!hardwareRenderer) {
      testInfo.annotations.push({
        type: 'escena-3d-no-verificada',
        description: `Sin GPU dedicada (${renderer.name || 'renderer desconocido'}): se omiten la medición de píxeles, el redimensionado y la recuperación de contexto de la estatua.`,
      });
      return;
    }

    await expect.poll(measureVisiblePixelRatio, { timeout: 30_000 }).toBeGreaterThan(0.02);

    await page.setViewportSize({ width: 1600, height: 1000 });
    await expect
      .poll(() => canvas.evaluate((element) => element.clientWidth))
      .toBeGreaterThan(initialSize.clientWidth);
    await expect
      .poll(() =>
        canvas.evaluate((element) => element.getContext('webgl2')?.drawingBufferWidth ?? 0),
      )
      .toBeGreaterThan(initialSize.drawingBufferWidth);

    const recoverySupported = await canvas.evaluate((element) => {
      element.dataset.originalCanvas = 'true';
      const context = element.getContext('webgl2');
      const extension = context?.getExtension('WEBGL_lose_context');
      extension?.loseContext();
      return Boolean(extension);
    });

    if (recoverySupported) {
      await expect(page.locator('canvas[data-original-canvas="true"]')).toHaveCount(0);
      await expect(page.locator('[data-statue-canvas-host]')).toHaveCSS('opacity', '1');
      await expect(page.locator('[data-statue-figure] canvas')).toBeVisible();
    }
  }
});

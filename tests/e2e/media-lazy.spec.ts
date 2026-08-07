import { test, expect } from '@playwright/test';
import { gotoReady, scrollToCarousel } from './helpers';

const MEDIA_REQUEST = /\/media\/.*\.(mp4|MP4)(\?|$)/;

test('ningun video se descarga antes de entrar al viewport', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (request) => {
    if (MEDIA_REQUEST.test(request.url())) requested.push(request.url());
  });

  await gotoReady(page, '/en');

  const markup = await page.evaluate(() =>
    Array.from(document.querySelectorAll('video[data-smart-video]')).map((video) => ({
      hasSrcAttribute: video.hasAttribute('src'),
      hasSourceChild: video.querySelector('source') !== null,
    })),
  );

  expect(markup.length).toBeGreaterThan(0);
  expect(markup.every((video) => !video.hasSrcAttribute)).toBe(true);
  expect(markup.every((video) => !video.hasSourceChild)).toBe(true);
  expect(requested).toHaveLength(0);
});

test('el carrusel respeta el presupuesto de reproducciones del dispositivo', async ({ page }) => {
  await gotoReady(page, '/en');
  await scrollToCarousel(page);

  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            document.querySelectorAll('video[data-product-video][data-smart-video-ready]').length,
        ),
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0);

  const budget = (await page.evaluate(() => window.matchMedia('(min-width: 1280px)').matches))
    ? 4
    : 1;

  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            Array.from(
              document.querySelectorAll<HTMLVideoElement>('video[data-smart-video]'),
            ).filter((video) => !video.paused).length,
        ),
      { timeout: 15_000 },
    )
    .toBeLessThanOrEqual(budget);
});

test('ningun video sirve el archivo maestro cuando existen renditions', async ({ page }) => {
  await gotoReady(page, '/en');

  const catalogued = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll<HTMLVideoElement>('video[data-smart-video]')).filter(
        (video) => video.dataset.smartVideoSources,
      ).length,
  );
  test.skip(catalogued === 0, 'requiere renditions generadas con npm run optimize:media');

  await scrollToCarousel(page);

  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const videos = Array.from(
            document.querySelectorAll<HTMLVideoElement>(
              'video[data-smart-video-sources][data-smart-video-ready]',
            ),
          ).filter((video) => video.currentSrc);
          if (videos.length === 0) return null;

          return videos.every((video) => {
            const catalogue: { src: string; shortSide: number }[] = JSON.parse(
              video.dataset.smartVideoSources ?? '[]',
            );
            const served = decodeURIComponent(new URL(video.currentSrc).pathname);

            return catalogue.some((rendition) => decodeURIComponent(rendition.src) === served);
          });
        }),
      { timeout: 15_000 },
    )
    .toBe(true);
});

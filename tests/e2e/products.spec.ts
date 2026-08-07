import { test, expect } from '@playwright/test';
import { gotoReady } from './helpers';

async function scrollToCarousel(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const h = document.body.scrollHeight;
    for (let y = 0; y <= h; y += 400) {
      window.scrollTo(0, y);
      await sleep(40);
    }
    document.querySelector('[data-products-viewport]')?.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(700);
}

test('renderiza el set triplicado (12 tarjetas)', async ({ page }) => {
  await gotoReady(page, '/en');
  await expect(page.locator('[data-product-card]')).toHaveCount(12);
});

test('el carrusel táctil es circular y no tiene extremos', async ({ page }) => {
  await gotoReady(page, '/en');
  const isTouch = await page.evaluate(() => window.matchMedia('(hover: none)').matches);
  test.skip(!isTouch, 'solo aplica al carrusel táctil (mobile/tablet)');

  await scrollToCarousel(page);

  const centeredIndex = () =>
    document.querySelector<HTMLElement>('[data-product-card].is-centered')?.dataset.productIndex ??
    '';

  const unique = await page.evaluate(
    () => document.querySelectorAll('[data-product-card]').length / 3,
  );
  expect(unique).toBeGreaterThan(1);

  const start = await page.evaluate(centeredIndex);
  const seen = new Set<string>([start]);

  for (let step = 0; step < unique - 1; step += 1) {
    await page.locator('[data-products-next]').click();
    await page.waitForTimeout(700);
    seen.add(await page.evaluate(centeredIndex));
  }
  expect(seen.size).toBe(unique);

  await page.locator('[data-products-next]').click();
  await expect.poll(() => page.evaluate(centeredIndex), { timeout: 2_500 }).toBe(start);

  const state = await page.evaluate(() => {
    const viewport = document.querySelector<HTMLElement>('[data-products-viewport]')!;
    const track = document.querySelector<HTMLElement>('[data-products-track]')!;
    return {
      overflowX: getComputedStyle(viewport).overflowX,
      documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      centered: track.querySelectorAll('.is-centered').length,
      onScreen: Array.from(track.querySelectorAll<HTMLElement>('[data-product-card]')).filter(
        (card) => {
          const styles = getComputedStyle(card);
          return styles.display !== 'none' && Number.parseFloat(styles.opacity) > 0.01;
        },
      ).length,
    };
  });

  expect(state.overflowX).toBe('hidden');
  expect(state.documentOverflow).toBeLessThanOrEqual(0);
  expect(state.centered).toBe(1);
  expect(state.onScreen).toBeLessThanOrEqual(3);
});

test('las flechas táctiles avanzan y retroceden entre tarjetas centradas', async ({ page }) => {
  await gotoReady(page, '/en');
  const isTouch = await page.evaluate(() => window.matchMedia('(hover: none)').matches);
  test.skip(!isTouch, 'solo aplica al carrusel táctil (mobile/tablet)');

  await scrollToCarousel(page);

  const centeredIndex = () =>
    document.querySelector<HTMLElement>('[data-product-card].is-centered')?.dataset.productIndex ??
    '';

  const initialIndex = await page.evaluate(centeredIndex);
  await page.locator('[data-products-next]').click();
  await expect.poll(() => page.evaluate(centeredIndex), { timeout: 2_500 }).not.toBe(initialIndex);

  await page.locator('[data-products-prev]').click();
  await expect.poll(() => page.evaluate(centeredIndex), { timeout: 2_500 }).toBe(initialIndex);
});

test('el carrusel tactil no muestra puntos y abre la landing al tocar una tarjeta', async ({
  page,
}) => {
  await gotoReady(page, '/en');
  const isTouch = await page.evaluate(() => window.matchMedia('(hover: none)').matches);
  test.skip(!isTouch, 'solo aplica al carrusel tactil (mobile/tablet)');

  await scrollToCarousel(page);
  await expect(page.locator('[data-products-dots]')).toHaveCount(0);

  const activeCard = page.locator('[data-product-card].is-centered');
  await expect(activeCard).toHaveCount(1);
  const href = await activeCard.getAttribute('href');
  expect(href).toBeTruthy();

  await activeCard.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
});

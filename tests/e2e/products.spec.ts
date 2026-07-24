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

test('el carrusel táctil es infinito y no llega al final real', async ({ page }) => {
  await gotoReady(page, '/en');
  const isTouch = await page.evaluate(() => window.matchMedia('(hover: none)').matches);
  test.skip(!isTouch, 'solo aplica al carrusel táctil (mobile/tablet)');

  await scrollToCarousel(page);

  const res = await page.evaluate(async () => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const vp = document.querySelector<HTMLElement>('[data-products-viewport]')!;
    const track = document.querySelector<HTMLElement>('[data-products-track]')!;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-product-card]'));
    const g = parseFloat(getComputedStyle(track).gap) || 18;
    const sw = cards.slice(0, 4).reduce((a, c) => a + c.offsetWidth, 0) + g * 4;

    vp.scrollLeft = 2.4 * sw;
    vp.dispatchEvent(new Event('scroll'));
    await sleep(200);
    const afterForwardWrap = vp.scrollLeft;

    const maxScroll = vp.scrollWidth - vp.clientWidth;
    return {
      sw,
      afterForwardWrap,
      maxScroll,
      centered: track.querySelectorAll('.is-centered').length,
    };
  });

  expect(res.sw).toBeGreaterThan(0);
  expect(res.afterForwardWrap).toBeLessThan(2 * res.sw);
  expect(res.afterForwardWrap).toBeLessThan(res.maxScroll - 1);
  expect(res.centered).toBe(1);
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

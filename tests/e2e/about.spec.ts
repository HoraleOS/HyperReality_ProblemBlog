import { test, expect } from '@playwright/test';
import { gotoReady, revealAboutMobile } from './helpers';

test('las labels de iconos: aparecen debajo al seleccionar y se ocultan al deseleccionar', async ({
  page,
}) => {
  await gotoReady(page, '/en');
  const isTouch = await page.evaluate(() => window.matchMedia('(hover: none)').matches);
  test.skip(!isTouch, 'comportamiento tap: solo mobile/tablet');

  await revealAboutMobile(page);

  const res = await page.evaluate(async () => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const items = Array.from(
      document.querySelectorAll<HTMLElement>('[data-intro-mobile] [data-about-icon-item]'),
    );
    items.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    const item = items[items.length - 1];
    const label = item.querySelector<HTMLElement>('[data-about-icon-label]')!;
    const icon = item.querySelector<HTMLElement>('[data-about-icon-svg]')!;

    item.click();
    await sleep(400);
    const iconRect = icon.getBoundingClientRect();
    const labelRect = label.getBoundingClientRect();
    const onOpacity = parseFloat(getComputedStyle(label).opacity);
    const below = labelRect.top >= iconRect.bottom;
    const fitsX = labelRect.left >= 0 && labelRect.right <= window.innerWidth;
    const fitsY = labelRect.bottom <= window.innerHeight;

    item.click();
    await sleep(400);
    const offOpacity = parseFloat(getComputedStyle(label).opacity);

    return { onOpacity, offOpacity, below, fitsX, fitsY };
  });

  expect(res.onOpacity).toBeGreaterThan(0.9);
  expect(res.offOpacity).toBeLessThan(0.1);
  expect(res.below).toBe(true);
  expect(res.fitsX).toBe(true);
  expect(res.fitsY).toBe(true);
});

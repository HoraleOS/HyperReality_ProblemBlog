import { expect, test } from '@playwright/test';
import { gotoReady } from './helpers';

test('Clients desktop reserva tres celdas centrales y mantiene tarjetas cuadradas', async ({
  page,
}) => {
  const viewport = page.viewportSize();
  test.skip(!viewport || viewport.width < 1280, 'solo aplica a desktop');

  await gotoReady(page, '/en');

  const layout = await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>('[data-clients-section]');
    const grid = document.querySelector<HTMLElement>('[data-clients-grid]');
    const intro = document.querySelector<HTMLElement>('[data-clients-intro]');
    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-client-card]'));
    const sectionBox = section?.getBoundingClientRect();
    const introBox = intro?.getBoundingClientRect();
    const cardSizes = cards.map((card) => ({ width: card.offsetWidth, height: card.offsetHeight }));

    return {
      cardCount: cards.length,
      columns: grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0,
      maxAspectDelta: Math.max(...cardSizes.map((size) => Math.abs(size.width - size.height))),
      cardWidth: cardSizes[0]?.width ?? 0,
      introWidth: intro?.offsetWidth ?? 0,
      introCenterX: introBox ? introBox.left + introBox.width / 2 : 0,
      introCenterY: introBox ? introBox.top + introBox.height / 2 : 0,
      sectionCenterX: sectionBox ? sectionBox.left + sectionBox.width / 2 : 0,
      sectionCenterY: sectionBox ? sectionBox.top + sectionBox.height / 2 : 0,
    };
  });

  expect(layout.cardCount).toBe(16);
  expect(layout.columns).toBe(7);
  expect(layout.maxAspectDelta).toBeLessThanOrEqual(1);
  expect(layout.introWidth / layout.cardWidth).toBeGreaterThanOrEqual(2.9);
  expect(layout.introWidth / layout.cardWidth).toBeLessThanOrEqual(3.2);
  expect(Math.abs(layout.introCenterX - layout.sectionCenterX)).toBeLessThanOrEqual(1);
  expect(Math.abs(layout.introCenterY - layout.sectionCenterY)).toBeLessThanOrEqual(1);
});

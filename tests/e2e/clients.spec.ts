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
    const gridBox = grid?.getBoundingClientRect();
    const cardSizes = cards.map((card) => ({ width: card.offsetWidth, height: card.offsetHeight }));

    return {
      cardCount: cards.length,
      columns: grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0,
      maxAspectDelta: Math.max(...cardSizes.map((size) => Math.abs(size.width - size.height))),
      cardWidth: cardSizes[0]?.width ?? 0,
      introWidth: intro?.offsetWidth ?? 0,
      introBackground: intro
        ? getComputedStyle(intro.querySelector<HTMLElement>('[data-clients-header]')!)
            .backgroundColor
        : '',
      introShadow: intro
        ? getComputedStyle(intro.querySelector<HTMLElement>('[data-clients-header]')!).boxShadow
        : '',
      introCenterX: introBox ? introBox.left + introBox.width / 2 : 0,
      introCenterY: introBox ? introBox.top + introBox.height / 2 : 0,
      sectionCenterX: sectionBox ? sectionBox.left + sectionBox.width / 2 : 0,
      sectionCenterY: gridBox ? gridBox.top + gridBox.height / 2 : 0,
    };
  });

  expect(layout.cardCount).toBe(18);
  expect(layout.columns).toBe(7);
  expect(layout.maxAspectDelta).toBeLessThanOrEqual(1);
  expect(layout.introWidth / layout.cardWidth).toBeGreaterThanOrEqual(2.9);
  expect(layout.introWidth / layout.cardWidth).toBeLessThanOrEqual(3.2);
  expect(layout.introBackground).toBe('rgba(0, 0, 0, 0)');
  expect(layout.introShadow).toBe('none');
  expect(Math.abs(layout.introCenterX - layout.sectionCenterX)).toBeLessThanOrEqual(1);
  expect(Math.abs(layout.introCenterY - layout.sectionCenterY)).toBeLessThanOrEqual(26);
});

test('Clients compacto deja espacio bajo el subtítulo y centra la placa de nombre', async ({
  page,
}) => {
  const viewport = page.viewportSize();
  test.skip(!viewport || viewport.width >= 1280, 'solo aplica a móvil y tablet');

  await gotoReady(page, '/en');

  const layout = await page.evaluate(() => {
    const header = document.querySelector<HTMLElement>('[data-clients-header]');
    const firstCard = document.querySelector<HTMLElement>('[data-client-card]');
    const badge = firstCard?.querySelector<HTMLElement>('[data-client-badge]');
    const headerBox = header?.getBoundingClientRect();
    const cardBox = firstCard?.getBoundingClientRect();
    const badgeBox = badge?.getBoundingClientRect();
    return {
      cardOffset: headerBox && cardBox ? cardBox.top - headerBox.bottom : 0,
      hasBadge: Boolean(badge),
      badgeCenterDelta:
        badgeBox && cardBox
          ? Math.abs(badgeBox.left + badgeBox.width / 2 - (cardBox.left + cardBox.width / 2))
          : Number.NaN,
      titleSize: header
        ? Number.parseFloat(getComputedStyle(header.querySelector('h2')!).fontSize)
        : 0,
      subtitleSize: header
        ? Number.parseFloat(getComputedStyle(header.querySelector('p')!).fontSize)
        : 0,
    };
  });

  expect(layout.cardOffset).toBeGreaterThanOrEqual(40);
  expect(layout.hasBadge).toBe(true);
  expect(layout.badgeCenterDelta).toBeLessThanOrEqual(1);
  expect(layout.titleSize).toBeGreaterThanOrEqual(32);
  expect(layout.subtitleSize).toBeGreaterThanOrEqual(16);
});

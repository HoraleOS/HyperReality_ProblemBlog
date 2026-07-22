import { test, expect } from '@playwright/test';
import { gotoReady } from './helpers';

function readHeader() {
  const o = (sel: string) => {
    const el = document.querySelector(sel);
    return el ? parseFloat(getComputedStyle(el).opacity) : null;
  };
  return {
    label: o('.sm-logo-label'),
    controls: o('.staggered-menu-header .sm-menu-controls'),
    textWrap: o('.sm-toggle-textWrap'),
    logo: o('.sm-logo-img'),
    icon: o('.sm-icon'),
  };
}

test('header colapsado: oculta wordmark, tema/idioma y "Menu"; deja logo + "+"', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await gotoReady(page, '/en');

  const initialAttr = await page.evaluate(() =>
    document.querySelector('.staggered-menu-wrapper')?.getAttribute('data-scrolled'),
  );
  expect(initialAttr).toBeNull();

  const expanded = await page.evaluate(readHeader);
  expect(expanded.label).toBe(1);
  expect(expanded.textWrap).toBe(1);

  await page.evaluate(() => window.scrollTo(0, 64));
  await expect(page.locator('.staggered-menu-wrapper')).toHaveAttribute('data-scrolled', '');
  await expect
    .poll(async () => (await page.evaluate(readHeader)).label, { timeout: 1_500 })
    .toBeLessThan(0.05);

  const collapsed = await page.evaluate(readHeader);
  expect(collapsed.label).toBeLessThan(0.1);
  expect(collapsed.controls === null || collapsed.controls < 0.1).toBe(true);
  expect(collapsed.textWrap).toBeLessThan(0.1);
  expect(collapsed.logo).toBe(1);
  expect(collapsed.icon).toBe(1);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator('.staggered-menu-wrapper')).not.toHaveAttribute('data-scrolled');
  await expect
    .poll(async () => (await page.evaluate(readHeader)).label, { timeout: 1_500 })
    .toBeGreaterThan(0.95);
  const restored = await page.evaluate(readHeader);
  expect(restored.label).toBeGreaterThan(0.95);
  expect(restored.textWrap).toBeGreaterThan(0.95);
});

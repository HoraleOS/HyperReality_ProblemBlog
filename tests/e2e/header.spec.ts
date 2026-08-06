import { test, expect } from '@playwright/test';
import { gotoReady, scrollWindowTo } from './helpers';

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

  await scrollWindowTo(page, 64);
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

  await scrollWindowTo(page, 0);
  await expect(page.locator('.staggered-menu-wrapper')).not.toHaveAttribute('data-scrolled');
  await expect
    .poll(async () => (await page.evaluate(readHeader)).label, { timeout: 1_500 })
    .toBeGreaterThan(0.95);
  const restored = await page.evaluate(readHeader);
  expect(restored.label).toBeGreaterThan(0.95);
  expect(restored.textWrap).toBeGreaterThan(0.95);
});

test('header compacto conserva logo a la izquierda y Menu a la derecha antes de colapsar', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await gotoReady(page, '/en');
  const compactViewport = await page.evaluate(
    () => window.matchMedia('(max-width: 1279px)').matches,
  );
  test.skip(!compactViewport, 'solo aplica a móvil y tablet');

  const readCompactHeader = () => {
    const toggle = document.querySelector<HTMLElement>('.sm-toggle');
    const text = document.querySelector<HTMLElement>('.sm-toggle-textWrap');
    const logo = document.querySelector<HTMLElement>('.sm-logo');
    const box = toggle?.getBoundingClientRect();
    const logoBox = logo?.getBoundingClientRect();
    return {
      toggleRight: box?.right ?? 0,
      top: box?.top ?? Number.POSITIVE_INFINITY,
      textOpacity: text ? Number.parseFloat(getComputedStyle(text).opacity) : 0,
      logoDisplay: logo ? getComputedStyle(logo).display : '',
      logoLeft: logoBox?.left ?? Number.POSITIVE_INFINITY,
      logoRight: logoBox?.right ?? 0,
      labelOpacity: logo
        ? Number.parseFloat(
            getComputedStyle(logo.querySelector<HTMLElement>('.sm-logo-label')!).opacity,
          )
        : 0,
    };
  };

  const initial = await page.evaluate(readCompactHeader);
  expect(initial.logoLeft).toBeLessThanOrEqual(20);
  expect(initial.logoRight).toBeLessThan(initial.toggleRight);
  expect(initial.toggleRight).toBeGreaterThanOrEqual((page.viewportSize()?.width ?? 0) - 20);
  expect(initial.top).toBeLessThanOrEqual(16);
  expect(initial.textOpacity).toBeGreaterThan(0.95);
  expect(initial.labelOpacity).toBeGreaterThan(0.95);
  expect(initial.logoDisplay).toBe('flex');

  await scrollWindowTo(page, 64);
  await expect(page.locator('.staggered-menu-wrapper')).toHaveAttribute('data-scrolled', '');
  const scrolled = await page.evaluate(readCompactHeader);
  expect(scrolled.textOpacity).toBeLessThan(0.1);
  expect(scrolled.labelOpacity).toBeLessThan(0.1);

  await page.locator('.sm-toggle').click();
  await expect(page.locator('.sm-toggle')).toHaveAttribute('aria-expanded', 'true');
  const opened = await page.evaluate(readCompactHeader);
  expect(opened.logoLeft).toBeLessThanOrEqual(20);
  expect(opened.top).toBeLessThanOrEqual(16);
});

test('Blog solo aparece en el menu de Home y no en las landings', async ({ page }) => {
  test.slow();
  await gotoReady(page, '/en');
  const articleHref = await page.locator('.blog-card__link').first().getAttribute('href');
  expect(articleHref).toBeTruthy();
  await expect(page.locator('.sm-menu-controls')).toHaveCount(2);

  await page.locator('.sm-toggle').click();
  await expect(page.getByRole('link', { name: 'Blog', exact: true })).toHaveCount(1);

  for (const path of ['/en/products/3d-cgi', '/en/portfolio/agencias-marketing', articleHref!]) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.sm-menu-controls')).toHaveCount(0);
    await page.locator('.sm-toggle').click();
    await expect(page.getByRole('link', { name: 'Blog', exact: true })).toHaveCount(0);
    await expect(page.locator('.sm-menu-controls')).toHaveCount(0);
  }
});

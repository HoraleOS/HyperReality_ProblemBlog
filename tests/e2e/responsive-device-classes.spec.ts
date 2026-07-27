import { expect, test, type Page } from '@playwright/test';
import {
  deviceClassQueries,
  resolveDeviceClass,
  type DeviceClass,
} from '../../src/shared/responsive/device-classes';
import { gotoReady } from './helpers';

const DETAIL_PATH = '/en/products/3d-cgi';

async function readDeviceClass(page: Page) {
  return page.evaluate(() => document.documentElement.dataset.deviceClass ?? null);
}

async function openMenu(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const panel = document.querySelector<HTMLElement>('.staggered-menu-panel');
        return panel ? getComputedStyle(panel).transform : 'none';
      }),
    )
    .not.toBe('none');

  await page.locator('.sm-toggle').click();
  await expect(page.locator('.staggered-menu-panel')).toHaveAttribute('aria-hidden', 'false');
}

test('cada viewport resuelve una única device class y la publica en el documento', async ({
  page,
}) => {
  await page.goto(DETAIL_PATH, { waitUntil: 'domcontentloaded' });

  const matches = await page.evaluate(
    (queries) =>
      Object.entries(queries)
        .filter(([, query]) => window.matchMedia(query).matches)
        .map(([name]) => name),
    deviceClassQueries,
  );

  expect(matches).toHaveLength(1);

  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();
  const expected = resolveDeviceClass(viewport!.width, viewport!.height);

  expect(matches[0]).toBe(expected);
  await expect.poll(() => readDeviceClass(page)).toBe(expected);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.deviceOrientation))
    .toBe(viewport!.width > viewport!.height ? 'landscape' : 'portrait');
});

test('el CTA flotante sigue siendo accionable mientras el menú está cerrado', async ({ page }) => {
  await page.goto(DETAIL_PATH, { waitUntil: 'domcontentloaded' });

  const cta = page.locator('[data-detail-contact-cta]');
  await expect(cta).toBeVisible();

  const hit = await page.evaluate(() => {
    const target = document.querySelector<HTMLElement>('[data-detail-contact-cta]');
    if (!target) return 'missing';
    const rect = target.getBoundingClientRect();
    const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return top && (top === target || target.contains(top)) ? 'cta' : 'blocked';
  });

  expect(hit).toBe('cta');
});

test('en móvil y tablet el menú abierto queda sobre el CTA y libera tema e idioma', async ({
  page,
}) => {
  await page.goto(DETAIL_PATH, { waitUntil: 'domcontentloaded' });
  const deviceClass = (await readDeviceClass(page)) as DeviceClass | null;
  test.skip(deviceClass === 'desktop', 'solo aplica a móvil y tablet');

  await openMenu(page);

  await expect
    .poll(() =>
      page.evaluate(() => {
        const cta = document.querySelector<HTMLElement>('[data-detail-contact-cta]');
        return cta ? getComputedStyle(cta).visibility : null;
      }),
    )
    .toBe('hidden');

  const stacking = await page.evaluate(() => {
    const wrapper = document.querySelector<HTMLElement>('.staggered-menu-wrapper');
    const cta = document.querySelector<HTMLElement>('[data-detail-contact-cta]');
    const styles = cta ? getComputedStyle(cta) : null;
    const hit = (selector: string) => {
      const target = document.querySelector<HTMLElement>(selector);
      if (!target) return 'missing';
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return 'hidden';
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (!top) return 'none';
      if (top === target || target.contains(top)) return 'reachable';
      return top.closest('[data-detail-contact-cta]') ? 'blocked-by-cta' : 'blocked';
    };

    return {
      wrapperZ: wrapper ? Number.parseInt(getComputedStyle(wrapper).zIndex, 10) : Number.NaN,
      ctaZ: styles ? Number.parseInt(styles.zIndex, 10) : Number.NaN,
      ctaVisibility: styles?.visibility ?? null,
      ctaPointerEvents: styles?.pointerEvents ?? null,
      theme: hit('.sm-panel-top-extras .nav-extra-btn:not(.nav-lang-btn)'),
      language: hit('.sm-panel-top-extras .nav-lang-btn'),
    };
  });

  expect(stacking.wrapperZ).toBeGreaterThan(stacking.ctaZ);
  expect(stacking.ctaVisibility).toBe('hidden');
  expect(stacking.ctaPointerEvents).toBe('none');
  expect(stacking.theme).toBe('reachable');
  expect(stacking.language).toBe('reachable');

  const themeBefore = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.locator('.sm-panel-top-extras .nav-extra-btn:not(.nav-lang-btn)').click();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
    .not.toBe(themeBefore);

  await expect(page.locator('.staggered-menu-panel')).toHaveAttribute('aria-hidden', 'false');
  await expect(page.locator('.sm-toggle')).toHaveAttribute('aria-expanded', 'true');

  const panelStillOnScreen = await page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>('.staggered-menu-panel');
    if (!panel) return false;
    const rect = panel.getBoundingClientRect();
    return rect.left < window.innerWidth - 1 && rect.right > 1;
  });

  expect(panelStillOnScreen).toBe(true);
});

test('el panel del menú cabe en la pantalla en cada device class compacta', async ({ page }) => {
  await gotoReady(page, '/en');
  const deviceClass = (await readDeviceClass(page)) as DeviceClass | null;
  test.skip(deviceClass === 'desktop', 'solo aplica a móvil y tablet');

  await openMenu(page);

  const layout = await page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>('.staggered-menu-panel');
    const socials = document.querySelector<HTMLElement>('.sm-panel-socials');
    const list = document.querySelector<HTMLElement>('.sm-panel-list');
    const controls = document.querySelector<HTMLElement>('.sm-panel-top-extras .sm-menu-controls');
    const header = document.querySelector<HTMLElement>('.staggered-menu-header');

    return {
      overflow: panel ? panel.scrollHeight - panel.clientHeight : Number.POSITIVE_INFINITY,
      socialsBottom: socials?.getBoundingClientRect().bottom ?? Number.POSITIVE_INFINITY,
      controlsTop: controls?.getBoundingClientRect().top ?? Number.NEGATIVE_INFINITY,
      headerBottom: header?.getBoundingClientRect().bottom ?? Number.POSITIVE_INFINITY,
      listColumns: list ? getComputedStyle(list).gridTemplateColumns.split(' ').length : 0,
      listDisplay: list ? getComputedStyle(list).display : '',
      viewportHeight: window.visualViewport?.height ?? window.innerHeight,
    };
  });

  expect(layout.overflow).toBeLessThanOrEqual(1);
  expect(layout.socialsBottom).toBeLessThanOrEqual(layout.viewportHeight);
  expect(layout.controlsTop).toBeGreaterThanOrEqual(layout.headerBottom - 12);

  if (deviceClass === 'mobile-landscape') {
    expect(layout.listDisplay).toBe('grid');
    expect(layout.listColumns).toBe(2);
  } else {
    expect(layout.listDisplay).toBe('flex');
  }
});

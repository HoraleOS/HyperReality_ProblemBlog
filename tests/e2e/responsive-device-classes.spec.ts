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

test('la guía de scroll desaparece tras el primer scroll en móvil y tablet', async ({ page }) => {
  await page.goto(DETAIL_PATH, { waitUntil: 'domcontentloaded' });
  const deviceClass = (await readDeviceClass(page)) as DeviceClass | null;
  test.skip(deviceClass === 'desktop', 'solo aplica a móvil y tablet');

  const hintDisplay = () =>
    page.evaluate(() => {
      const hint = document.querySelector<HTMLElement>('[data-detail-scroll-hint]');
      return hint ? getComputedStyle(hint).display : 'missing';
    });

  await expect.poll(hintDisplay).toBe('block');

  await expect
    .poll(() =>
      page.evaluate(() => {
        window.scrollTo(0, 240);
        return window.scrollY;
      }),
    )
    .toBeGreaterThan(4);

  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.scrollHintDismissed))
    .toBe('true');
  await expect.poll(hintDisplay).toBe('none');

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(hintDisplay).toBe('block');
});

test('la escala tipográfica compacta crece con la pantalla', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'la prueba recorre sus propios viewports');

  const sizes = [
    { width: 568, height: 320 },
    { width: 667, height: 375 },
    { width: 844, height: 390 },
    { width: 1024, height: 768 },
    { width: 1180, height: 820 },
  ];

  const measurements: { size: string; title: number; headline: number; overflow: number }[] = [];

  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto(DETAIL_PATH, { waitUntil: 'domcontentloaded' });
    const sample = await page.evaluate(() => {
      const px = (selector: string) => {
        const element = document.querySelector<HTMLElement>(selector);
        return element ? Number.parseFloat(getComputedStyle(element).fontSize) : 0;
      };
      return {
        title: px('[data-detail-copy] h1'),
        headline: px('[data-detail-headline]'),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    measurements.push({ size: `${size.width}x${size.height}`, ...sample });
  }

  for (const measurement of measurements) {
    expect(measurement.overflow, `overflow en ${measurement.size}`).toBeLessThanOrEqual(0);
  }

  for (let index = 1; index < measurements.length; index += 1) {
    const previous = measurements[index - 1];
    const current = measurements[index];
    expect(current.title, `título en ${current.size} vs ${previous.size}`).toBeGreaterThanOrEqual(
      previous.title,
    );
    expect(
      current.headline,
      `bajada en ${current.size} vs ${previous.size}`,
    ).toBeGreaterThanOrEqual(previous.headline);
  }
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

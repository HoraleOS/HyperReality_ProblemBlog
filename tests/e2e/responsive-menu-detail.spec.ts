import { expect, test } from '@playwright/test';
import { gotoReady } from './helpers';

test('el menú táctil centra los controles y distribuye las redes en dos filas simétricas', async ({
  page,
}) => {
  await gotoReady(page, '/en');
  const isTouch = await page.evaluate(() => window.matchMedia('(hover: none)').matches);
  test.skip(!isTouch, 'solo aplica al menú móvil/tablet');

  await page.locator('.sm-toggle').click();
  await expect(page.locator('.staggered-menu-panel')).toHaveAttribute('aria-hidden', 'false');

  const layout = await page.evaluate(() => {
    const controls = document.querySelector<HTMLElement>('.sm-panel-top-extras .sm-menu-controls');
    const socials = document.querySelector<HTMLElement>('.sm-panel-socials');
    const list = document.querySelector<HTMLElement>('.sm-panel-list');
    const panel = document.querySelector<HTMLElement>('.staggered-menu-panel');
    const controlsBox = controls?.getBoundingClientRect();
    const socialsBox = socials?.getBoundingClientRect();
    const listBox = list?.getBoundingClientRect();
    const panelBox = panel?.getBoundingClientRect();
    return {
      controlsDisplay: controls ? getComputedStyle(controls).display : '',
      controlsLeft: controlsBox?.left ?? 0,
      controlsWidth: controlsBox?.width ?? 0,
      controlsTop: controlsBox?.top ?? 0,
      controlsHeight: controlsBox?.height ?? 0,
      panelLeft: panelBox?.left ?? 0,
      panelTop: panelBox?.top ?? 0,
      panelWidth: panelBox?.width ?? 0,
      panelHeight: panelBox?.height ?? 0,
      socialsTop: socialsBox?.top ?? 0,
      listTop: listBox?.top ?? 0,
      listHeight: listBox?.height ?? 0,
      columns: socials ? getComputedStyle(socials).gridTemplateColumns.split(' ').length : 0,
      socialCount: socials?.querySelectorAll('.sm-panel-social').length ?? 0,
    };
  });

  expect(layout.controlsDisplay).toBe('flex');
  expect(
    Math.abs(
      layout.controlsLeft + layout.controlsWidth / 2 - (layout.panelLeft + layout.panelWidth / 2),
    ),
  ).toBeLessThanOrEqual(1);
  expect(layout.controlsTop - layout.panelTop).toBeLessThan(layout.panelHeight * 0.22);
  expect(
    Math.abs(
      layout.listTop +
        layout.listHeight / 2 -
        (layout.controlsTop + layout.controlsHeight + layout.socialsTop) / 2,
    ),
  ).toBeLessThanOrEqual(12);
  expect(layout.columns).toBe(6);
  expect(layout.socialCount).toBe(6);
});

test('el video de una landing usa el marco vertical del video principal en móvil/tablet', async ({
  page,
}) => {
  const viewport = page.viewportSize();
  test.skip(
    !viewport || viewport.height <= viewport.width,
    'solo aplica a viewport vertical móvil/tablet',
  );

  await page.goto('/portfolio/agencias-marketing', { waitUntil: 'domcontentloaded' });

  const frame = page.locator('[data-detail-video-frame]');
  await expect(frame).toBeVisible();
  const box = await frame.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeCloseTo(300, 0);
  expect(box!.height / box!.width).toBeCloseTo(16 / 9, 2);
});

test('la distribución del menú conserva la simetría en una tablet vertical', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await gotoReady(page, '/en');
  await page.locator('.sm-toggle').click();
  await expect(page.locator('.staggered-menu-panel')).toHaveAttribute('aria-hidden', 'false');

  const layout = await page.evaluate(() => {
    const controls = document.querySelector<HTMLElement>('.sm-panel-top-extras .sm-menu-controls');
    const socials = document.querySelector<HTMLElement>('.sm-panel-socials');
    const panel = document.querySelector<HTMLElement>('.staggered-menu-panel');
    const controlsBox = controls?.getBoundingClientRect();
    const panelBox = panel?.getBoundingClientRect();

    return {
      columns: socials ? getComputedStyle(socials).gridTemplateColumns.split(' ').length : 0,
      socialCount: socials?.querySelectorAll('.sm-panel-social').length ?? 0,
      centered:
        controlsBox && panelBox
          ? Math.abs(
              controlsBox.left + controlsBox.width / 2 - (panelBox.left + panelBox.width / 2),
            )
          : Number.POSITIVE_INFINITY,
    };
  });

  expect(layout.columns).toBe(6);
  expect(layout.socialCount).toBe(6);
  expect(layout.centered).toBeLessThanOrEqual(1);
});

test('las landings tienen un regreso determinista a su sección de origen', async ({ page }) => {
  await page.goto('/en/products/3d-cgi', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-detail-back]')).toHaveAttribute('href', '/en/#productos');

  await page.goto('/en/portfolio/agencias-marketing', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-detail-back]')).toHaveAttribute('href', '/en/#casos');
});

test('el indicador móvil pasa a la esquina inferior derecha tras el primer scroll', async ({
  page,
}) => {
  await gotoReady(page, '/en');
  const compactViewport = await page.evaluate(
    () => window.matchMedia('(max-width: 1279px)').matches,
  );
  test.skip(!compactViewport, 'solo aplica a móvil y tablet');

  await page.evaluate(() => window.scrollTo(0, 24));
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.dataset.mobileScrollIndicatorActive === 'true'),
    )
    .toBe(true);

  const visibility = await page.evaluate(() => {
    const global = document.querySelector<HTMLElement>('[data-scroll-indicator-global]');
    const inline = document.querySelector<HTMLElement>('[data-mobile-scroll-hint]');
    return {
      globalDisplay: global ? getComputedStyle(global).display : '',
      inlineVisibility: inline ? getComputedStyle(inline).visibility : '',
      globalBottom: global?.getBoundingClientRect().bottom ?? Number.POSITIVE_INFINITY,
      globalRight: global?.getBoundingClientRect().right ?? Number.POSITIVE_INFINITY,
      visualViewportHeight: window.visualViewport?.height ?? window.innerHeight,
      visualViewportWidth: window.visualViewport?.width ?? window.innerWidth,
    };
  });

  expect(visibility.globalDisplay).toBe('flex');
  expect(visibility.inlineVisibility).toBe('hidden');
  expect(visibility.globalBottom).toBeLessThanOrEqual(visibility.visualViewportHeight);
  expect(visibility.globalRight).toBeLessThanOrEqual(visibility.visualViewportWidth);
});

test('el primer scroll compacto reemplaza la bienvenida por el hero sin extender el recorrido', async ({
  page,
}) => {
  await gotoReady(page, '/en');
  const compactViewport = await page.evaluate(
    () => window.matchMedia('(max-width: 1279px)').matches,
  );
  test.skip(!compactViewport, 'solo aplica a movil y tablet');

  await page.evaluate(() => window.scrollTo(0, 64));
  await expect
    .poll(() => page.locator('[data-mobile-welcome-section]').getAttribute('data-dismissed'))
    .toBe('true');

  const layout = await page.evaluate(() => {
    const track = document.querySelector<HTMLElement>('[data-mobile-hero-track]');
    const hero = document.querySelector<HTMLElement>('[data-mobile-hero-sticky]');
    const trackBox = track?.getBoundingClientRect();
    const heroBox = hero?.getBoundingClientRect();
    return {
      trackHeight: trackBox?.height ?? 0,
      heroTop: heroBox?.top ?? Number.POSITIVE_INFINITY,
    };
  });

  expect(layout.trackHeight).toBeLessThanOrEqual((page.viewportSize()?.height ?? 0) * 1.3);
  expect(layout.heroTop).toBeLessThanOrEqual(1);
});

test('las landings compactas muestran la guia de scroll y centran el CTA al compactarse el header', async ({
  page,
}) => {
  await page.goto('/en/products/augmented-reality', { waitUntil: 'domcontentloaded' });
  const compactViewport = await page.evaluate(
    () => window.matchMedia('(max-width: 1279px)').matches,
  );
  test.skip(!compactViewport, 'solo aplica a movil y tablet');

  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.mobileScrollIndicatorActive))
    .toBe('true');

  const guide = await page.evaluate(() => {
    const indicator = document.querySelector<HTMLElement>('[data-scroll-indicator-global]');
    const label = document.querySelector<HTMLElement>('[data-detail-scroll-hint]');
    return {
      indicator: indicator ? getComputedStyle(indicator).display : '',
      label: label ? getComputedStyle(label).display : '',
      indicatorBottom: indicator?.getBoundingClientRect().bottom ?? Number.POSITIVE_INFINITY,
      indicatorRight: indicator?.getBoundingClientRect().right ?? Number.POSITIVE_INFINITY,
      labelBottom: label?.getBoundingClientRect().bottom ?? Number.POSITIVE_INFINITY,
      labelRight: label?.getBoundingClientRect().right ?? Number.POSITIVE_INFINITY,
      visualViewportHeight: window.visualViewport?.height ?? window.innerHeight,
      visualViewportWidth: window.visualViewport?.width ?? window.innerWidth,
    };
  });
  expect(guide.indicator).toBe('flex');
  expect(guide.label).toBe('block');
  expect(guide.indicatorBottom).toBeLessThanOrEqual(guide.visualViewportHeight);
  expect(guide.indicatorRight).toBeLessThanOrEqual(guide.visualViewportWidth);
  expect(guide.labelBottom).toBeLessThanOrEqual(guide.visualViewportHeight);
  expect(guide.labelRight).toBeLessThanOrEqual(guide.visualViewportWidth);

  await page.evaluate(() => window.scrollTo(0, 64));
  await expect(page.locator('.staggered-menu-wrapper')).toHaveAttribute('data-scrolled', '');
  await expect(page.locator('[data-detail-contact-cta]')).toHaveAttribute(
    'data-header-compact',
    '',
  );

  const cta = await page.locator('[data-detail-contact-cta]').boundingBox();
  expect(cta).not.toBeNull();
  await expect
    .poll(async () => {
      const box = await page.locator('[data-detail-contact-cta]').boundingBox();
      return Math.abs(box!.x + box!.width / 2 - (page.viewportSize()?.width ?? 0) / 2);
    })
    .toBeLessThanOrEqual(1);
  expect(cta!.y).toBeLessThanOrEqual(20);
});

test('el indicador inicial de escritorio se alinea al centro y pasa a la esquina al comenzar el scroll', async ({
  page,
}) => {
  await gotoReady(page, '/en');
  const desktopViewport = await page.evaluate(
    () => window.matchMedia('(min-width: 1280px)').matches,
  );
  test.skip(!desktopViewport, 'solo aplica a escritorio');

  const initial = await page.evaluate(() => {
    const hint = document.querySelector<HTMLElement>('[data-desktop-scroll-hint]');
    const indicator = document.querySelector<HTMLElement>('[data-scroll-indicator-global]');
    const hintBox = hint?.getBoundingClientRect();
    const indicatorBox = indicator?.getBoundingClientRect();
    return {
      hintCenter: hintBox ? hintBox.left + hintBox.width / 2 : 0,
      indicatorCenter: indicatorBox ? indicatorBox.left + indicatorBox.width / 2 : 0,
      viewportCenter: window.innerWidth / 2,
    };
  });

  expect(Math.abs(initial.hintCenter - initial.viewportCenter)).toBeLessThanOrEqual(1);
  expect(Math.abs(initial.indicatorCenter - initial.viewportCenter)).toBeLessThanOrEqual(1);

  await page.evaluate(() => window.scrollTo(0, 64));
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.homeIntroScrolled))
    .toBe('true');

  const moved = await page.locator('[data-scroll-indicator-global]').boundingBox();
  expect(moved).not.toBeNull();
  expect(moved!.x + moved!.width).toBeGreaterThan((page.viewportSize()?.width ?? 0) - 60);
});

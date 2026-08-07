import { expect, test } from '@playwright/test';
import { gotoReady, scrollWindowTo } from './helpers';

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
  expect(box!.width).toBeCloseTo(Math.min(viewport!.width * 0.8, 340), 0);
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

test('las landings de productos e industrias navegan de forma circular entre sí', async ({
  page,
}) => {
  await page.goto('/en/products/3d-cgi', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-detail-sibling-prev]')).toHaveAttribute(
    'href',
    '/en/products/artificial-intelligence',
  );
  await expect(page.locator('[data-detail-sibling-next]')).toHaveAttribute(
    'href',
    '/en/products/augmented-reality',
  );

  await page.goto('/en/portfolio/agencias-marketing', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-detail-sibling-prev]')).toHaveAttribute(
    'href',
    '/en/portfolio/industrial',
  );
  await expect(page.locator('[data-detail-sibling-next]')).toHaveAttribute(
    'href',
    '/en/portfolio/salud',
  );
});

test('el indicador móvil y su etiqueta están en la esquina inferior derecha desde el inicio', async ({
  page,
}) => {
  await gotoReady(page, '/en');
  const compactViewport = await page.evaluate(
    () => window.matchMedia('(max-width: 1279px)').matches,
  );
  test.skip(!compactViewport, 'solo aplica a móvil y tablet');

  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.dataset.mobileScrollIndicatorActive === 'true'),
    )
    .toBe(true);

  const layout = await page.evaluate(() => {
    const indicator = document.querySelector<HTMLElement>('[data-scroll-indicator-global]');
    const mouse = indicator?.querySelector<HTMLElement>('.scroll-indicator__mouse');
    const hint = indicator?.querySelector<HTMLElement>('.scroll-hint-label');
    const indicatorBox = indicator?.getBoundingClientRect();
    const mouseBox = mouse?.getBoundingClientRect();
    const hintBox = hint?.getBoundingClientRect();
    return {
      indicatorDisplay: indicator ? getComputedStyle(indicator).display : '',
      hintDisplay: hint ? getComputedStyle(hint).display : '',
      indicatorBottom: indicatorBox?.bottom ?? Number.POSITIVE_INFINITY,
      indicatorRight: indicatorBox?.right ?? Number.POSITIVE_INFINITY,
      mouseLeft: mouseBox?.left ?? Number.POSITIVE_INFINITY,
      mouseCenterY: mouseBox ? mouseBox.top + mouseBox.height / 2 : Number.NaN,
      hintRight: hintBox?.right ?? Number.NEGATIVE_INFINITY,
      hintCenterY: hintBox ? hintBox.top + hintBox.height / 2 : Number.NaN,
      visualViewportHeight: window.visualViewport?.height ?? window.innerHeight,
      visualViewportWidth: window.visualViewport?.width ?? window.innerWidth,
    };
  });

  expect(layout.indicatorDisplay).toBe('grid');
  expect(layout.hintDisplay).toBe('block');
  expect(layout.indicatorBottom).toBeLessThanOrEqual(layout.visualViewportHeight);
  expect(layout.indicatorRight).toBeLessThanOrEqual(layout.visualViewportWidth);
  expect(layout.hintRight).toBeLessThanOrEqual(layout.mouseLeft);
  expect(Math.abs(layout.hintCenterY - layout.mouseCenterY)).toBeLessThanOrEqual(2);

  await scrollWindowTo(page, 24);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.dataset.scrollHintDismissed === 'true'),
    )
    .toBe(true);

  const afterScroll = await page.evaluate(() => {
    const indicator = document.querySelector<HTMLElement>('[data-scroll-indicator-global]');
    const hint = indicator?.querySelector<HTMLElement>('.scroll-hint-label');
    const mouse = indicator?.querySelector<HTMLElement>('.scroll-indicator__mouse');
    return {
      hintDisplay: hint ? getComputedStyle(hint).display : 'none',
      mouseDisplay: mouse ? getComputedStyle(mouse).display : '',
    };
  });
  expect(afterScroll.hintDisplay).toBe('none');
  expect(afterScroll.mouseDisplay).toBe('block');
});

test('el scroll compacto funde la bienvenida en el hero sin extender el recorrido', async ({
  page,
}) => {
  await gotoReady(page, '/en');
  const compactViewport = await page.evaluate(
    () => window.matchMedia('(max-width: 1279px)').matches,
  );
  test.skip(!compactViewport, 'solo aplica a movil y tablet');

  const viewportHeight = page.viewportSize()?.height ?? 0;

  await scrollWindowTo(page, Math.round(viewportHeight * 0.4));
  const midOpacity = await page.evaluate(() => {
    const badge = document.querySelector<HTMLElement>(
      '[data-mobile-welcome-section] [data-preload-welcome]',
    );
    return badge ? Number.parseFloat(getComputedStyle(badge).opacity) : 1;
  });
  expect(midOpacity).toBeGreaterThan(0);
  expect(midOpacity).toBeLessThan(1);

  await scrollWindowTo(page, Math.round(viewportHeight * 1.4));
  await expect
    .poll(() => page.locator('[data-mobile-welcome-section]').getAttribute('data-dismissed'))
    .toBe('true');

  const layout = await page.evaluate(() => {
    const track = document.querySelector<HTMLElement>('[data-mobile-hero-track]');
    const welcome = document.querySelector<HTMLElement>('[data-mobile-welcome-section]');
    const trackBox = track?.getBoundingClientRect();
    return {
      trackHeight: trackBox?.height ?? 0,
      welcomeHeight: welcome?.getBoundingClientRect().height ?? Number.POSITIVE_INFINITY,
      heroDocumentTop: (trackBox?.top ?? 0) + window.scrollY,
    };
  });

  expect(layout.trackHeight).toBeLessThanOrEqual(viewportHeight * 1.3);
  expect(layout.welcomeHeight).toBe(0);
  expect(layout.heroDocumentTop).toBeLessThanOrEqual(1);
});

test('las landings compactas muestran la guia de scroll y el CTA permanece centrado tras el scroll', async ({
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

  const ctaBeforeScroll = await page.locator('[data-detail-contact-cta]').boundingBox();
  expect(ctaBeforeScroll).not.toBeNull();

  await scrollWindowTo(page, 64);
  await expect(page.locator('.staggered-menu-wrapper')).toHaveAttribute('data-scrolled', '');

  await expect
    .poll(async () => {
      const box = await page.locator('[data-detail-contact-cta]').boundingBox();
      return Math.abs(box!.x + box!.width / 2 - (page.viewportSize()?.width ?? 0) / 2);
    })
    .toBeLessThanOrEqual(1);
});

test('el indicador y la etiqueta de escritorio están en la esquina inferior derecha desde el inicio, y la etiqueta desaparece al hacer scroll dejando solo el mouse', async ({
  page,
}) => {
  await gotoReady(page, '/en');
  const desktopViewport = await page.evaluate(
    () => window.matchMedia('(min-width: 1280px)').matches,
  );
  test.skip(!desktopViewport, 'solo aplica a escritorio');

  const readLayout = () =>
    page.evaluate(() => {
      const indicator = document.querySelector<HTMLElement>('[data-scroll-indicator-global]');
      const mouse = indicator?.querySelector<HTMLElement>('.scroll-indicator__mouse');
      const hint = indicator?.querySelector<HTMLElement>('.scroll-hint-label');
      const mouseBox = mouse?.getBoundingClientRect();
      const hintBox = hint?.getBoundingClientRect();
      const indicatorBox = indicator?.getBoundingClientRect();
      return {
        hintDisplay: hint ? getComputedStyle(hint).display : 'none',
        hintRight: hintBox?.right ?? Number.NEGATIVE_INFINITY,
        hintCenterY: hintBox ? hintBox.top + hintBox.height / 2 : Number.NaN,
        mouseDisplay: mouse ? getComputedStyle(mouse).display : '',
        mouseLeft: mouseBox?.left ?? Number.POSITIVE_INFINITY,
        mouseCenterY: mouseBox ? mouseBox.top + mouseBox.height / 2 : Number.NaN,
        indicatorRight: indicatorBox?.right ?? Number.POSITIVE_INFINITY,
        viewportWidth: window.innerWidth,
      };
    });

  const initial = await readLayout();
  expect(initial.hintDisplay).toBe('block');
  expect(initial.hintRight).toBeLessThanOrEqual(initial.mouseLeft);
  expect(Math.abs(initial.hintCenterY - initial.mouseCenterY)).toBeLessThanOrEqual(2);
  expect(initial.indicatorRight).toBeGreaterThan(initial.viewportWidth - 60);

  await scrollWindowTo(page, 64);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.dataset.scrollHintDismissed === 'true'),
    )
    .toBe(true);

  const scrolled = await readLayout();
  expect(scrolled.hintDisplay).toBe('none');
  expect(scrolled.mouseDisplay).toBe('block');
  expect(scrolled.indicatorRight).toBeGreaterThan(scrolled.viewportWidth - 60);
});

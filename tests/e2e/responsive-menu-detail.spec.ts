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
    };
  });

  expect(visibility.globalDisplay).toBe('flex');
  expect(visibility.inlineVisibility).toBe('hidden');
});

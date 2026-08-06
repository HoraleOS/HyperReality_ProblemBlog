import { test, expect, type Page } from '@playwright/test';
import { scrollWindowTo } from './helpers';

async function openFirstArticle(page: Page): Promise<string> {
  await page.goto('/en', { waitUntil: 'domcontentloaded' });
  const href = await page
    .locator('.blog-card__link')
    .first()
    .getAttribute('href', { timeout: 15_000 });
  expect(href, 'la tarjeta del blog debe enlazar dentro del sitio').toBeTruthy();
  expect(href!.startsWith('/')).toBe(true);
  await page.goto(href!, { waitUntil: 'domcontentloaded' });
  return href!;
}

test('las tarjetas del blog abren una landing interna, no WordPress', async ({ page }) => {
  const href = await openFirstArticle(page);

  expect(href).toMatch(/^\/(en\/articles|articulos)\//);
  await expect(page.locator('[data-blog-landing]')).toBeVisible();
  await expect(page.locator('[data-blog-prose]')).not.toBeEmpty();

  const externalTargets = await page.locator('.blog-card__link[target="_blank"]').count();
  expect(externalTargets).toBe(0);
});

test('la landing expone un solo h1 y prosa saneada', async ({ page }) => {
  await openFirstArticle(page);

  await expect(page.locator('h1')).toHaveCount(1);

  const audit = await page.evaluate(() => {
    const prose = document.querySelector('[data-blog-prose]');
    const html = prose?.innerHTML ?? '';
    return {
      length: html.length,
      hasScript: /<script/i.test(html),
      hasIframe: /<iframe/i.test(html),
      hasInlineStyle: /\sstyle\s*=/i.test(html),
      hasElementor: /elementor/i.test(html),
      hasDataAttrs: /\sdata-(start|end|turn-id|elementor)/i.test(html),
      paragraphs: prose?.querySelectorAll('p').length ?? 0,
    };
  });

  expect(audit.length).toBeGreaterThan(200);
  expect(audit.paragraphs).toBeGreaterThan(0);
  expect(audit.hasScript).toBe(false);
  expect(audit.hasIframe).toBe(false);
  expect(audit.hasInlineStyle).toBe(false);
  expect(audit.hasElementor).toBe(false);
  expect(audit.hasDataAttrs).toBe(false);
});

test('la landing no desborda horizontalmente en ningun viewport', async ({ page }) => {
  await openFirstArticle(page);

  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const wide = [...document.querySelectorAll('[data-blog-landing] *')].filter(
      (element) => element.getBoundingClientRect().right > window.innerWidth + 2,
    );
    return { scroll: doc.scrollWidth - doc.clientWidth, wide: wide.length };
  });

  expect(overflow.scroll).toBeLessThanOrEqual(0);
  expect(overflow.wide).toBe(0);
});

test('el header y el indicador de scroll son los mismos del resto del sitio', async ({ page }) => {
  await openFirstArticle(page);

  await expect(page.locator('.staggered-menu-wrapper')).toHaveCount(1);
  await expect(page.getByRole('button', { name: /men[uú]/i }).first()).toBeVisible();
  await expect(page.locator('[data-scroll-indicator-global]')).toHaveCount(1);
});

test('el indice lateral navega y marca la seccion activa en escritorio', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'el indice lateral es de escritorio');

  await openFirstArticle(page);

  const aside = page.locator('[data-blog-aside]');
  const hasToc = await page.locator('[data-blog-landing][data-has-toc]').count();
  test.skip(hasToc === 0, 'este articulo no tiene encabezados suficientes');

  await expect(aside).toBeVisible();

  const firstLink = aside.locator('[data-blog-toc-link]').first();
  const targetId = await firstLink.getAttribute('data-target');
  expect(targetId).toBeTruthy();

  await expect(page.locator(`#${targetId}`)).toHaveCount(1);

  await firstLink.click();
  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe(`#${targetId}`);

  await expect
    .poll(async () => aside.locator('[data-blog-toc-link][aria-current="true"]').count(), {
      timeout: 10_000,
    })
    .toBeGreaterThan(0);
});

test('los identificadores de los encabezados son unicos', async ({ page }) => {
  await openFirstArticle(page);

  const duplicates = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[data-blog-prose] h2[id]')].map((h) => h.id);
    return ids.length - new Set(ids).size;
  });

  expect(duplicates).toBe(0);
});

test('compartir apunta a redes con la URL del articulo', async ({ page }) => {
  const href = await openFirstArticle(page);

  const links = page.locator('[data-blog-share-list] a');
  await expect(links).toHaveCount(4);

  for (const link of await links.all()) {
    const target = await link.getAttribute('href');
    expect(target).toMatch(/^https:\/\//);
    expect(decodeURIComponent(target ?? '')).toContain(href);
    await expect(link).toHaveAttribute('rel', /noopener/);
  }
});

test('el contraste del texto se mantiene en tema claro y oscuro', async ({ page }) => {
  await openFirstArticle(page);

  const measure = async (theme: 'dark' | 'light') => {
    await page.evaluate((value) => {
      document.documentElement.setAttribute('data-theme', value);
    }, theme);
    await page.waitForTimeout(300);

    return page.evaluate(() => {
      const parse = (value: string) => {
        const channels = (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        return /^color\(/i.test(value) ? channels.map((channel) => channel * 255) : channels;
      };
      const luminance = (rgb: number[]) => {
        const [r, g, b] = rgb.map((channel) => {
          const s = channel / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a: number[], b: number[]) => {
        const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
        return (hi + 0.05) / (lo + 0.05);
      };

      const background = parse(getComputedStyle(document.body).backgroundColor);
      const read = (selector: string) => {
        const element = document.querySelector(selector);
        return element ? contrast(parse(getComputedStyle(element).color), background) : 0;
      };

      return {
        prose: read('[data-blog-prose] p'),
        eyebrow: read('[data-blog-eyebrow]'),
        meta: read('[data-blog-meta]'),
      };
    });
  };

  for (const theme of ['dark', 'light'] as const) {
    const ratios = await measure(theme);
    expect(ratios.prose, `prosa en tema ${theme}`).toBeGreaterThanOrEqual(4.5);
    expect(ratios.meta, `meta en tema ${theme}`).toBeGreaterThanOrEqual(4.5);
    expect(ratios.eyebrow, `eyebrow en tema ${theme}`).toBeGreaterThanOrEqual(4.5);
  }
});

test('la navegacion entre articulos lleva a otra landing de blog', async ({ page }) => {
  await openFirstArticle(page);

  const next = page.locator('[data-detail-sibling-next]');
  const count = await next.count();
  test.skip(count === 0, 'solo hay un articulo publicado');

  const href = await next.getAttribute('href');
  expect(href).toMatch(/^\/(en\/articles|articulos)\//);

  await scrollWindowTo(page, 0);
  await next.click();
  await expect(page.locator('[data-blog-landing]')).toBeVisible();
});

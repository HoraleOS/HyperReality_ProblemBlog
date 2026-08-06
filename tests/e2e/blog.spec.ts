import { test, expect, type Page } from '@playwright/test';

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
        titleAccent: read('[data-blog-title-accent]'),
        meta: read('[data-blog-meta]'),
        tocLink: read('[data-blog-toc-link]'),
      };
    });
  };

  for (const theme of ['dark', 'light'] as const) {
    const ratios = await measure(theme);
    expect(ratios.prose, `prosa en tema ${theme}`).toBeGreaterThanOrEqual(4.5);
    expect(ratios.meta, `meta en tema ${theme}`).toBeGreaterThanOrEqual(4.5);
    if (ratios.titleAccent) {
      expect(ratios.titleAccent, `titulo destacado en tema ${theme}`).toBeGreaterThanOrEqual(3);
    }
    if (ratios.tocLink) {
      expect(ratios.tocLink, `indice en tema ${theme}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('solo existe el boton de volver, sin navegacion entre articulos', async ({ page }) => {
  await openFirstArticle(page);

  await expect(page.locator('[data-detail-siblings-pill]')).toHaveCount(0);

  const back = page.locator('[data-blog-back]');
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute('href', /#blog$/);
  await expect(back).toBeVisible();
});

test('siempre hay un CTA de contacto visible al terminar el articulo', async ({ page }) => {
  await openFirstArticle(page);

  const cta = page.locator('[data-blog-landing] a[href*="#contacto"]:visible');
  await expect(cta.first()).toBeVisible();

  const href = await cta.first().getAttribute('href');
  expect(href).toMatch(/^\/(en\/)?#contacto$/);
});

test('volver al blog aterriza en la seccion de blog', async ({ page }) => {
  await openFirstArticle(page);

  const back = page.locator('[data-blog-back]');
  await back.scrollIntoViewIfNeeded();
  await back.click();
  await page.waitForLoadState('load');

  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const section = document.getElementById('blog');
          if (!section) return false;
          const rect = section.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0;
        }),
      { timeout: 20_000 },
    )
    .toBe(true);
});

test('el CTA de contacto aterriza en la seccion del formulario', async ({ page }) => {
  await openFirstArticle(page);

  const cta = page.locator('[data-blog-landing] a[href*="#contacto"]:visible').first();
  await cta.scrollIntoViewIfNeeded();
  await cta.click();
  await page.waitForLoadState('load');

  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const section = document.getElementById('contacto');
          const form = section?.querySelector('form');
          if (!section || !form) return null;
          const rect = section.getBoundingClientRect();
          return {
            sectionInView: rect.top < window.innerHeight && rect.bottom > 0,
            sectionTop: Math.round(rect.top),
            viewport: window.innerHeight,
          };
        }),
      { timeout: 20_000 },
    )
    .toMatchObject({ sectionInView: true });

  const landing = await page.evaluate(() => {
    const rect = document.getElementById('contacto')!.getBoundingClientRect();
    return { top: Math.round(rect.top), viewport: window.innerHeight };
  });

  expect(landing.top).toBeLessThanOrEqual(landing.viewport * 0.35);
});

test('las etiquetas del articulo usan la misma pildora que las tarjetas', async ({ page }) => {
  await page.goto('/en', { waitUntil: 'domcontentloaded' });
  const cardTag = page.locator('.blog-card__tag').first();
  await expect(cardTag).toBeVisible();
  const reference = await cardTag.evaluate((element) => {
    const styles = getComputedStyle(element);
    return {
      background: styles.backgroundColor,
      color: styles.color,
      radius: styles.borderTopLeftRadius,
      transform: styles.textTransform,
      spacing: styles.letterSpacing,
    };
  });

  await openFirstArticle(page);
  const articleTag = page.locator('[data-blog-tags] li').first();
  const count = await articleTag.count();
  test.skip(count === 0, 'este articulo no tiene etiquetas');

  const actual = await articleTag.evaluate((element) => {
    const styles = getComputedStyle(element);
    return {
      background: styles.backgroundColor,
      color: styles.color,
      radius: styles.borderTopLeftRadius,
      transform: styles.textTransform,
      spacing: styles.letterSpacing,
    };
  });

  expect(actual).toEqual(reference);
});

test('la portada no descarga la imagen original de WordPress', async ({ page }) => {
  await openFirstArticle(page);

  const cover = page.locator('[data-blog-cover] img');
  await expect(cover).toHaveAttribute('srcset', /\d+w/);
  await expect(cover).not.toHaveAttribute('fetchpriority', 'high');

  const used = await cover.evaluate((img: HTMLImageElement) => ({
    natural: img.naturalWidth,
    current: img.currentSrc,
  }));

  expect(used.natural).toBeLessThanOrEqual(1600);
});

test('el glow del cursor queda por detras del contenido', async ({ page }) => {
  await openFirstArticle(page);

  const stacking = await page.evaluate(() => {
    const landing = document.querySelector('[data-blog-landing]');
    const styles = landing ? getComputedStyle(landing) : null;
    const title = document.querySelector('[data-blog-title]');
    const box = title?.getBoundingClientRect();
    const hit = box
      ? document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      : null;
    return {
      position: styles?.position ?? '',
      zIndex: styles?.zIndex ?? '',
      topmostIsContent: hit ? Boolean(hit.closest('[data-blog-landing]')) : false,
    };
  });

  expect(stacking.position).toBe('relative');
  expect(Number(stacking.zIndex)).toBeGreaterThanOrEqual(1);
  expect(stacking.topmostIsContent).toBe(true);
});

test('el titulo resalta las ultimas palabras en azul hyper', async ({ page }) => {
  await openFirstArticle(page);

  const accent = page.locator('[data-blog-title-accent]');
  const count = await accent.count();
  test.skip(count === 0, 'el titulo es demasiado corto para resaltar palabras');

  await expect(page.locator('[data-blog-eyebrow]')).toHaveCount(0);
  await expect(accent).toHaveCSS('color', 'rgb(15, 63, 255)');
});

test('el indice lateral cabe en pantalla y deja alcanzable el CTA', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'el indice lateral es de escritorio');
  await openFirstArticle(page);

  const hasToc = await page.locator('[data-blog-landing][data-has-toc]').count();
  test.skip(hasToc === 0, 'este articulo no tiene encabezados suficientes');

  const metrics = await page.evaluate(() => {
    const inner = document.querySelector('[data-blog-aside-inner]');
    const list = document.querySelector('[data-blog-aside] [data-blog-toc-list]');
    const card = document.querySelector('[data-blog-aside] [data-blog-toc]');
    if (!inner || !list || !card) return null;
    const styles = getComputedStyle(card);
    return {
      innerHeight: Math.round(inner.getBoundingClientRect().height),
      viewport: window.innerHeight,
      thinScrollbar: getComputedStyle(list).scrollbarWidth,
      background: styles.backgroundColor,
      borderRadius: styles.borderTopLeftRadius,
      width: Math.round(card.getBoundingClientRect().width),
    };
  });

  expect(metrics).not.toBeNull();
  expect(metrics!.innerHeight).toBeLessThanOrEqual(metrics!.viewport);
  expect(metrics!.thinScrollbar).toBe('thin');
  expect(metrics!.background).toMatch(/rgba\([^)]*,\s*0?\.\d+\)/);
  expect(metrics!.borderRadius).not.toBe('0px');
  expect(metrics!.width).toBeGreaterThanOrEqual(340);

  const cta = page.locator('[data-blog-aside] a[href*="contacto"]');
  await expect(cta).toBeVisible();
  await expect(cta).toBeInViewport();
});

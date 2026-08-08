import { expect, type Page } from '@playwright/test';

export async function scrollWindowTo(page: Page, target: number, tolerance = 4) {
  await expect
    .poll(
      () =>
        page.evaluate(async (top) => {
          window.scrollTo(0, top);
          await new Promise((resolve) => requestAnimationFrame(resolve));
          const reachable = Math.min(
            top,
            document.documentElement.scrollHeight - window.innerHeight,
          );
          return Math.abs(window.scrollY - Math.max(0, reachable));
        }, target),
      { timeout: 15_000 },
    )
    .toBeLessThanOrEqual(tolerance);
}

export async function gotoReady(page: Page, path = '/en') {
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  const enterButton = page
    .getByRole('button', { name: /welcome|bienvenido|ready for|realidad|enter|entrar/i })
    .first();
  await enterButton.click({ timeout: 12_000 }).catch(() => {});
  await page
    .waitForFunction(() => document.documentElement.dataset.preloaderDone === 'true', {
      timeout: 15_000,
    })
    .catch(() => {});
  await page.evaluate(() => {
    document.body.style.overflow = '';
  });
  await page.waitForTimeout(600);
}

export async function scrollToCarousel(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
          const height = document.body.scrollHeight;
          for (let y = 0; y <= height; y += 400) {
            window.scrollTo(0, y);
            await sleep(40);
          }

          const viewport = document.querySelector('[data-products-viewport]');
          viewport?.scrollIntoView({ block: 'center' });
          await sleep(400);

          const rect = viewport?.getBoundingClientRect();
          return Boolean(
            rect && rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0,
          );
        }),
      { timeout: 45_000 },
    )
    .toBe(true);
  await page.waitForTimeout(700);
}

export async function revealAboutMobile(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const track = document.querySelector<HTMLElement>('[data-mobile-about-track]');
          if (!track) return false;

          const start = track.offsetTop;
          const end = start + track.offsetHeight - window.innerHeight;
          window.scrollTo(0, start + (end - start) * 0.72);
          await new Promise((resolve) => requestAnimationFrame(resolve));

          const items = Array.from(
            document.querySelectorAll<HTMLElement>('[data-intro-mobile] [data-about-icon-item]'),
          );
          if (!items.length) return false;

          return items.every((item) => {
            const rect = item.getBoundingClientRect();
            return rect.top >= 0 && rect.bottom <= window.innerHeight;
          });
        }),
      { timeout: 20_000 },
    )
    .toBe(true);
  await page.waitForTimeout(400);
}

const IGNORED_CONSOLE = [
  'react devtools',
  'three.clock',
  'three.timer',
  'asynchronous response',
  'message channel closed',
  'download the react',
];

export function isIgnorableConsoleError(text: string): boolean {
  const t = text.toLowerCase();
  return IGNORED_CONSOLE.some((frag) => t.includes(frag));
}

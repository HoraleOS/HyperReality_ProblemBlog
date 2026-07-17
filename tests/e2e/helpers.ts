import type { Page } from '@playwright/test';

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

export async function revealAboutMobile(page: Page) {
  await page.evaluate(async () => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const track = document.querySelector<HTMLElement>('[data-mobile-about-track]');
    if (!track) return;
    const start = track.offsetTop;
    const end = start + track.offsetHeight - window.innerHeight;
    for (let y = start; y <= end; y += 120) {
      window.scrollTo(0, y);
      await sleep(25);
    }
    window.scrollTo(0, start + (end - start) * 0.72);
  });
  await page.waitForTimeout(400);
}

const IGNORED_CONSOLE = [
  'react devtools',
  'three.clock',
  'three.timer',
  'asynchronous response',
  'message channel closed',
  'download the react',
  'getowner is not a function',
];

export function isIgnorableConsoleError(text: string): boolean {
  const t = text.toLowerCase();
  return IGNORED_CONSOLE.some((frag) => t.includes(frag));
}

import { chromium } from 'playwright';
const browser = await chromium.launch();
async function check(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4321/en', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.documentElement.dataset.preloaderDone === 'true', { timeout: 12000 }).catch(()=>{});
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const track = document.querySelector('[data-mobile-about-track]');
    const start = track.offsetTop, end = start + track.offsetHeight - window.innerHeight;
    for (let y = start; y <= end; y += 120) { window.scrollTo(0, y); await sleep(25); }
    window.scrollTo(0, end - 20);
  });
  await page.waitForTimeout(500);
  const info = await page.evaluate(() => {
    // force reveal + activate the LAST icon (widest label, at right edge)
    document.querySelectorAll('[data-intro-mobile] [data-about-icon-item]').forEach((el)=>{ el.style.opacity='1'; el.style.transform='none'; });
    const items = Array.from(document.querySelectorAll('[data-intro-mobile] [data-about-icon-item]'));
    items.forEach((i)=>i.classList.remove('is-active'));
    const last = items[items.length-1];
    last.classList.add('is-active');
    const label = last.querySelector('[data-about-icon-label]');
    const lr = label.getBoundingClientRect();
    return { vw: window.innerWidth, labelLeft: Math.round(lr.left), labelRight: Math.round(lr.right), labelTop: Math.round(lr.top), labelBottom: Math.round(lr.bottom), text: label.textContent };
  });
  console.log(`${w}x${h}`, JSON.stringify(info), '=> overflowsRight:', info.labelRight > info.vw, 'offLeft:', info.labelLeft < 0, 'clippedTop:', info.labelTop < 0);
  await ctx.close();
}
await check(375, 667);
await check(844, 390);
await browser.close();

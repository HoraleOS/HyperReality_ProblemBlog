import { chromium } from 'playwright';
const OUT = process.argv[2] || '.';
const browser = await chromium.launch();

async function newPage({ width, height, theme }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1' });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4321/en', { waitUntil: 'networkidle' });
  if (theme) await page.evaluate((t) => { document.documentElement.dataset.theme = t; localStorage.setItem('hr-theme', t); }, theme);
  await page.waitForFunction(() => document.documentElement.dataset.preloaderDone === 'true', { timeout: 12000 }).catch(()=>{});
  await page.evaluate(() => { document.body.style.overflow=''; });
  await page.waitForTimeout(1200);
  return { ctx, page };
}

// About: scroll through the about track so the reveal completes, then tap an icon
async function shotAbout(name, opts, tapIndex) {
  const { ctx, page } = await newPage(opts);
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const track = document.querySelector('[data-mobile-about-track]');
    if (!track) return;
    const start = track.offsetTop;
    const end = start + track.offsetHeight - window.innerHeight;
    for (let y = start; y <= end; y += 120) { window.scrollTo(0, y); await sleep(40); }
    // posición pinneada estable a mitad del recorrido (contenido centrado en viewport)
    window.scrollTo(0, start + (end - start) * 0.6);
  });
  await page.waitForTimeout(800);
  // forzar reveal completo para inspeccionar el layout final
  await page.evaluate(() => {
    document.querySelectorAll('[data-intro-mobile] [data-about-title],[data-intro-mobile] [data-about-p1],[data-intro-mobile] [data-about-p2],[data-intro-mobile] [data-about-icon-item]').forEach((el)=>{ el.style.opacity='1'; el.style.transform='none'; });
    const fig = document.querySelector('[data-mobile-about-fig]'); if (fig) fig.style.opacity='1';
  });
  await page.waitForTimeout(200);
  if (tapIndex != null) {
    await page.evaluate((idx) => {
      const items = Array.from(document.querySelectorAll('[data-intro-mobile] [data-about-icon-item]'));
      items.forEach((i)=>i.classList.remove('is-active'));
      if (items[idx]) items[idx].classList.add('is-active');
    }, tapIndex);
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: `${OUT}/${name}.png` });
  await ctx.close();
  console.log('saved', name);
}

async function shotProducts(name, opts) {
  const { ctx, page } = await newPage(opts);
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const h = document.body.scrollHeight;
    for (let y = 0; y <= h; y += 400) { window.scrollTo(0, y); await sleep(60); }
    const vp = document.querySelector('[data-products-viewport]');
    if (vp) vp.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  await ctx.close();
  console.log('saved', name);
}

await shotAbout('about-portrait-tap', { width: 375, height: 667, theme: 'dark' }, 3);
await shotAbout('about-landscape-tap', { width: 844, height: 390, theme: 'dark' }, 3);
await shotProducts('prod-dark', { width: 375, height: 667, theme: 'dark' });
await shotProducts('prod-light', { width: 375, height: 667, theme: 'light' });
await browser.close();

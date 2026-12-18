// Screenshots and checks for the quality pass: every page, phone (375) and desktop (1280), English and Arabic.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// Serves the repo on a local port, blocks every outside request (so dishes without a photo show the logo tile),
// logs console errors and horizontal overflow, checks that no ordering control, store link or ordering word exists, and writes full-page PNGs.
const { chromium } = require('playwright');
const { createServer } = require('http');
const { readFileSync, existsSync, mkdirSync } = require('fs');
const { join, extname } = require('path');

const root = join(__dirname, '..');
const out = process.argv[2] || join(root, '..', 'shots');
mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm' };
(async () => {
  const server = createServer((req, res) => {
    let file = join(root, decodeURIComponent(req.url.split('?')[0]));
    if (req.url.split('?')[0].endsWith('/')) file = join(file, 'index.html');
    if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }); res.end(readFileSync(file));
  }).listen(0);
  const port = server.address().port;
  const launch = existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
  const browser = await chromium.launch(launch);
  const pages = ['index.html', 'menu.html', 'branches.html', 'franchise.html', '404.html'];
  const sizes = { phone: { width: 375, height: 740 }, desktop: { width: 1280, height: 800 } };
  const problems = [];
  const innerWidthLess = (vp) => vp.width < 900;
  for (const l of ['en', 'ar']) {
    for (const [sz, vp] of Object.entries(sizes)) {
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: l === 'ar' ? 'ar-JO' : 'en-US', isMobile: sz === 'phone', hasTouch: sz === 'phone' });
      await ctx.addInitScript((lang) => { try { localStorage.setItem('mankal-lang', lang); } catch (e) {} }, l);
      await ctx.route(/^(?!http:\/\/localhost)/, (r) => r.abort());
      for (const p of pages) {
        const page = await ctx.newPage();
        const errors = [];
        page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
        page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
        await page.goto(`http://localhost:${port}/${p}`, { waitUntil: 'load' });
        await page.waitForTimeout(2600);
        const over = await page.evaluate(() => {
          const w = document.documentElement.clientWidth; const bad = [];
          document.querySelectorAll('body *').forEach((el) => { const r = el.getBoundingClientRect(); if (r.width > 0 && (r.right > w + 1 || r.left < -1) && getComputedStyle(el).position !== 'fixed') bad.push(el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ').slice(0, 2).join('.') : '') + ` ${Math.round(r.left)}..${Math.round(r.right)}`); });
          return { sw: document.documentElement.scrollWidth, w, bad: bad.slice(0, 8), text: document.body.innerText };
        });
        if (over.sw > over.w + 1) problems.push(`${l} ${sz} ${p}: page scrolls sideways (${over.sw} > ${over.w}) ${over.bad.join(' | ')}`);
        if (/undefined|NaN|\[object/.test(over.text)) problems.push(`${l} ${sz} ${p}: undefined/NaN in text`);
        // Showcase only (Saif, 10 and 16 Dec 2026): no ordering control, store link or ordering word on any page, visible or hidden.
        // ('just ask' for a spicy dish, بس اطلب, is about the dish in the restaurant and stays.)
        const shop = await page.evaluate(() => {
          const sel = '[data-add], [data-more], [data-less], [data-ctl], [data-mode], [data-branch], [data-pick], [data-plate], .stepper, .basket-btn, .bar-basket, #basket, #again, #menu-for, #order-card, .sufra-sum';
          const links = Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute('href')).filter((h) => /makane|talabat|careem|\/products\/|almankal\.com/i.test(h));
          const words = (document.body.innerText.match(/\b(basket|checkout|add to|order (online|now|again)|delivery|pickup|cart)\b|السلة|سلة|الدفع|توصيل|استلام|أضف|اطلب الآن|اطلب أونلاين/gi) || []);
          let stored = []; try { stored = Object.keys(localStorage).filter((k) => k !== 'mankal-lang'); } catch (e) {}
          return { els: document.querySelectorAll(sel).length, links, words, stored };
        });
        if (shop.els) problems.push(`${l} ${sz} ${p}: ${shop.els} ordering elements in the page`);
        if (shop.links.length) problems.push(`${l} ${sz} ${p}: store links ${shop.links.join(' ')}`);
        if (shop.words.length) problems.push(`${l} ${sz} ${p}: ordering words ${shop.words.join(', ')}`);
        if (shop.stored.length) problems.push(`${l} ${sz} ${p}: stores ${shop.stored.join(', ')}`);
        errors.forEach((e) => problems.push(`${l} ${sz} ${p}: ${e}`));
        if (p === 'index.html') await page.screenshot({ path: join(out, `hero-${l}-${sz}.png`) });
        if (p === 'index.html') {
          // Home: pick a category on the rail, then the call sheet.
          await page.evaluate(() => { document.querySelectorAll('.tab')[3].click(); });
          await page.waitForTimeout(400);
          await page.evaluate(() => document.querySelector('#menu').scrollIntoView());
          await page.waitForTimeout(400);
          await page.screenshot({ path: join(out, `menu-rail-${l}-${sz}.png`) });
          await page.evaluate(() => scrollTo(0, 0));
          const tabs = await page.evaluate(() => document.querySelectorAll('.tab').length);
          if (tabs < 5) problems.push(`${l} ${sz} index.html: only ${tabs} menu tabs`);
          await page.evaluate(() => document.querySelector('[data-call]').click()); await page.waitForTimeout(600);
          await page.screenshot({ path: join(out, `sheet-${l}-${sz}.png`) });
          await page.keyboard.press('Escape'); await page.waitForTimeout(500);
        }
        if (p === 'menu.html') {
          // Menu page: search narrows the list, clearing it brings every section back.
          const all = await page.evaluate(() => document.querySelectorAll('#cats .card').length);
          await page.fill('#q', 'tikka'); await page.waitForTimeout(500);
          const found = await page.evaluate(() => Array.from(document.querySelectorAll('#cats .card')).filter((c) => !c.hidden && c.offsetParent).length);
          if (!(found > 0 && found < all)) problems.push(`${l} ${sz} menu.html: search for tikka shows ${found} of ${all} dishes`);
          await page.screenshot({ path: join(out, `menu-search-${l}-${sz}.png`) });
          await page.fill('#q', ''); await page.waitForTimeout(500);
        }
        // A full-page capture never scrolls, so the chapters would stay unrevealed: show them as a visitor would see them.
        await page.evaluate(() => document.querySelectorAll('.ap, .rise, .fstep').forEach((el) => { el.style.transitionDelay = '0ms'; el.classList.add('in'); }));
        // Load every image now (lazy ones too), walk down the page for the sticky frames, then back to the top.
        await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }));
        await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete), null, { timeout: 8000 }).catch(() => {});
        await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
        await page.waitForTimeout(1200);
        await page.screenshot({ path: join(out, `${p.replace('.html', '')}-${l}-${sz}.png`), fullPage: true });
        await page.close();
      }
      await ctx.close();
    }
  }
  await browser.close(); server.close();
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();

// Screenshots and checks for the quality pass: every page, phone (375) and desktop (1280), English and Arabic.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// Serves the repo on a local port, blocks every outside request (so dishes without a photo show the logo tile),
// logs console errors and horizontal overflow, checks that no ordering control, store link or ordering word exists, walks the home page's
// charcoal scene (four beats) and kitchen reels, checks the melts and social links on every page, and writes full-page PNGs.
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
          // The hero film is the restaurant's whole reel, set to start again from the start when it ends, and it runs forward.
          const hf = await page.evaluate(async () => { const f = document.querySelector('#mankal-film'); const a = f.currentTime; await new Promise((r) => setTimeout(r, 600)); return { src: (f.currentSrc || '').split('/').pop(), dur: Math.round(f.duration || 0), loop: f.loop, muted: f.muted, a, b: f.currentTime }; });
          if (!/^hero-reel/.test(hf.src) || hf.dur < 15 || !hf.loop || !hf.muted || !(hf.b > hf.a)) problems.push(`${l} ${sz} index.html: hero film ${JSON.stringify(hf)}`);
        }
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
        if (p === 'index.html') {
          // Home, "Cooked over charcoal": the scroll walks through the four beats (coals, chicken, puri, sides). One capture per beat.
          const pin = await page.evaluate(() => { const f = document.querySelector('.fire'); return f && f.classList.contains('fx') ? f.classList.contains('scene') : null; });
          if (pin === null) problems.push(`${l} ${sz} index.html: the charcoal chapter did not start`);
          else {
            for (let k = 0; k < 4; k++) {
              if (pin) await page.evaluate((k) => { const t = document.querySelector('.fire-track'), st = document.querySelector('.fire-stage'), head = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--head'), 10) || 72, r = t.getBoundingClientRect(); scrollTo(0, scrollY + r.top - head + (r.height - st.offsetHeight) * (k + .5) / 4); }, k);
              else await page.evaluate((k) => { const b = document.querySelectorAll('.fire .truth')[k]; b.scrollIntoView({ block: 'center' }); b.click(); }, k);
              await page.waitForTimeout(900);
              const st = await page.evaluate(() => { const f = document.querySelector('.fire'); return { beat: f.dataset.beat, on: f.querySelectorAll('.fire-film video.on').length, cur: Array.from(f.querySelectorAll('.truth')).findIndex((b) => b.getAttribute('aria-current') === 'true'), lit: f.classList.contains('lit') }; });
              if (st.beat !== String(k) || st.on !== 1 || st.cur !== k || !st.lit) problems.push(`${l} ${sz} index.html: charcoal beat ${k + 1} shows ${JSON.stringify(st)}`);
              await page.screenshot({ path: join(out, `fire-${k + 1}-${l}-${sz}.png`) });
            }
          }
          // "From the kitchen": one reel in focus, Next moves the focus, the name and the count follow.
          await page.evaluate(() => document.querySelector('#kitchen').scrollIntoView()); await page.waitForTimeout(900);
          const k0 = await page.evaluate(() => ({ n: document.querySelectorAll('#reels .reel').length, on: Array.from(document.querySelectorAll('#reels .reel')).findIndex((r) => r.classList.contains('on')), now: document.querySelector('#reel-now').innerText.trim() }));
          await page.evaluate(() => document.querySelector('#reel-next').click()); await page.waitForTimeout(1100);
          const k1 = await page.evaluate(() => ({ on: Array.from(document.querySelectorAll('#reels .reel')).findIndex((r) => r.classList.contains('on')), ons: document.querySelectorAll('#reels .reel.on').length, now: document.querySelector('#reel-now').innerText.trim() }));
          if (k0.n < 2 || k0.on !== 0 || k1.on !== 1 || k1.ons !== 1 || !k1.now || k1.now === k0.now) problems.push(`${l} ${sz} index.html: kitchen reels ${JSON.stringify(k0)} then ${JSON.stringify(k1)}`);
          await page.screenshot({ path: join(out, `kitchen-${l}-${sz}.png`) });
          await page.evaluate(() => document.querySelector('#reel-prev').click()); await page.waitForTimeout(1100);
          // The franchise band's photo fills the band down to the footer (on a phone it once stopped short and left a grey strip).
          const band = await page.evaluate(() => { const b = document.querySelector('.band'), i = b && b.querySelector('.band-media img'); return b && i ? Math.round(b.getBoundingClientRect().bottom - i.getBoundingClientRect().bottom) : null; });
          if (band === null || band > 1) problems.push(`${l} ${sz} index.html: the band photo stops ${band}px above the band's foot`);
          await page.evaluate(() => scrollTo(0, 0));
        }
        // Every page: the ground changes through a melt, and every social link drawn is a full https address with a name.
        const fx = await page.evaluate(() => ({ melts: Array.from(document.querySelectorAll('.melt')).filter((m) => m.offsetHeight > 40 && m.children.length > 1).length, soc: Array.from(document.querySelectorAll('.socials a')).map((a) => ({ h: a.getAttribute('href') || '', t: (a.getAttribute('aria-label') || a.innerText || '').trim() })) }));
        if (!fx.melts) problems.push(`${l} ${sz} ${p}: no melt between grounds`);
        if (!fx.soc.length) problems.push(`${l} ${sz} ${p}: no social link drawn`);
        fx.soc.forEach((a) => { if (!/^https:\/\/[^\s]+$/.test(a.h) || !a.t) problems.push(`${l} ${sz} ${p}: social link ${JSON.stringify(a)}`); });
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
        // The pinned charcoal scene is laid out still (its four beats are captured above), the scroll-linked drift of the melts and the film rests at its end,
        // and the reel row does not glide while the capture resizes the window.
        await page.evaluate(() => {
          document.querySelectorAll('.ap, .rise, .fstep').forEach((el) => { el.style.transitionDelay = '0ms'; el.classList.add('in'); });
          const f = document.querySelector('.fire'); if (f) f.classList.remove('scene');
          const st = document.createElement('style'); st.textContent = '.melt i, .fire-film video { animation: none !important; } #reels { scroll-behavior: auto !important; } .reel, .reel-row { transition: none !important; }'; document.head.appendChild(st);
        });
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

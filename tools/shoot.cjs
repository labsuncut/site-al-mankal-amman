// Screenshots and checks for the quality pass: every page, phone (375) and desktop (1280), English and Arabic.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// Serves the repo on a local port, blocks every outside request (so dishes without a photo show the logo tile),
// logs console errors and horizontal overflow, checks that no ordering control, store link or ordering word exists, walks the home page's
// charcoal scene (four beats) and the reels (one stop per reel, each with its line), switches the language on the page and looks at the table again,
// checks the hero title (two lines that fit), the moving plates, the phone tab bar, every change of ground (it is there, and no line shows at its edges)
// and the social links on every page, and writes full-page PNGs.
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
  // A change of ground must not show a line: the rows of pixels just above and just below each edge of a melt, the ember bed and the photo band
  // are compared (average colour of the row). A step of more than 6 in any channel between two neighbouring rows is a visible line.
  async function seams(page, vp) {
    const n = await page.evaluate(() => { const els = Array.from(document.querySelectorAll('.melt, .embers, .band')).filter((e) => e.offsetHeight > 0); els.forEach((e, i) => { e.dataset.seam = i; }); return els.map((e) => e.className); });
    const bad = [];
    for (let i = 0; i < n.length; i++) {
      for (const edge of ['top', 'bottom']) {
        await page.evaluate(([i, edge, h]) => { const r = document.querySelector(`[data-seam="${i}"]`).getBoundingClientRect(); scrollTo(0, scrollY + (edge === 'top' ? r.top : r.bottom) - h / 2); }, [i, edge, vp.height]);
        await page.waitForTimeout(260);
        const y = await page.evaluate(([i, edge]) => { const r = document.querySelector(`[data-seam="${i}"]`).getBoundingClientRect(); return Math.round(edge === 'top' ? r.top : r.bottom); }, [i, edge]);
        if (y < 90 || y > vp.height - 90) continue; // the edge sits at the very top or foot of the page, behind the bar: nothing to compare
        const buf = await page.screenshot({ clip: { x: 0, y: y - 5, width: vp.width, height: 10 }, type: 'png' });
        const jump = await page.evaluate(async (b64) => {
          const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
          const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
          const d = x.getImageData(0, 0, im.width, im.height).data, rows = [];
          for (let r = 0; r < im.height; r++) { const s = [0, 0, 0]; let c = 0; for (let cx = 0; cx < im.width; cx += 4) { const k = (r * im.width + cx) * 4; s[0] += d[k]; s[1] += d[k + 1]; s[2] += d[k + 2]; c++; } rows.push(s.map((v) => v / c)); }
          let j = 0; for (let r = 1; r < rows.length; r++) for (let k = 0; k < 3; k++) j = Math.max(j, Math.abs(rows[r][k] - rows[r - 1][k]));
          return Math.round(j);
        }, buf.toString('base64'));
        if (jump > 6) bad.push(`${n[i]} ${edge} (step ${jump})`);
      }
    }
    await page.evaluate(() => scrollTo(0, 0));
    return bad;
  }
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
          // The hero title: two lines, each on one row and inside its column; the coal bar under it says how many years.
          const ht = await page.evaluate(() => { const h = document.querySelector('#hero-title'), box = h.parentElement.getBoundingClientRect(), ln = Array.from(h.querySelectorAll('.ln')); return { lines: ln.length, rows: ln.map((x) => x.getClientRects().length), fits: ln.every((x) => { const r = x.getBoundingClientRect(); return r.left >= box.left - 1 && r.right <= box.right + 1; }), still: document.querySelector('#still-on').innerText.trim() }; });
          if (ht.lines !== 2 || ht.rows.some((r) => r !== 1) || !ht.fits || !/\d|[٠-٩]/.test(ht.still)) problems.push(`${l} ${sz} index.html: hero title ${JSON.stringify(ht)}`);
        }
        if (p === 'index.html') {
          // "The whole table": three rows of plates. They show, they move by themselves (a row that scrolls would not), and they are still there after the language
          // is switched on the page, both when the table was already seen and when it is reached afterwards (it once came back empty in Arabic).
          const table = () => page.evaluate(async () => {
            const steps = Array.from(document.querySelectorAll('#sufra-steps .step'));
            const x0 = steps.map((s) => { const pl = s.querySelector('.plate'); return pl ? pl.getBoundingClientRect().left : 0; });
            await new Promise((r) => setTimeout(r, 700));
            return { lang: document.documentElement.lang, steps: steps.length, shown: steps.filter((s) => +getComputedStyle(s).opacity > .98 && s.querySelector('.step-name').innerText.trim()).length, plates: document.querySelectorAll('#sufra-steps .plate img').length, moved: steps.filter((s, i) => { const pl = s.querySelector('.plate'); return pl && Math.abs(pl.getBoundingClientRect().left - x0[i]) > 2; }).length };
          });
          const other = l === 'ar' ? 'en' : 'ar';
          await page.evaluate(() => document.querySelector('#lang').click()); await page.waitForTimeout(500);       // switched before the table was ever seen
          await page.evaluate(() => document.querySelector('.sufra').scrollIntoView()); await page.waitForTimeout(1200);
          await page.evaluate(() => document.querySelector('#sufra-steps .step:last-child').scrollIntoView({ block: 'center' })); await page.waitForTimeout(1200);
          const t1 = await table();
          await page.screenshot({ path: join(out, `table-switched-${l}-${sz}.png`) });
          await page.evaluate(() => document.querySelector('#lang').click()); await page.waitForTimeout(900);       // switched back while the table is on screen
          const t2 = await table();
          if (t1.lang !== other || t1.steps !== 3 || t1.shown !== 3 || t1.plates < 12 || t1.moved !== 3) problems.push(`${l} ${sz} index.html: the table after switching to ${other} ${JSON.stringify(t1)}`);
          if (t2.lang !== l || t2.steps !== 3 || t2.shown !== 3 || t2.plates < 12 || t2.moved !== 3) problems.push(`${l} ${sz} index.html: the table after switching back ${JSON.stringify(t2)}`);
          await page.screenshot({ path: join(out, `table-${l}-${sz}.png`) });
          await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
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
          // "From the kitchen": a deck of reels. Where the page pins, the scroll stops once on every reel: that reel is on top, its name and count show, and its line
          // about Al Mankal comes in. Next and Previous turn the deck too.
          const deck = () => page.evaluate(() => { const rs = Array.from(document.querySelectorAll('#reels .reel')), says = document.querySelector('#reel-says'); return { n: rs.length, on: rs.findIndex((r) => r.classList.contains('on')), ons: rs.filter((r) => r.classList.contains('on')).length, now: document.querySelector('#reel-now').innerText.trim(), told: says.classList.contains('told'), says: says.innerText.trim() }; });
          const scene = await page.evaluate(() => document.querySelector('.reels-sec').classList.contains('scene'));
          const seen = [];
          const nReels = await page.evaluate(() => document.querySelectorAll('#reels .reel').length);
          if (nReels < 2) problems.push(`${l} ${sz} index.html: only ${nReels} reels`);
          for (let k = 0; k < nReels; k++) {
            if (scene) await page.evaluate(([k, n]) => { const t = document.querySelector('.reels-track'), st = document.querySelector('.reels-stage'), head = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--head'), 10) || 72, r = t.getBoundingClientRect(); scrollTo(0, scrollY + r.top - head + (r.height - st.offsetHeight) * (k + .7) / n); }, [k, nReels]);
            else if (k) await page.evaluate(() => document.querySelector('#reel-next').click());
            else await page.evaluate(() => document.querySelector('#kitchen').scrollIntoView());
            await page.waitForTimeout(1000);
            const d = await deck();
            if (d.on !== k || d.ons !== 1 || !d.now || !d.told || !d.says || seen.includes(d.says)) problems.push(`${l} ${sz} index.html: reel ${k + 1} shows ${JSON.stringify(d)}`);
            seen.push(d.says);
            if (k === 1) await page.screenshot({ path: join(out, `kitchen-${l}-${sz}.png`) });
          }
          await page.evaluate(() => document.querySelector('#reel-prev').click()); await page.waitForTimeout(1500);
          const back = await deck();
          await page.evaluate(() => document.querySelector('#reel-next').click()); await page.waitForTimeout(1500);
          const fwd = await deck();
          if (back.on !== nReels - 2 || fwd.on !== nReels - 1) problems.push(`${l} ${sz} index.html: Previous and Next on the reels gave ${back.on + 1} then ${fwd.on + 1}`);
          // The franchise band's photo fills the band down to the footer (on a phone it once stopped short and left a grey strip).
          const band = await page.evaluate(() => { const b = document.querySelector('.band'), i = b && b.querySelector('.band-media img'); return b && i ? Math.round(b.getBoundingClientRect().bottom - i.getBoundingClientRect().bottom) : null; });
          if (band === null || band > 1) problems.push(`${l} ${sz} index.html: the band photo stops ${band}px above the band's foot`);
          await page.evaluate(() => scrollTo(0, 0));
        }
        // Every page: the ground changes through a melt, and every social link drawn is a full https address with a name.
        const fx = await page.evaluate(() => ({ melts: Array.from(document.querySelectorAll('.melt, .embers')).filter((m) => m.offsetHeight > 40).length, soc: Array.from(document.querySelectorAll('.socials a')).map((a) => ({ h: a.getAttribute('href') || '', t: (a.getAttribute('aria-label') || a.innerText || '').trim() })) }));
        if (!fx.melts) problems.push(`${l} ${sz} ${p}: no melt between grounds`);
        if (!fx.soc.length) problems.push(`${l} ${sz} ${p}: no social link drawn`);
        fx.soc.forEach((a) => { if (!/^https:\/\/[^\s]+$/.test(a.h) || !a.t) problems.push(`${l} ${sz} ${p}: social link ${JSON.stringify(a)}`); });
        (await seams(page, vp)).forEach((b) => problems.push(`${l} ${sz} ${p}: a line shows at ${b}`));
        if (sz === 'phone') {
          // Phones: the bar at the foot has the three pages and Call, each big enough for a thumb, and marks the page you are on.
          const bar = await page.evaluate(() => { const it = Array.from(document.querySelectorAll('.bar > a, .bar > button')); return { n: it.length, small: it.filter((x) => { const r = x.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).length, here: it.filter((x) => x.getAttribute('aria-current') === 'page').map((x) => x.getAttribute('href')), shown: getComputedStyle(document.querySelector('.bar')).display !== 'none' }; });
          const want = ['menu.html', 'branches.html', 'franchise.html'].includes(p) ? [p] : [];
          if (!bar.shown || bar.n !== 4 || bar.small || bar.here.join() !== want.join()) problems.push(`${l} ${sz} ${p}: the phone bar ${JSON.stringify(bar)}`);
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
        // The two pinned scenes (charcoal, reels) are laid out still (their stops are captured above) and the reels do not glide while the capture resizes the window.
        await page.evaluate(() => {
          document.querySelectorAll('.ap, .rise, .fstep').forEach((el) => { el.style.transitionDelay = '0ms'; el.classList.add('in'); });
          document.querySelectorAll('.fire, .reels-sec').forEach((f) => f.classList.remove('scene'));
          const st = document.createElement('style'); st.textContent = '.fire-film video { animation: none !important; } .reel, .reel-says { transition: none !important; }'; document.head.appendChild(st);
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

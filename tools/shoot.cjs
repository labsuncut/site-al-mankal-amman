// Screenshots and checks for the quality pass: every page, phone (375) and desktop (1280), English and Arabic.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// Serves the repo on a local port, blocks every outside request (so dishes without a photo show the logo tile),
// logs console errors and horizontal overflow, checks that no ordering control, store link or ordering word exists, walks the home page's
// charcoal scene (four beats), watches the Instagram feed strip (it moves by itself, stops on its button, a reel plays, every post has its link), switches the language
// on the page and looks at the table again, checks the hero title (two lines that fit), the moving plates, the hearth under the hero (the drawn coals are there and their heat moves),
// the Branches page (the one number, a row for each branch with its tour film, its own smaller map and its Directions button, the photo band as one unbroken ribbon with a fire line along each edge), the Franchising page (its film, one call to action,
// four figures that count up, two graphs, the three steps, the form on show), the foot of every page (a pin and a Directions button for each branch, and no map),
// the phone tab bar, every change of ground (it is there, and no line shows at its edges) and the social links on every page, and writes full-page PNGs.
// The enquiry form itself (mistakes, ticks, Send to Sent, a refusal, the WhatsApp route) has its own tool: tools/shoot-form.cjs.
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
  // A stylesheet with one closing brace too many silently loses the rule that follows it (on 19 December 2026 the Franchising page's three cards lost their grid that way).
  for (const f of ['assets/css/site.css', 'assets/css/polish.css', 'assets/css/enquiry.css', 'assets/css/tpl-base.css', 'assets/css/templates.css', 't2/t2.css', 't3/t3.css']) {
    const css = readFileSync(join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '');
    let depth = 0, low = false;
    for (const c of css) { if (c === '{') depth++; else if (c === '}') { depth--; if (depth < 0) { low = true; depth = 0; } } }
    if (low || depth !== 0) problems.push(`${f}: the braces do not balance (${low ? 'one closing brace too many' : depth + ' left open'})`);
  }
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
          // A film the phone stops by itself starts again (a founder, 20 December 2026: on the phone the reel "does play but not all the time").
          const back = await page.evaluate(async () => { const f = document.querySelector('#mankal-film'); if (f.paused) return null; f.pause(); await new Promise((r) => setTimeout(r, 1100)); return !f.paused; });
          if (back !== true) problems.push(`${l} ${sz} index.html: the hero film did not start again after a stop (${back})`);
          // The hero title: two lines, each on one row and inside its column; the line under it says how many years.
          const ht = await page.evaluate(() => { const h = document.querySelector('#hero-title'), box = h.parentElement.getBoundingClientRect(), ln = Array.from(h.querySelectorAll('.ln')); return { lines: ln.length, rows: ln.map((x) => x.getClientRects().length), fits: ln.every((x) => { const r = x.getBoundingClientRect(); return r.left >= box.left - 1 && r.right <= box.right + 1; }), still: document.querySelector('#still-on').innerText.trim() }; });
          if (ht.lines !== 2 || ht.rows.some((r) => r !== 1) || !ht.fits || !/\d|[٠-٩]/.test(ht.still)) problems.push(`${l} ${sz} index.html: hero title ${JSON.stringify(ht)}`);
          // The hearth under the hero: the bed of coals drawn by site.js (no photo). It is drawn (the canvas is shown and holds lumps), it does not rest while on screen,
          // and looked at twice, a little apart, its heat has moved.
          await page.evaluate(() => document.querySelector('#embers').scrollIntoView({ block: 'center' }));
          await page.waitForFunction(() => document.querySelector('#embers').classList.contains('drawn'), null, { timeout: 8000 }).catch(() => {});
          await page.waitForTimeout(400);
          const hearth = () => page.evaluate(() => { const e = document.querySelector('#embers'), c = e.querySelector('canvas'); let sum = 0; if (c && c.width) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 101) sum += d[i]; }
            return { drawn: e.classList.contains('drawn'), coals: +(e.dataset.coals || 0), shown: c ? +getComputedStyle(c).opacity : 0, rest: e.classList.contains('rest'), photo: !!e.querySelector('.bed b'), sum }; });
          const h1 = await hearth(); await page.waitForTimeout(900); const h2 = await hearth();
          if (!h1.drawn || h1.coals < 20 || h1.shown < .99 || h1.rest || h1.photo || h1.sum === h2.sum) problems.push(`${l} ${sz} index.html: the hearth ${JSON.stringify(h1)} then ${h2.sum}`);
          await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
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
          // The feed: Al Mankal's Instagram posts and reels in one strip. It is there (posts with their links, reels), it moves by itself, its button stops it and starts it again,
          // and a reel that is on screen plays without sound. With Reduce Motion on it would be a plain row (not tested here).
          await page.evaluate(() => document.querySelector('#kitchen').scrollIntoView({ block: 'center' })); await page.waitForTimeout(1300);
          const strip = (sel) => page.evaluate(async (sel) => {
            const el = document.querySelector(sel), tiles = Array.from(el.querySelectorAll('.tile:not([data-copy])')), first = tiles[0];
            const x0 = first.getBoundingClientRect().left; await new Promise((r) => setTimeout(r, 800));
            return { tiles: tiles.length, posts: tiles.filter((t) => t.matches('a.post') && /^https:\/\/www\.instagram\.com\/p\/[\w-]+\/$/.test(t.getAttribute('href')) && t.getAttribute('aria-label')).length, reels: tiles.filter((t) => t.matches('.reel')).length,
              moved: Math.round(Math.abs(first.getBoundingClientRect().left - x0)), on: el.classList.contains('on'), h: Math.round(first.getBoundingClientRect().height), label: el.getAttribute('aria-label') || '' };
          }, sel);
          const f1 = await strip('#feed');
          if (f1.tiles < 10 || f1.posts < 8 || f1.reels < 2 || !f1.on || f1.moved < 4 || f1.h < 200 || !f1.label) problems.push(`${l} ${sz} index.html: the feed strip ${JSON.stringify(f1)}`);
          await page.screenshot({ path: join(out, `kitchen-${l}-${sz}.png`) });
          const playing = await page.evaluate(async () => { const vs = Array.from(document.querySelectorAll('#feed .tile.reel video')); await new Promise((r) => setTimeout(r, 1600)); return vs.filter((v) => !v.paused && v.muted && v.currentTime > 0).length; });
          if (playing < 1) problems.push(`${l} ${sz} index.html: no reel in the feed is playing`);
          await page.evaluate(() => document.querySelector('[data-strip="feed"]').click()); await page.waitForTimeout(900);
          const f2 = await strip('#feed');
          const pressed = await page.evaluate(() => document.querySelector('[data-strip="feed"]').getAttribute('aria-pressed'));
          if (f2.moved > 1 || pressed !== 'true') problems.push(`${l} ${sz} index.html: the feed did not stop on its button (moved ${f2.moved}px, pressed ${pressed})`);
          await page.evaluate(() => document.querySelector('[data-strip="feed"]').click()); await page.waitForTimeout(1200);
          const f3 = await strip('#feed');
          if (f3.moved < 4) problems.push(`${l} ${sz} index.html: the feed did not start again (moved ${f3.moved}px)`);
          // What guests say: with reviews in REVIEWS (content.js) the part shows one slip for each, word for word with the guest's name and stars, nothing cut off, and the
          // slips pass by themselves; with no reviews the part stays hidden.
          await page.mouse.move(2, 2);
          const sy = await page.evaluate(async () => {
            const el = document.querySelector('#reviews'), box = el && el.closest('[data-strip-box]'), list = typeof REVIEWS !== 'undefined' && Array.isArray(REVIEWS) ? REVIEWS.filter((r) => r && r.text && r.name) : [];
            if (!el || !box) return { missing: true };
            if (!list.length) return { want: 0, hidden: box.hidden };
            box.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 900));
            const slips = Array.from(el.querySelectorAll('.say:not([data-copy])')), x0 = slips.length ? slips[0].getBoundingClientRect().left : 0; await new Promise((r) => setTimeout(r, 900));
            return { want: list.length, hidden: box.hidden, slips: slips.length,
              said: slips.filter((x, i) => list[i] && x.querySelector('blockquote p').textContent === list[i].text + (list[i].more ? '\u00A0\u2026' : '') && x.querySelector('figcaption b').textContent === list[i].name && x.querySelectorAll('.say-stars svg').length === Math.max(1, Math.min(5, Math.round(+list[i].stars || 5)))).length,
              cut: slips.filter((x) => { const q = x.querySelector('blockquote'), s = x.querySelector('.slip').getBoundingClientRect(), b = q.getBoundingClientRect(); return q.scrollHeight > q.clientHeight + 1 || q.scrollWidth > q.clientWidth + 1 || b.bottom > s.bottom + 1 || b.right > s.right + 1 || b.left < s.left - 1; }).length,
              moved: slips.length ? Math.round(Math.abs(slips[0].getBoundingClientRect().left - x0)) : 0, over: document.documentElement.scrollWidth - innerWidth };
          });
          if (sy.missing || (sy.want ? sy.hidden || sy.slips !== sy.want || sy.said !== sy.want || sy.cut || sy.moved < 4 || sy.over > 0 : !sy.hidden)) problems.push(`${l} ${sz} index.html: the reviews ${JSON.stringify(sy)}`);
          if (sy.want) await page.screenshot({ path: join(out, `says-${l}-${sz}.png`) });
          // The reviews stand right under the whole table, whose last row is "Salads and sides" (a founder, 20 December 2026), and before the charcoal scene.
          const sayAt = await page.evaluate(() => { const s = document.querySelector('#says'), a = s && s.previousElementSibling, f = document.querySelector('#fire'); return { after: a ? a.id : '', beforeFire: !!(s && f && (s.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING)) }; });
          if (sayAt.after !== 'sufra' || !sayAt.beforeFire) problems.push(`${l} ${sz} index.html: the reviews do not stand right under the whole table ${JSON.stringify(sayAt)}`);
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
        // The foot of every page: a small map for each branch (fetched when the foot comes near the screen), a way to open the branch in Google Maps on touch screens,
        // and a Directions button. No map box anywhere on the page is left without an address to load.
        await page.evaluate(() => document.querySelector('footer.foot').scrollIntoView({ block: 'end' })); await page.waitForTimeout(900);
        const ftm = await page.evaluate(() => ({ spots: Array.from(document.querySelectorAll('footer.foot .ft-br')).map((b) => { const w = b.querySelector('a.ft-where'), g = b.querySelector('a.btn'); return { where: w ? w.getAttribute('href') || '' : '', pin: !!(w && w.querySelector('.ft-pin svg')), name: w ? w.innerText.trim().length > 3 : false, tall: w ? Math.round(w.getBoundingClientRect().height) : 0, go: g ? g.getAttribute('href') || '' : '', word: g ? g.innerText.trim().length > 0 : false }; }), maps: document.querySelectorAll('footer.foot iframe, footer.foot .ft-map').length, empty: Array.from(document.querySelectorAll('iframe')).filter((f) => !f.getAttribute('src') && !f.dataset.src).length }));
        if (ftm.spots.length !== 2 || ftm.maps || ftm.empty) problems.push(`${l} ${sz} ${p}: the foot has ${ftm.spots.length} branches and ${ftm.maps} maps (it should carry none), and ${ftm.empty} map boxes have no address`);
        ftm.spots.forEach((m, i) => { if (!/^branches\.html#(gardens|sweifieh)$/.test(m.where) || !m.pin || !m.name || m.tall < 48 || !/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=[^&]+&destination_place_id=[\w-]+$/.test(m.go) || !m.word) problems.push(`${l} ${sz} ${p}: foot branch ${i + 1} ${JSON.stringify(m)}`); });
        await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200);
        (await seams(page, vp)).forEach((b) => problems.push(`${l} ${sz} ${p}: a line shows at ${b}`));
        if (sz === 'phone') {
          // Phones: the bar at the foot has the three pages and Call, each big enough for a thumb, and marks the page you are on.
          const bar = await page.evaluate(() => { const it = Array.from(document.querySelectorAll('.bar > a, .bar > button')); return { n: it.length, small: it.filter((x) => { const r = x.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).length, here: it.filter((x) => x.getAttribute('aria-current') === 'page').map((x) => x.getAttribute('href')), shown: getComputedStyle(document.querySelector('.bar')).display !== 'none' }; });
          const want = ['menu.html', 'branches.html', 'franchise.html'].includes(p) ? [p] : [];
          if (!bar.shown || bar.n !== 4 || bar.small || bar.here.join() !== want.join()) problems.push(`${l} ${sz} ${p}: the phone bar ${JSON.stringify(bar)}`);
          // ...and it is pinned to the window: its foot is the window's foot before and after a scroll (it was an ordinary block at the end of the page from 19 to
          // 21 December 2026, and nothing here saw it).
          for (const y of [0, 700]) {
            await page.evaluate((yy) => scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(700);
            const pin = await page.evaluate(() => { const b = document.querySelector('.bar'), r = b.getBoundingClientRect(); return { pos: getComputedStyle(b).position, foot: Math.round(r.bottom), win: innerHeight, h: Math.round(r.height) }; });
            if (pin.pos !== 'fixed' || Math.abs(pin.foot - pin.win) > 1 || pin.h < 50) problems.push(`${l} ${sz} ${p}: the phone bar is not pinned to the window at scroll ${y} ${JSON.stringify(pin)}`);
          }
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(200);
        }
        if (p === 'branches.html') {
          // Branches: the one number dials; each branch is a row that carries its own map, its name in large type and a Directions button that opens a route;
          // on touch screens a layer over each map opens the branch in Google Maps (so a thumb scrolling past is never caught inside a map); and the photo strip moves.
          await page.evaluate(() => document.querySelector('#sweifieh').scrollIntoView({ block: 'center' })); await page.waitForTimeout(900);
          const b0 = await page.evaluate(() => ({ tel: (document.querySelector('.find .big-num') || {}).href || '', go: Array.from(document.querySelectorAll('.place .go')).map((a) => a.getAttribute('href')), words: Array.from(document.querySelectorAll('.place .go')).filter((a) => a.innerText.trim()).length,
            places: document.querySelectorAll('.place').length, name: Math.round(parseFloat(getComputedStyle(document.querySelector('.place h2')).fontSize)), num: Math.round(parseFloat(getComputedStyle(document.querySelector('.find .big-num b')).fontSize)),
            maps: Array.from(document.querySelectorAll('.place')).map((pl) => { const f = pl.querySelector('.place-map iframe'), t = pl.querySelector('.place-map .map-tap'), r = f ? f.getBoundingClientRect() : { width: 0, height: 0 }; return { k: pl.id, src: f ? f.getAttribute('src') || '' : '', title: f ? f.getAttribute('title') || '' : '', w: Math.round(r.width), h: Math.round(r.height), tap: t ? t.getAttribute('href') || '' : '', named: t ? (t.getAttribute('aria-label') || '').trim().length > 0 : false, layer: t ? getComputedStyle(t).display !== 'none' : false }; }) }));
          if (b0.tel !== 'tel:+96265540555' || b0.places !== 2 || b0.go.length !== 2 || b0.words !== 2 || b0.go[0] === b0.go[1] || !b0.go.every((h) => /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=[^&]+&destination_place_id=[\w-]+$/.test(h)) || b0.name < 26 || b0.num < 38 || b0.maps.length !== 2) problems.push(`${l} ${sz} branches.html: the first view ${JSON.stringify(b0)}`);
          // Each branch row carries its own tour film, larger than its map (a founder, 19 December 2026: "make the location a bit smaller compared with the reel").
          const tours = await page.evaluate(() => Array.from(document.querySelectorAll('.place')).map((c) => { const v = c.querySelector('.place-tour video'), r = v ? v.getBoundingClientRect() : null; return { id: c.id, src: v ? v.dataset.src || v.src : '', w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0 }; }));
          if (tours.length !== 2 || tours[0].id !== 'gardens' || !/reel-8\.mp4$/.test(tours[0].src) || !/reel-4\.mp4$/.test(tours[1].src) || tours.some((x) => x.w < 140 || x.h < 250)) problems.push(`${l} ${sz} branches.html: the tours ${JSON.stringify(tours)}`);
          // Each map asks Google for the branch's own listing by its id (22 December 2026: a search for the street's words showed an empty map), and so does its tap layer.
          b0.maps.forEach((m) => { if (!/^https:\/\/www\.google\.com\/maps\?cid=\d+&output=embed$/.test(m.src) || !m.title || m.w < (sz === 'phone' ? 140 : 240) || m.h < 150 || !/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=[^&]+&query_place_id=[\w-]+$/.test(m.tap) || !m.named || m.layer !== (sz === 'phone')) problems.push(`${l} ${sz} branches.html: the map of ${m.k} ${JSON.stringify(m)}`); });
          await page.screenshot({ path: join(out, `branches-first-${l}-${sz}.png`) });
          await page.evaluate(() => document.querySelector('#inside').scrollIntoView({ block: 'center' })); await page.waitForTimeout(1200);
          // "Inside Al Mankal": one joined band (no gaps, square corners) of nine photos; it moves, and the picture nearest the middle of the window stands a little larger than the rest.
          // The two tours are not in it on this page: each is in its branch's row.
          const ins = await page.evaluate(async () => { const el = document.querySelector('#inside'), first = el.querySelector('.tile'); const x0 = first.getBoundingClientRect().left; await new Promise((r) => setTimeout(r, 800)); const zs = Array.from(el.querySelectorAll('.tile img, .tile video')).map((m) => { const t = getComputedStyle(m).transform; return t && t !== 'none' ? +t.slice(7).split(',')[0] : 1; }); return { tiles: el.querySelectorAll('.tile:not([data-copy])').length, films: Array.from(el.querySelectorAll('.tile:not([data-copy]) video')).map((v) => (v.dataset.src || '').replace(/^.*\//, '')), joined: el.classList.contains('joined'), gap: getComputedStyle(el.querySelector('.strip-row')).columnGap, round: getComputedStyle(first).borderTopLeftRadius, tall: Math.round(first.getBoundingClientRect().height), big: Math.max.apply(null, zs), small: Math.min.apply(null, zs), moved: Math.round(Math.abs(first.getBoundingClientRect().left - x0)), shown: !el.closest('[data-strip-box]').hidden }; });
          if (ins.tiles !== 9 || ins.films.length !== 0 || !ins.joined || parseFloat(ins.gap) !== 0 || parseFloat(ins.round) !== 0 || ins.tall < 250 || !(ins.big > 1.04) || !(ins.small < 1.03) || ins.moved < 3 || !ins.shown) problems.push(`${l} ${sz} branches.html: the photo band ${JSON.stringify(ins)}`);
          // The fire line along each edge of the band (a founder, 20 December 2026: "make this line like the coal line u had that was orignially under the title"): two
          // lines, each drawn from end to end once the band is on screen, each on its edge of the photos, thin, its ember at rest, and nothing sticking out of the page sideways.
          await page.waitForTimeout(4200);
          const fl = await page.evaluate((box) => { const s = document.querySelector('#inside').getBoundingClientRect(); return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, lines: Array.from(document.querySelectorAll(box + ' .emberline')).map((ln, i) => { const r = ln.querySelector('.bed').getBoundingClientRect(), tip = getComputedStyle(ln.querySelector('.tip')).transform; return { lit: !ln.classList.contains('wait'), full: Math.round(r.width) >= Math.round(s.width) - 1, off: Math.round(Math.abs(r.top + r.height / 2 - (i ? s.bottom : s.top))), h: Math.round(r.height), tip: tip === 'none' || tip === 'matrix(1, 0, 0, 1, 0, 0)' }; }) }; }, '.find-inside');
          if (fl.over > 0 || fl.lines.length !== 2 || fl.lines.some((x) => !x.lit || !x.full || x.off > 2 || x.h < 4 || x.h > 8 || !x.tip)) problems.push(`${l} ${sz} branches.html: the fire lines ${JSON.stringify(fl)}`);
          // The tours in the branch rows (Gardens first, then Sweifieh): each with its first picture, its "Tour" tag, a play button and a sound button; a film plays
          // without sound once most of it is on screen.
          await page.evaluate(() => document.querySelector('.place-tour').scrollIntoView({ block: 'center' })); await page.waitForTimeout(1800);
          const tour = await page.evaluate(() => Array.from(document.querySelectorAll('.place .place-tour')).map((f) => { const v = f.querySelector('video'); return { src: (v.dataset.src || '').replace(/^.*\//, ''), poster: /reel-\d\.webp$/.test(v.getAttribute('poster') || ''), chip: !!f.querySelector('.tour-chip'), play: !!f.querySelector('.reel-play'), sound: !!f.querySelector('.reel-sound'), muted: v.muted, on: !v.paused, tall: Math.round(f.getBoundingClientRect().height) }; }));
          if (tour.length !== 2 || tour.map((x) => x.src).join() !== 'reel-8.mp4,reel-4.mp4' || tour.some((x) => !x.poster || !x.chip || !x.play || !x.sound || !x.muted || x.tall < 250) || !tour.some((x) => x.on)) problems.push(`${l} ${sz} branches.html: the tours ${JSON.stringify(tour)}`);
          await page.evaluate(() => scrollTo(0, 0));
        }
        if (p === 'franchise.html') {
          // Franchising: one call to action at the top that leads to the form, the phone number beside it, the opening film (Al Mankal's own, without sound), four figures that count up to
          // the facts once they are on screen, two graphs (the years from 1985 to this one; each branch's Google rating as five stars, lit as far as the rating in content.js), three steps, and the form on show.
          await page.evaluate(() => document.querySelector('.facts').scrollIntoView({ block: 'center' })); await page.waitForTimeout(2300);
          await page.evaluate(() => document.querySelector('[data-rated]').scrollIntoView({ block: 'center' })); await page.waitForTimeout(2300);
          const fr = await page.evaluate(() => { const hero = document.querySelector('main section'), cta = hero ? Array.from(hero.querySelectorAll('a.btn')) : [], lat = (x) => +String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)), v = hero ? hero.querySelector('video.fr-film') : null; return { cta: cta.map((a) => a.getAttribute('href')), tel: hero ? Array.from(hero.querySelectorAll('a[href^="tel:"]')).map((a) => a.getAttribute('href')) : [], film: v ? { poster: /shop\.webp$/.test(v.getAttribute('poster') || ''), src: (v.currentSrc || v.src || '').replace(/^.*\//, ''), muted: v.muted, loop: v.loop, tall: Math.round(v.getBoundingClientRect().height) } : null, figs: Array.from(document.querySelectorAll('.facts .fact-n')).map((x) => [lat((x.querySelector('.fig-v') || x).textContent), lat((x.querySelector('.fig-sr') || x).textContent)]), menu: [MENU.reduce((n, c) => n + c.items.length, 0), MENU.length], rated: Array.from(document.querySelectorAll('[data-rated] .rt')).map((b, i) => ({ k: b.querySelector('.rt-k').textContent.trim().length > 1, v: +b.querySelector('.rt-v').textContent.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660).replace('٫', '.'), want: RATED.branches[i].stars, lit: +Array.from(b.querySelectorAll('.st-on')).reduce((n, s) => n + s.getBoundingClientRect().width / s.parentNode.getBoundingClientRect().width, 0).toFixed(2), seen: Array.from(b.querySelectorAll('.st-on')).every((s) => getComputedStyle(s).opacity === '1'), say: (b.querySelector('.rt-stars').getAttribute('aria-label') || '').length > 3, n: b.querySelector('.rt-n').textContent.trim().length > 3 })), drawn: !!document.querySelector('[data-rated].drawn'), years: Array.from(document.querySelectorAll('[data-since] .since-ticks li')).map((x) => lat(x.textContent)), ran: !!document.querySelector('[data-since].drawn'), hidden: document.querySelectorAll('.graph[hidden]').length, steps: document.querySelectorAll('.steps li').length, form: (() => { const f = document.querySelector('#enq'); return !!f && !f.hidden && f.getBoundingClientRect().height > 300; })(), box: !!document.querySelector('#enquire'), panel: getComputedStyle(document.querySelector('#enquire')).backgroundColor }; });
          const yrs = new Date().getFullYear() - 1985, sum = fr.menu[0];
          if (fr.cta.join() !== '#enquire' || fr.tel.join() !== 'tel:+96265540555' || !fr.film || !fr.film.poster || !/^shop(-sm)?\.(mp4|webm)$/.test(fr.film.src) || !fr.film.muted || !fr.film.loop || fr.film.tall < 200 || fr.figs.length !== 4 || fr.figs.some((x) => !(x[0] > 0) || x[0] !== x[1]) || fr.figs[0][0] !== yrs || fr.figs[1][0] !== 2 || fr.figs[2][0] !== sum || fr.figs[3][0] !== fr.menu[1] || fr.menu[1] !== 9 || fr.rated.length !== 2 || fr.rated.some((b) => !b.k || b.v !== b.want || Math.abs(b.lit - b.want) > .06 || !b.seen || !b.say || !b.n) || !fr.drawn || fr.years[0] !== 1985 || fr.years[fr.years.length - 1] !== 1985 + yrs || !fr.ran || fr.hidden || fr.panel !== 'rgb(245, 197, 24)' || fr.steps !== 3 || !fr.form || !fr.box) problems.push(`${l} ${sz} franchise.html: the page ${JSON.stringify(fr)}`);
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
        // The small details (assets/js/polish.js). The gliding highlight sits exactly on the chosen tab. On a laptop the top bar's Call shows only while no other
        // Call button or phone number is on screen, and stands clear of the name and the links; on a phone it is not drawn (the bottom bar has Call).
        await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(700);
        {
          const gl = await page.evaluate(() => {
            const ON = '[aria-selected="true"], [aria-current="true"], [aria-pressed="true"], .on', off = [];
            const rows = Array.from(document.querySelectorAll('.gl'));
            rows.forEach((row) => {
              const g = row.querySelector(':scope > .glider'), el = Array.from(row.children).find((x) => x !== g && x.matches(ON) && x.offsetParent !== null);
              if (!g) { off.push((row.id || row.className) + ' has no shape'); return; }
              if (!el) return;
              const r = el.getBoundingClientRect(), pill = g.classList.contains('g-pill'), a = (pill ? g.children[0] : g).getBoundingClientRect(), z = (pill ? g.children[2] : g).getBoundingClientRect();
              const d = g.classList.contains('g-line') ? Math.max(r.left - a.left, z.right - r.right, r.top - a.top, z.bottom - r.bottom, 12 - (z.right - a.left)) : Math.max(Math.abs(a.left - r.left), Math.abs(z.right - r.right), Math.abs(a.top - r.top), Math.abs(z.bottom - r.bottom));
              if (!g.classList.contains('is') || d > 1.5) off.push((row.id || row.className.replace(/\s*gl\b/, '')) + ' is ' + d.toFixed(1) + 'px off its chosen item');
            });
            return { rows: rows.length, off };
          });
          if (['index.html', 'menu.html'].includes(p) && !gl.rows) problems.push(`${l} ${sz} ${p}: the gliding highlight did not start`);
          gl.off.forEach((m) => problems.push(`${l} ${sz} ${p}: the highlight of ${m}`));
          const hc = await page.evaluate(() => {
            const h = document.querySelector('.head-call'); if (!h) return null;
            const cs = getComputedStyle(h), rtl = document.documentElement.dir === 'rtl', r = h.getBoundingClientRect(), nav = document.querySelector('.head-nav').getBoundingClientRect();
            const ext = (e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
            const words = [ext(document.querySelector('.head .brand b')), ext(document.querySelector('.head .brand small'))];
            const nameEnd = rtl ? Math.min(words[0].left, words[1].left) : Math.max(words[0].right, words[1].right);
            const others = Array.from(document.querySelectorAll('[data-call], a[href^="tel:"]')).filter((e) => e !== h && !e.closest('.bar, .sheet, .head')).filter((e) => { const q = e.getBoundingClientRect(); const mid = (q.top + q.bottom) / 2; return q.height > 0 && mid > 90 && mid < innerHeight; }).length;
            return { drawn: cs.display !== 'none', shown: cs.visibility === 'visible' && +cs.opacity > .9, others, name: Math.round(rtl ? nameEnd - r.right : r.left - nameEnd), links: Math.round(rtl ? r.left - nav.right : nav.left - r.right), named: (h.getAttribute('aria-label') || '').trim().length > 0 };
          });
          if (!hc) problems.push(`${l} ${sz} ${p}: no Call in the top bar's markup`);
          else if (sz === 'phone') { if (hc.drawn) problems.push(`${l} ${sz} ${p}: the top bar's Call is drawn on a phone`); }
          else if (!hc.drawn || !hc.named || hc.shown !== (hc.others === 0) || (hc.shown && (hc.name < 8 || hc.links < 6))) problems.push(`${l} ${sz} ${p}: the top bar's Call ${JSON.stringify(hc)}`);
        }
        // A full-page capture never scrolls, so the chapters would stay unrevealed: show them as a visitor would see them.
        // The pinned charcoal scene is laid out still (its stops are captured above).
        await page.evaluate(() => {
          document.querySelectorAll('.ap, .rise, .fstep').forEach((el) => { el.style.transitionDelay = '0ms'; el.classList.add('in'); });
          document.querySelectorAll('.fire').forEach((f) => f.classList.remove('scene'));
          const st = document.createElement('style'); st.textContent = '.fire-film video { animation: none !important; }'; document.head.appendChild(st);
        });
        // Load every image now (lazy ones too), walk down the page for the sticky frames, then back to the top.
        await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }));
        await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete), null, { timeout: 8000 }).catch(() => {});
        await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
        await page.waitForTimeout(1200);
        // No picture is left waiting behind its sweep once every picture has arrived.
        const waiting = await page.evaluate(() => document.querySelectorAll('.ld, img.ld-w').length);
        if (waiting) problems.push(`${l} ${sz} ${p}: ${waiting} pictures are still held back behind their sweep`);
        await page.screenshot({ path: join(out, `${p.replace('.html', '')}-${l}-${sz}.png`), fullPage: true });
        await page.close();
      }
      await ctx.close();
    }
  }
  await browser.close(); server.close();
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();

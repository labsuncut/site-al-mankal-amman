// Screenshots and checks for templates 2 and 3 and the page that compares the three (template 1 is checked by tools/shoot.cjs).
//   NODE_PATH=$(npm root -g) node tools/shoot-templates.cjs [outdir]
// Serves the repo on a local port, blocks every outside request (maps and store photos stay empty), and for every page, phone (375) and
// laptop (1280), English and Arabic: logs console errors, sideways overflow, empty or broken words, broken local images and dead local links,
// checks noindex, the phone number, that nothing takes an order, that each menu page holds every dish, then presses what can be pressed.
// Template 2 (the counter): the stage that holds one picture for the part being read, the menu eased into with its signature counter after its sections, the Instagram strip that moves by itself,
// the two branches with Directions (each a row with its own tour film and its own smaller map, the two rows mirrored; template 2 on a laptop plays the tour on its stage),
// the large picture a phone opens, the search, the call sheet, and the Franchising page (a call to action, four figures that count up, two graphs, three steps, the form on show).
// Template 3 (the chapters; the one Al Mankal chose on 21 December 2026, as Basha Kishtaini's notes of 23 December 2026 left it): the introduction with the restaurant's film
// across the whole screen and its two buttons (the menu, the branches), the mankal at its foot, the menu printed on one sheet with every dish, the signature dishes that
// turn by themselves beside it (they stop under the mouse and with their button), the reviews that pass by, the four charcoal films in one scene (one at a time), the reels
// from Instagram (one plays at a time), the two branches, the story (the year is never shown as another), franchising (four figures that count up, the line of years, the
// three steps, the form), the panel down the side (one style, six names, Instagram alone), and that a press on a name lands on its chapter while nothing else moves the
// page; and on the menu page every dish with its words in full, the dish sheet, the section names that lead to their section, the search (which forgives spelling), the
// call sheet.
// Both: the socials at the top (Instagram among them), the branded foot with the number, both branches each with a pin and Directions (no map in the foot), and on a phone
// the introduction's buttons above the bottom bar (also on a short screen, 667 high). It writes full-page JPEGs.
// PAGES=t3/index.html,t3/menu.html limits a run to those pages (for work in progress; a run for a pull request checks every page).
// The enquiry form itself (mistakes, ticks, Send to Sent, a refusal, the WhatsApp route) has its own tool: tools/shoot-form.cjs.
const { chromium } = require('playwright');
const { createServer } = require('http');
const { readFileSync, existsSync, mkdirSync } = require('fs');
const { join, extname } = require('path');

const root = join(__dirname, '..');
const out = process.argv[2] || join(root, '..', 'shots-templates');
mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const TEL = 'tel:+96265540555';
const DISHES = 53;
// The feed's tiles, counted from FEED in content.js, so adding posts or reels never needs this file changed.
const FEED_N = (readFileSync(join(root, 'assets/js/content.js'), 'utf8').match(/const FEED = \[([\s\S]*?)\n\];/) || ['', ''])[1].match(/\{ (img|reel):/g).length;
// The films of "See it before you taste it", counted from WATCH in content.js.
const WATCH_N = ((readFileSync(join(root, 'assets/js/content.js'), 'utf8').match(/const WATCH = \[([^\]]*)\]/) || ['', ''])[1].match(/'[\w-]+'/g) || []).length;

(async () => {
  const server = createServer((req, res) => {
    let file = join(root, decodeURIComponent(req.url.split('?')[0]));
    if (req.url.split('?')[0].endsWith('/')) file = join(file, 'index.html');
    if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }); res.end(readFileSync(file));
  }).listen(0);
  const port = server.address().port, base = `http://localhost:${port}/`;
  const launch = existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
  const browser = await chromium.launch({ ...launch, args: ['--autoplay-policy=no-user-gesture-required'] });
  const all = ['templates.html', 't2/index.html', 't2/menu.html', 't2/branches.html', 't2/franchise.html', 't3/index.html', 't3/menu.html'];
  const pages = process.env.PAGES ? all.filter((x) => process.env.PAGES.split(',').includes(x)) : all;
  const sizes = { phone: { width: 375, height: 740 }, laptop: { width: 1280, height: 800 } };
  const problems = []; let shots = 0;

  for (const l of ['en', 'ar']) {
    for (const [sz, vp] of Object.entries(sizes)) {
      const phone = sz === 'phone';
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: l === 'ar' ? 'ar-JO' : 'en-US', isMobile: phone, hasTouch: phone });
      await ctx.addInitScript((lang) => { try { localStorage.setItem('mankal-lang', lang); } catch (e) {} }, l);
      await ctx.route(/^(?!http:\/\/localhost)/, (r) => r.abort());
      for (const p of pages) {
        const page = await ctx.newPage();
        const where = `${l} ${sz} ${p}`;
        const bad = (m) => problems.push(`${where}: ${m}`);
        const errors = [];
        page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
        page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
        const press = (sel) => (phone ? page.locator(sel).first().tap() : page.locator(sel).first().click());
        await page.goto(base + p, { waitUntil: 'load' });
        await page.waitForTimeout(900);

        // ----- what every page must hold -----
        const facts = await page.evaluate(({ TEL, W }) => {
          const d = document, html = d.documentElement;
          const empty = Array.from(d.querySelectorAll('[data-t]')).filter((e) => !e.textContent.trim()).map((e) => e.dataset.t);
          const sel = '[data-add], [data-more], [data-less], [data-ctl], [data-mode], [data-branch], [data-plate], .stepper, .basket-btn, .bar-basket, #basket, #again, #menu-for, #order-card, .sufra-sum';
          const hrefs = Array.from(d.querySelectorAll('a[href]')).map((a) => a.getAttribute('href'));
          let stored = []; try { stored = Object.keys(localStorage).filter((k) => k !== 'mankal-lang'); } catch (e) {}
          return {
            lang: html.lang, dir: html.dir, title: d.title,
            noindex: /noindex/.test((d.querySelector('meta[name="robots"]') || {}).content || ''),
            over: Math.max(html.scrollWidth, innerWidth) - W,
            junk: (d.body.innerText.match(/undefined|NaN|\[object|\{n\}|\{t\}|\{b\}/g) || []).length,
            empty,
            tels: hrefs.filter((h) => /^tel:/.test(h) && h !== TEL),
            telCount: hrefs.filter((h) => h === TEL).length,
            shopEls: d.querySelectorAll(sel).length,
            shopLinks: hrefs.filter((h) => /makane|talabat|careem|\/products\/|almankal\.com/i.test(h)),
            shopWords: d.body.innerText.match(/\b(basket|checkout|add to|order (online|now|again)|delivery|pickup|cart)\b|السلة|سلة|الدفع|توصيل|استلام|أضف|اطلب الآن|اطلب أونلاين/gi) || [],
            stored,
            local: Array.from(new Set(hrefs.filter((h) => !/^(https?:|tel:|mailto:|#)/.test(h)).map((h) => new URL(h, location.href).href.split('#')[0]))),
            h1: d.querySelectorAll('h1').length
          };
        }, { TEL, W: vp.width });
        if (facts.lang !== l || facts.dir !== (l === 'ar' ? 'rtl' : 'ltr')) bad(`language is ${facts.lang}/${facts.dir}`);
        if (!facts.noindex) bad('noindex is missing');
        if (!facts.title) bad('no title');
        if (facts.over > 1) bad(`sideways overflow ${facts.over}px`);
        if (facts.junk) bad(`${facts.junk} broken words (undefined, NaN, a bare placeholder)`);
        if (facts.empty.length) bad(`empty words: ${facts.empty.join(', ')}`);
        if (facts.tels.length) bad(`wrong phone link ${facts.tels.join(' ')}`);
        if (p !== 'templates.html' && !facts.telCount) bad('no phone link');
        if (facts.h1 !== 1) bad(`${facts.h1} top headings`);
        if (facts.shopEls) bad(`${facts.shopEls} ordering elements in the page`);
        if (facts.shopLinks.length) bad(`store links ${facts.shopLinks.join(' ')}`);
        if (facts.shopWords.length) bad(`ordering words ${facts.shopWords.join(', ')}`);
        if (facts.stored.length) bad(`stores ${facts.stored.join(', ')} on the device`);
        for (const u of facts.local) { const r = await page.request.get(u); if (!r.ok()) bad(`dead link ${u.replace(base, '')}`); }

        // ----- page by page -----
        const n = (sel) => page.locator(sel).count();
        const open = (id) => page.evaluate((i) => { const el = document.querySelector(i); return !!el && !el.hidden && el.classList.contains('open'); }, id);
        const shut = (id) => page.evaluate((i) => document.querySelector(i).hidden, id);
        const t2 = p.startsWith('t2/'), t3 = p.startsWith('t3/');
        if (p === 'templates.html') {
          const hrefs = await page.evaluate(() => Array.from(document.querySelectorAll('.tpl .btn')).map((a) => a.getAttribute('href')));
          if (hrefs.join() !== 'index.html,t2/index.html,t3/index.html') bad(`template links are ${hrefs.join()}`);
          if (await n('.tpl .shots img') !== 6) bad('not six pictures');
        }

        // ----- template 2, the counter -----
        if (t2) {
          // The stage always holds one picture and its words.
          const st = await page.evaluate(() => ({ shot: document.querySelectorAll('#screen .shot.on').length, cap: document.querySelector('#cap-n').textContent.trim() }));
          if (st.shot !== 1 || !st.cap) bad(`stage ${JSON.stringify(st)}`);
        }
        // ----- templates 2 and 3, every page: the socials at the top with Instagram, and the branded foot -----
        if (t2 || t3) {
          const top = await page.evaluate(() => {
            const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
            const soc = Array.from(document.querySelectorAll('[data-socials="icons"] a, nav.rail .rail-ig, .top-end a.soc')).filter(vis).map((a) => a.getAttribute('href'));
            const ft = document.querySelector('footer.ft');
            return { soc, ft: !!ft, num: ft ? (ft.querySelector('.ft-num') || { getAttribute() { return ''; } }).getAttribute('href') : '', br: ft ? ft.querySelectorAll('.ft-br').length : 0,
              dirs: ft ? Array.from(ft.querySelectorAll('.ft-br > a.btn')).map((a) => a.getAttribute('href')) : [], wheres: ft ? Array.from(ft.querySelectorAll('.ft-br a.ft-where')).map((a) => ({ h: a.getAttribute('href') || '', pin: !!a.querySelector('.ft-pin svg'), tall: Math.round(a.getBoundingClientRect().height) })) : [], follow: ft ? Array.from(ft.querySelectorAll('.ft-follow a')).map((a) => a.getAttribute('href')) : [] };
          });
          // Template 3 shows Instagram alone in its corner (Basha, 23 December 2026: "put the instagram in a corner on its own"); Facebook stands in the foot with it.
          if (t2 ? !top.soc.some((h) => /instagram\.com\/almankal/.test(h)) || top.soc.length < 2 : top.soc.length !== 1 || !/instagram\.com\/almankal/.test(top.soc[0])) bad(`socials at the top are ${top.soc.join(' ') || 'missing'}`);
          if (!top.follow.some((h) => /facebook\.com\/ALMANKAL/.test(h))) bad('Facebook is missing from the foot');
          if (!top.ft || top.num !== TEL || top.br !== 2) bad(`foot ${JSON.stringify({ ft: top.ft, num: top.num, br: top.br })}`);
          if (top.dirs.length !== 2 || top.dirs[0] === top.dirs[1] || !top.dirs.every((h) => /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=[^&]+&destination_place_id=[\w-]+$/.test(h))) bad(`foot Directions ${top.dirs.join(' ')}`);
          // Each branch in the foot is a pin that leads to where that branch is shown with its map (the Branches page in template 2, the Branches chapter in template 3).
          if (top.wheres.length !== 2 || !top.wheres.every((w) => (/^t3\//.test(p) ? /^index\.html#branches$/ : /^branches\.html#(gardens|sweifieh)$/).test(w.h) && w.pin && w.tall >= 48)) bad(`foot pins ${JSON.stringify(top.wheres)}`);
          if (!top.follow.some((h) => /instagram\.com\/almankal/.test(h))) bad(`foot socials ${top.follow.join(' ')}`);
          // The foot carries no map (a founder's note, 19 December 2026: the maps live where the branches are shown).
          // No map box that is on show anywhere on the page is left without an address to load.
          await page.evaluate(() => document.querySelector('footer.ft').scrollIntoView({ block: 'end', behavior: 'instant' })); await page.waitForTimeout(900);
          const fm = await page.evaluate(() => ({ maps: document.querySelectorAll('footer.ft iframe, footer.ft .ft-map').length, empty: Array.from(document.querySelectorAll('iframe')).filter((f) => f.getClientRects().length > 0 && !f.getAttribute('src') && !f.dataset.src).length }));
          if (fm.maps || fm.empty) bad(`the foot has ${fm.maps} maps (it should carry none), and ${fm.empty} map boxes on show have no address`);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
        }
        // What guests say: with reviews in REVIEWS (content.js) the part shows one slip for each, word for word with the guest's name and stars, nothing cut off; with
        // no reviews the part stays hidden. The slips pass by themselves. In template 3 (own: true) they pass slowly enough to read, in the reading font at 16px or more,
        // with where the reviews come from under them and the two branches' ratings over them, and they stop under the mouse and with their button (Basha, 23 December 2026:
        // "bring back the auto scroll ... same goes with reviews"; Prince Weezy, 22 December 2026: a review must be readable to its end).
        const says = async (own) => {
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
          if (sy.missing || (sy.want ? sy.hidden || sy.slips !== sy.want || sy.said !== sy.want || sy.cut || sy.moved < 4 || (own && sy.moved > 40) || sy.over > 0 : !sy.hidden)) bad(`the reviews ${JSON.stringify(sy)}`);
          if (own && sy.want && !sy.hidden) {
            const x = () => page.evaluate(() => document.querySelector('#reviews .say:not([data-copy])').getBoundingClientRect().left);
            const lv = await page.evaluate(() => { const el = document.querySelector('#reviews'), q = el.querySelector('blockquote p'), cs = getComputedStyle(q), h = document.querySelector('.says .t'), hs = getComputedStyle(h);
              return { size: parseFloat(cs.fontSize), caps: cs.textTransform, src: document.querySelector('.says-src').textContent.trim().length > 20, title: h.textContent.trim(), tall: parseFloat(hs.fontSize), rates: Array.from(document.querySelectorAll('.says-rate .rt-v')).filter((b) => /^[0-9٠-٩][.٫][0-9٠-٩]$/.test(b.textContent.trim())).length, stars: Math.round(el.querySelector('.say-stars svg').getBoundingClientRect().width) }; });
            if (lv.size < 16 || lv.caps !== 'none' || !lv.src || !lv.title || lv.rates !== 2 || lv.stars < 18) bad(`the reviews are not plainly reviews, or not readable ${JSON.stringify(lv)}`);
            const btn = '[data-strip="reviews"]';
            await press(btn); await page.waitForTimeout(900); const c1 = await x(); await page.waitForTimeout(600); const c2 = await x();
            if (Math.abs(c2 - c1) > 1.5 || (await page.getAttribute(btn, 'aria-pressed')) !== 'true') bad('the reviews do not stop with their button');
            await press(btn); await page.waitForTimeout(200);
            if (!phone) {
              await page.locator('#reviews').hover(); await page.waitForTimeout(900); const d1 = await x(); await page.waitForTimeout(600); const d2 = await x();
              if (Math.abs(d2 - d1) > 1.5) bad('the reviews do not stop under the mouse');
              await page.mouse.move(2, 2); await page.waitForTimeout(200);
            }
          }
          // The reviews close the menu part and stand before the charcoal part (a founder, 20 December 2026: the reviews under the menu's last row).
          const at = await page.evaluate(() => { const s = document.querySelector('.says'), f = document.querySelector('#charcoal'); return { inMenu: !!(s && s.closest('#menu')), last: !!(s && !s.nextElementSibling), beforeFire: !!(s && f && (s.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING)) }; });
          if (!at.inMenu || !at.last || !at.beforeFire) bad(`the reviews do not close the menu part ${JSON.stringify(at)}`);
        };
        // A film the phone stops by itself starts again (a founder, 20 December 2026: on the phone the reel "does play but not all the time").
        const filmBack = async (sel) => {
          const back = await page.evaluate(async (s) => { const v = document.querySelector(s); if (!v || v.paused) return null; v.pause(); await new Promise((r) => setTimeout(r, 1100)); return !v.paused; }, sel);
          if (back !== true) bad(`the introduction reel did not start again after a stop (${back})`);
        };
        // A strip that moves by itself: it is mounted, holds its own tiles, moves, and its button stops it.
        const strip = async (id, own) => {
          await page.evaluate((i) => document.querySelector(i).scrollIntoView({ block: 'center', behavior: 'instant' }), id); await page.waitForTimeout(700);
          const read = () => page.evaluate((i) => { const el = document.querySelector(i), R = el.getBoundingClientRect(); const first = el.querySelector('.tile:not([data-copy])').getBoundingClientRect();
            const xs = Array.from(el.querySelectorAll('.tile')).map((t) => t.getBoundingClientRect()).filter((r) => r.right > R.left && r.left < R.right).map((r) => [Math.max(R.left, r.left), Math.min(R.right, r.right)]).sort((a, b) => a[0] - b[0]);
            let at = R.left, gap = 0; for (const [l, r] of xs) { gap = Math.max(gap, l - at); at = Math.max(at, r); } gap = Math.max(gap, R.right - at);
            return { on: el.classList.contains('on'), own: Array.from(el.querySelectorAll('.tile')).filter((t) => !t.closest('[data-copy]')).length, x: first.left, gap: Math.round(gap) }; }, id);
          const a = await read(); await page.mouse.move(2, 2); await page.waitForTimeout(900); const b2 = await read();
          if (!a.on || a.own !== own) bad(`${id} strip ${JSON.stringify(a)}`);
          if (Math.abs(b2.x - a.x) < 4) bad(`${id} strip does not move by itself`);
          if (a.gap > 24 || b2.gap > 24) bad(`${id} strip shows an empty stretch of ${Math.max(a.gap, b2.gap)}px`);
          const btn = `[data-strip="${id.slice(1)}"]`;
          if (await page.evaluate((q) => { const x = document.querySelector(q); return !x || x.hidden; }, btn)) { bad(`${id} strip has no stop button`); return; }
          await press(btn); await page.waitForTimeout(900); const c1 = await read(); await page.waitForTimeout(600); const c2 = await read();
          if (Math.abs(c2.x - c1.x) > 1.5 || (await page.getAttribute(btn, 'aria-pressed')) !== 'true') bad(`${id} strip does not stop`);
          await press(btn); await page.waitForTimeout(200);
        };
        // The two branches: both there, Directions that open a route, the one number. Each branch is a row that carries its own tour film (Gardens first: reel-8, then
        // Sweifieh: reel-4) and its own smaller map, fetched as it comes near; nothing is chosen and no branch is "on" (a founder, 19 December 2026: "make the location a bit
        // smaller compared with the reel ... one right one left"). Phones: a layer over the map opens the branch in Google Maps.
        // Each map, each tap layer and each Directions link names the branch's own Google listing (its cid or place id, verified on 22 December 2026), not a search for
        // words: a search for the street showed an empty map. Under each map stand a pin and the street, so the box is never blank while the map loads or if it cannot.
        // stage (template 2 on a laptop): the tour plays on the stage beside the list, not in the row, and the branch under the pointer takes the stage.
        const places = async (stage) => {
          const pl = await page.evaluate(() => ({ n: document.querySelectorAll('.place').length, dirs: Array.from(document.querySelectorAll('.place .route')).map((a) => a.getAttribute('href')), num: (document.querySelector('.big-num') || { getAttribute() { return ''; } }).getAttribute('href') }));
          if (pl.n !== 2 || pl.dirs.length !== 2 || !pl.dirs.every((h) => /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=[^&]+&destination_place_id=[\w-]+$/.test(h)) || pl.dirs[0] === pl.dirs[1]) bad(`branches ${JSON.stringify(pl)}`);
          if (pl.num !== TEL) bad(`the large number is ${pl.num}`);
          await page.evaluate(() => document.querySelector('.place').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(600);
          await page.evaluate(() => document.querySelector('.place:nth-of-type(2)').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(900);
          const rows = await page.evaluate(() => Array.from(document.querySelectorAll('.place')).map((x) => { const f = x.querySelector('.place-map iframe'), t = x.querySelector('.place-map .map-tap'), tr = x.querySelector('.place-tour'), v = tr ? tr.querySelector('video') : null, r = f ? f.getBoundingClientRect() : { width: 0, height: 0 }, q = tr ? tr.getBoundingClientRect() : { left: 0, width: 0, height: 0 }, w = x.querySelector('.place-what').getBoundingClientRect(); return { k: x.dataset.place, src: f ? f.getAttribute('src') || '' : '', title: f ? f.getAttribute('title') || '' : '', w: Math.round(r.width), h: Math.round(r.height), tap: t ? t.getAttribute('href') || '' : '', wait: (() => { const w = x.querySelector('.place-map .map-wait'); return !!w && !!w.querySelector('svg') && w.textContent.trim().length > 5 && w.getBoundingClientRect().height > 100; })(), chip: (() => { const c2 = x.querySelector('.place-map .map-chip'); return !!c2 && c2.getClientRects().length > 0 && c2.textContent.trim().length > 5; })(), named: t ? (t.getAttribute('aria-label') || '').trim().length > 0 : false, layer: t ? getComputedStyle(t).display !== 'none' : false, film: v ? (v.dataset.src || v.getAttribute('src') || '').replace(/^.*\//, '') : '', fw: Math.round(q.width), fh: Math.round(q.height), side: Math.sign(Math.round(q.left - w.left)), pick: !!x.querySelector('.place-pick'), on: x.classList.contains('on') }; }));
          if (rows.length !== 2 || rows[0].src === rows[1].src) bad(`branch maps ${JSON.stringify(rows.map((m) => m.src.slice(-40)))}`);
          rows.forEach((m, i) => {
            if (!/^https:\/\/www\.google\.com\/maps\?cid=\d+&output=embed$/.test(m.src) || !m.title || m.w < (phone ? 240 : 160) || m.h < 150 || !/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=[^&]+&query_place_id=[\w-]+$/.test(m.tap) || !m.named || m.layer !== phone || !m.wait || m.chip !== phone) bad(`the map of ${m.k} ${JSON.stringify(m)}`);
            if (m.film !== ['reel-8.mp4', 'reel-4.mp4'][i] || m.pick || m.on) bad(`the tour of ${m.k} ${JSON.stringify(m)}`);
            if (stage ? m.fw !== 0 : (m.fw < 140 || m.fh < 250 || m.fh <= m.h)) bad(`the tour of ${m.k} is not the larger part ${JSON.stringify(m)}`);
          });
          // one right, one left: the two rows mirror each other
          if (t2 && !stage && (!rows[0].side || rows[0].side === rows[1].side)) bad(`the two branches do not mirror each other ${JSON.stringify(rows.map((m) => m.side))}`);
          // Template 3: two slips of one build, side by side on a laptop and level, under one another on a phone; the tour never lies on the map (its name and terms stay readable).
          if (t3) {
            const two = await page.evaluate(() => { const b = (q) => Array.from(document.querySelectorAll(q)).map((x) => x.getBoundingClientRect()), p2 = b('.place'), m = b('.place-map'), t = b('.place-tour'); return { level: Math.round(Math.abs(p2[0].top - p2[1].top)), tall: Math.round(Math.abs(p2[0].height - p2[1].height)), beside: Math.min(p2[0].right, p2[1].right) <= Math.max(p2[0].left, p2[1].left), below: p2[1].top >= p2[0].bottom, on: m.filter((r, i) => t[i].left < r.right - 1 && t[i].right > r.left + 1 && t[i].top < r.bottom - 1 && t[i].bottom > r.top + 1).length }; });
            if (two.on || (phone ? !two.below : two.level > 1 || two.tall > 1 || !two.beside)) bad(`the two slips ${JSON.stringify(two)}`);
          }
          if (stage) {
            for (const [i, f] of [[1, 'reel-4'], [0, 'reel-8']]) {
              await page.locator('.place').nth(i).hover(); await page.waitForTimeout(650);
              const on = await page.evaluate(() => { const v = document.querySelector('#screen .shot.on video'); return v ? v.dataset.file : ''; });
              if (on !== f) bad(`branch ${i + 1} does not take the stage with its tour (${on})`);
            }
          }
        };
        // A phone's first screen: every button of the introduction sits fully above the bottom bar, at the tool's size and on a short phone (667 high). Template 3 has two
        // (the menu, the branches), side by side.
        if (phone && (p === 't2/index.html' || p === 't3/index.html')) {
          for (const hh of [vp.height, 667]) {
            await page.setViewportSize({ width: vp.width, height: hh }); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(350);
            const fs = await page.evaluate(() => { const as = Array.from(document.querySelectorAll('.intro a.btn, .cover a.btn')).map((a) => a.getBoundingClientRect()); const bar = document.querySelector('nav.bar'); return as.length && bar ? { n: as.length, end: Math.round(Math.max.apply(null, as.map((r) => r.bottom))), rows: new Set(as.map((r) => Math.round(r.top))).size, small: Math.round(Math.min.apply(null, as.map((r) => r.height))), bar: Math.round(bar.getBoundingClientRect().top) } : null; });
            if (!fs || fs.end > fs.bar || fs.n !== (p === 't3/index.html' ? 2 : 1) || fs.rows !== 1 || fs.small < 48) bad(`first screen at ${hh} high: the introduction's buttons are under the bottom bar, or not side by side ${JSON.stringify(fs)}`);
          }
          await page.setViewportSize(vp); await page.waitForTimeout(250);
        }
        // A phone's bar is pinned to the window: its foot is the window's foot before and after a scroll. (From 19 to 21 December 2026 a shared rule made the bar an
        // ordinary block at the end of the page on all three templates, and no check saw it: the checks above measured the bar wherever it stood.)
        if (phone && (t2 || t3)) {
          for (const y of [0, 700]) {
            await page.evaluate((yy) => scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(250);
            const pin = await page.evaluate(() => { const bar = document.querySelector('nav.bar'); if (!bar) return null; const r = bar.getBoundingClientRect(); return { pos: getComputedStyle(bar).position, foot: Math.round(r.bottom), win: innerHeight, h: Math.round(r.height) }; });
            if (!pin || pin.pos !== 'fixed' || Math.abs(pin.foot - pin.win) > 1 || pin.h < 50) bad(`the phone bar is not pinned to the window at scroll ${y} ${JSON.stringify(pin)}`);
          }
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
        }
        if (p === 't2/index.html') {
          // The order: the introduction, the menu, charcoal, Instagram, the branches, the story, franchising.
          const order = await page.evaluate(() => Array.from(document.querySelectorAll('main > header, main > section')).map((x) => x.id || x.className.split(' ')[0]).join());
          if (order !== 'intro,menu,charcoal,instagram,branches,story,franchise') bad(`order is ${order}`);
          if (await n('#index .row') !== 9) bad('menu index is not 9 sections');
          if (await n('#fire .row') !== 4) bad('not 4 charcoal films');
          // The menu comes before its signatures (a founder, 19 Dec 2026): the six signature plates stand after the nine sections, and the old counter in the stage is gone.
          const sigOrder = await page.evaluate(() => { const a = document.querySelector('#index'), b = document.querySelector('#sigrow'); return { after: !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING), top: b.getBoundingClientRect().top > a.getBoundingClientRect().bottom, n: document.querySelectorAll('#sigrow .sigc').length, old: document.querySelectorAll('#counter, [data-shot="sig"]').length }; });
          if (!sigOrder.after || !sigOrder.top || sigOrder.n !== 6 || sigOrder.old) bad(`signature counter is not after the menu ${JSON.stringify(sigOrder)}`);
          if (!phone) {
            // The introduction's stage is Al Mankal's reel, playing forward without sound.
            const reel = await page.evaluate(async () => { const v = document.querySelector('#screen .shot.on video'); if (!v) return null; const a = v.currentTime; await new Promise((r) => setTimeout(r, 900)); return { src: (v.currentSrc || '').split('/').pop(), muted: v.muted, moved: v.currentTime - a, paused: v.paused }; });
            if (!reel || !/^hero-reel/.test(reel.src) || !reel.muted || reel.paused || !(reel.moved > 0)) bad(`introduction reel ${JSON.stringify(reel)}`);
            await filmBack('#screen .shot.on video');
            // The menu is eased into: beside its title the stage shows the whole table under the menu's own name, with no signature word and no price.
            await page.evaluate(() => { const r = document.querySelector('.menu-head').getBoundingClientRect(); scrollTo({ top: scrollY + r.top - innerHeight * .42 + 12, behavior: 'instant' }); }); await page.waitForTimeout(900);
            const m0 = await page.evaluate(() => ({ cap: document.querySelector('#cap-n').textContent.trim(), k: document.querySelector('#cap-k').textContent.trim(), price: document.querySelector('#cap-p').textContent.trim(), title: document.querySelector('#h-menu').textContent.trim(), img: ((document.querySelector('#screen .shot.on img') || {}).getAttribute ? document.querySelector('#screen .shot.on img').getAttribute('src') : '') }));
            if (m0.cap !== m0.title || m0.k || m0.price || !/spread-/.test(m0.img)) bad(`the menu does not open on its own picture ${JSON.stringify(m0)}`);
            // A section of the menu under the pointer is the one on the stage: its name, no price.
            await page.locator('#index .row').nth(2).hover(); await page.waitForTimeout(450);
            const m1 = await page.evaluate(() => ({ cap: document.querySelector('#cap-n').textContent.trim(), price: document.querySelector('#cap-p').textContent.trim(), name: document.querySelectorAll('#index .row .n')[2].textContent.trim(), shot: document.querySelectorAll('#screen .shot.on').length }));
            if (m1.cap !== m1.name || m1.price || m1.shot !== 1) bad(`a menu section is not on the stage ${JSON.stringify(m1)}`);
            // After the sections stands the small signature counter: the plate under the pointer is on the stage with the word Signature and its price.
            await page.evaluate(() => document.querySelector('#sigrow').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(700);
            await page.locator('#sigrow .sigc').nth(3).hover(); await page.waitForTimeout(450);
            const c1 = await page.evaluate(() => ({ cap: document.querySelector('#cap-n').textContent.trim(), k: document.querySelector('#cap-k').textContent.trim(), price: document.querySelector('#cap-p').textContent.trim(), name: document.querySelectorAll('#sigrow .sigc .n')[3].textContent.trim(), box: (() => { const r = document.querySelectorAll('#sigrow .sigc')[3].getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })() }));
            if (c1.cap !== c1.name || !c1.k || !/\d/.test(c1.price)) bad(`signature counter does not show its plate ${JSON.stringify(c1)}`);
            if (c1.box[1] > 96) bad(`a signature plate is not small (${c1.box.join(' x ')})`);
            await strip('#feed', FEED_N); await says();
            await places(true);
          } else {
            // On a phone the introduction's reel plays at the top of the page (the lighter cut), and starts again after a stop.
            const pr = await page.evaluate(async () => { scrollTo({ top: 0, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 900)); const v = document.querySelector('#screen .shot.on video'); return v ? { src: (v.currentSrc || '').split('/').pop(), paused: v.paused } : null; });
            if (!pr || !/^hero-reel/.test(pr.src) || pr.paused) bad(`introduction reel on a phone ${JSON.stringify(pr)}`);
            await filmBack('#screen .shot.on video');
            // On a phone the signature dishes are a small row; a press opens one large with its name and price.
            if (await n('#sigrow .sigc') !== 6) bad('signature row is not 6 dishes');
            await page.evaluate(() => document.querySelector('#sigrow').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500);
            await press('#sigrow .sigc'); await page.waitForTimeout(600);
            const dish = await page.evaluate(() => ({ name: document.querySelector('#shot-title').textContent.trim(), price: document.querySelector('#shot-pr').textContent.trim() }));
            if (!(await open('#shot-sheet')) || !dish.name || !/\d/.test(dish.price)) bad(`large dish ${JSON.stringify(dish)}`);
            await page.screenshot({ path: join(out, `t2-dish-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++;
            await page.keyboard.press('Escape'); await page.waitForTimeout(450);
            if (!(await shut('#shot-sheet'))) bad('large dish did not close');
            await strip('#feed', FEED_N); await says();
            await places(false);
          }
        }
        if (p === 't2/branches.html') {
          await places(!phone);
          await strip('#inside', 9);
          // The band: joined (no gaps), nine photos and no film (each tour is in its branch's row, so no film is on the page twice).
          const band = await page.evaluate(() => { const el = document.querySelector('#inside'); return { joined: el.classList.contains('joined'), gap: getComputedStyle(el.querySelector('.strip-row')).columnGap, films: Array.from(el.querySelectorAll('.tile:not([data-copy]) video')).map((v) => (v.dataset.src || '').replace(/^.*\//, '')), tall: Math.round(el.querySelector('.tile').getBoundingClientRect().height) }; });
          if (!band.joined || parseFloat(band.gap) !== 0 || band.films.length !== 0 || band.tall < 250) bad(`the photo band ${JSON.stringify(band)}`);
          // The fire line along each edge of the band (a founder, 20 December 2026): two lines, each drawn from end to end once the band is on screen, each on its edge of the
          // photos, thin, its ember at rest, and nothing sticking out of the page sideways.
          await page.evaluate(() => document.querySelector('#inside').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(5200);
          const fl = await page.evaluate((box) => { const s = document.querySelector('#inside').getBoundingClientRect(); return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, lines: Array.from(document.querySelectorAll(box + ' .emberline')).map((ln, i) => { const r = ln.querySelector('.bed').getBoundingClientRect(), tip = getComputedStyle(ln.querySelector('.tip')).transform; return { lit: !ln.classList.contains('wait'), full: Math.round(r.width) >= Math.round(s.width) - 1, off: Math.round(Math.abs(r.top + r.height / 2 - (i ? s.bottom : s.top))), h: Math.round(r.height), tip: tip === 'none' || tip === 'matrix(1, 0, 0, 1, 0, 0)' }; }) }; }, '.band');
          if (fl.over > 0 || fl.lines.length !== 2 || fl.lines.some((x) => !x.lit || !x.full || x.off > 2 || x.h < 4 || x.h > 8 || !x.tip)) bad(`the fire lines ${JSON.stringify(fl)}`);
        }
        if (p === 't2/franchise.html' || p === 't3/index.html') {
          // Franchising, on both pages: four figures that count up to the facts once they are on screen, the line of years from 1985, each branch's Google rating as five
          // stars, lit as far as the rating in content.js (template 3 shows the ratings over the reviews), three steps, the form on show (a yellow panel in template 2, paper on
          // template 3's yellow chapter), and a call to action that leads to it. (Template 3: "intergrate what we did from the first template" and "make numebrs appear", Basha
          // Kishtaini, 23 December 2026.)
          const three = p === 't3/index.html';
          await page.evaluate(() => document.querySelector('.facts').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2300);
          await page.evaluate(() => document.querySelector('[data-since]').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(1700);
          await page.evaluate(() => document.querySelector('[data-rated]').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2300);
          const fr = await page.evaluate((three) => { const box = three ? document.querySelector('#franchise') : document.querySelector('main'); const cta = Array.from(box.querySelectorAll('a.btn[href="#enquire"]')); const f = document.querySelector('#enq'), lat = (x) => +String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
            return { cta: cta.length, shown: cta.filter((a) => a.getClientRects().length > 0).length, figs: Array.from(box.querySelectorAll('.facts .fact-n')).map((x) => [lat((x.querySelector('.fig-v') || x).textContent), lat((x.querySelector('.fig-sr') || x).textContent)]), menu: [MENU.reduce((n, c) => n + c.items.length, 0), MENU.length], rated: Array.from(document.querySelectorAll('main [data-rated] .rt')).map((b, i) => ({ k: b.querySelector('.rt-k').textContent.trim().length > 1, v: +b.querySelector('.rt-v').textContent.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660).replace('٫', '.'), want: RATED.branches[i].stars, lit: +Array.from(b.querySelectorAll('.st-on')).reduce((n, s) => n + s.getBoundingClientRect().width / s.parentNode.getBoundingClientRect().width, 0).toFixed(2), seen: Array.from(b.querySelectorAll('.st-on')).every((s) => getComputedStyle(s).opacity === '1'), say: (b.querySelector('.rt-stars').getAttribute('aria-label') || '').length > 3, n: b.querySelector('.rt-n').textContent.trim().length > 3 })), drawn: !!document.querySelector('main [data-rated].drawn'), counting: box.querySelectorAll('[data-fig], .fig-v').length, since: box.querySelectorAll('[data-since]').length, years: Array.from(box.querySelectorAll('[data-since] .since-ticks li')).map((x) => lat(x.textContent)), ran: !!box.querySelector('[data-since].drawn'), hidden: box.querySelectorAll('.graph[hidden]').length, panel: getComputedStyle(document.querySelector('#enquire')).backgroundColor, steps: box.querySelectorAll('.steps li').length, form: !!f && !f.hidden && box.contains(f) && f.getBoundingClientRect().height > 300, tel: Array.from(box.querySelectorAll('.enq-box a[href^="tel:"]')).length }; }, p === 't3/index.html');
            const yrs = new Date().getFullYear() - 1985, sum = fr.menu[0];
          const figsOk = fr.figs.length === 4 && !fr.figs.some((x) => !(x[0] > 0) || x[0] !== x[1]) && fr.figs[0][0] === yrs && fr.figs[1][0] === 2 && fr.figs[2][0] === sum && fr.figs[3][0] === fr.menu[1] && fr.menu[1] === 9 && fr.years[0] === 1985 && fr.years[fr.years.length - 1] === 1985 + yrs && fr.ran;
          if (fr.cta !== 1 || fr.shown !== 1 || !figsOk || fr.rated.length !== 2 || fr.rated.some((b) => !b.k || b.v !== b.want || Math.abs(b.lit - b.want) > .06 || !b.seen || !b.say || !b.n) || !fr.drawn || fr.hidden || fr.panel !== (three ? 'rgb(255, 252, 244)' : 'rgb(245, 197, 24)') || fr.steps !== 3 || !fr.form || !fr.tel) bad(`franchising ${JSON.stringify(fr)}`);
          // Back to the top, where the page stood before this walk (films that are off screen rest, and the checks below look at the first screen).
          await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(700);
        }
        if (p === 't2/menu.html') {
          if (await n('.msec') !== 9) bad('menu is not 9 sections');
          if (await n('.msec .row') !== DISHES) bad(`menu holds ${await n('.msec .row')} dishes, not ${DISHES}`);
          if (await n('#chips .chip') !== 9) bad('not 9 section names');
        }

        // ----- template 3, the chapters -----
        if (p === 't3/index.html') {
          // The order: the introduction, the menu with the signature dishes and the reviews, charcoal with the reels, the branches, the story, franchising.
          const order = await page.evaluate(() => Array.from(document.querySelectorAll('main > section')).map((x) => x.id).join());
          if (order !== 'cover,menu,charcoal,branches,story,franchise') bad(`order is ${order}`);
          if (await n('#fire-film video') !== 4 || await n('#beats .word') !== 4) bad('not 4 charcoal films');
          if (await n('#plates .plate') !== 6) bad('signature is not 6 plates');
          // The introduction: the title on two lines with one lit word, sized so its longer line fills its column (unless it has reached its largest size). Two ways on: the
          // menu on a red button, the branches on a lined one, never the same button twice.
          const ttl = await page.evaluate(() => { const h = document.querySelector('#h-cover'), col = h.parentElement.getBoundingClientRect().width, ws = Array.from(h.querySelectorAll('.ln')).map((x) => x.getBoundingClientRect().width), as = Array.from(document.querySelectorAll('.cover a.btn'));
            return { lines: ws.length, lit: h.querySelectorAll('.lit').length, fill: +(Math.max.apply(null, ws.concat([0])) / col).toFixed(3), size: Math.round(parseFloat(getComputedStyle(h).fontSize)), label: h.getAttribute('aria-label'), go: as.map((a) => a.getAttribute('href')).join(), kinds: as.map((a) => a.className.replace(/^btn\s+/, '')).join(), words: as.every((a) => a.querySelector('span').textContent.trim().length > 3) }; });
          if (ttl.lines !== 2 || ttl.lit !== 1 || !ttl.label || ttl.go !== '#menu,#branches' || ttl.kinds !== 'btn-red,btn-line' || !ttl.words || ttl.fill > 1.005 || (phone && ttl.fill < .9) || ttl.size < (phone ? 40 : 60)) bad(`introduction title ${JSON.stringify(ttl)}`);
          // Its film ("more prominent"): Al Mankal's own film across the whole screen (on a laptop up to the side panel), forward, without sound, turning over by itself, with its
          // first picture in place before it plays; it starts again after a stop.
          const film = await page.evaluate(async () => { const v = document.querySelector('.cover-film video'); if (!v) return null; const a = v.currentTime; await new Promise((r) => setTimeout(r, 900)); const f = v.getBoundingClientRect(), c = document.querySelector('#cover').getBoundingClientRect(), d = v.currentTime - a; return { src: (v.currentSrc || '').split('/').pop(), muted: v.muted, loop: v.loop, moved: d > 0 || v.currentTime < a, paused: v.paused, poster: (v.getAttribute('poster') || '').split('/').pop(), wide: +(f.width / c.width).toFixed(2), tall: +(f.height / innerHeight).toFixed(2) }; });
          if (!film || !/^hero-wide/.test(film.src) || !film.muted || !film.loop || film.paused || !film.moved || !/^hero-wide(-sm)?\.webp$/.test(film.poster) || film.wide < (phone ? .98 : .7) || film.tall < (phone ? .45 : .75)) bad(`introduction film ${JSON.stringify(film)}`);
          await filmBack('.cover-film video');
          // The mankal at the introduction's foot: between the introduction and the menu, its picture loaded, as wide as the page beside the panel, and the first screen reaches it.
          // (A browser with no graphics card, like this one, keeps the still picture; the living one is looked at by hand.)
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
          const mk = await page.evaluate(() => { const e = document.querySelector('#mankal'), i = e && e.querySelector('img'); if (!i) return null; const r = e.getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect(), bar = document.querySelector('nav.bar'), foot = getComputedStyle(bar).display === 'none' ? innerHeight : bar.getBoundingClientRect().top; return { pic: i.naturalWidth, wide: Math.round(m.width - r.width), peek: Math.round(foot - r.top), prev: e.previousElementSibling.id, next: e.nextElementSibling.id }; });
          if (!mk || mk.pic < 900 || Math.abs(mk.wide) > 1 || mk.peek < (phone ? 20 : 60) || mk.prev !== 'cover' || mk.next !== 'menu') bad(`the mankal ${JSON.stringify(mk)}`);
          // The order of sizes: the introduction's title is the largest words, every chapter's title is one size, and the names inside a chapter are smaller than it.
          const fsz = await page.evaluate(() => { const f = (q) => Math.round(parseFloat(getComputedStyle(document.querySelector(q)).fontSize) * 10) / 10; return { h1: f('#h-cover'), menu: f('#h-menu'), fire: f('#h-fire'), feed: f('#h-feed'), says: f('.says .t'), br: f('#h-br'), st: f('#h-st'), fr: f('#h-fr'), sec: f('.psec h3'), place: f('.place h3'), sig: f('#h-sig'), dish: f('.pl .ln') }; });
          if (!(fsz.h1 > fsz.menu && [fsz.fire, fsz.feed, fsz.says, fsz.br, fsz.st, fsz.fr].every((x) => x === fsz.menu) && fsz.menu > fsz.sec * 1.25 && fsz.menu > fsz.place * 1.1 && fsz.menu > fsz.sig && fsz.sec > fsz.dish && fsz.dish >= 16)) bad(`order of sizes ${JSON.stringify(fsz)}`);
          // The menu, printed on one sheet: nine sections, every dish of menu-data.js with its price, no name cut off; a dish with its own photo opens it. A laptop shows all
          // nine open; a phone opens a section at a tap (the first stands open), and every section's name is a thumb tall.
          const sheet = await page.evaluate(() => { const lat = (x) => String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace('٫', '.'), ls = Array.from(document.querySelectorAll('#wall .pl li')), all = MENU.reduce((a, c) => a.concat(c.items), []);
            return { secs: document.querySelectorAll('#wall .psec').length, dishes: ls.length, right: ls.filter((x, i) => +lat(x.querySelector('.price').textContent.trim()) === +all[i].price && x.textContent.indexOf(all[i][document.documentElement.lang].split(' ')[0]) >= 0).length, open: Array.from(document.querySelectorAll('#wall .pl')).filter((x) => !x.hidden).length, wide: Array.from(document.querySelectorAll('#wall .ln')).filter((x) => x.scrollWidth > x.clientWidth + 1).length, small: Math.round(Math.min.apply(null, Array.from(document.querySelectorAll('#wall h3 button')).map((x) => x.getBoundingClientRect().height).concat([99]))), whole: document.querySelector('.paper-foot a.btn').getAttribute('href') }; });
          if (sheet.secs !== 9 || sheet.dishes !== DISHES || sheet.right !== DISHES || sheet.open !== (phone ? 1 : 9) || sheet.wide || sheet.small < 44 || sheet.whole !== 'menu.html') bad(`the printed menu ${JSON.stringify(sheet)}`);
          if (phone) { await press('#wall .psec:nth-child(2) h3 button'); await page.waitForTimeout(250); const o = await page.evaluate(() => Array.from(document.querySelectorAll('#wall .pl')).map((x) => !x.hidden).join()); if (!/^true,true,false/.test(o)) bad(`a section of the printed menu does not open at a tap (${o})`); }
          await press('#wall button.ln'); await page.waitForTimeout(600);
          const dish = await page.evaluate(() => ({ name: document.querySelector('#dish-title').textContent.trim(), price: document.querySelector('#dish-pr').textContent.trim(), pic: !!document.querySelector('#dish-ph img'), buttons: document.querySelectorAll('#dish-sheet button').length }));
          if (!(await open('#dish-sheet')) || !dish.name || !/[\d٠-٩]/.test(dish.price) || !dish.pic || dish.buttons !== 1) bad(`a dish of the printed menu ${JSON.stringify(dish)}`);
          await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          if (!(await shut('#dish-sheet'))) bad('the dish did not close');
          // The signature dishes: a press on a plate shows it; left alone they turn by themselves, one after the other; the mouse over them and their button both hold them.
          await page.mouse.move(2, 2); await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); document.querySelector('#sig-ph').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await page.waitForTimeout(400);
          const plate = () => page.evaluate(() => ({ i: Array.from(document.querySelectorAll('#plates .plate')).findIndex((b) => b.getAttribute('aria-pressed') === 'true'), name: document.querySelector('#sig-now h3').textContent.trim(), price: document.querySelector('#sig-now .sig-p').textContent.trim(), pics: document.querySelectorAll('#sig-ph img:not(.out)').length }));
          const p0 = await plate(); await page.waitForTimeout(5600); const p1 = await plate();
          if (p0.i === p1.i || p0.name === p1.name || !/[\d٠-٩]/.test(p1.price) || p1.pics !== 1) bad(`the signature dishes do not turn by themselves ${JSON.stringify({ p0, p1 })}`);
          await press('#plates .plate:nth-child(5)'); await page.waitForTimeout(500); const p2 = await plate();
          if (p2.i !== 4) bad(`a press on a signature plate shows another ${JSON.stringify(p2)}`);
          await press('#sig-stop'); await page.mouse.move(2, 2); await page.waitForTimeout(phone ? 5400 : 400); const p3 = await plate();
          if (p3.i !== 4 || (await page.getAttribute('#sig-stop', 'aria-pressed')) !== 'true') bad(`the signature dishes do not stop with their button ${JSON.stringify(p3)}`);
          await press('#sig-stop');
          if (!phone) { await page.hover('#sig-ph'); await page.waitForTimeout(150); if (await page.evaluate(() => { const b = document.querySelector('#plates .plate[aria-pressed="true"] i b'); return getComputedStyle(b).animationPlayState !== 'paused'; })) bad('the signature dishes do not wait under the mouse'); await page.mouse.move(2, 2); }
          // Cooked over charcoal: one scene; one film plays at a time, a press on a word shows its film and its words, and a film that has ended hands over to the next.
          await page.evaluate(() => document.querySelector('#fire-film').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(1500);
          const fire = () => page.evaluate(() => { const on = (q) => Array.from(document.querySelectorAll(q)).map((x) => x.classList.contains('on') ? 1 : 0).join(''); return { film: on('#fire-film video'), word: on('#beats .word'), tx: on('#beat-tx > div'), back: on('.fire-back i'), plays: Array.from(document.querySelectorAll('#fire-film video')).map((v) => (v.paused ? 0 : 1)).join('') }; });
          const same = (f, k) => [f.film, f.word, f.tx, f.back, f.plays].every((x) => x === '0000'.slice(0, k) + '1' + '0000'.slice(k + 1));
          const f0 = await fire(); await press('#beats li:nth-child(3) .word'); await page.waitForTimeout(1500); const f1 = await fire();
          await page.evaluate(() => { const v = document.querySelector('#fire-film video.on'); v.dispatchEvent(new Event('ended')); }); await page.waitForTimeout(1500); const f2 = await fire();
          if (!same(f0, f0.film.indexOf('1')) || !same(f1, 2) || !same(f2, 3)) bad(`the charcoal scene ${JSON.stringify({ f0, f1, f2 })}`);
          // "See it before you taste it": plainly from Instagram (the account by name with its way to follow), and the restaurant's own reels (WATCH in content.js) passing by, each
          // with its name; one plays at a time, never two. No still picture taken from Instagram stands in the part (only the films' own opening frames).
          await strip('#reels', WATCH_N);
          const w0 = await page.evaluate(() => { const row = document.querySelector('#reels'), own = Array.from(row.querySelectorAll('.rl:not([data-copy])')), vs = own.map((x) => x.querySelector('video')), all = Array.from(row.querySelectorAll('video')), acct = Array.from(document.querySelectorAll('#watch a[href="https://www.instagram.com/almankal/"]')); return { n: own.length, playing: all.filter((v) => !v.paused).length, names: own.filter((x) => x.querySelector('p').textContent.trim().length > 2).length, labels: Array.from(row.querySelectorAll('.reel-play')).filter((b) => (b.getAttribute('aria-label') || '').length > 4).length === all.length, imgs: Array.from(document.querySelectorAll('#watch img')).filter((i) => !/logo-/.test(i.getAttribute('src'))).length, files: vs.every((v) => /assets\/video\/reel-\d+a?\.mp4$/.test(v.dataset.src || '')), links: acct.length, says: /instagram|انستغرام|إنستغرام/i.test(document.querySelector('#watch .insta-head').textContent) && /almankal/.test(document.querySelector('#watch .acct-who').textContent), tall: Math.round(row.querySelector('.tile').getBoundingClientRect().height), win: innerHeight }; });
          if (w0.n !== WATCH_N || w0.n < 4 || w0.playing !== 1 || w0.names !== w0.n || !w0.labels || w0.imgs || !w0.files || w0.links !== 2 || !w0.says || w0.tall > w0.win * .5) bad(`the reels from Instagram ${JSON.stringify(w0)}`);
          const most = []; for (let i = 0; i < 6; i++) { most.push(await page.evaluate(() => Array.from(document.querySelectorAll('#reels video')).filter((v) => !v.paused).length)); await page.waitForTimeout(500); }
          if (Math.max.apply(null, most) > 1) bad(`more than one reel plays at once ${most.join()}`);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(900);
          if (await page.evaluate(() => Array.from(document.querySelectorAll('#reels video, #fire-film video')).some((v) => !v.paused))) bad('a film further down the page plays on while the first screen is read');
          await says(true);
          await places(false);
          // The story chapter: the year is only ever 1985, also while its digits rise into their places (Prince Weezy, 22 December 2026: no counter that runs through wrong years), and
          // the story so far is dated lines: the opening, a guest's own memory (the first sentence of a real review in REVIEWS, word for word, in the language it was
          // written in, with the year the guest names, the guest's first name and the branch), and today. With no such review the middle line stays hidden.
          await page.evaluate(() => document.querySelector('#story').scrollIntoView({ block: 'center', behavior: 'instant' }));
          const yearSeen = []; for (let i = 0; i < 9; i++) { yearSeen.push(await page.evaluate(() => document.querySelector('#year').textContent.trim())); await page.waitForTimeout(90); }
          await page.waitForTimeout(900);
          const sto = await page.evaluate(() => { const lat = (x) => String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)); const li = document.querySelector('#yr-guest'), r = (typeof REVIEWS !== 'undefined' && Array.isArray(REVIEWS) ? REVIEWS : []).find((x) => x && x.name && (x.branch === 'gardens' || x.branch === 'sweifieh') && /^Since (19|20)\d\d\b/.test(x.text || '')), q = li.querySelector('blockquote p').textContent.replace(/\u00A0\u2026$/, '');
            const box = document.querySelector('#year').getBoundingClientRect(), up = Array.from(document.querySelectorAll('#year i')).every((i) => { const b = i.getBoundingClientRect(); return b.top >= box.top - b.height * .3 && b.bottom <= box.bottom + b.height * .3; });
            return { rows: Array.from(document.querySelectorAll('#years > li')).filter((x) => !x.hidden).length, year: lat(document.querySelector('#year').textContent.trim()), up, then: lat(document.querySelector('#yr-then').textContent.trim()), counting: document.querySelectorAll('#story [data-countup]').length, media: document.querySelectorAll('#story img, #story video').length, review: !!r, shown: !li.hidden,
              word: !!r && q.length > 20 && r.text.indexOf(q) === 0, yr: !!r && lat(li.querySelector('.yr').textContent.trim()) === r.text.match(/(19|20)\d\d/)[0], by: !!r && li.querySelector('.by').textContent.indexOf(r.name) >= 0, lang: li.querySelector('blockquote').getAttribute('lang') + ' ' + li.querySelector('blockquote').getAttribute('dir') }; });
          if (new Set(yearSeen).size !== 1 || sto.year !== '1985' || !sto.up || sto.then !== '1985' || sto.counting || sto.media || (sto.review ? sto.rows !== 3 || !sto.shown || !sto.word || !sto.yr || !sto.by || sto.lang !== 'en ltr' : sto.rows !== 2 || sto.shown)) bad(`the story ${JSON.stringify({ yearSeen: Array.from(new Set(yearSeen)), sto })}`);
          // The page never moves by itself (Basha, 23 December 2026: "it like goes all over the places when u scroll"): no smooth scrolling set on the page, no row that snaps, and
          // turning the wheel moves the page by what was turned, always forward.
          const calm = await page.evaluate(() => ({ page: getComputedStyle(document.documentElement).scrollBehavior, snap: Array.from(document.querySelectorAll('*')).filter((e) => !/^none/.test(getComputedStyle(e).scrollSnapType)).map((e) => e.id || e.className), anchor: getComputedStyle(document.documentElement).overflowY }));
          if (calm.page !== 'auto' || calm.snap.length) bad(`the page moves by itself ${JSON.stringify(calm)}`);
          if (!phone) {
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.mouse.move(400, 400); await page.waitForTimeout(300);
            let y0 = 0; const odd = [];
            for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 200); await page.waitForTimeout(60); const y = await page.evaluate(() => scrollY); if (y < y0 - 1 || y - y0 > 620) odd.push([Math.round(y0), Math.round(y)]); y0 = y; }
            if (odd.length || y0 < 5000) bad(`the wheel does not move the page evenly ${JSON.stringify({ odd: odd.slice(0, 4), y0 })}`);
          }
          // A press on a name lands on its chapter: from the top of the page to one far down and back to a near one, the chapter's title stands in the upper part of the window.
          const land = async (sel, id, h) => { await press(sel); await page.waitForTimeout(1500); const g = await page.evaluate(([i, q]) => { const r = document.querySelector(q).getBoundingClientRect(), v = document.querySelector('#veil'); return { top: Math.round(r.top), end: Math.round(r.bottom), win: innerHeight, veil: +getComputedStyle(v).opacity, cur: (document.querySelector(`#rail li a[href="#${i}"], nav.bar a[href="#${i}"]`) || { hasAttribute() { return true; } }).hasAttribute('aria-current') }; }, [id, h]); if (g.top < 0 || g.end > g.win * .75 || g.veil > .01 || !g.cur) bad(`a press on ${id} does not land on it ${JSON.stringify(g)}`); };
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
          if (phone) { await land('nav.bar a[href="#franchise"]', 'franchise', '#h-fr'); await land('nav.bar a[href="#branches"]', 'branches', '#h-br'); }
          else { await land('#rail li a[href="#branches"]', 'branches', '#h-br'); await land('#rail li a[href="#charcoal"]', 'charcoal', '#h-fire'); await land('#rail li a[href="#story"]', 'story', '#h-st'); await land('#rail li a[href="#menu"]', 'menu', '#h-menu'); }
          if (!phone) {
            // The panel down the side: six names in one style (one size, one weight, one colour at rest), no "Watch", the one being read on the yellow pill, the logo large at its
            // top, and Instagram alone at its foot, away from the names (Basha, 23 December 2026: "unified ... remove the watch, put the instagram in a corner on its own").
            await page.evaluate(() => document.querySelector('#story').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(700);
            const rail = await page.evaluate(() => { const as = Array.from(document.querySelectorAll('#rail li a')), cur = as.filter((a) => a.hasAttribute('aria-current')), st = (a) => { const c = getComputedStyle(a); return [c.fontFamily, c.fontSize, c.fontWeight, c.textTransform].join('|'); }, rest = new Set(as.filter((a) => a !== cur[0]).map((a) => getComputedStyle(a).color)), R = document.querySelector('#rail').getBoundingClientRect(), ig = document.querySelector('.rail-ig').getBoundingClientRect(), foot = document.querySelector('.rail-foot').getBoundingClientRect(), logo = document.querySelector('.rail-brand img').getBoundingClientRect(), g = document.querySelector('#rail .glider');
              return { hrefs: as.map((a) => a.getAttribute('href')).join(), styles: new Set(as.map(st)).size, colours: rest.size, cur: cur.map((a) => a.getAttribute('href')).join(), pill: !!g, ground: getComputedStyle(document.querySelector('#rail')).backgroundImage + getComputedStyle(document.querySelector('#rail')).backgroundColor, logo: Math.round(logo.width), apart: Math.round(ig.top - foot.bottom), low: Math.round(R.bottom - ig.bottom), side: document.documentElement.dir === 'rtl' ? Math.round(R.left) : Math.round(innerWidth - R.right), tall: Math.round(R.height - innerHeight) }; });
            if (rail.hrefs !== '#cover,#menu,#charcoal,#branches,#story,#franchise' || rail.styles !== 1 || rail.colours !== 1 || rail.cur !== '#story' || !rail.pill || rail.logo < 110 || rail.apart < 8 || rail.low > 40 || rail.side !== 0 || rail.tall !== 0) bad(`the side panel ${JSON.stringify(rail)}`);
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
          } else {
            // A phone's bar: Menu, Branches, Franchising and Call, each at least 44px tall; the chapter being read is marked on it.
            await page.evaluate(() => document.querySelector('#branches').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(500);
            const bar = await page.evaluate(() => { const it = Array.from(document.querySelectorAll('nav.bar > a, nav.bar > button')); return { hrefs: it.map((a) => a.getAttribute('href') || 'call').join(), small: Math.round(Math.min.apply(null, it.map((a) => a.getBoundingClientRect().height))), cur: (document.querySelector('nav.bar a[aria-current]') || { getAttribute() { return ''; } }).getAttribute('href') }; });
            if (bar.hrefs !== 'menu.html,#branches,#franchise,call' || bar.small < 44 || bar.cur !== '#branches') bad(`the phone's bar ${JSON.stringify(bar)}`);
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
          }
        }
        if (p === 't3/menu.html') {
          if (await n('.msec') !== 9) bad('menu is not 9 sections');
          if (await n('.dish') !== DISHES) bad(`menu holds ${await n('.dish')} dishes, not ${DISHES}`);
          if (phone ? await n('#tabs a') !== 9 : await n('#rail-list li a') !== 10) bad('section names are missing');
          // Every dish is written in full (22 December 2026): no description is cut or clamped, each name starts with a capital or a number, every price has one form
          // (0.00 JD; in Arabic with the dinar's sign), and no two dishes share a photo. A dish with one of Al Mankal's own photos is a button; a dish without one is
          // plain words, never a button that opens nothing.
          const full = await page.evaluate((ar) => { const d = Array.from(document.querySelectorAll('.dish')), ph = Array.from(document.querySelectorAll('button.dish img')).map((i) => (i.getAttribute('src') || '').split('/').pop());
            return { cut: d.filter((x) => { const sx = x.querySelector('.s'); if (!sx) return false; const cs = getComputedStyle(sx); return sx.scrollHeight > sx.clientHeight + 1 || sx.scrollWidth > sx.clientWidth + 1 || cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none' || cs.overflow !== 'visible'; }).length,
              names: d.filter((x) => { const nm = x.querySelector('.n').textContent.trim(); return !nm || (!ar && !/^[A-Z0-9]/.test(nm)); }).length, prices: Array.from(new Set(d.map((x) => x.querySelector('.price').textContent.trim().replace(/[0-9٠-٩]/g, '9')))), wide: d.filter((x) => x.querySelector('.hd').scrollWidth > x.querySelector('.hd').clientWidth + 1).length,
              photos: ph.length, shared: ph.filter((x, i) => ph.indexOf(x) !== i), kinds: [document.querySelectorAll('button.dish').length, document.querySelectorAll('div.dish.plain').length, document.querySelectorAll('div.dish.nop').length], dead: document.querySelectorAll('button.dish:not(:has(img)), div.dish[role="button"], div.dish[tabindex]').length }; }, l === 'ar');
          if (full.cut || full.names || full.prices.length > 2 || !full.prices.every((x) => /^9{1,2}\.99 \S+$/.test(x)) || full.wide || full.shared.length || full.photos !== full.kinds[0] || full.kinds[0] + full.kinds[1] + full.kinds[2] !== DISHES || full.dead) bad(`the dishes are not written in full and alike ${JSON.stringify(full)}`);
          // A section's name leads straight to its section: after a press (a phone: the row of names; a laptop: the list down the side) the section's heading stands
          // just under the pinned bar, in the window, and its name is the one marked. The same when the page is opened at a section from the home page (menu.html#section).
          const lands = async (how) => { await page.waitForTimeout(1100); const g = await page.evaluate(() => { const h = document.querySelector('#sandwiches h2').getBoundingClientRect(), bar = document.querySelector('#tabbar').getBoundingClientRect(), cur = document.querySelector('#tabs a[aria-current], #rail-list a[aria-current]'); return { top: Math.round(h.top), bar: Math.round(Math.max(0, bar.bottom)), cur: cur ? cur.getAttribute('href') : '' }; }); if (g.top < g.bar - 1 || g.top > g.bar + 90 || g.cur !== '#sandwiches') bad(`${how}: the section is not at the top of the window ${JSON.stringify(g)}`); };
          await press(phone ? '#tabs a[href="#sandwiches"]' : '#rail-list a[href="#sandwiches"]'); await lands('a press on a section name');
          await page.goto(base + 't3/index.html', { waitUntil: 'load' }); await page.waitForTimeout(500);
          await page.goto(base + p + '#sandwiches', { waitUntil: 'load' }); await lands('the page opened at a section');
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
          // A dish with a photo opens large with its name and price, and nothing to order.
          await press('button.dish'); await page.waitForTimeout(600);
          const dish = await page.evaluate(() => ({ name: document.querySelector('#dish-title').textContent.trim(), price: document.querySelector('#dish-pr').textContent.trim(), buttons: document.querySelectorAll('#dish-sheet button').length }));
          if (!(await open('#dish-sheet')) || !dish.name || !/\d/.test(dish.price) || dish.buttons !== 1) bad(`dish sheet ${JSON.stringify(dish)}`);
          await page.screenshot({ path: join(out, `t3-dish-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++;
          await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          if (!(await shut('#dish-sheet'))) bad('dish sheet did not close');
        }

        // ----- both menu pages: the search -----
        if (p === 't2/menu.html' || p === 't3/menu.html') {
          const item = t2 ? '.msec .row' : '.dish';
          await page.fill('#q', l === 'ar' ? 'مثومة' : 'garlic'); await page.waitForTimeout(250);
          const hit = await page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).filter((e) => e.offsetParent !== null).length, item);
          if (!hit || hit >= DISHES) bad(`search shows ${hit} dishes`);
          await page.fill('#q', 'zzzz'); await page.waitForTimeout(250);
          if (await page.evaluate(() => document.querySelector('#empty').hidden)) bad('an empty search says nothing');
          await page.fill('#q', ''); await page.waitForTimeout(250);
          if (await page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).filter((e) => e.offsetParent !== null).length, item) !== DISHES) bad('clearing the search does not bring every dish back');
        }
        // Template 3's search forgives how a word is written (22 December 2026), in both languages, and never answers with dishes that only look alike: each word here
        // must find the dishes whose names hold the word it stands for, and "water" must find the water alone. The line above the list says how many were found. Typed
        // far down the page, the answer is brought into the window, under the pinned bar. The search field and the section names stay within reach all the way down.
        if (p === 't3/menu.html') {
          const shown = () => page.evaluate(() => Array.from(document.querySelectorAll('.dish')).filter((e) => e.offsetParent !== null).map((e) => e.querySelector('.n').textContent.trim()));
          const want = l === 'ar' ? [['تكه', /تكا/], ['طاوق', /طاووق/], ['كبه', /كب[ةه]/], ['حمص', /حمص/], ['ثوميه', /ثوم|مثوم/]] : [['tika', /tikka/i], ['tawouk', /tawook/i], ['hommos', /hummus/i], ['kibe', /kibbeh/i], ['boori', /puri/i], ['fatoush', /fattoush/i], ['tabouli', /tabbouleh/i], ['garlik', /garlic/i]];
          for (const [typed, name] of want) {
            await page.fill('#q', typed); await page.waitForTimeout(220);
            const got = await shown();
            if (!got.length || got.length >= DISHES || !got.some((x) => name.test(x))) bad(`the search for "${typed}" shows ${got.length} dishes ${JSON.stringify(got.slice(0, 4))}`);
          }
          await page.fill('#q', l === 'ar' ? 'مياه' : 'water'); await page.waitForTimeout(220);
          const water = await shown(), line = await page.evaluate(() => { const f = document.querySelector('#found'); return f.hidden ? '' : f.textContent.trim(); });
          if (water.length !== 1 || !/[1١]/.test(line)) bad(`the search for water shows ${JSON.stringify(water)} and says "${line}"`);
          await page.fill('#q', ''); await page.waitForTimeout(220);
          await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight * .7, behavior: 'instant' })); await page.waitForTimeout(500);
          const deep = await page.evaluate(() => { const q = document.querySelector('#q').getBoundingClientRect(), tabs = document.querySelector('#tabs'), tr = tabs.getBoundingClientRect(), rail = document.querySelector('#rail-list').getBoundingClientRect(); return { names: getComputedStyle(tabs).display === 'none' ? rail.height > 100 && rail.top >= 0 && rail.top < innerHeight : tr.top >= 0 && tr.bottom <= innerHeight && tr.height >= 44, pinned: getComputedStyle(document.querySelector('#tabbar')).position }; });
          if (!deep.names || deep.pinned !== 'sticky') bad(`far down the menu the section names are out of reach ${JSON.stringify(deep)}`);
          await page.evaluate(() => scrollBy({ top: -160, behavior: 'instant' })); await page.waitForTimeout(500);
          const back = await page.evaluate(() => { const r = document.querySelector('#q').getBoundingClientRect(); return { top: Math.round(r.top), end: Math.round(r.bottom), win: innerHeight }; });
          if (back.top < 0 || back.end > back.win) bad(`far down the menu the search is out of reach after a step back up ${JSON.stringify(back)}`);
          await page.focus('#q'); await page.keyboard.type(l === 'ar' ? 'طاووق' : 'tawook'); await page.waitForTimeout(500);
          const seen = await page.evaluate(() => { const first = Array.from(document.querySelectorAll('.dish')).find((e) => e.offsetParent !== null), bar = document.querySelector('#tabbar').getBoundingClientRect(); return first ? { top: Math.round(first.getBoundingClientRect().top), bar: Math.round(bar.bottom), win: innerHeight } : null; });
          if (!seen || seen.top < seen.bar - 1 || seen.top > seen.win * .7) bad(`an answer typed far down the page is not in the window ${JSON.stringify(seen)}`);
          await page.fill('#q', ''); await page.waitForTimeout(250);
          if ((await shown()).length !== DISHES) bad('clearing the search does not bring every dish back (template 3)');
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
        }

        // ----- every page of both templates: the call sheet opens, holds the number and both branches, closes on Escape -----
        if (t2 || t3) {
          const callSel = phone ? '.bar [data-call]' : t2 ? '.stage-foot [data-call]' : '#rail [data-call]';
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
          await press(callSel); await page.waitForTimeout(550);
          const call = await page.evaluate(() => { const sh = document.querySelector('#call-sheet'); return { tel: sh.querySelector('.sheet-tel').getAttribute('href'), br: sh.querySelectorAll('.sheet-br li').length }; });
          if (!(await open('#call-sheet')) || call.tel !== TEL || call.br !== 2) bad(`call sheet ${JSON.stringify(call)}`);
          if (p === 't2/index.html' || p === 't3/index.html') { await page.screenshot({ path: join(out, `${p.slice(0, 2)}-call-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++; }
          await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          if (!(await shut('#call-sheet'))) bad('call sheet did not close');
        }

        // ----- the full page, with every lazy image loaded -----
        await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); } scrollTo(0, 0); });
        await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete), null, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(900);
        // The small details (assets/js/polish.js): after a walk down the page no title is left waiting to rise, the year reads 1985, no picture is held back behind its sweep,
        // and each gliding highlight (the six plates, the menu page's sections, the top bar's pages) sits exactly on its chosen item.
        if (t2 || t3) {
          // The walk above is faster than a heavy page paints, so a title it flew past is still waiting: each one is visited the way a reader would meet it, and must then rise.
          for (let i = 0; i < 12; i++) {
            const more = await page.evaluate(() => { const e = document.querySelector('h2.rz:not(.rz-in)'); if (!e) return false; scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY - innerHeight * .4)); return true; });
            if (!more) break;
            await page.waitForTimeout(450);
          }
          await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(700);
          const det = await page.evaluate(() => ({ held: Array.from(document.querySelectorAll('.rz')).filter((e) => !e.classList.contains('rz-in') || +getComputedStyle(e).opacity < .99).map((e) => e.textContent.trim().slice(0, 24)), year: (document.querySelector('[data-countup]') || { textContent: '1985' }).textContent.trim(), waiting: document.querySelectorAll('.ld, img.ld-w').length }));
          if (det.held.length) bad(`titles never rose: ${det.held.join(' | ')}`);
          if (det.year !== '1985') bad(`the year reads ${det.year}`);
          if (det.waiting) bad(`${det.waiting} pictures are still held back behind their sweep`);
          const gl = await page.evaluate(() => {
            const ON = '[aria-selected="true"], [aria-current="true"], [aria-pressed="true"], .on', off = [];
            const rows = Array.from(document.querySelectorAll('.gl'));
            rows.forEach((row) => {
              const g = row.querySelector(':scope > .glider'), el = Array.from(row.children).find((x) => x !== g && x.matches(ON) && x.offsetParent !== null);
              if (!g) { off.push((row.id || row.className) + ' has no shape'); return; }
              if (!el || getComputedStyle(g).display === 'none') return;
              const r = el.getBoundingClientRect(), pill = g.classList.contains('g-pill'), a = (pill ? g.children[0] : g).getBoundingClientRect(), z = (pill ? g.children[2] : g).getBoundingClientRect();
              const d = g.classList.contains('g-line') ? Math.max(r.left - a.left, z.right - r.right, r.top - a.top, z.bottom - r.bottom, 12 - (z.right - a.left)) : Math.max(Math.abs(a.left - r.left), Math.abs(z.right - r.right), Math.abs(a.top - r.top), Math.abs(z.bottom - r.bottom));
              if (!g.classList.contains('is') || d > 1.5) off.push((row.id || row.className.replace(/\s*gl\b/, '')) + ' is ' + d.toFixed(1) + 'px off its chosen item');
            });
            return { rows: rows.length, off };
          });
          if (!gl.rows && p !== 't3/menu.html') bad('the gliding highlight did not start');
          gl.off.forEach((m) => bad(`the highlight of ${m}`));
        }
        const broken = await page.evaluate(() => Array.from(document.images).filter((i) => i.currentSrc && i.complete && !i.naturalWidth && i.currentSrc.startsWith(location.origin)).map((i) => i.currentSrc.split('/').pop()));
        if (broken.length) bad(`broken images ${broken.join(' ')}`);
        if (errors.length) bad(`console: ${errors.slice(0, 3).join(' | ')}`);
        await page.screenshot({ path: join(out, `${p.replace('.html', '').replace('/', '-')}-${l}-${sz}.jpg`), type: 'jpeg', quality: 80, fullPage: true }); shots++;
        await page.close();
      }
      await ctx.close();
    }
  }
  await browser.close(); server.close();
  console.log(`${shots} captures in ${out}`);
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();

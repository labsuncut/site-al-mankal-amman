// Screenshots and checks for templates 2 and 3 and the page that compares the three (template 1 is checked by tools/shoot.cjs).
//   NODE_PATH=$(npm root -g) node tools/shoot-templates.cjs [outdir]
// Serves the repo on a local port, blocks every outside request (maps and store photos stay empty), and for every page, phone (375) and
// laptop (1280), English and Arabic: logs console errors, sideways overflow, empty or broken words, broken local images and dead local links,
// checks noindex, the phone number, that nothing takes an order, that each menu page holds every dish, then presses what can be pressed.
// Template 2 (the counter): the stage that holds one picture for the part being read, the menu eased into with its signature counter after its sections, the Instagram strip that moves by itself,
// the two branches with Directions (each a row with its own tour film and its own smaller map, the two rows mirrored; template 2 on a laptop plays the tour on its stage),
// the large picture a phone opens, the search, the call sheet, and the Franchising page (a call to action, four figures that count up, two graphs, three steps, the form on show).
// Template 3 (the chapters): the introduction with Al Mankal's reel, the menu as a contents page with the signature counter at its side, the four grill films,
// the Instagram strip, the branch map, the list of chapters down the side, the dish sheet, the search, the call sheet.
// Both: the socials at the top (Instagram among them), the branded foot with the number, both branches each with a pin and Directions (no map in the foot), and on a phone
// the introduction's button above the bottom bar (also on a short screen, 667 high). It writes full-page JPEGs.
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
  const pages = ['templates.html', 't2/index.html', 't2/menu.html', 't2/branches.html', 't2/franchise.html', 't3/index.html', 't3/menu.html'];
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
            const soc = Array.from(document.querySelectorAll('[data-socials="icons"] a')).filter(vis).map((a) => a.getAttribute('href'));
            const ft = document.querySelector('footer.ft');
            return { soc, ft: !!ft, num: ft ? (ft.querySelector('.ft-num') || { getAttribute() { return ''; } }).getAttribute('href') : '', br: ft ? ft.querySelectorAll('.ft-br').length : 0,
              dirs: ft ? Array.from(ft.querySelectorAll('.ft-br > a.btn')).map((a) => a.getAttribute('href')) : [], wheres: ft ? Array.from(ft.querySelectorAll('.ft-br a.ft-where')).map((a) => ({ h: a.getAttribute('href') || '', pin: !!a.querySelector('.ft-pin svg'), tall: Math.round(a.getBoundingClientRect().height) })) : [], follow: ft ? Array.from(ft.querySelectorAll('.ft-follow a')).map((a) => a.getAttribute('href')) : [] };
          });
          if (!top.soc.some((h) => /instagram\.com\/almankal/.test(h)) || top.soc.length < 2) bad(`socials at the top are ${top.soc.join(' ') || 'missing'}`);
          if (!top.ft || top.num !== TEL || top.br !== 2) bad(`foot ${JSON.stringify({ ft: top.ft, num: top.num, br: top.br })}`);
          if (top.dirs.length !== 2 || !top.dirs.every((h) => /\/maps\/dir\/\?api=1&destination=/.test(h))) bad(`foot Directions ${top.dirs.join(' ')}`);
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
        // What guests say: with reviews in REVIEWS (content.js) the part shows one slip for each, word for word with the guest's name and stars, nothing cut off, and the
        // slips pass by themselves; with no reviews the part stays hidden.
        const says = async () => {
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
          if (sy.missing || (sy.want ? sy.hidden || sy.slips !== sy.want || sy.said !== sy.want || sy.cut || sy.moved < 4 || sy.over > 0 : !sy.hidden)) bad(`the reviews ${JSON.stringify(sy)}`);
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
            return { on: el.classList.contains('on'), own: el.querySelectorAll('.tile:not([data-copy])').length, x: first.left, gap: Math.round(gap) }; }, id);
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
        // stage (template 2 on a laptop): the tour plays on the stage beside the list, not in the row, and the branch under the pointer takes the stage.
        const places = async (stage) => {
          const pl = await page.evaluate(() => ({ n: document.querySelectorAll('.place').length, dirs: Array.from(document.querySelectorAll('.place .route')).map((a) => a.getAttribute('href')), num: (document.querySelector('.big-num') || { getAttribute() { return ''; } }).getAttribute('href') }));
          if (pl.n !== 2 || pl.dirs.length !== 2 || !pl.dirs.every((h) => /\/maps\/dir\/\?api=1&destination=/.test(h)) || pl.dirs[0] === pl.dirs[1]) bad(`branches ${JSON.stringify(pl)}`);
          if (pl.num !== TEL) bad(`the large number is ${pl.num}`);
          await page.evaluate(() => document.querySelector('.place').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(600);
          await page.evaluate(() => document.querySelector('.place:nth-of-type(2)').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(900);
          const rows = await page.evaluate(() => Array.from(document.querySelectorAll('.place')).map((x) => { const f = x.querySelector('.place-map iframe'), t = x.querySelector('.place-map .map-tap'), tr = x.querySelector('.place-tour'), v = tr ? tr.querySelector('video') : null, r = f ? f.getBoundingClientRect() : { width: 0, height: 0 }, q = tr ? tr.getBoundingClientRect() : { left: 0, width: 0, height: 0 }, w = x.querySelector('.place-what').getBoundingClientRect(); return { k: x.dataset.place, src: f ? f.getAttribute('src') || '' : '', title: f ? f.getAttribute('title') || '' : '', w: Math.round(r.width), h: Math.round(r.height), tap: t ? t.getAttribute('href') || '' : '', named: t ? (t.getAttribute('aria-label') || '').trim().length > 0 : false, layer: t ? getComputedStyle(t).display !== 'none' : false, film: v ? (v.dataset.src || v.getAttribute('src') || '').replace(/^.*\//, '') : '', fw: Math.round(q.width), fh: Math.round(q.height), side: Math.sign(Math.round(q.left - w.left)), pick: !!x.querySelector('.place-pick'), on: x.classList.contains('on') }; }));
          if (rows.length !== 2 || rows[0].src === rows[1].src) bad(`branch maps ${JSON.stringify(rows.map((m) => m.src.slice(-40)))}`);
          rows.forEach((m, i) => {
            if (!/^https:\/\/www\.google\.com\/maps\?q=.+output=embed$/.test(m.src) || !m.title || m.w < (phone ? 240 : 160) || m.h < 150 || !/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/.test(m.tap) || !m.named || m.layer !== phone) bad(`the map of ${m.k} ${JSON.stringify(m)}`);
            if (m.film !== ['reel-8.mp4', 'reel-4.mp4'][i] || m.pick || m.on) bad(`the tour of ${m.k} ${JSON.stringify(m)}`);
            if (stage ? m.fw !== 0 : (m.fw < 140 || m.fh < 250 || m.fh <= m.h)) bad(`the tour of ${m.k} is not the larger part ${JSON.stringify(m)}`);
          });
          // one right, one left: the two rows mirror each other
          if (!stage && (!rows[0].side || rows[0].side === rows[1].side)) bad(`the two branches do not mirror each other ${JSON.stringify(rows.map((m) => m.side))}`);
          if (stage) {
            for (const [i, f] of [[1, 'reel-4'], [0, 'reel-8']]) {
              await page.locator('.place').nth(i).hover(); await page.waitForTimeout(650);
              const on = await page.evaluate(() => { const v = document.querySelector('#screen .shot.on video'); return v ? v.dataset.file : ''; });
              if (on !== f) bad(`branch ${i + 1} does not take the stage with its tour (${on})`);
            }
          }
        };
        // A phone's first screen: the introduction's button sits fully above the bottom bar, at the tool's size and on a short phone (667 high).
        if (phone && (p === 't2/index.html' || p === 't3/index.html')) {
          for (const hh of [vp.height, 667]) {
            await page.setViewportSize({ width: vp.width, height: hh }); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(350);
            const fs = await page.evaluate(() => { const a = document.querySelector('.intro a.btn'); const bar = document.querySelector('nav.bar'); return a && bar ? { end: Math.round(a.getBoundingClientRect().bottom), bar: Math.round(bar.getBoundingClientRect().top) } : null; });
            if (!fs || fs.end > fs.bar) bad(`first screen at ${hh} high: the introduction's button is under the bottom bar ${JSON.stringify(fs)}`);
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
          // Franchising: four figures that count up to the facts once they are on screen, two graphs (the years from 1985; each branch's Google rating as five stars, lit as far as the rating in content.js),
          // three steps, the form on show (a yellow panel in template 2, a dark one on template 3's yellow chapter), and a call to action that leads to it. Template 3 shows that button on phones
          // only (on a laptop the form stands beside the words); template 2 shows it at the top of the page on both.
          await page.evaluate(() => document.querySelector('.facts').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2300);
          await page.evaluate(() => document.querySelector('[data-rated]').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2300);
          const fr = await page.evaluate((three) => { const box = three ? document.querySelector('#franchise') : document.querySelector('main'); const cta = Array.from(box.querySelectorAll('a.btn[href="#enquire"]')); const f = document.querySelector('#enq'), lat = (x) => +String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
            return { cta: cta.length, shown: cta.filter((a) => a.getClientRects().length > 0).length, figs: Array.from(box.querySelectorAll('.facts .fact-n')).map((x) => [lat((x.querySelector('.fig-v') || x).textContent), lat((x.querySelector('.fig-sr') || x).textContent)]), menu: [MENU.reduce((n, c) => n + c.items.length, 0), MENU.length], rated: Array.from(box.querySelectorAll('[data-rated] .rt')).map((b, i) => ({ k: b.querySelector('.rt-k').textContent.trim().length > 1, v: +b.querySelector('.rt-v').textContent.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660).replace('٫', '.'), want: RATED.branches[i].stars, lit: +Array.from(b.querySelectorAll('.st-on')).reduce((n, s) => n + s.getBoundingClientRect().width / s.parentNode.getBoundingClientRect().width, 0).toFixed(2), seen: Array.from(b.querySelectorAll('.st-on')).every((s) => getComputedStyle(s).opacity === '1'), say: (b.querySelector('.rt-stars').getAttribute('aria-label') || '').length > 3, n: b.querySelector('.rt-n').textContent.trim().length > 3 })), drawn: !!box.querySelector('[data-rated].drawn'), years: Array.from(box.querySelectorAll('[data-since] .since-ticks li')).map((x) => lat(x.textContent)), ran: !!box.querySelector('[data-since].drawn'), hidden: box.querySelectorAll('.graph[hidden]').length, panel: getComputedStyle(document.querySelector('#enquire')).backgroundColor, steps: box.querySelectorAll('.steps li').length, form: !!f && !f.hidden && box.contains(f) && f.getBoundingClientRect().height > 300, tel: Array.from(box.querySelectorAll('.enq-box a[href^="tel:"]')).length }; }, p === 't3/index.html');
            const yrs = new Date().getFullYear() - 1985, sum = fr.menu[0];
          if (fr.cta !== 1 || fr.shown !== (p === 't3/index.html' && !phone ? 0 : 1) || fr.figs.length !== 4 || fr.figs.some((x) => !(x[0] > 0) || x[0] !== x[1]) || fr.figs[0][0] !== yrs || fr.figs[1][0] !== 2 || fr.figs[2][0] !== sum || fr.figs[3][0] !== fr.menu[1] || fr.menu[1] !== 9 || fr.rated.length !== 2 || fr.rated.some((b) => !b.k || b.v !== b.want || Math.abs(b.lit - b.want) > .06 || !b.seen || !b.say || !b.n) || !fr.drawn || fr.years[0] !== 1985 || fr.years[fr.years.length - 1] !== 1985 + yrs || !fr.ran || fr.hidden || fr.panel !== (p === 't3/index.html' ? 'rgb(26, 20, 16)' : 'rgb(245, 197, 24)') || fr.steps !== 3 || !fr.form || !fr.tel) bad(`franchising ${JSON.stringify(fr)}`);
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
          // The order: the introduction, the menu with the signature counter, charcoal, Instagram, the branches, the story, franchising.
          const order = await page.evaluate(() => Array.from(document.querySelectorAll('main > section')).map((x) => x.id).join());
          if (order !== 'cover,menu,charcoal,instagram,branches,story,franchise') bad(`order is ${order}`);
          if (await n('#films .film video') !== 4) bad('not 4 grill films');
          if (await n('#thumbs .thumb') !== 6) bad('signature is not 6 plates');
          if (await n('#wall a') !== 9) bad('menu contents are not 9 sections');
          // The introduction as on template 1: the title on two lines with one lit word, sized so its longer line fills its column (unless it has reached its largest
          // size); the reel has no frame.
          const ttl = await page.evaluate(() => { const h = document.querySelector('#h-cover'), col = h.parentElement.getBoundingClientRect().width, ws = Array.from(h.querySelectorAll('.ln')).map((x) => x.getBoundingClientRect().width);
            return { lines: ws.length, lit: h.querySelectorAll('.lit').length, fill: +(Math.max.apply(null, ws.concat([0])) / col).toFixed(3), capped: parseFloat(getComputedStyle(h).fontSize) >= parseFloat(getComputedStyle(document.documentElement).fontSize) * 7.19,
              radius: getComputedStyle(document.querySelector('.intro-film .ph')).borderTopLeftRadius, label: h.getAttribute('aria-label'), go: document.querySelector('.intro a.btn').getAttribute('href') }; });
          if (ttl.lines !== 2 || ttl.lit !== 1 || !ttl.label || ttl.radius !== '0px' || ttl.go !== '#menu' || (!ttl.capped && (ttl.fill < .95 || ttl.fill > 1.005))) bad(`introduction title ${JSON.stringify(ttl)}`);
          // The mankal under the introduction: between the introduction and the menu, drawn and lit; on a laptop its drawing is gone at the end where the list of chapters
          // stands; and the first screen reaches it: on a laptop at least 30px of it show at the foot of the window, on a phone its top is at or above the top of the
          // bottom bar (how much shows there depends on the phone's height and on the language: Arabic words stand taller).
          await page.waitForFunction(() => document.querySelector('#embers.drawn'), null, { timeout: 8000 }).catch(() => {});
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
          const mk = await page.evaluate(() => { const e = document.querySelector('#embers'), c = e && e.querySelector('canvas'); if (!c) return null; const g = c.getContext('2d'), rtl = document.documentElement.dir === 'rtl';
            const a = (x) => g.getImageData(Math.round((rtl ? 1 - x : x) * (c.width - 1)), Math.round(c.height * .6), 1, 1).data[3];
            const bar = document.querySelector('nav.bar'), foot = getComputedStyle(bar).display === 'none' ? innerHeight : bar.getBoundingClientRect().top;
            return { drawn: e.classList.contains('drawn'), coals: +e.dataset.coals, mid: a(.4), end: a(.985), peek: Math.round(foot - e.getBoundingClientRect().top), prev: e.previousElementSibling.id, next: e.nextElementSibling.id }; });
          if (!mk || !mk.drawn || !(mk.coals >= 20) || mk.mid < 250 || (phone ? mk.end < 250 : mk.end !== 0) || mk.peek < (phone ? 0 : 30) || mk.prev !== 'cover' || mk.next !== 'menu') bad(`the mankal ${JSON.stringify(mk)}`);
          // The order of sizes: the introduction's title is the largest words, every chapter's title is one size, and the names inside a chapter are smaller than it.
          const fsz = await page.evaluate(() => { const f = (q) => Math.round(parseFloat(getComputedStyle(document.querySelector(q)).fontSize) * 10) / 10; return { h1: f('#h-cover'), menu: f('#h-menu'), fire: f('#h-fire'), br: f('#h-br'), st: f('#h-st'), fr: f('#h-fr'), wall: f('#wall a'), place: f('.place h3'), sig: f('#h-sig'), inside: f('#h-in') }; });
          if (!(fsz.h1 > fsz.menu && fsz.menu === fsz.fire && fsz.menu === fsz.br && fsz.menu === fsz.st && fsz.menu === fsz.fr && fsz.menu > fsz.wall * 1.25 && fsz.menu > fsz.place * 1.2 && fsz.menu > fsz.sig && fsz.menu > fsz.inside)) bad(`order of sizes ${JSON.stringify(fsz)}`);
          // On a laptop the menu's first row is one whole screen; the reviews start under it.
          if (!phone) {
            await page.evaluate(() => document.querySelector('#menu').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(350);
            const under = await page.evaluate(() => Math.round(document.querySelector('#menu .says').getBoundingClientRect().top - innerHeight));
            if (under < -2) bad(`the reviews stand on the menu's first screen (${under}px)`);
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(350);
          }
          // The introduction's reel: forward, without sound.
          const film = await page.evaluate(async () => { const v = document.querySelector('.intro-film video'); if (!v) return null; const a = v.currentTime; await new Promise((r) => setTimeout(r, 900)); return { src: (v.currentSrc || '').split('/').pop(), muted: v.muted, moved: v.currentTime - a, paused: v.paused }; });
          if (!film || !/^hero-reel/.test(film.src) || !film.muted || film.paused || !(film.moved > 0)) bad(`introduction reel ${JSON.stringify(film)}`);
          await filmBack('.intro-film video');
          // A small plate chooses the large one.
          await page.evaluate(() => document.querySelector('#thumbs').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500);
          const before = await page.locator('#sig-now h3').textContent();
          await press('#thumbs .thumb:nth-child(3)'); await page.waitForTimeout(300);
          const sig = await page.evaluate(() => ({ name: document.querySelector('#sig-now h3').textContent.trim(), price: document.querySelector('#sig-now .sig-p').textContent.trim(), pressed: document.querySelectorAll('#thumbs .thumb')[2].getAttribute('aria-pressed') }));
          if (sig.name === before.trim() || !/\d/.test(sig.price) || sig.pressed !== 'true') bad(`signature plate ${JSON.stringify(sig)}`);
          // Every line of the contents goes to its section of the menu page and says how many dishes it holds: a number, or in Arabic the words for
          // one dish and two dishes, which that language writes without a digit (22 December 2026: Talabat's menu has sections with a single dish).
          const wall = await page.evaluate(() => Array.from(document.querySelectorAll('#wall a')).map((a) => [a.getAttribute('href'), (a.querySelector('small') || { textContent: '' }).textContent.trim()]));
          const counted = (s) => /[\d\u0660-\u0669]/.test(s) || (l === 'ar' && (s === 'طبق واحد' || s === 'طبقان'));
          if (!wall.every((w) => /^menu\.html#[\w-]+$/.test(w[0]) && counted(w[1]))) bad(`menu contents ${JSON.stringify(wall)}`);
          // The words agree with the number: no "1 dishes".
          if (wall.some((w) => /^1 dishes$/.test(w[1]))) bad(`menu contents say "1 dishes" ${JSON.stringify(wall)}`);
          await strip('#feed', FEED_N); await says();
          await places(false);
          // The story chapter: the restaurant's nine photos as one joined ribbon that moves by itself, with the fire line along its two edges; the two tour films are in
          // the branches chapter, so none is repeated here.
          await strip('#inside', 9);
          const rib = await page.evaluate(() => { const el = document.querySelector('#inside'); return { joined: el.classList.contains('joined'), gap: getComputedStyle(el.querySelector('.strip-row')).columnGap, films: el.querySelectorAll('video').length, lines: document.querySelectorAll('#story .band .emberline').length, over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
          if (!rib.joined || parseFloat(rib.gap) || rib.films || rib.lines !== 2 || rib.over > 0) bad(`inside ribbon ${JSON.stringify(rib)}`);
          if (!phone) {
            // The list down the side: seven names and the socials, and the chapter being read is marked.
            await page.evaluate(() => document.querySelector('#story').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(500);
            const rail = await page.evaluate(() => ({ links: document.querySelectorAll('#rail li a').length, soc: document.querySelectorAll('#rail .rail-soc a').length, cur: (document.querySelector('#rail li a[aria-current]') || { getAttribute() { return ''; } }).getAttribute('href') }));
            if (rail.links !== 7 || rail.soc < 2 || rail.cur !== '#story') bad(`chapter list ${JSON.stringify(rail)}`);
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
          }
        }
        if (p === 't3/menu.html') {
          if (await n('.msec') !== 9) bad('menu is not 9 sections');
          if (await n('.dish') !== DISHES) bad(`menu holds ${await n('.dish')} dishes, not ${DISHES}`);
          if (phone ? await n('#tabs a') !== 9 : await n('#rail-list li a') !== 10) bad('section names are missing');
          // A dish opens large with its name and price, and nothing to order.
          await press('.dish'); await page.waitForTimeout(600);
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

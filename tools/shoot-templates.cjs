// Screenshots and checks for templates 2 and 3 and the page that compares the three (template 1 is checked by tools/shoot.cjs).
//   NODE_PATH=$(npm root -g) node tools/shoot-templates.cjs [outdir]
// Serves the repo on a local port, blocks every outside request (maps and store photos stay empty), and for every page, phone (375) and
// laptop (1280), English and Arabic: logs console errors, sideways overflow, empty or broken words, broken local images and dead local links,
// checks noindex, the phone number, that nothing takes an order, that each menu page holds every dish, then presses what can be pressed.
// Template 2 (the counter): the stage that holds one picture for the part being read, the signature counter beside the menu, the Instagram strip that moves by itself,
// the two branches with Directions and their map (laptops: the chosen branch takes the stage's map; phones: each branch is a card with its own map),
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
const DISHES = 73;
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
        // The two branches: both there, Directions that open a route, the one number. Laptops: the second branch takes the map when it is pressed.
        // Phones: nothing is chosen; each branch is a card that carries its own map (fetched as it comes near) under a layer that opens the branch in Google Maps.
        const places = async (mapSel) => {
          const pl = await page.evaluate(() => ({ n: document.querySelectorAll('.place').length, dirs: Array.from(document.querySelectorAll('.place .route')).map((a) => a.getAttribute('href')), num: (document.querySelector('.big-num') || { getAttribute() { return ''; } }).getAttribute('href') }));
          if (pl.n !== 2 || pl.dirs.length !== 2 || !pl.dirs.every((h) => /\/maps\/dir\/\?api=1&destination=/.test(h)) || pl.dirs[0] === pl.dirs[1]) bad(`branches ${JSON.stringify(pl)}`);
          if (pl.num !== TEL) bad(`the large number is ${pl.num}`);
          await page.evaluate(() => document.querySelector('.place').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(600);
          if (phone) {
            await page.evaluate(() => document.querySelector('.place:nth-of-type(2)').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(800);
            const maps = await page.evaluate(() => Array.from(document.querySelectorAll('.place')).map((x) => { const f = x.querySelector('.place-map iframe'), t = x.querySelector('.place-map .map-tap'), b = x.querySelector('.place-pick'), r = f ? f.getBoundingClientRect() : { width: 0, height: 0 }; return { k: x.dataset.place, src: f ? f.getAttribute('src') || '' : '', title: f ? f.getAttribute('title') || '' : '', w: Math.round(r.width), h: Math.round(r.height), tap: t ? t.getAttribute('href') || '' : '', named: t ? (t.getAttribute('aria-label') || '').trim().length > 0 : false, layer: t ? getComputedStyle(t).display !== 'none' : false, pick: b ? getComputedStyle(b).display : 'none' }; }));
            if (maps.length !== 2 || maps[0].src === maps[1].src) bad(`branch maps ${JSON.stringify(maps.map((m) => m.src.slice(-40)))}`);
            maps.forEach((m) => { if (!/^https:\/\/www\.google\.com\/maps\?q=.+output=embed$/.test(m.src) || !m.title || m.w < 240 || m.h < 150 || !/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/.test(m.tap) || !m.named || !m.layer || m.pick !== 'none') bad(`the map of ${m.k} ${JSON.stringify(m)}`); });
            return;
          }
          const src = () => page.evaluate((q) => { const f = document.querySelector(q); return f ? f.getAttribute('src') : ''; }, mapSel);
          const m0 = await src();
          await press('.place:nth-of-type(2) .place-pick'); await page.waitForTimeout(700);
          const m1 = await src(); const on = await page.evaluate(() => Array.from(document.querySelectorAll('.place')).map((x) => x.classList.contains('on')).join());
          if (!m1 || m0 === m1 || on !== 'false,true') bad(`second branch does not take the map ${JSON.stringify({ m0: m0.slice(-40), m1: m1.slice(-40), on })}`);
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
        if (p === 't2/index.html') {
          // The order: the introduction, the menu, charcoal, Instagram, the branches, the story, franchising.
          const order = await page.evaluate(() => Array.from(document.querySelectorAll('main > header, main > section')).map((x) => x.id || x.className.split(' ')[0]).join());
          if (order !== 'intro,menu,charcoal,instagram,branches,story,franchise') bad(`order is ${order}`);
          if (await n('#index .row') !== 9) bad('menu index is not 9 sections');
          if (await n('#fire .row') !== 4) bad('not 4 charcoal films');
          if (!phone) {
            // The introduction's stage is Al Mankal's reel, playing forward without sound.
            const reel = await page.evaluate(async () => { const v = document.querySelector('#screen .shot.on video'); if (!v) return null; const a = v.currentTime; await new Promise((r) => setTimeout(r, 900)); return { src: (v.currentSrc || '').split('/').pop(), muted: v.muted, moved: v.currentTime - a, paused: v.paused }; });
            if (!reel || !/^hero-reel/.test(reel.src) || !reel.muted || reel.paused || !(reel.moved > 0)) bad(`introduction reel ${JSON.stringify(reel)}`);
            // Beside the menu the stage is the signature counter: six small plates, and the one pressed is the plate with its price.
            await page.evaluate(() => document.querySelector('#menu').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(900);
            const c0 = await page.evaluate(() => ({ hidden: document.querySelector('#counter').hidden, n: document.querySelectorAll('#counter .thumb').length, cap: document.querySelector('#cap-n').textContent.trim() }));
            if (c0.hidden || c0.n !== 6) bad(`signature counter ${JSON.stringify(c0)}`);
            await page.locator('#counter .thumb').nth(3).click(); await page.waitForTimeout(450);
            const c1 = await page.evaluate(() => ({ cap: document.querySelector('#cap-n').textContent.trim(), price: document.querySelector('#cap-p').textContent.trim(), pressed: document.querySelectorAll('#counter .thumb')[3].getAttribute('aria-pressed') }));
            if (!c1.cap || c1.cap === c0.cap || !/\d/.test(c1.price) || c1.pressed !== 'true') bad(`signature counter does not choose ${JSON.stringify(c1)}`);
            await strip('#feed', FEED_N);
            await places('#screen .shot.on iframe');
          } else {
            // On a phone the signature dishes are a small row; a press opens one large with its name and price.
            if (await n('#sigrow .sigc') !== 6) bad('signature row is not 6 dishes');
            await page.evaluate(() => document.querySelector('#sigrow').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500);
            await press('#sigrow .sigc'); await page.waitForTimeout(600);
            const dish = await page.evaluate(() => ({ name: document.querySelector('#shot-title').textContent.trim(), price: document.querySelector('#shot-pr').textContent.trim() }));
            if (!(await open('#shot-sheet')) || !dish.name || !/\d/.test(dish.price)) bad(`large dish ${JSON.stringify(dish)}`);
            await page.screenshot({ path: join(out, `t2-dish-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++;
            await page.keyboard.press('Escape'); await page.waitForTimeout(450);
            if (!(await shut('#shot-sheet'))) bad('large dish did not close');
            await strip('#feed', FEED_N);
            await places('');
          }
        }
        if (p === 't2/branches.html') {
          await places('#screen .shot.on iframe');
          await strip('#inside', 11);
          // The band: joined (no gaps), with the two branch tours among the photos.
          const band = await page.evaluate(() => { const el = document.querySelector('#inside'); return { joined: el.classList.contains('joined'), gap: getComputedStyle(el.querySelector('.strip-row')).columnGap, films: Array.from(el.querySelectorAll('.tile:not([data-copy]) video')).map((v) => (v.dataset.src || '').replace(/^.*\//, '')), tall: Math.round(el.querySelector('.tile').getBoundingClientRect().height) }; });
          if (!band.joined || parseFloat(band.gap) !== 0 || band.films.join() !== 'tour-1.mp4,tour-2.mp4' || band.tall < 250) bad(`the photo band ${JSON.stringify(band)}`);
        }
        if (p === 't2/franchise.html' || p === 't3/index.html') {
          // Franchising: four figures that count up to the facts once they are on screen, two graphs drawn from the same facts (nine bars that add up to the dishes, the years from 1985),
          // three steps, the form on show (a yellow panel in template 2, a dark one on template 3's yellow chapter), and a call to action that leads to it. Template 3 shows that button on phones
          // only (on a laptop the form stands beside the words); template 2 shows it at the top of the page on both.
          await page.evaluate(() => document.querySelector('.facts').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2300);
          await page.evaluate(() => document.querySelector('[data-bars]').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2300);
          const fr = await page.evaluate((three) => { const box = three ? document.querySelector('#franchise') : document.querySelector('main'); const cta = Array.from(box.querySelectorAll('a.btn[href="#enquire"]')); const f = document.querySelector('#enq'), lat = (x) => +String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
            return { cta: cta.length, shown: cta.filter((a) => a.getClientRects().length > 0).length, figs: Array.from(box.querySelectorAll('.facts .fact-n')).map((x) => [lat((x.querySelector('.fig-v') || x).textContent), lat((x.querySelector('.fig-sr') || x).textContent)]), bars: Array.from(box.querySelectorAll('[data-bars] .mb')).map((b) => ({ k: b.querySelector('.mb-k').textContent.trim().length > 1, n: lat(b.querySelector('.fig-v').textContent), w: Math.round(b.querySelector('.mb-box i').getBoundingClientRect().width) })), drawn: !!box.querySelector('[data-bars].drawn'), years: Array.from(box.querySelectorAll('[data-since] .since-ticks li')).map((x) => lat(x.textContent)), ran: !!box.querySelector('[data-since].drawn'), hidden: box.querySelectorAll('.graph[hidden]').length, panel: getComputedStyle(document.querySelector('#enquire')).backgroundColor, steps: box.querySelectorAll('.steps li').length, form: !!f && !f.hidden && box.contains(f) && f.getBoundingClientRect().height > 300, tel: Array.from(box.querySelectorAll('.enq-box a[href^="tel:"]')).length }; }, p === 't3/index.html');
            const yrs = new Date().getFullYear() - 1985, sum = fr.bars.reduce((n, b) => n + b.n, 0);
          if (fr.cta !== 1 || fr.shown !== (p === 't3/index.html' && !phone ? 0 : 1) || fr.figs.length !== 4 || fr.figs.some((x) => !(x[0] > 0) || x[0] !== x[1]) || fr.figs[0][0] !== yrs || fr.figs[1][0] !== 2 || fr.figs[2][0] !== sum || fr.figs[3][0] !== fr.bars.length || fr.bars.length !== 9 || fr.bars.some((b, i) => !b.k || !(b.n > 0) || b.w < 6 || (i && b.n > fr.bars[i - 1].n) || (i && b.w > fr.bars[i - 1].w + 1)) || !fr.drawn || fr.years[0] !== 1985 || fr.years[fr.years.length - 1] !== 1985 + yrs || !fr.ran || fr.hidden || fr.panel !== (p === 't3/index.html' ? 'rgb(26, 20, 16)' : 'rgb(245, 197, 24)') || fr.steps !== 3 || !fr.form || !fr.tel) bad(`franchising ${JSON.stringify(fr)}`);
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
          // The introduction's reel: forward, without sound.
          const film = await page.evaluate(async () => { const v = document.querySelector('.intro-film video'); if (!v) return null; const a = v.currentTime; await new Promise((r) => setTimeout(r, 900)); return { src: (v.currentSrc || '').split('/').pop(), muted: v.muted, moved: v.currentTime - a, paused: v.paused }; });
          if (!film || !/^hero-reel/.test(film.src) || !film.muted || film.paused || !(film.moved > 0)) bad(`introduction reel ${JSON.stringify(film)}`);
          // A small plate chooses the large one.
          await page.evaluate(() => document.querySelector('#thumbs').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500);
          const before = await page.locator('#sig-now h3').textContent();
          await press('#thumbs .thumb:nth-child(3)'); await page.waitForTimeout(300);
          const sig = await page.evaluate(() => ({ name: document.querySelector('#sig-now h3').textContent.trim(), price: document.querySelector('#sig-now .sig-p').textContent.trim(), pressed: document.querySelectorAll('#thumbs .thumb')[2].getAttribute('aria-pressed') }));
          if (sig.name === before.trim() || !/\d/.test(sig.price) || sig.pressed !== 'true') bad(`signature plate ${JSON.stringify(sig)}`);
          // Every line of the contents goes to its section of the menu page and says how many dishes it holds.
          const wall = await page.evaluate(() => Array.from(document.querySelectorAll('#wall a')).map((a) => [a.getAttribute('href'), (a.querySelector('small') || { textContent: '' }).textContent.trim()]));
          if (!wall.every((w) => /^menu\.html#[\w-]+$/.test(w[0]) && /[\d\u0660-\u0669]/.test(w[1]))) bad(`menu contents ${JSON.stringify(wall)}`);
          await strip('#feed', FEED_N);
          await places('#map iframe');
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
        // and each gliding highlight (the two branches on a laptop, the six plates, the menu page's sections) sits exactly on its chosen item.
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

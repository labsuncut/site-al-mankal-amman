// Screenshots and checks for templates 2 and 3 and the page that compares the three (template 1 is checked by tools/shoot.cjs).
//   NODE_PATH=$(npm root -g) node tools/shoot-templates.cjs [outdir]
// Serves the repo on a local port, blocks every outside request (maps and store photos stay empty), and for every page, phone (375) and
// laptop (1280), English and Arabic: logs console errors, sideways overflow, empty or broken words, broken local images and dead local links,
// checks noindex, the phone number, that nothing takes an order, that each menu page holds every dish, then presses what can be pressed.
// Template 2 (the counter): the stage that follows the row being read, the large picture a phone opens, the search, the reels, the call sheet.
// Template 3 (the chapters): the cover films, the signature plates, the menu as a contents page, the reels, the branch map, the list of
// chapters down the side, the dish sheet, the search, the call sheet. It writes full-page JPEGs.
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
        const facts = await page.evaluate(({ TEL }) => {
          const d = document, html = d.documentElement;
          const empty = Array.from(d.querySelectorAll('[data-t]')).filter((e) => !e.textContent.trim()).map((e) => e.dataset.t);
          const sel = '[data-add], [data-more], [data-less], [data-ctl], [data-mode], [data-branch], [data-plate], .stepper, .basket-btn, .bar-basket, #basket, #again, #menu-for, #order-card, .sufra-sum';
          const hrefs = Array.from(d.querySelectorAll('a[href]')).map((a) => a.getAttribute('href'));
          let stored = []; try { stored = Object.keys(localStorage).filter((k) => k !== 'mankal-lang'); } catch (e) {}
          return {
            lang: html.lang, dir: html.dir, title: d.title,
            noindex: /noindex/.test((d.querySelector('meta[name="robots"]') || {}).content || ''),
            over: html.scrollWidth - innerWidth,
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
        }, { TEL });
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
        if (p === 't2/index.html') {
          if (await n('#sig .row') !== 6) bad('signature list is not 6 dishes');
          if (await n('#index .row') !== 9) bad('menu index is not 9 sections');
          if (await n('#fire .row') !== 4) bad('not 4 charcoal films');
          if (await n('#reels .row') !== 5) bad('not 5 reels');
          if (await n('#branches .br') !== 2) bad('not 2 branches');
          if (!phone) {
            // Under a mouse the stage shows the row the pointer is on, with its name and price.
            await page.locator('#sig .row').nth(3).hover(); await page.waitForTimeout(350);
            const f = await page.evaluate(() => ({ cap: document.querySelector('#cap-n').textContent.trim(), row: document.querySelectorAll('#sig .row')[3].querySelector('.n').textContent.trim(), price: document.querySelector('#cap-p').textContent.trim() }));
            if (f.cap !== f.row || !/\d/.test(f.price)) bad(`stage does not follow the row ${JSON.stringify(f)}`);
            // A reel row plays in the stage, without sound until asked.
            await page.locator('#reels .row').first().scrollIntoViewIfNeeded(); await press('#reels .row'); await page.waitForTimeout(1300);
            const reel = await page.evaluate(() => { const v = document.querySelector('#screen .shot.on video'); return v ? { playing: !v.paused, muted: v.muted, t: v.currentTime > 0, snd: !document.querySelector('#snd').hidden } : null; });
            if (!reel || !reel.playing || !reel.muted || !reel.t || !reel.snd) bad(`reel in the stage ${JSON.stringify(reel)}`);
          } else {
            // On a phone a row opens large in a sheet: a dish with its name and price, a reel playing.
            await press('#sig .row'); await page.waitForTimeout(600);
            const dish = await page.evaluate(() => ({ name: document.querySelector('#shot-title').textContent.trim(), price: document.querySelector('#shot-pr').textContent.trim() }));
            if (!(await open('#shot-sheet')) || !dish.name || !/\d/.test(dish.price)) bad(`large dish ${JSON.stringify(dish)}`);
            await page.screenshot({ path: join(out, `t2-dish-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++;
            await page.keyboard.press('Escape'); await page.waitForTimeout(450);
            if (!(await shut('#shot-sheet'))) bad('large dish did not close');
            await press('#reels .row'); await page.waitForTimeout(1300);
            const reel = await page.evaluate(() => { const v = document.querySelector('#shot-box video'); return v ? { playing: !v.paused, t: v.currentTime > 0 } : null; });
            if (!(await open('#shot-sheet')) || !reel || !reel.playing || !reel.t) bad(`reel in the sheet ${JSON.stringify(reel)}`);
            await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          }
        }
        if (p === 't2/menu.html') {
          if (await n('.msec') !== 9) bad('menu is not 9 sections');
          if (await n('.msec .row') !== DISHES) bad(`menu holds ${await n('.msec .row')} dishes, not ${DISHES}`);
          if (await n('#chips .chip') !== 9) bad('not 9 section names');
        }

        // ----- template 3, the chapters -----
        if (p === 't3/index.html') {
          if (await n('.ch') !== 7) bad('not 7 chapters');
          if (await n('.film video') !== 4) bad('cover is not 4 films');
          if (await n('#thumbs .thumb') !== 6) bad('signature is not 6 plates');
          if (await n('#wall a') !== 9) bad('menu contents are not 9 sections');
          if (await n('#reel-row .reel') !== 5) bad('not 5 reels');
          if (await n('.pickb') !== 2) bad('not 2 branches');
          // The first cover film: forward, looping, without sound.
          const film = await page.evaluate(async () => { const v = document.querySelector('.film video'); const a = v.currentTime; await new Promise((r) => setTimeout(r, 900)); return { src: (v.currentSrc || '').split('/').pop(), loop: v.loop, muted: v.muted, moved: v.currentTime - a, paused: v.paused }; });
          if (!/^fire-coals/.test(film.src) || !film.loop || !film.muted || film.paused || !(film.moved > 0)) bad(`cover film ${JSON.stringify(film)}`);
          // A small plate chooses the large one.
          const before = await page.locator('#sig-now h3').textContent();
          await press('#thumbs .thumb:nth-child(3)'); await page.waitForTimeout(300);
          const sig = await page.evaluate(() => ({ name: document.querySelector('#sig-now h3').textContent.trim(), price: document.querySelector('#sig-now .sig-p').textContent.trim(), pressed: document.querySelectorAll('#thumbs .thumb')[2].getAttribute('aria-pressed') }));
          if (sig.name === before.trim() || !/\d/.test(sig.price) || sig.pressed !== 'true') bad(`signature plate ${JSON.stringify(sig)}`);
          // Every name in the contents goes to its section of the menu page.
          const wall = await page.evaluate(() => Array.from(document.querySelectorAll('#wall a')).map((a) => a.getAttribute('href')));
          if (!wall.every((h) => /^menu\.html#[\w-]+$/.test(h))) bad(`menu contents links ${wall.join(' ')}`);
          // A press plays a reel, a second press stops it.
          await press('#reel-row .reel'); await page.waitForTimeout(1300);
          const reel = await page.evaluate(() => { const v = document.querySelector('#reel-row video'); return { playing: !v.paused, t: v.currentTime > 0 }; });
          if (!reel.playing || !reel.t) bad(`reel ${JSON.stringify(reel)}`);
          await press('#reel-row .reel'); await page.waitForTimeout(300);
          if (!(await page.evaluate(() => document.querySelector('#reel-row video').paused))) bad('reel did not stop');
          // The second branch swaps the map and the directions link.
          const m0 = await page.evaluate(() => [document.querySelector('#map iframe').getAttribute('src'), document.querySelector('#map-link').getAttribute('href')]);
          await press('.pickb:nth-of-type(2)'); await page.waitForTimeout(300);
          const m1 = await page.evaluate(() => [document.querySelector('#map iframe').getAttribute('src'), document.querySelector('#map-link').getAttribute('href'), document.querySelector('#map iframe').title]);
          if (m0[0] === m1[0] || m0[1] === m1[1] || !m1[2]) bad(`branch map ${JSON.stringify(m1)}`);
          if (!phone) {
            // The list down the side: seven names, and the one being read is marked.
            await page.evaluate(() => document.querySelector('#story').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(500);
            const rail = await page.evaluate(() => ({ links: document.querySelectorAll('#rail li a').length, cur: (document.querySelector('#rail li a[aria-current]') || { getAttribute() { return ''; } }).getAttribute('href') }));
            if (rail.links !== 7 || rail.cur !== '#story') bad(`chapter list ${JSON.stringify(rail)}`);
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
        await page.waitForTimeout(500);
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

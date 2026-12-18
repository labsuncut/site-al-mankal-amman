// Screenshots and checks for templates 2 and 3 and the page that compares the three (template 1 is checked by tools/shoot.cjs).
//   NODE_PATH=$(npm root -g) node tools/shoot-templates.cjs [outdir]
// Serves the repo on a local port, blocks every outside request (maps and store photos stay empty), and for every page, phone (375) and
// laptop (1280), English and Arabic: logs console errors, sideways overflow, empty or broken words, broken local images and dead local links,
// checks noindex, the phone number, that nothing takes an order, that each menu page holds every dish, then presses what can be pressed
// (call sheet, dish sheet, search, reels, the board of pages, the tray words, the charcoal words, the shelf arrows) and writes full-page JPEGs.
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
        if (p === 'templates.html') {
          const hrefs = await page.evaluate(() => Array.from(document.querySelectorAll('.tpl .btn')).map((a) => a.getAttribute('href')));
          if (hrefs.join() !== 'index.html,t2/index.html,t3/index.html') bad(`template links are ${hrefs.join()}`);
        }
        if (p === 't2/index.html') {
          if (await n('#sig .row') !== 6) bad('signature list is not 6 dishes');
          if (await n('#sufra-b .plate') !== 21) bad('the whole table is not 21 plates');
          if (await n('#index li') !== 9) bad('menu index is not 9 sections');
          if (await n('#reels .reel') !== 5) bad('not 5 reels');
          if (await n('#slides .ph') !== 4) bad('cover is not 4 photos');
        }
        if (p === 't3/index.html') {
          if (await n('#sig .card') !== 6) bad('signature shelf is not 6 dishes');
          if (await n('#words a') !== 9) bad('menu words are not 9 sections');
          if (await n('#reels .reel') !== 5) bad('not 5 reels');
          if (await n('#branches .br') !== 2) bad('not 2 branches');
          // The hero film: the whole reel, forward, looping from its start, without sound.
          const film = await page.evaluate(async () => { const v = document.querySelector('#hero-film'); const a = v.currentTime; await new Promise((r) => setTimeout(r, 900)); return { src: (v.currentSrc || '').split('/').pop(), dur: v.duration, loop: v.loop, muted: v.muted, moved: v.currentTime - a, paused: v.paused }; });
          if (!/^hero-reel/.test(film.src) || !(film.dur >= 15) || !film.loop || !film.muted || film.paused || !(film.moved > 0)) bad(`hero film ${JSON.stringify(film)}`);
          const trays = [];
          for (const g of [0, 1, 2]) { await page.evaluate((k) => document.querySelector(`#pick button[data-g="${k}"]`).click(), g); trays.push(await n('#tiles .tile')); }
          if (trays.join() !== '6,7,8') bad(`trays hold ${trays.join()} plates`);
          await page.evaluate(() => document.querySelector('#pick button[data-g="0"]').click());
          await page.evaluate(() => document.querySelector('#fire-words button[data-f="3"]').click());
          const fire = await page.evaluate(() => ({ on: Array.from(document.querySelectorAll('#fire-ph img')).findIndex((i) => i.classList.contains('on')), words: document.querySelector('#fire-p').textContent.trim() }));
          if (fire.on !== 3 || !fire.words) bad(`charcoal words ${JSON.stringify(fire)}`);
          await page.evaluate(() => document.querySelector('#fire-words button[data-f="0"]').click());
          await press('#nav-open'); await page.waitForTimeout(750);
          const nav = await page.evaluate(() => ({ open: !document.querySelector('#nav-sheet').hidden, links: document.querySelectorAll('#nav-sheet li a').length, focus: !!document.activeElement.closest('#nav-sheet') }));
          if (!nav.open || nav.links !== 5 || !nav.focus) bad(`board of pages ${JSON.stringify(nav)}`);
          await page.screenshot({ path: join(out, `t3-pages-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++;
          await page.keyboard.press('Escape'); await page.waitForTimeout(400);
          if (!(await page.evaluate(() => document.querySelector('#nav-sheet').hidden))) bad('board of pages did not close');
        }
        if (p === 't2/menu.html' || p === 't3/menu.html') {
          const item = p[1] === '2' ? '.row' : '.card, .plain li';
          if (await n(item) !== DISHES) bad(`menu holds ${await n(item)} dishes, not ${DISHES}`);
          if (await n('.msec') !== 9) bad('menu is not 9 sections');
          await page.fill('#q', l === 'ar' ? 'مثومة' : 'garlic'); await page.waitForTimeout(250);
          const hit = await page.evaluate((s) => Array.from(document.querySelectorAll(s)).filter((e) => e.offsetParent !== null).length, item);
          if (!hit || hit >= DISHES) bad(`search shows ${hit} dishes`);
          await page.fill('#q', 'zzzz'); await page.waitForTimeout(250);
          if (await page.evaluate(() => document.querySelector('#empty').hidden)) bad('an empty search says nothing');
          await page.fill('#q', ''); await page.waitForTimeout(250);
          if (p === 't2/menu.html' && phone) {
            await press('button.row'); await page.waitForTimeout(500);
            const dish = await page.evaluate(() => ({ open: !document.querySelector('#dish-sheet').hidden, name: document.querySelector('#dish-title').textContent.trim(), price: document.querySelector('#dish-pr').textContent.trim() }));
            if (!dish.open || !dish.name || !dish.price) bad(`dish sheet ${JSON.stringify(dish)}`);
            await page.screenshot({ path: join(out, `t2-dish-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++;
            await page.keyboard.press('Escape'); await page.waitForTimeout(400);
          }
          if (p === 't3/menu.html' && !phone) {
            const moved = await page.evaluate(async () => { const s = Array.from(document.querySelectorAll('.msec .shelf')).find((x) => x.scrollWidth > x.clientWidth + 4); const b = s.closest('section').querySelector('.ctl button[data-dir="1"]'); const a = s.scrollLeft; b.click(); await new Promise((r) => setTimeout(r, 700)); return Math.abs(s.scrollLeft - a); });
            if (!(moved > 50)) bad('shelf arrow does not move the shelf');
            await page.evaluate(() => { document.querySelectorAll('.shelf').forEach((s) => { s.scrollLeft = 0; }); });
          }
        }
        if (p !== 'templates.html') {
          // The call sheet: opens from the call control, holds the number and both branches, closes on Escape.
          // (On laptops template 2 keeps the number in the red spine; there only the franchise page has a call button.)
          const callSel = p.startsWith('t3/') ? '.dock [data-call]' : phone ? '.tabs [data-call]' : p === 't2/franchise.html' ? '.talk [data-call]' : null;
          if (callSel) {
            await press(callSel); await page.waitForTimeout(500);
            const call = await page.evaluate(() => { const s = document.querySelector('#call-sheet'); return { open: !s.hidden, tel: s.querySelector('.sheet-tel').getAttribute('href'), br: s.querySelectorAll('.sheet-br li').length }; });
            if (!call.open || call.tel !== TEL || call.br !== 2) bad(`call sheet ${JSON.stringify(call)}`);
            if (p === 't2/index.html' || p === 't3/index.html') { await page.screenshot({ path: join(out, `${p.slice(0, 2)}-call-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++; }
            await page.keyboard.press('Escape'); await page.waitForTimeout(400);
            if (!(await page.evaluate(() => document.querySelector('#call-sheet').hidden))) bad('call sheet did not close');
          } else if (!(await n('.spine .s-call a'))) bad('no phone number in the spine');
          // The reels: one plays when asked, without sound.
          if (await n('#reels .reel')) {
            await page.evaluate(() => document.querySelector('#reels').scrollIntoView({ block: 'center' })); await page.waitForTimeout(300);
            await page.evaluate(() => document.querySelector('#reels .r-play').click()); await page.waitForTimeout(1200);
            const reel = await page.evaluate(() => { const v = document.querySelector('#reels video'); return { playing: !v.paused, muted: v.muted, t: v.currentTime > 0 }; });
            if (!reel.playing || !reel.muted || !reel.t) bad(`reel ${JSON.stringify(reel)}`);
            await page.evaluate(() => document.querySelector('#reels .r-play').click());
          }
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

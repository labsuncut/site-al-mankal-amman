// Screenshots and checks for the whole site: the home page, the menu, the page for an address that does not exist, and the forwards of the old addresses.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// It meets the site at the addresses the host gives it ("/", "/menu"; tools/pages.cjs answers the way Cloudflare Pages does) and blocks every outside request (maps stay empty).
// Once, on the files: the stylesheets' braces, one version number for every file, the forwards of _redirects (each ends on a page and a chapter that exist, and the question page
// /ask/ is caught by none), the sitemap, the three noindex marks of the preview, the picture a shared link shows, and the weight of the films.
// Then for every page, phone (375) and laptop (1280), English and Arabic: console errors, files that are missing, sideways overflow, empty or broken words, broken local images and
// dead links, noindex, the phone number, that nothing takes an order; then it presses what can be pressed:
//   the home page, chapter by chapter (DESIGN.md, sections 19 and 20): flat grounds, the opening (the title of three lines with its burning word, the film in its own colours, the
//   two buttons), the mankal along its foot, the menu's card of four pages that are swiped (a tab, the arrow keys, a finger, the mouse) with every dish and price of menu-data.js, a
//   dish's photo large and the next one after it, the signature dishes that move on by themselves (they stop under the mouse and with their button), the reviews that pass by, the four
//   charcoal films in one scene (one at a time), the reels from Instagram (one plays at a time), the two branches on their slips, the story (the year is never shown as another; one
//   coal for every year; the match that lights the first one, the fire that goes through them to today, and follows the mouse; again on the next visit; all lit with Reduce Motion on), franchising (four figures that count up, the form), the panel down the side (one style, six names,
//   Instagram alone in its corner, the man in the logo who nods and dances), and that a press on a name lands on its chapter while nothing else moves the page;
//   the menu: every dish with its words and its photo in full, the photos that walk along with each section's list and turn to the dish being read (by reading, by a finger or the
//   mouse, by a mouse on a dish), a photo large, the section names that lead to their section, the search (which forgives spelling);
//   both: Instagram at the top, the branded foot with the number and both branches, each with a pin and Directions (no map in the foot), a link to the page that is open never loads
//   it again; every page: the call sheet, and on a phone the bar pinned to the window. On a laptop's run the pages are also looked at in low windows (a big phone on its side).
// It writes full-page JPEGs, the first screen of each page, a dish opened large and the call sheet.
// PAGES=home,menu,lost limits a run to those pages and RUNS=en-phone,ar-laptop to those languages and sizes, so that parts can run side by side (for a pull request every page is
// checked in all four; the last line says when a run was limited).
// The enquiry form itself (mistakes, ticks, Send to Sent, a refusal, the WhatsApp route) has its own tool: tools/shoot-form.cjs.
const { chromium } = require('playwright');
const { readFileSync, existsSync, mkdirSync, statSync } = require('fs');
const { join, posix } = require('path');
const { serve } = require('./pages.cjs');

const root = join(__dirname, '..');
const out = process.argv[2] || join(root, '..', 'shots');
mkdirSync(out, { recursive: true });
const text = (f) => readFileSync(join(root, f), 'utf8');
const TEL = 'tel:+96265540555';
const DISHES = 53;
const SITE = 'https://al-mankal-amman.pages.dev';   // the site's own address today (sitemap.xml, robots.txt and the link picture name it too); it changes at launch
// The three pages: the name used here, and where the host shows each. The last one is an address that does not exist, some way down, as an old or mistyped link would have it.
const PAGES = { home: '', menu: 'menu', lost: 'an/old/address.html' };
// Counted from content.js, so that adding a reel, a photo or a year of the story never needs this file changed: the films of "See it before you taste it" (WATCH), the dishes that
// have a photo (DISH_PHOTOS) and the dated lines of the story (HISTORY).
const CONTENT = text('assets/js/content.js');
const WATCH_N = ((CONTENT.match(/const WATCH = \[([^\]]*)\]/) || ['', ''])[1].match(/'[\w-]+'/g) || []).length;
const PHOTO_N = ((CONTENT.match(/const DISH_PHOTOS = \{([\s\S]*?)\n\};/) || ['', ''])[1].match(/\b\d+: '/g) || []).length;
const HISTORY_N = ((CONTENT.match(/const HISTORY = \[([\s\S]*?)\];/) || ['', ''])[1].match(/\{ (?:y|guest):/g) || []).length;

// ----- the files and the addresses, looked at once -----
// The width and height written inside a JPEG.
function jpegSize(b) {
  if (b.length < 4 || b[0] !== 0xFF || b[1] !== 0xD8) return null;
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xFF) { i++; continue; }
    const m = b[i + 1]; if (m === 0xFF) { i++; continue; }
    if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    if (m === 0x01 || (m >= 0xD0 && m <= 0xD9)) { i += 2; continue; }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}
async function files(base, rules, bad) {
  // A stylesheet with one closing brace too many silently loses the rule that follows it (on 19 December 2026 a page lost the grid of its three cards that way).
  for (const f of ['assets/css/base.css', 'assets/css/main.css', 'assets/css/polish.css', 'assets/css/enquiry.css', 'ask/ask.css']) {
    const css = text(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '');
    let depth = 0, low = false;
    for (const c of css) { if (c === '{') depth++; else if (c === '}') { depth--; if (depth < 0) { low = true; depth = 0; } } }
    if (low || depth !== 0) bad(`${f}: the braces do not balance (${low ? 'one closing brace too many' : depth + ' left open'})`);
  }
  // Every page asks for a stylesheet or a script by the same version number (a page left behind on an old number would mix old and new), and the file is there.
  const asked = {};
  for (const f of ['index.html', 'menu.html', '404.html', 'ask/index.html']) for (const m of text(f).matchAll(/(?:href|src)="([^"?]+\.(?:css|js))(?:\?v=(\d+))?"/g)) {
    const file = m[1].startsWith('/') ? m[1].slice(1) : posix.join(posix.dirname(f), m[1]);
    if (!existsSync(join(root, file))) bad(`${f} asks for ${file}, which is not there`);
    if (!m[2]) bad(`${f} asks for ${file} without a version number`);
    (asked[file] = asked[file] || new Set()).add(m[2]);
  }
  Object.entries(asked).forEach(([f, v]) => { if (v.size > 1) bad(`${f} is asked for as version ${[...v].join(' and ')}`); });
  // The old addresses of the preview, as they were sent around: each is sent on in one step, to a page that exists and to a chapter that is on it.
  const ask = (path) => fetch(base + path.replace(/^\//, ''), { redirect: 'manual' });
  const old = { '/t3': '/', '/t3/': '/', '/t3/index.html': '/', '/t3/menu': '/menu', '/t3/menu.html': '/menu', '/t2/': '/', '/t2/menu.html': '/menu', '/t2/branches.html': '/#branches', '/t2/franchise.html': '/#franchise', '/templates': '/', '/templates.html': '/', '/branches': '/#branches', '/branches.html': '/#branches', '/franchise': '/#franchise', '/franchise.html': '/#franchise' };
  rules.forEach((r) => { const from = r.from.replace('*', 'some/old/page.html'); if (!(from in old)) old[from] = r.to; });
  for (const [from, to] of Object.entries(old)) {
    const a = await ask(from), at = a.headers.get('location') || '', [path, id] = at.split('#'), b = at ? await ask(path) : a, words = b.ok ? await b.text() : '';
    if (a.status !== 302 || at !== to || b.status !== 200 || (id && !words.includes(`id="${id}"`))) bad(`the old address ${from} answers ${a.status} ${at || 'nowhere'}, and that ${b.status}${id ? ' for #' + id : ''}`);
  }
  // The site's own addresses are caught by no forward, and above all not /ask/: the answers to the story questions wait in the owner's own browser under exactly that address.
  for (const [path, code, to] of [['/', 200], ['/menu', 200], ['/menu.html', 308, '/menu'], ['/index.html', 308, '/'], ['/ask/', 200], ['/ask', 308, '/ask/'], ['/ask/ask.js', 200], ['/assets/css/main.css', 200], ['/an/old/address.html', 404]]) {
    const a = await ask(path); if (a.status !== code || (to && a.headers.get('location') !== to)) bad(`${path} answers ${a.status} ${a.headers.get('location') || ''}`);
    // PREVIEW: every answer asks search engines to stay away (with the pages' own mark, read below, and robots.txt). At launch the three go together, and these two lines with them.
    if (!/noindex/.test(a.headers.get('x-robots-tag') || '')) bad(`${path} is answered without noindex`);
  }
  if (!/^Disallow: \/$/m.test(text('robots.txt'))) bad('robots.txt no longer keeps crawlers out');
  // The sitemap names pages that exist, and no old ones.
  const locs = Array.from(text('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  if (locs.length !== 2) bad(`the sitemap names ${locs.length} pages, not 2`);
  for (const u of locs) { const r = await fetch(base + u.replace(SITE + '/', '')); if (!u.startsWith(SITE + '/') || r.status !== 200) bad(`the sitemap's ${u} answers ${r.status}`); }
  // The picture a shared link shows: its whole address (the apps that draw it do not know the page's folder), a JPEG of the size that is written beside it, light enough for a
  // phone app to fetch, with words for those who do not see it; the same on both pages.
  for (const f of ['index.html', 'menu.html']) {
    const m = {}; for (const x of text(f).matchAll(/<meta (?:property|name)="((?:og|twitter):[\w:]+)" content="([^"]*)">/g)) m[x[1]] = x[2];
    const u = m['og:image'] || '', file = u.replace(SITE + '/', '').replace(/\?.*$/, ''), there = u.startsWith(SITE + '/') && existsSync(join(root, file));
    if (!there) { bad(`${f}: the picture for shared links is missing (${u || 'no og:image'})`); continue; }
    const size = jpegSize(readFileSync(join(root, file))), kb = Math.round(statSync(join(root, file)).size / 1024);
    if (!size || size.w !== 1200 || size.h !== 630 || +m['og:image:width'] !== size.w || +m['og:image:height'] !== size.h || kb > 300 || m['og:image:type'] !== 'image/jpeg' || (m['og:image:alt'] || '').length < 20 || m['twitter:card'] !== 'summary_large_image') bad(`${f}: the picture for shared links ${JSON.stringify({ file, size, kb, ...m })}`);
  }
  // The films in use. The host hands a film out whole, and Safari's engine asks for pieces: it loses a film of more than about 2 MB in the middle of its first round (a lighter one only at
  // the end) and cannot play it on from its memory (seen at the site's own address on 27 December 2026; core.js). So each stays under 2, and has its index in front, so that it starts at once.
  const named = (src, re) => ((src.match(re) || ['', ''])[1].match(/'[\w-]+'/g) || []).map((s) => s.slice(1, -1));
  const films = [...new Set(Array.from(text('index.html').matchAll(/data-film="([\w-]+)"/g)).map((m) => m[1]).concat(named(CONTENT, /const WATCH = \[([^\]]*)\]/), named(text('assets/js/core.js'), /const TOUR = \{([^}]*)\}/)))];
  if (films.length < 14 || !films.includes('hero-tall')) bad(`only these films were found: ${films.join(' ')}`);
  for (const n of films) for (const f of [`assets/video/${n}.mp4`, `assets/video/${n}-sm.mp4`]) {
    if (!existsSync(join(root, f))) { if (!/-sm\.mp4$/.test(f)) bad(`the film ${f} is not there`); continue; }
    const b = readFileSync(join(root, f)), at = b.indexOf('moov');
    if (b.length >= 2e6 || at < 0 || at > b.indexOf('mdat')) bad(`the film ${f}: ${(b.length / 1e6).toFixed(2)} MB (under 2), its index ${at < 0 || at > b.indexOf('mdat') ? 'at the end' : 'in front'}`);
  }
}

(async () => {
  const host = await serve(root), base = host.base;
  const problems = []; let shots = 0;
  await files(base, host.rules, (m) => problems.push(`the files: ${m}`));
  const launch = existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
  const browser = await chromium.launch({ ...launch, args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader'] });
  const pages = Object.keys(PAGES).filter((x) => !process.env.PAGES || process.env.PAGES.split(',').includes(x));
  const sizes = { phone: { width: 375, height: 740 }, laptop: { width: 1280, height: 800 } };
  const runs = process.env.RUNS ? process.env.RUNS.split(',') : null;

  for (const l of ['en', 'ar']) {
    for (const [sz, vp] of Object.entries(sizes)) {
      if (runs && !runs.includes(`${l}-${sz}`)) continue;
      const phone = sz === 'phone';
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: l === 'ar' ? 'ar-JO' : 'en-US', isMobile: phone, hasTouch: phone });
      await ctx.addInitScript((lang) => { try { localStorage.setItem('mankal-lang', lang); } catch (e) {} }, l);
      await ctx.route((u) => !u.href.startsWith(base), (r) => r.abort());
      const reels = []; ctx.on('request', (r) => { if (r.isNavigationRequest() && /instagram\.com\/reel\//.test(r.url())) reels.push(r.url()); });   // the reels a press has opened on Instagram
      for (const p of pages) {
        const page = await ctx.newPage();
        const where = `${l} ${sz} ${p}`, own = base + PAGES[p];
        const bad = (m) => problems.push(`${where}: ${m}`);
        const errors = [];
        page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
        page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
        // A file of the site that is not there (the answer 404 belongs to the lost address alone).
        page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base) && !(p === 'lost' && r.url() === own)) errors.push(`${r.status()} ${r.url().replace(base, '/')}`); });
        const press = (sel) => (phone ? page.locator(sel).first().tap() : page.locator(sel).first().click());
        const answer = await page.goto(own, { waitUntil: 'load' });
        await page.waitForTimeout(900);
        await page.screenshot({ path: join(out, `first-${p}-${l}-${sz}.jpg`), type: 'jpeg', quality: 85 }); shots++;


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
            h1: d.querySelectorAll('h1').length,
            // A link that opens another site: https, in a tab of its own that knows nothing of this one, and with a name (its words or its label; a picture
            // that repeats the link beside it is hidden from screen readers and needs none).
            away: Array.from(d.querySelectorAll('a[href^="http"]')).filter((a) => !a.closest('[aria-hidden="true"]')).filter((a) => !/^https:/.test(a.href) || a.target !== '_blank' || !/noopener/.test(a.rel) || !(a.textContent.trim() || (a.getAttribute('aria-label') || '').trim())).map((a) => a.getAttribute('href'))
          };
        }, { TEL, W: vp.width });
        if (facts.lang !== l || facts.dir !== (l === 'ar' ? 'rtl' : 'ltr')) bad(`language is ${facts.lang}/${facts.dir}`);
        if (!facts.noindex) bad('noindex is missing');
        if (!facts.title) bad('no title');
        if (facts.over > 1) bad(`sideways overflow ${facts.over}px`);
        if (facts.junk) bad(`${facts.junk} broken words (undefined, NaN, a bare placeholder)`);
        if (facts.empty.length) bad(`empty words: ${facts.empty.join(', ')}`);
        if (facts.tels.length) bad(`wrong phone link ${facts.tels.join(' ')}`);
        if (!facts.telCount && p !== 'lost') bad('no phone link');
        if (facts.h1 !== 1) bad(`${facts.h1} top headings`);
        if (facts.away.length) bad(`links to other sites without a name, a tab of their own or https ${facts.away.join(' ')}`);
        if (facts.shopEls) bad(`${facts.shopEls} ordering elements in the page`);
        if (facts.shopLinks.length) bad(`store links ${facts.shopLinks.join(' ')}`);
        if (facts.shopWords.length) bad(`ordering words ${facts.shopWords.join(', ')}`);
        if (facts.stored.length) bad(`stores ${facts.stored.join(', ')} on the device`);
        for (const u of facts.local) { const r = await page.request.get(u); if (!r.ok()) bad(`dead link ${u.replace(base, '/')}`); }

        // A finger on a phone, the mouse on a laptop: one page of a swiped row on (or back) in the direction the page is read.
        const swipeRow = async (sel, back) => {
          const b = await page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.max(120, Math.min(innerHeight - 160, r.top + r.height * .45)) }; }, sel), way = (l === 'ar' ? 1 : -1) * (back ? -1 : 1);
          if (phone) {
            // The finger goes further than half a page, so the row turns by how far it went and not by how fast this machine happened to send it.
            const cdp = await ctx.newCDPSession(page), touch = (type, dx) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: b.x - way * 110 + dx, y: b.y }] });
            await touch('touchStart', 0); for (let i = 1; i <= 10; i++) { await touch('touchMove', way * i * 21); await page.waitForTimeout(16); } await touch('touchEnd', 0); await cdp.detach();
          } else {
            await page.mouse.move(b.x, b.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(b.x + way * i * 24, b.y); await page.waitForTimeout(14); } await page.mouse.up(); await page.mouse.move(2, 2);
          }
        };

        // ----- page by page -----
        const n = (sel) => page.locator(sel).count();
        const open = (id) => page.evaluate((i) => { const el = document.querySelector(i); return !!el && !el.hidden && el.classList.contains('open'); }, id);
        const shut = (id) => page.evaluate((i) => document.querySelector(i).hidden, id);

        // ----- an address that does not exist -----
        // The host answers with the right code (404), at the address that was asked for, in the look of the home page's opening: the words in the visitor's language, a way home and a way to
        // the menu above the phone's bar, the panel's six names leading back to their chapters, and the mankal along the foot. It is one window: there is nothing to scroll to.
        if (p === 'lost') {
          const lost = await page.evaluate(() => { const L = document.documentElement.lang, h = document.querySelector('#h-lost'), as = Array.from(document.querySelectorAll('.lost a.btn')), im = document.querySelector('#mankal img'), r = im.getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect(), bar = document.querySelector('.bar').getBoundingClientRect(), foot = bar.height ? bar.top : innerHeight;
            return { words: h.textContent.trim() === TEXT[L].nf_title, go: as.map((a) => a.getAttribute('href')).join(), names: as.every((a) => a.textContent.trim().length > 5), end: Math.round(foot - Math.max.apply(null, as.map((a) => a.getBoundingClientRect().bottom))), rail: Array.from(document.querySelectorAll('#rail li a')).map((a) => a.getAttribute('href')).join(), pic: im.naturalWidth, gap: Math.round(Math.max(0, r.left - m.left, m.right - r.right)), coals: Math.round(foot - r.top), more: Math.round(document.documentElement.scrollHeight - innerHeight) }; });
          if (answer.status() !== 404 || page.url() !== own || !lost.words || lost.go !== '/,/menu.html' || !lost.names || lost.end < 8 || lost.rail !== '/,/#menu,/#charcoal,/#branches,/#story,/#franchise' || lost.pic < 1200 || lost.gap > 1 || lost.coals < 50 || lost.more > 4) bad(`the page for a lost address ${JSON.stringify({ code: answer.status(), ...lost })}`);
        } else if (answer.status() !== 200) bad(`the page answers ${answer.status()}`);

        // ----- the home page and the menu: Instagram at the top, and the branded foot -----
        if (p !== 'lost') {
          const top = await page.evaluate(() => {
            const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
            const soc = Array.from(document.querySelectorAll('nav.rail .rail-ig, .top-end a.soc')).filter(vis).map((a) => a.getAttribute('href'));
            const ft = document.querySelector('footer.ft');
            return { soc, ft: !!ft, num: ft ? (ft.querySelector('.ft-num') || { getAttribute() { return ''; } }).getAttribute('href') : '', br: ft ? ft.querySelectorAll('.ft-br').length : 0,
              dirs: ft ? Array.from(ft.querySelectorAll('.ft-br > a.btn')).map((a) => a.getAttribute('href')) : [], wheres: ft ? Array.from(ft.querySelectorAll('.ft-br a.ft-where')).map((a) => ({ h: a.getAttribute('href') || '', pin: !!a.querySelector('.ft-pin svg'), tall: Math.round(a.getBoundingClientRect().height) })) : [], follow: ft ? Array.from(ft.querySelectorAll('.ft-follow a')).map((a) => a.getAttribute('href')) : [] };
          });
          // Instagram stands alone in its corner (Basha, 23 December 2026: "put the instagram in a corner on its own"); Facebook stands in the foot with it.
          if (top.soc.length !== 1 || !/instagram\.com\/almankal/.test(top.soc[0])) bad(`socials at the top are ${top.soc.join(' ') || 'missing'}`);
          if (!top.follow.some((h) => /facebook\.com\/ALMANKAL/.test(h))) bad('Facebook is missing from the foot');
          if (!top.ft || top.num !== TEL || top.br !== 2) bad(`foot ${JSON.stringify({ ft: top.ft, num: top.num, br: top.br })}`);
          if (top.dirs.length !== 2 || top.dirs[0] === top.dirs[1] || !top.dirs.every((h) => /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=[^&]+&destination_place_id=[\w-]+$/.test(h))) bad(`foot Directions ${top.dirs.join(' ')}`);
          // Each branch in the foot is a pin that leads to the Branches chapter, where the branch is shown with its map.
          if (top.wheres.length !== 2 || !top.wheres.every((w) => /^index\.html#branches$/.test(w.h) && w.pin && w.tall >= 48)) bad(`foot pins ${JSON.stringify(top.wheres)}`);
          if (!top.follow.some((h) => /instagram\.com\/almankal/.test(h))) bad(`foot socials ${top.follow.join(' ')}`);
          // The foot carries no map (a founder's note, 19 December 2026: the maps live where the branches are shown).
          // No map box that is on show anywhere on the page is left without an address to load.
          await page.evaluate(() => document.querySelector('footer.ft').scrollIntoView({ block: 'end', behavior: 'instant' })); await page.waitForTimeout(900);
          const fm = await page.evaluate(() => ({ maps: document.querySelectorAll('footer.ft iframe, footer.ft .ft-map').length, empty: Array.from(document.querySelectorAll('iframe')).filter((f) => f.getClientRects().length > 0 && !f.getAttribute('src') && !f.dataset.src).length }));
          if (fm.maps || fm.empty) bad(`the foot has ${fm.maps} maps (it should carry none), and ${fm.empty} map boxes on show have no address`);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
        }
        // What guests say: with reviews in REVIEWS (content.js) the part shows one slip for each, word for word with the guest's name and stars, nothing cut off; with
        // no reviews the part stays hidden. The slips pass by themselves, slowly enough to read, in the reading font at 16px or more,
        // each with the listing it stands on and its branch, with the two branches' ratings beside the title, and they stop under the mouse and with their button (Basha, 23
        // December 2026: "bring back the auto scroll ... same goes with reviews"; Prince Weezy, 22 December 2026: a review must be readable to its end). The sentence that
        // explained the reviews is gone (Basha, 24 December 2026: "ofc itll be word for word"), so the listing on every slip is what says where they come from.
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
          if (sy.missing || (sy.want ? sy.hidden || sy.slips !== sy.want || sy.said !== sy.want || sy.cut || sy.moved < 4 || sy.moved > 40 || sy.over > 0 : !sy.hidden)) bad(`the reviews ${JSON.stringify(sy)}`);
          if (sy.want && !sy.hidden) {
            const x = () => page.evaluate(() => document.querySelector('#reviews .say:not([data-copy])').getBoundingClientRect().left);
            const lv = await page.evaluate(() => { const el = document.querySelector('#reviews'), q = el.querySelector('blockquote p'), cs = getComputedStyle(q), h = document.querySelector('.says .t'), hs = getComputedStyle(h);
              return { size: parseFloat(cs.fontSize), caps: cs.textTransform, src: Array.from(el.querySelectorAll('.say:not([data-copy])')).filter((x, i) => { const r = REVIEWS.filter((y) => y && y.text && y.name)[i], w = Array.from(x.querySelectorAll('figcaption span i')).map((y) => y.textContent.trim()); return !r || !r.source || w[0] !== r.source || (!!r.branch && !w[1]); }).length, title: h.textContent.trim(), tall: parseFloat(hs.fontSize), rates: Array.from(document.querySelectorAll('.says-rate .rt-v')).filter((b) => /^[0-9٠-٩][.٫][0-9٠-٩]$/.test(b.textContent.trim())).length, stars: Math.round(el.querySelector('.say-stars svg').getBoundingClientRect().width) }; });
            if (lv.size < 16 || lv.caps !== 'none' || lv.src || !lv.title || lv.rates !== 2 || lv.stars < 18) bad(`the reviews are not plainly reviews, or not readable ${JSON.stringify(lv)}`);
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
        // The two branches: both there, Directions that open a route, the one number. Each branch is a slip that carries its own tour film (Gardens first: reel-8, then
        // Sweifieh: reel-4) and its own smaller map, fetched as it comes near; nothing is chosen and no branch is "on" (a founder, 19 December 2026: "make the location a bit
        // smaller compared with the reel ... one right one left"). Phones: a layer over the map opens the branch in Google Maps.
        // Each map, each tap layer and each Directions link names the branch's own Google listing (its cid or place id, verified on 22 December 2026), not a search for
        // words: a search for the street showed an empty map. Under each map stand a pin and the street, so the box is never blank while the map loads or if it cannot.
        const places = async () => {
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
            if (m.fw < 140 || m.fh < 250 || m.fh < m.h) bad(`the tour of ${m.k} is not the larger part ${JSON.stringify(m)}`);
          });
          // Two slips of one build and one size, one under the other on every screen (Basha, 24 December 2026: "make them undereachother just like you did it on teh
          // phone"). On a laptop the tour, the words and the map stand in one row on each, the two pictures level and equally tall; the tour never lies on the map (its name and
          // terms stay readable) and nothing leaves its slip.
          const two = await page.evaluate(() => { const b = (q) => Array.from(document.querySelectorAll(q)).map((x) => x.getBoundingClientRect()), p2 = b('.place'), m = b('.place-map'), t = b('.place-tour'), w = b('.place-what'), hit = (r, q) => q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1; return { below: p2[1].top >= p2[0].bottom, same: Math.round(Math.max(Math.abs(p2[0].left - p2[1].left), Math.abs(p2[0].width - p2[1].width), Math.abs(p2[0].height - p2[1].height))), on: m.filter((r, i) => hit(r, t[i]) || hit(r, w[i]) || hit(t[i], w[i])).length, out: [m, t, w].reduce((n, a) => n + a.filter((r, i) => r.left < p2[i].left - 1 || r.right > p2[i].right + 1 || r.top < p2[i].top - 1 || r.bottom > p2[i].bottom + 1).length, 0), row: m.filter((r, i) => Math.abs(r.top - t[i].top) <= 1 && Math.abs(r.height - t[i].height) <= 1 && w[i].top < r.bottom && w[i].bottom > r.top).length }; });
          if (!two.below || two.same > 1 || two.on || two.out || (!phone && two.row !== 2)) bad(`the two slips ${JSON.stringify(two)}`);
        };
        // A phone's first screen: every button of the introduction sits fully above the bottom bar, at the tool's size and on a short phone (667 high). There are two
        // (the menu, the branches), side by side, and they are measured on four more windows, as phones show them with the browser's own bars
        // open (390 x 664, 360 x 640, 375 x 553, 320 x 568): the whole logo is to be seen there too, and nothing reaches past the window's sides.
        if (phone && p === 'home') {
          for (const [ww, hh] of [[vp.width, vp.height], [vp.width, 667], [390, 664], [360, 640], [375, 553], [320, 568]]) {
            await page.setViewportSize({ width: ww, height: hh }); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(350);
            const fs = await page.evaluate(() => { const as = Array.from(document.querySelectorAll('.cover a.btn')).map((a) => a.getBoundingClientRect()); const bar = document.querySelector('nav.bar'); return as.length && bar ? { n: as.length, end: Math.round(Math.max.apply(null, as.map((r) => r.bottom))), rows: new Set(as.map((r) => Math.round(r.top))).size, small: Math.round(Math.min.apply(null, as.map((r) => r.height))), bar: Math.round(bar.getBoundingClientRect().top) } : null; });
            if (!fs || fs.end > fs.bar || fs.n !== 2 || fs.rows !== 1 || fs.small < 48) bad(`first screen at ${ww} x ${hh}: the introduction's buttons are under the bottom bar, or not side by side ${JSON.stringify(fs)}`);
            const lg = await page.evaluate(() => { const m = document.querySelector('.cover-top .man'), i = m && Array.from(m.querySelectorAll('img')); if (!m) return null; const r = m.getBoundingClientRect(), s = getComputedStyle(m); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), left: Math.round(r.left), right: Math.round(r.right), pics: i.length && i.every((x) => x.complete && x.naturalWidth > 0 && x.getBoundingClientRect().width > 40), shown: s.visibility === 'visible' && +s.opacity === 1 && (s.clipPath === 'none' || !s.clipPath), hit: m.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)), wide: document.documentElement.scrollWidth - innerWidth }; });
            if (!lg || lg.w < 60 || lg.h < 60 || lg.top < 0 || lg.left < 0 || lg.right > ww || !lg.pics || !lg.shown || !lg.hit || lg.wide > 0) bad(`first screen at ${ww} x ${hh}: the logo is not all there, or the page is wider than the window ${JSON.stringify(lg)}`);
          }
          await page.setViewportSize(vp); await page.waitForTimeout(250);
        }
        // A phone's bar is pinned to the window: its foot is the window's foot before and after a scroll. (From 19 to 21 December 2026 a shared rule made the bar an
        // ordinary block at the end of the page, and no check saw it: the checks above measured the bar wherever it stood.)
        if (phone) {
          for (const y of [0, 700]) {
            await page.evaluate((yy) => scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(250);
            const pin = await page.evaluate(() => { const bar = document.querySelector('nav.bar'); if (!bar) return null; const r = bar.getBoundingClientRect(); return { pos: getComputedStyle(bar).position, foot: Math.round(r.bottom), win: innerHeight, h: Math.round(r.height) }; });
            if (!pin || pin.pos !== 'fixed' || Math.abs(pin.foot - pin.win) > 1 || pin.h < 50) bad(`the phone bar is not pinned to the window at scroll ${y} ${JSON.stringify(pin)}`);
          }
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
        }
        // A link to the page that is open never loads it again (found on 25 December 2026: the host shows index.html at "/" and menu.html at "/menu", so the logo, the pins in the foot and
        // the bar's Menu, whose links name the file, each opened the same page a second time). From far down the page each of them brings the reader to its place, on the page as it stands.
        if (p !== 'lost') {
          const mine = await page.evaluate(() => { const seen = []; Array.from(document.querySelectorAll('a[href]')).forEach((a) => { const h = a.getAttribute('href'); if (h[0] === '#' || a.target === '_blank' || !a.getClientRects().length || getComputedStyle(a).visibility === 'hidden' || !MK.here(new URL(a.href)) || seen.includes(h)) return; seen.push(h); a.dataset.mine = seen.length - 1; }); return seen; });
          if (mine.join() !== (p === 'home' ? 'index.html,index.html#branches' : phone ? 'menu.html' : '')) bad(`the links to the page that is open are ${mine.join(' ') || 'none'}`);
          for (let i = 0; i < mine.length; i++) {
            await page.evaluate(() => { window.__same = true; scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); }); await page.waitForTimeout(350);
            await press(`[data-mine="${i}"]`); await page.waitForTimeout(1600);
            const g = await page.evaluate((id) => ({ same: window.__same === true, at: location.pathname + location.hash, top: Math.round(id ? document.getElementById(id).getBoundingClientRect().top : scrollY), veil: +getComputedStyle(document.querySelector('#veil') || document.body).opacity }), mine[i].split('#')[1] || '');
            if (!g.same || g.at !== '/' + PAGES[p] + (mine[i].includes('#') ? '#' + mine[i].split('#')[1] : '') || Math.abs(g.top) > 90) bad(`a press on the link ${mine[i]} ${g.same ? 'does not land on its place' : 'loads the page again'} ${JSON.stringify(g)}`);
          }
          await page.goto(own, { waitUntil: 'load' }); await page.waitForTimeout(700);   // the checks below meet the page as it opens
        }
        if (p === 'home') {
          // Franchising: four figures that count up to the facts once they are on screen, each branch's Google rating as five stars, lit as far as the rating in content.js (they stand
          // beside the title of the reviews), the form on show, on paper on the yellow chapter, and a call to action that leads to it (not drawn where the form itself stands beside
          // the title, on a laptop). The years are the coals of the story, and the steps and the sentences under the figures are gone (Basha Kishtaini, 24 December 2026: "remove
          // any unnessary sentences").
          await page.evaluate(() => document.querySelector('.facts').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2300);
          await page.evaluate(() => document.querySelector('[data-rated]').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2300);
          const fr = await page.evaluate(() => { const box = document.querySelector('#franchise'); const cta = Array.from(box.querySelectorAll('a.btn[href="#enquire"]')); const f = document.querySelector('#enq'), lat = (x) => +String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
            return { cta: cta.length, shown: cta.filter((a) => a.getClientRects().length > 0).length, beside: (() => { const h = document.querySelector('#h-fr'), e = document.querySelector('.enq-box'); if (!h || !e) return false; const a = h.getBoundingClientRect(), b = e.getBoundingClientRect(); return b.top < a.bottom && b.bottom > a.top && (b.left >= a.right || b.right <= a.left); })(), figs: Array.from(box.querySelectorAll('.facts .fact-n')).map((x) => [lat((x.querySelector('.fig-v') || x).textContent), lat((x.querySelector('.fig-sr') || x).textContent)]), menu: [MENU.reduce((n, c) => n + c.items.length, 0), MENU.length], rated: Array.from(document.querySelectorAll('main [data-rated] .rt')).map((b, i) => ({ k: b.querySelector('.rt-k').textContent.trim().length > 1, v: +b.querySelector('.rt-v').textContent.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660).replace('٫', '.'), want: RATED.branches[i].stars, lit: +Array.from(b.querySelectorAll('.st-on')).reduce((n, s) => n + s.getBoundingClientRect().width / s.parentNode.getBoundingClientRect().width, 0).toFixed(2), seen: Array.from(b.querySelectorAll('.st-on')).every((s) => getComputedStyle(s).opacity === '1'), say: (b.querySelector('.rt-stars').getAttribute('aria-label') || '').length > 3, n: b.querySelector('.rt-n').textContent.trim().length > 3 })), drawn: !!document.querySelector('main [data-rated].drawn'), counting: box.querySelectorAll('[data-fig], .fig-v').length, since: box.querySelectorAll('[data-since]').length, hidden: box.querySelectorAll('.graph[hidden]').length, panel: getComputedStyle(document.querySelector('#enquire')).backgroundColor, steps: box.querySelectorAll('.steps li').length, form: !!f && !f.hidden && box.contains(f) && f.getBoundingClientRect().height > 300, tel: Array.from(box.querySelectorAll('.enq-box a[href^="tel:"]')).length }; });
          const yrs = new Date().getFullYear() - 1985, sum = fr.menu[0];
          const figsOk = fr.figs.length === 4 && !fr.figs.some((x) => !(x[0] > 0) || x[0] !== x[1]) && fr.figs[0][0] === yrs && fr.figs[1][0] === 2 && fr.figs[2][0] === sum && fr.figs[3][0] === fr.menu[1] && fr.menu[1] === 9 && !fr.since;
          if (fr.cta !== 1 || (fr.shown !== 1 && !fr.beside) || !figsOk || fr.rated.length !== 2 || fr.rated.some((b) => !b.k || b.v !== b.want || Math.abs(b.lit - b.want) > .06 || !b.seen || !b.say || !b.n) || !fr.drawn || fr.hidden || fr.panel !== 'rgb(255, 247, 223)' || fr.steps || !fr.form || !fr.tel) bad(`franchising ${JSON.stringify(fr)}`);
          // Back to the top, where the page stood before this walk (films that are off screen rest, and the checks below look at the first screen).
          await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(700);
        }

        // ----- the home page, chapter by chapter (DESIGN.md, sections 19 and 20) -----
        if (p === 'home') {
          // The order: the opening, the menu with the signature dishes and the reviews, charcoal with the reels, the branches, the story, franchising.
          const order = await page.evaluate(() => Array.from(document.querySelectorAll('main > section')).map((x) => x.id).join());
          if (order !== 'cover,menu,charcoal,branches,story,franchise') bad(`order is ${order}`);
          if (await n('#fire-film video') !== 4 || await n('#beats .word') !== 4) bad('not 4 charcoal films');
          if (await n('#plates .plate') !== 6) bad('signature is not 6 plates');
          // The grounds are flat (Basha Kishtaini, 24 December 2026: the sunset gradients take "away from teh clean look", and white is the answer to them): no chapter, no
          // stand and no foot has a gradient for its ground, and the menu, Instagram and the story stand on white.
          const flat = await page.evaluate(() => Array.from(document.querySelectorAll('.stand, .ch, .says, .insta, footer.ft, #rail')).map((e) => { const c = getComputedStyle(e); return { k: e.id || e.className, g: c.backgroundImage, c: c.backgroundColor }; }));
          if (flat.some((x) => x.g !== 'none') || ['menu', 'watch', 'story'].some((k) => (flat.find((x) => x.k === k) || {}).c !== 'rgb(255, 255, 255)')) bad(`a ground is not flat, or not white ${JSON.stringify(flat)}`);
          // The opening's title is one block of three lines: "on the", the word "coals" and "since 1985", the second and the third as wide as the block. The word is a picture of
          // burning char that stands exactly on its own letters; the letters stay in the text. Two ways on: the menu on a red button, the branches on a lined one.
          const ttl = await page.evaluate(() => { const h = document.querySelector('#h-cover'), W = h.getBoundingClientRect(), ink = (l) => { const r = document.createRange(); r.selectNodeContents(l); return r.getBoundingClientRect(); }, ls = Array.from(h.querySelectorAll('.ln')), ch = h.querySelector('.char'), im = ch && ch.querySelector('img'), pic = im ? im.getBoundingClientRect() : { left: 0, right: 0 }, w2 = ch.getBoundingClientRect(), as = Array.from(document.querySelectorAll('.cover a.btn'));
            return { lines: ls.length, wide: ls.map((l) => +(ink(l).width / W.width).toFixed(3)), size: Math.round(parseFloat(getComputedStyle(ls[1]).fontSize)), word: ch.textContent.trim(), burns: !!im && im.naturalWidth >= 600 && ch.classList.contains('pic') && pic.left <= w2.left + 2 && pic.right >= w2.right - 2, label: h.getAttribute('aria-label'), go: as.map((a) => a.getAttribute('href')).join(), kinds: as.map((a) => a.className.replace(/^btn\s+/, '')).join(), words: as.every((a) => a.querySelector('span').textContent.trim().length > 3) }; });
          if (ttl.lines !== 3 || ttl.wide.some((x) => x > 1.02) || ttl.wide[1] < .94 || ttl.wide[2] < .98 || ttl.wide[0] > .55 || !ttl.word || !ttl.burns || !ttl.label || ttl.label.indexOf(ttl.word) < 0 || ttl.go !== '#menu,#branches' || ttl.kinds !== 'btn-red,btn-line' || !ttl.words || ttl.size < (phone ? 90 : 130)) bad(`the opening's title ${JSON.stringify(ttl)}`);
          // Its film: Al Mankal's own film beside the words (a phone: over them), in its own colours, forward, without sound, turning over by itself, with its first picture in
          // place before it plays; it starts again after a stop. (A phone's film was a third of the window until 25 December 2026; since then the first screen also holds the coals
          // at the foot of the page, so it is at least a fifth, and the check of the mankal below holds the whole first screen together.)
          const film = await page.evaluate(async () => { const v = document.querySelector('.cover-film video'); if (!v) return null; const a = v.currentTime; await new Promise((r) => setTimeout(r, 900)); const f = v.getBoundingClientRect(), c = document.querySelector('#cover').getBoundingClientRect(), d = v.currentTime - a, s = getComputedStyle(v); return { src: (v.currentSrc || '').split('/').pop(), muted: v.muted, loop: v.loop, moved: d > 0 || v.currentTime < a, paused: v.paused, poster: (v.getAttribute('poster') || '').split('/').pop(), wide: +(f.width / c.width).toFixed(2), tall: +(f.height / innerHeight).toFixed(2), clear: s.filter === 'none' && s.opacity === '1' && s.mixBlendMode === 'normal' }; });
          if (!film || !/^hero-tall/.test(film.src) || !film.muted || !film.loop || film.paused || !film.moved || film.poster !== 'hero-tall.webp' || film.wide < (phone ? .98 : .55) || film.tall < (phone ? .2 : .75) || !film.clear) bad(`the opening's film ${JSON.stringify(film)}`);
          await filmBack('.cover-film video');
          // A film that broke off on the way plays on from the browser's own memory (core.js; the host hands films out whole, and Safari's engine can lose one over that).
          const kept = await page.evaluate(async () => { const v = document.querySelector('.cover-film video'), t0 = performance.now(), on = () => /^blob:/.test(v.src) && !v.paused && v.currentTime > .1; v.dispatchEvent(new Event('error')); while (performance.now() - t0 < 6000 && !on()) await new Promise((r) => setTimeout(r, 100)); return { on: on(), src: v.src.slice(0, 5), paused: v.paused, at: v.currentTime }; });
          if (!kept.on) bad(`the opening's film does not play on after it broke off ${JSON.stringify(kept)}`);
          // The mankal runs along the foot of the opening, from one side of the page to the other, between the opening and the menu, its picture loaded (a founder, 25 December 2026:
          // "being at the bottom of the page with coal and fire and all that underneath in a clean suitable way"). It is part of the first screen everywhere: a laptop shows it whole,
          // a phone shows its coals above the bottom bar, with the film, the title and both buttons over it.
          // (Where this browser can draw the living fire it does so here too, in software; how it looks on a real graphics card is looked at by hand.)
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
          const mk = await page.evaluate(() => { const st = document.querySelector('.stand'), e = document.querySelector('#mankal'), i = e && e.querySelector('img'); if (!i || !st) return null; const r = e.getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect(); const p = i.getBoundingClientRect(), s = st.getBoundingClientRect(), bar = document.querySelector('.bar').getBoundingClientRect(), foot = bar.height ? bar.top : innerHeight, go = Math.max.apply(null, Array.from(document.querySelectorAll('.cover a.btn')).map((a) => a.getBoundingClientRect().bottom)); return { file: (i.currentSrc || '').split('/').pop(), pic: i.naturalWidth, off: Math.round(Math.max(0, m.left - r.left, r.right - m.right)), gap: Math.round(Math.max(0, p.left - m.left, m.right - p.right)), seen: Math.round(foot - s.top), whole: s.bottom <= foot + 14, clear: Math.round(s.top - go), top: +(r.top / innerHeight).toFixed(2), prev: st.previousElementSibling.id, next: st.nextElementSibling.id }; });
          if (!mk || !/^(sm-)?mankal(-1484)?\.webp$/.test(mk.file) || mk.pic < (phone ? 1200 : vp.width) || mk.off || mk.gap > 1 || mk.clear < 8 || (phone ? mk.seen < 50 : !mk.whole) || mk.top > .9 || mk.prev !== 'cover' || mk.next !== 'menu') bad(`the mankal ${JSON.stringify(mk)}`);
          // Neither fire goes out, not even for a moment, while the window crosses the phone's width (a phone turned on its side) and takes its pictures in the other size.
          if (!phone) {
            await page.evaluate(() => { const o = (q) => { const e = document.querySelector(q); return e ? +getComputedStyle(e).opacity : 0; }, w = window.__fires = { word: 1, mankal: 1, on: true }; (function look() { w.word = Math.min(w.word, Math.max(o('.char .ov img'), o('.char .ov canvas'))); w.mankal = Math.min(w.mankal, Math.max(o('#mankal img'), o('#mankal canvas'))); if (w.on) requestAnimationFrame(look); })(); });
            await page.setViewportSize({ width: 690, height: vp.height }); await page.waitForTimeout(700);
            await page.setViewportSize(vp); await page.waitForTimeout(900);
            const lit = await page.evaluate(() => { const w = window.__fires; w.on = false; return { word: +w.word.toFixed(2), mankal: +w.mankal.toFixed(2) }; });
            if (lit.word < .9 || lit.mankal < .9) bad(`a fire goes out while the window is turned ${JSON.stringify(lit)}`);
          }
          // The order of sizes: the opening's word is the largest, the chapters' titles are one size (two stand near it: the charcoal one in its narrow column, the story's beside
          // its year), and inside a chapter the page, the column and the dish follow, each smaller than the last.
          const fsz = await page.evaluate(() => { const f = (q) => Math.round(parseFloat(getComputedStyle(document.querySelector(q)).fontSize) * 10) / 10; return { h1: f('#h-cover .l2'), menu: f('#h-menu'), fire: f('#h-fire'), feed: f('#h-feed'), says: f('.says .t'), br: f('#h-br'), st: f('#h-st'), fr: f('#h-fr'), page: f('.mpage h3'), col: f('.mcol h4'), sig: f('#h-sig'), place: f('.place h3'), dish: f('.mcol .ln') }; });
          if (!(fsz.h1 > fsz.menu * 1.5 && [fsz.feed, fsz.says, fsz.br, fsz.fr].every((x) => x === fsz.menu) && [fsz.fire, fsz.st].every((x) => x > fsz.menu * .75 && x < fsz.menu * 1.15) && fsz.menu > fsz.page * 1.25 && fsz.menu > fsz.place * 1.25 && fsz.menu > fsz.sig * 1.25 && fsz.page > fsz.col && fsz.col > fsz.dish && fsz.dish >= 16)) bad(`order of sizes ${JSON.stringify(fsz)}`);
          // The menu, printed on one card of four pages: every dish of menu-data.js by its full name and its price, in the restaurant's own order, no name cut off and no price on
          // a line of its own; four tabs, each a thumb tall; a page's own plate loaded; the way to the whole menu under it.
          await page.evaluate(() => document.querySelector('#mcard').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(700);
          const sheet = await page.evaluate(() => { const L = document.documentElement.lang, by = (k) => MENU.find((c) => c.key === k).items, want = ['meals', 'diet-meal', 'jm3at-offer', 'chicken', 'sandwiches', 'cold-appetizers', 'hot-appetizers', 'drinks', 'sauces'].reduce((a, k) => a.concat(by(k)), []), ls = Array.from(document.querySelectorAll('#mpages .mcol li')), box = document.querySelector('#mpages').getBoundingClientRect(), pg = document.querySelector('#mpages .mpage').getBoundingClientRect();
            return { pages: document.querySelectorAll('#mpages .mpage').length, fits: Math.abs(pg.width - box.width) <= 1, dishes: ls.length, all: want.length, right: ls.filter((x, i) => want[i] && x.querySelector('.nm').textContent.trim() === want[i][L] && +x.querySelector('.price').textContent.trim() === +want[i].price).length, wide: ls.filter((x) => { const l = x.firstElementChild, nb = l.querySelector('.nm').getClientRects(), pr = l.querySelector('.price').getBoundingClientRect(), last = nb[nb.length - 1]; return l.scrollWidth > l.clientWidth + 1 || Math.abs((pr.top + pr.height / 2) - (last.top + last.height / 2)) > last.height * .75; }).map((x) => x.textContent.trim()), tabs: Array.from(document.querySelectorAll('#mtabs button')).filter((x) => x.textContent.trim().length > 2).length, small: Math.round(Math.min.apply(null, Array.from(document.querySelectorAll('#mtabs button, #mpages button.ln')).map((x) => x.getBoundingClientRect().height).concat([99]))), whole: document.querySelector('.mfoot a.btn').getAttribute('href') }; });
          if (sheet.pages !== 4 || !sheet.fits || sheet.dishes !== DISHES || sheet.all !== DISHES || sheet.right !== DISHES || sheet.wide.length || sheet.tabs !== 4 || sheet.small < (phone ? 44 : 40) || sheet.whole !== 'menu.html') bad(`the menu's card ${JSON.stringify(sheet)}`);
          // Its pages are swiped like photos on a phone: one page shows at a time and rests exactly in the card, its tab is the marked one, and it is reached with a tab, with the
          // arrow keys, with a finger and with the mouse; a throw of the mouse is not a press on the dish under it.
          const onPage = () => page.evaluate(() => { const b = document.querySelector('#mpages'), r = b.getBoundingClientRect(), ps = Array.from(b.children).map((x) => x.getBoundingClientRect()), i = ps.findIndex((x) => Math.abs(x.left - r.left) < 1.5), tabs = Array.from(document.querySelectorAll('#mtabs button')), red = document.querySelector('#mtabs .mtab-on').getBoundingClientRect(), t = tabs.findIndex((x) => x.hasAttribute('aria-current')); return { i, t, marks: tabs.filter((x) => x.hasAttribute('aria-current')).length, red: t < 0 ? 99 : Math.round(Math.abs((red.left + red.width / 2) - (tabs[t].getBoundingClientRect().left + tabs[t].getBoundingClientRect().width / 2))) }; });
          const atPage = async (how, i) => { await page.waitForTimeout(1000); const g = await onPage(); if (g.i !== i || g.t !== i || g.marks !== 1 || g.red > 3) bad(`the menu's card, ${how}: page ${i + 1} does not rest in it ${JSON.stringify(g)}`); };
          await atPage('at rest', 0);
          await press('#mtabs button:nth-of-type(3)'); await atPage('a press on the third tab', 2);
          await page.focus('#mpages'); await page.keyboard.press(l === 'ar' ? 'ArrowRight' : 'ArrowLeft'); await atPage('an arrow key back', 1);
          await swipeRow('#mpages'); await atPage(phone ? 'a finger' : 'the mouse', 2);
          if (await page.evaluate(() => !document.querySelector('#dish-sheet').hidden)) bad('a swipe of the menu\'s page opened a dish');
          await press('#mtabs button:nth-of-type(1)'); await atPage('a press on the first tab', 0);
          // A dish of the card that has a photo opens it large; from there every photo of the menu is one swipe, one press or one arrow key away.
          const large = () => page.evaluate(() => { const s = document.querySelector('#dish-sheet'), f = s.querySelector('.shot:not([aria-hidden])'), im = f && f.querySelector('img'), r = f ? f.getBoundingClientRect() : { left: 0, right: 0 }, row = document.querySelector('#album'), b = row.getBoundingClientRect(), side = parseFloat(getComputedStyle(row).paddingInlineStart), in_ = document.documentElement.dir === 'rtl' ? b.right - r.right : r.left - b.left; return { open: !s.hidden && s.classList.contains('open'), one: s.querySelectorAll('.shot:not([aria-hidden])').length, all: s.querySelectorAll('.shot').length, name: f ? f.querySelector('.nm').textContent.trim() : '', price: f ? f.querySelector('.price').textContent.trim() : '', sec: document.querySelector('#album-sec').textContent.trim(), pic: !!im && im.complete && im.naturalWidth > 100 && /\/assets\/img\/m\//.test(im.currentSrc), rests: !!f && Math.abs(in_ - side) < 2, buttons: s.querySelectorAll('button').length }; });
          const first = await page.evaluate(() => document.querySelector('#mpages button.ln .nm').textContent.trim());
          await press('#mpages button.ln'); await page.waitForTimeout(900); const g0 = await large();
          if (!g0.open || g0.one !== 1 || g0.all !== PHOTO_N || g0.name !== first || !/\d/.test(g0.price) || !g0.sec || !g0.pic || !g0.rests || g0.buttons !== 3) bad(`a dish of the card, large ${JSON.stringify({ first, g0 })}`);
          if (phone) await swipeRow('#album'); else await press('#dish-sheet .next'); await page.waitForTimeout(1000); const g1 = await large();
          if (phone) await swipeRow('#album', true); else await page.keyboard.press(l === 'ar' ? 'ArrowRight' : 'ArrowLeft'); await page.waitForTimeout(1000); const g2 = await large();
          if (g1.one !== 1 || g1.name === g0.name || !g1.pic || !g1.rests || g2.name !== g0.name) bad(`the large photos do not follow one another ${JSON.stringify({ g0: g0.name, g1, g2: g2.name })}`);
          await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          if (!(await shut('#dish-sheet'))) bad('the dish did not close');
          // The signature dishes: a press on a plate shows it; left alone they move on by themselves, one after the other; the mouse over them and their button both hold them.
          await page.mouse.move(2, 2); await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); document.querySelector('#sig-row').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await page.waitForTimeout(400);
          const look = () => page.evaluate(() => { const r = document.querySelector('#sig-row').getBoundingClientRect(), s = Array.from(document.querySelectorAll('#sig-row .sig')).find((x) => Math.abs(x.getBoundingClientRect().left - r.left) < 1.5), i = Array.from(document.querySelectorAll('#plates .plate')).findIndex((b) => b.getAttribute('aria-pressed') === 'true'), it = MK.SIG[i] || {}; return { i, name: s ? s.querySelector('.sig-n').textContent.trim() : '', price: s ? s.querySelector('.sig-p').textContent.trim() : '', same: !!s && s.querySelector('.sig-n').textContent.trim() === it[MK.lang] && s.querySelector('.sig-p').textContent.indexOf(MK.num(it.price)) === 0, pic: !!s && s.querySelector('img').naturalWidth > 600 }; });
          // Looked at while a dish slides in there is none at rest, so a look waits for one (a slide takes about half a second; after two seconds without a dish at rest it is a fault).
          const plate = async () => { let x = await look(); for (let k = 0; k < 13 && !x.name; k++) { await page.waitForTimeout(150); x = await look(); } return x; };
          const p0 = await plate(); await page.waitForTimeout(5900); const p1 = await plate();
          if (p0.i === p1.i || p0.name === p1.name || !p0.same || !p1.same || !p1.pic) bad(`the signature dishes do not move on by themselves ${JSON.stringify({ p0, p1 })}`);
          await press('#plates .plate:nth-child(5)'); await page.waitForTimeout(1000); const p2 = await plate();
          if (p2.i !== 4 || !p2.same) bad(`a press on a signature plate shows another ${JSON.stringify(p2)}`);
          await press('#sig-stop'); await page.mouse.move(2, 2); await page.waitForTimeout(phone ? 5400 : 400); const p3 = await plate();
          if (p3.i !== 4 || (await page.getAttribute('#sig-stop', 'aria-pressed')) !== 'true') bad(`the signature dishes do not stop with their button ${JSON.stringify(p3)}`);
          await press('#sig-stop');
          if (!phone) { await page.hover('#sig-row'); await page.waitForTimeout(150); if (await page.evaluate(() => { const b = document.querySelector('#plates .plate[aria-pressed="true"] i b'); return getComputedStyle(b).animationPlayState !== 'paused'; })) bad('the signature dishes do not wait under the mouse'); await page.mouse.move(2, 2); }
          // Cooked over charcoal: one scene; one film plays at a time, in its own colours with nothing laid over it but the dark at its inner edge; a press on a word shows its film
          // and its words, and a film that has ended hands over to the next.
          await page.evaluate(() => document.querySelector('#fire-film').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(1500);
          const fire = () => page.evaluate(() => { const on = (q) => Array.from(document.querySelectorAll(q)).map((x) => x.classList.contains('on') ? 1 : 0).join(''), v = document.querySelector('#fire-film video.on'), s = getComputedStyle(v); return { film: on('#fire-film video'), word: on('#beats .word'), tx: on('#beat-tx > div'), plays: Array.from(document.querySelectorAll('#fire-film video')).map((x) => (x.paused ? 0 : 1)).join(''), clear: s.filter === 'none' && +s.opacity > .99 && s.mixBlendMode === 'normal' }; });
          const same = (f, k) => f.clear && [f.film, f.word, f.tx, f.plays].every((x) => x === '0000'.slice(0, k) + '1' + '0000'.slice(k + 1));
          // Beside the four words lies a slim mankal, and its fire always reaches the word whose film is playing: past its middle, and never to the next word (26 December 2026).
          const bed = () => page.evaluate(() => { const b = document.querySelector('#bed'), r = b.getBoundingClientRect(), w = document.querySelector('#beats .word.on').getBoundingClientRect(), up = r.height > r.width, rtl = document.documentElement.dir === 'rtl', run = (b.reach ? b.reach.to : -9) * (up ? r.height : r.width); return { past: Math.round(run - (up ? w.top + w.height / 2 - r.top : rtl ? r.right - w.left - w.width / 2 : w.left + w.width / 2 - r.left)), room: Math.round((up ? w.height : w.width) / 2 + 12), pic: b.querySelector('img').naturalWidth }; });
          const f0 = await fire(), b0 = await bed(); await press('#beats li:nth-child(3) .word'); await page.waitForTimeout(1500); const f1 = await fire(), b1 = await bed();
          if ([b0, b1].some((b) => b.past < 0 || b.past > b.room || b.pic < 1400)) bad(`the slim mankal beside the four words ${JSON.stringify({ b0, b1 })}`);
          await page.evaluate(() => { const v = document.querySelector('#fire-film video.on'); v.dispatchEvent(new Event('ended')); }); await page.waitForTimeout(1500); const f2 = await fire();
          if (!same(f0, f0.film.indexOf('1')) || !same(f1, 2) || !same(f2, 3)) bad(`the charcoal scene ${JSON.stringify({ f0, f1, f2 })}`);
          // "See it before you taste it": plainly from Instagram (the account by name, its picture large, its way to follow), and the restaurant's own reels (WATCH in content.js)
          // passing by, each with its name; one plays at a time, never two. No still picture taken from Instagram stands in the part (only the films' own opening frames).
          await strip('#reels', WATCH_N);
          const w0 = await page.evaluate(() => { const row = document.querySelector('#reels'), own = Array.from(row.querySelectorAll('.rl:not([data-copy])')), vs = own.map((x) => x.querySelector('video')), all = Array.from(row.querySelectorAll('video')), acct = Array.from(document.querySelectorAll('#watch a[href="https://www.instagram.com/almankal/"]')), files = vs.map((v) => (v.dataset.src || '').split('/').pop()); return { n: own.length, playing: all.filter((v) => !v.paused).length, names: own.filter((x) => x.querySelector('p').textContent.trim().length > 2).length, labels: Array.from(row.querySelectorAll('.reel-play')).filter((b) => (b.getAttribute('aria-label') || '').length > 4).length === all.length, imgs: Array.from(document.querySelectorAll('#watch img')).filter((i) => !/logo-/.test(i.getAttribute('src'))).length, files: files.every((f) => /^reel-\d+a?\.mp4$/.test(f)) && new Set(files).size === files.length, links: acct.filter((a) => !a.hasAttribute('aria-hidden')).length, ring: Math.round(document.querySelector('#watch .acct-ring').getBoundingClientRect().width), follow: Math.round(document.querySelector('#watch .acct-go').getBoundingClientRect().height), says: /instagram|انستغرام|إنستغرام/i.test(document.querySelector('#watch .insta-head').textContent) && /almankal/.test(document.querySelector('#watch .acct-who').textContent), tall: Math.round(row.querySelector('.tile').getBoundingClientRect().height), win: innerHeight }; });
          if (w0.n !== WATCH_N || w0.n < 4 || w0.playing !== 1 || w0.names !== w0.n || !w0.labels || w0.imgs || !w0.files || w0.links !== 2 || w0.ring < (phone ? 84 : 120) || w0.follow < 48 || !w0.says || w0.tall > w0.win * .5) bad(`the reels from Instagram ${JSON.stringify(w0)}`);
          const most = []; for (let i = 0; i < 6; i++) { most.push(await page.evaluate(() => Array.from(document.querySelectorAll('#reels video')).filter((v) => !v.paused).length)); await page.waitForTimeout(500); }
          if (Math.max.apply(null, most) > 1) bad(`more than one reel plays at once ${most.join()}`);
          // A press on a reel opens that very reel on Instagram, in a tab of its own ("make it so that when u press on the reel it takes u to that": 25 December 2026): every tile, the
          // copies too, carries the address of its own film (code in content.js); its small round button plays it here and opens nothing.
          const ways = await page.evaluate(() => Array.from(document.querySelectorAll('#reels .rl')).filter((x) => { const f = (x.querySelector('video').dataset.src || x.querySelector('video').src).split('/').pop().replace('.mp4', ''), r = REELS.find((q) => q.file === f), a = x.querySelector('a.reel-open'); return !(r && /^[\w-]{11}$/.test(r.code || '') && a && a.getAttribute('href') === `https://www.instagram.com/reel/${r.code}/` && a.target === '_blank' && /noopener/.test(a.rel) && a.getAttribute('aria-label').includes(x.querySelector('p').textContent.trim())); }).length);
          if (ways) bad(`${ways} reels do not lead to themselves on Instagram`);
          await page.evaluate(() => { const r = document.querySelector('#reels').getBoundingClientRect(); scrollTo({ top: r.top + scrollY - (innerHeight - 70 - r.height) / 2, behavior: 'instant' }); }); await page.waitForTimeout(700);
          const mid = (sel) => page.evaluate((q) => { const t = Array.from(document.querySelectorAll('#reels .rl')).sort((a, b) => { const d = (e) => { const r = e.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - innerWidth / 2); }; return d(a) - d(b); })[0], r = t.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * (q === '.tile' ? .4 : .5), to: t.querySelector('a.reel-open').getAttribute('href') }; }, sel);
          const hit = async (at) => { if (phone) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y); await page.waitForTimeout(500); for (const q of ctx.pages()) if (q !== page) await q.close(); };
          const m0 = await mid('.tile'); await hit(m0); const m1 = await mid('.reel-play'); await hit(m1);
          if (reels.length !== 1 || reels[0] !== m0.to) bad(`a press on a reel opens ${reels.join(' ') || 'nothing'}, not ${m0.to}`);
          reels.length = 0; if (!phone) await page.mouse.move(2, 2);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(900);
          if (await page.evaluate(() => Array.from(document.querySelectorAll('#reels video, #fire-film video')).some((v) => !v.paused))) bad('a film further down the page plays on while the first screen is read');
          await says();
          await places();
          // The story: the year is only ever 1985, also while its digits rise into their places (Prince Weezy, 22 December 2026: no counter that runs through wrong years). Beside
          // it lies one long mankal, seen from above, with a coal for every year since: the fire goes through them up to today (a phone: down the page, ahead of the reader), and
          // under a mouse it goes back to the year it points at (reach.to: how far the fire has come, 0 to 1; the picture is 50.4 coals long and begins half a coal before 1985). At their own coals stand the dated lines of HISTORY in content.js: the opening, a guest's own memory (the first sentence
          // of a real review in REVIEWS, word for word, in the language it was written in, with the year the guest names and the guest's first name), and today.
          await page.evaluate(() => document.querySelector('#story').scrollIntoView({ block: 'start', behavior: 'instant' }));
          const yearSeen = []; for (let i = 0; i < 9; i++) { yearSeen.push(await page.evaluate(() => document.querySelector('#year').textContent.trim())); await page.waitForTimeout(90); }
          await page.evaluate(() => document.querySelector('#coals').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500);
          if (phone) for (let i = 0; i < 14; i++) { await page.evaluate(() => scrollBy({ top: 160, behavior: 'instant' })); await page.waitForTimeout(80); }
          await page.waitForFunction(() => document.querySelector('#years').classList.contains('lit'), null, { timeout: 12000 }).catch(() => bad('the fire does not come to today')); await page.waitForTimeout(500);
          const COAL = `(k) => { const b = document.querySelector('#coals'), r = b.getBoundingClientRect(), down = r.height > r.width, p = (down ? r.height : r.width) / 50.4, a = (k + .5) * p; return { down, p, last: Math.round(b.reach.to * 50.4 - 2.05), from: down ? r.top + a : document.documentElement.dir === 'rtl' ? r.right - a - p : r.left + a, mid: down ? r.left + r.width / 2 : r.top + r.height / 2 }; }`;
          const sto = await page.evaluate((fn) => { const coal = eval(fn), lat = (x) => String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)), li = Array.from(document.querySelectorAll('#dates > li')), g = li.find((x) => x.querySelector('blockquote')), r = (typeof REVIEWS !== 'undefined' && Array.isArray(REVIEWS) ? REVIEWS : []).find((x) => x && x.name && /^Since (19|20)\d\d\b/.test(x.text || '')), q = g ? g.querySelector('blockquote p').textContent.replace(/\u00A0\u2026$/, '') : '';
            const box = document.querySelector('#year').getBoundingClientRect(), up = Array.from(document.querySelectorAll('#year i')).every((i) => { const b = i.getBoundingClientRect(); return b.top >= box.top - b.height * .3 && b.bottom <= box.bottom + b.height * .3; });
            // each dated line stands at its own coal: along the row where it lies down, beside it where it runs down the page
            const rtl = document.documentElement.dir === 'rtl', near = li.filter((x) => { const c = coal(+x.dataset.k), b = x.querySelector('.yr').getBoundingClientRect(), all = x.getBoundingClientRect(), now = x.classList.contains('now'); if (c.down) return Math.abs(c.from + c.p / 2 - b.top - b.height / 2) < c.p; const w = now ? all : b; return Math.abs(rtl === now ? c.from - w.left : c.from + c.p - w.right) < c.p; }).length;
            return { year: lat(document.querySelector('#year').textContent.trim()), up, coals: document.querySelector('#coals img').naturalWidth, lit: coal(0).last + 1, rows: li.length, near, first: lat(li[0].querySelector('.yr').textContent.trim()), last: li[li.length - 1].classList.contains('now'), waits: li.filter((x) => x.classList.contains('yet')).length, counting: document.querySelectorAll('#story [data-countup]').length, review: !!r, shown: !!g, word: !!r && q.length > 20 && r.text.indexOf(q) === 0, yr: !!r && !!g && lat(g.querySelector('.yr').textContent.trim()) === r.text.match(/(19|20)\d\d/)[0], by: !!r && !!g && g.querySelector('.by').textContent.indexOf(r.name) >= 0, lang: g ? g.querySelector('blockquote').getAttribute('lang') + ' ' + g.querySelector('blockquote').getAttribute('dir') : '' }; }, COAL);
          const yearsOn = new Date().getFullYear() - 1985 + 1;
          if (new Set(yearSeen).size !== 1 || sto.year !== '1985' || !sto.up || sto.coals < 2000 || sto.lit !== yearsOn || sto.first !== '1985' || !sto.last || sto.near !== sto.rows || sto.waits || sto.counting || sto.shown !== sto.review || (sto.review && (!sto.word || !sto.yr || !sto.by || sto.lang !== 'en ltr')) || sto.rows !== HISTORY_N - (sto.review ? 0 : 1)) bad(`the story ${JSON.stringify({ yearSeen: Array.from(new Set(yearSeen)), yearsOn, sto })}`);
          if (!phone) {
            await page.evaluate(() => document.querySelector('#coals').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(250);
            const c20 = await page.evaluate((fn) => { const c = eval(fn)(20); return { x: c.from + c.p / 2, y: c.mid }; }, COAL);
            await page.mouse.move(c20.x, c20.y, { steps: 6 }); await page.waitForTimeout(700);
            const at = await page.evaluate(() => ({ year: document.querySelector('#yr-at').textContent.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)), lit: Math.round(document.querySelector('#coals').reach.to * 50.4 - 2.05) + 1 }));
            await page.mouse.move(2, 2); await page.waitForTimeout(1100); const back = await page.evaluate(() => Math.round(document.querySelector('#coals').reach.to * 50.4 - 2.05) + 1);
            if (!(+at.year >= 2003 && +at.year <= 2007) || at.lit !== +at.year - 1985 + 1 || back !== yearsOn) bad(`the fire does not follow the mouse along the years ${JSON.stringify({ at, back })}`);
          }
          // The lighting itself (a founder, 26 December 2026: "an animation of lighting it up then like going through with it"), on a page of its own, opened at the story, where the
          // living coals and flames are drawn in software. The coals lie there unlit and no dated line is written yet; a burning match comes to the first coal, 1985, and leaves again;
          // the fire goes through the years and never back, and no line comes up before the fire has come to its coal; it ends at today's. Whoever comes to the chapter again sees it
          // lit again, with the lines standing. With Reduce Motion on, everything is lit from the start and no match comes. On its way in the match carries its flame: the canvas the flame
          // is drawn on goes along with it, point for point (`part`: how far the two lie apart, which must stay the same).
          const lamp = await ctx.newPage(); lamp.on('pageerror', (e) => errors.push('pageerror (the lighting): ' + e.message));
          await lamp.addInitScript(() => {
            window.MANKAL_ANY = true; const seen = window.__fire = []; let was = '';
            window.__jump = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__jump.push([+e.value.toFixed(4), e.sources.map((s) => s.node && (s.node.id || s.node.className || s.node.nodeName)).join(' ')]); })).observe({ type: 'layout-shift', buffered: true });
            const look = () => {
              if (window.__open === undefined && document.body && getComputedStyle(document.body).visibility === 'visible') { const e = document.querySelector('#story'); window.__open = e ? Math.round(e.getBoundingClientRect().top) : 'nothing yet'; }
              const y = document.querySelector('#years'), c = document.querySelector('#coals'), m = document.querySelector('.match'); if (y && c && m && document.querySelector('#dates li[data-k]')) {
                const r = c.getBoundingClientRect(), a = document.querySelector('.blaze').getBoundingClientRect(), down = r.height > r.width, p = (down ? r.height : r.width) / 50.4, on = y.classList.contains('struck'), o = getComputedStyle(m), t = new DOMMatrix(o.transform === 'none' ? '' : o.transform), g = o.transformOrigin.split(' ').map(parseFloat);
                const head = [a.left + g[0] + t.e, a.top + g[1] + t.f], coal = down ? [r.left + r.width / 2, r.top + p] : [document.documentElement.dir === 'rtl' ? r.right - p : r.left + p, r.top + r.height / 2], k = (c.reach ? c.reach.to : 0) * 50.4 - 2.05, li = Array.from(document.querySelectorAll('#dates li'));
                const x = { s: y.className.replace(/^years ?/, ''), k, off: on && o.visibility === 'visible' && m.naturalWidth ? Math.hypot(head[0] - coal[0], head[1] - coal[1]) / p : null, early: li.filter((l) => !l.classList.contains('yet') && +l.dataset.k > k + .8).length, yet: li.filter((l) => l.classList.contains('yet')).length, year: document.querySelector('#yr-at').textContent };
                const v = document.querySelector('.blaze canvas'); if (x.off !== null && k < -2.04 && v && v.style.width) { const q = v.getBoundingClientRect(); x.part = [q.left - head[0], q.top - head[1]]; }
                const now = JSON.stringify(x); if (now !== was) { seen.push(x); was = now; }
              }
              requestAnimationFrame(look);
            }; look();
          });
          const until = (word, ms) => lamp.waitForFunction((w) => document.querySelector('#years').classList.contains(w), word, { timeout: ms }).then(() => true, () => false);
          await lamp.goto(base + '#story'); const st1 = await until('struck', 9000), st2 = await until('going', 6000);
          if (phone) for (let i = 0; i < 14; i++) { await lamp.evaluate(() => scrollBy({ top: 120, behavior: 'instant' })); await lamp.waitForTimeout(160); }
          const st3 = await until('lit', 15000), run = await lamp.evaluate(() => { const w = window.__fire, on = w.filter((x) => x.off !== null), go = w.filter((x) => /going/.test(x.s) && !/lit/.test(x.s)), lat = (x) => +String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)); return { first: w[0] && [w[0].s, w[0].k < -1.9, w[0].yet], near: on.length ? +Math.min.apply(null, on.map((x) => x.off)).toFixed(2) : -1, far: on.length ? Math.round(Math.max.apply(null, on.map((x) => x.off))) : -1, back: go.some((x, i) => i && x.k < go[i - 1].k - .01), steps: go.length, early: Math.max.apply(null, w.filter((x) => !/lit/.test(x.s)).map((x) => x.early)), years: new Set(go.map((x) => x.year)).size, wrong: go.filter((x) => Math.abs(lat(x.year) - 1985 - x.k) > 1.2).length, end: w[w.length - 1], live: document.querySelector('#coals').classList.contains('live'), carried: ((l) => (l.length < 3 ? 'too few pictures' : +Math.max.apply(null, [0, 1].map((n) => Math.max.apply(null, l.map((q) => q[n])) - Math.min.apply(null, l.map((q) => q[n])))).toFixed(1)))(w.filter((x) => x.part).map((x) => x.part)) }; });
          if (!st1 || !st2 || !st3 || !run.live || run.first[0] !== 'cold' || !run.first[1] || run.first[2] !== sto.rows || run.near < 0 || run.near > 2 || run.far < 8 || run.back || run.steps < 8 || run.early || run.years < 6 || run.wrong || run.end.yet || Math.round(run.end.k) + 1 !== yearsOn || !(run.carried < 1.5)) bad(`the years are not lit by the match ${JSON.stringify({ st1, st2, st3, run })}`);
          // An address that names a chapter shows that chapter from the first picture on, not the top of the page and then a jump (assets/js/pages.js: it stays unseen until it stands
          // there). And nothing on the page may jump meanwhile, as the browser itself counts it ("layout shift": a figure search engines read too; under .1 is good, here it is 0).
          const open = await lamp.evaluate(() => window.__open); if (!(Math.abs(open) < 60)) bad(`an address with a chapter first shows another part of the page ${JSON.stringify(open)}`);
          const jump = await lamp.evaluate(() => window.__jump); if (jump.reduce((s, x) => s + x[0], 0) > .02) bad(`the page jumps while the years are lit ${JSON.stringify(jump.slice(0, 4))}`);
          if (phone) {
            // A phone's row is longer than its window: scrolled back up into from the chapter below, it is still lit, and nothing strikes.
            await lamp.evaluate(() => { const r = document.querySelector('#coals').getBoundingClientRect(); scrollBy({ top: r.bottom + 260, behavior: 'instant' }); }); await lamp.waitForTimeout(400); await lamp.evaluate(() => { window.__fire.length = 0; });
            for (let i = 0; i < 8; i++) { await lamp.evaluate(() => scrollBy({ top: -90, behavior: 'instant' })); await lamp.waitForTimeout(110); }
            const up = await lamp.evaluate(() => ({ cls: document.querySelector('#years').className, k: Math.round(document.querySelector('#coals').reach.to * 50.4 - 2.05), seen: document.querySelector('#coals').getBoundingClientRect().bottom > 0, struck: window.__fire.some((x) => /struck/.test(x.s)) })); if (!up.seen || up.struck || !/lit/.test(up.cls) || up.k + 1 !== yearsOn) bad(`the years are not lit any more on the way back up ${JSON.stringify(up)}`);
            await lamp.evaluate(() => { const r = document.querySelector('#coals').getBoundingClientRect(); scrollBy({ top: r.bottom + 260, behavior: 'instant' }); }); await lamp.waitForTimeout(400);
          }
          await lamp.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); }); await lamp.waitForTimeout(600); await lamp.evaluate(() => { window.__fire.length = 0; document.querySelector('#story').scrollIntoView({ block: 'start', behavior: 'instant' }); });
          const st4 = await until('struck', 9000); await lamp.waitForTimeout(300); const again = await lamp.evaluate(() => ({ cold: window.__fire.some((x) => x.k < -1.9), hidden: Math.max.apply(null, window.__fire.map((x) => x.yet)), dim: Array.from(document.querySelectorAll('#dates li')).filter((l) => +getComputedStyle(l).opacity < .99).length }));
          if (!st4 || !again.cold || again.hidden || again.dim) bad(`the years are not lit again on the next visit ${JSON.stringify({ st4, again })}`);
          await lamp.emulateMedia({ reducedMotion: 'reduce' }); await lamp.goto(base + '?still#story'); await lamp.waitForTimeout(900);
          const still = await lamp.evaluate(() => ({ cls: document.querySelector('#years').className, k: Math.round(parseFloat(getComputedStyle(document.querySelector('#coals')).getPropertyValue('--at')) / 100 * 50.4 - 2.05), yet: document.querySelectorAll('#dates .yet').length, match: getComputedStyle(document.querySelector('.match')).visibility }));
          if (/cold|struck|going/.test(still.cls) || still.k + 1 !== yearsOn || still.yet || still.match !== 'hidden') bad(`with Reduce Motion on the years are not simply lit ${JSON.stringify(still)}`);
          await lamp.close();
          // The page never moves by itself (Basha, 23 December 2026: "it like goes all over the places when u scroll"): no smooth scrolling set on the page and nothing on it that
          // snaps downward (the swiped rows alone stop at each of their pages, and only sideways); turning the wheel moves the page by what was turned, always forward.
          const calm = await page.evaluate(() => ({ page: getComputedStyle(document.documentElement).scrollBehavior, snap: Array.from(document.querySelectorAll('*')).filter((e) => { const s = getComputedStyle(e).scrollSnapType; return !/^none/.test(s) && !(e.classList.contains('swipe') && /^x mandatory$/.test(s)); }).map((e) => e.id || e.className) }));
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
          // A chapter that is far comes over the open one as one sheet, from below, and from above on the way back up ("use transitional awareness": 25 December 2026); two quick
          // presses end at the last one (a finger's or a mouse's own press: the browser shows the names as pictures while the first sheet travels, and a picture takes none), and when it
          // stands nothing of the movement is left on the page.
          await page.evaluate(() => { window.__ways = []; new MutationObserver(() => { const c = document.documentElement.classList, w = c.contains('chap') ? (c.contains('down') ? 'down' : c.contains('up') ? 'up' : '?') : ''; if (w && window.__ways[window.__ways.length - 1] !== w) window.__ways.push(w); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); });
          const name = (id) => (phone ? `nav.bar a[href="${id}"]` : `#rail li a[href="${id}"]`), ways2 = () => page.evaluate(() => ({ ways: window.__ways.splice(0).join(), left: document.documentElement.className.match(/going|chap|held|down|up/g) || [] }));
          await press(name('#franchise')); await page.waitForTimeout(1300); const s1 = await ways2(); await press(name('#branches')); await page.waitForTimeout(1300); const s2 = await ways2();
          const at = await page.locator(name('#branches')).first().boundingBox(); await press(name('#franchise')); await page.waitForTimeout(150); if (phone) await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2); else await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2, { delay: 40 }); await page.waitForTimeout(1500); const s3 = await ways2(), s4 = await page.evaluate(() => { const e = document.querySelector('#branches'); return Math.round(e.getBoundingClientRect().top - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0)); });
          if (s1.ways !== 'down' || s2.ways !== 'up' || [s1, s2, s3].some((x) => x.left.length) || Math.abs(s4) > 4) bad(`the sheets from chapter to chapter ${JSON.stringify({ s1, s2, s3, s4 })}`);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
          if (phone) { await land('nav.bar a[href="#franchise"]', 'franchise', '#h-fr'); await land('nav.bar a[href="#branches"]', 'branches', '#h-br'); }
          else {
            // On the way the man in the logo nods (Basha, 24 December 2026: "make the logo move, make it dance"); under a mouse he dances, and stops upright when it leaves.
            await page.evaluate(() => { const m = document.querySelector('.rail-brand .man'); window.nods = 0; new MutationObserver(() => { if (m.classList.contains('nod')) window.nods++; }).observe(m, { attributes: true, attributeFilter: ['class'] }); });
            await land('#rail li a[href="#branches"]', 'branches', '#h-br'); await land('#rail li a[href="#charcoal"]', 'charcoal', '#h-fire'); await land('#rail li a[href="#story"]', 'story', '#h-st'); await land('#rail li a[href="#menu"]', 'menu', '#h-menu');
            const nods = await page.evaluate(() => window.nods), man = () => page.evaluate(() => { const m = document.querySelector('.rail-brand .man'), h = m.querySelector('.man-head'); return { dance: m.classList.contains('dance'), move: getComputedStyle(h).animationName !== 'none', still: /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(getComputedStyle(h).transform) }; });
            await page.hover('.rail-brand'); await page.waitForTimeout(400); const m1 = await man(); await page.mouse.move(400, 400); await page.waitForTimeout(1900); const m2 = await man();
            if (nods < 3 || !m1.dance || !m1.move || m2.dance || !m2.still) bad(`the man in the logo ${JSON.stringify({ nods, m1, m2 })}`);
          }
          if (!phone) {
            // The panel down the side: six names in one style (one size, one weight, one colour at rest), no "Watch", the one being read on the yellow pill, the logo large at its
            // top, and Instagram alone in its bottom corner, away from the names (Basha, 23 December 2026: "unified ... remove the watch, put the instagram in a corner on its own").
            await page.evaluate(() => document.querySelector('#story').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(700);
            const rail = await page.evaluate(() => { const as = Array.from(document.querySelectorAll('#rail li a')), cur = as.filter((a) => a.hasAttribute('aria-current')), st = (a) => { const c = getComputedStyle(a); return [c.fontFamily, c.fontSize, c.fontWeight, c.textTransform].join('|'); }, rest = new Set(as.filter((a) => a !== cur[0]).map((a) => getComputedStyle(a).color)), R = document.querySelector('#rail').getBoundingClientRect(), ig = document.querySelector('.rail-ig').getBoundingClientRect(), last = as[as.length - 1].getBoundingClientRect(), logo = document.querySelector('.rail-brand .man').getBoundingClientRect(), g = document.querySelector('#rail .glider'), rtl = document.documentElement.dir === 'rtl';
              return { hrefs: as.map((a) => a.getAttribute('href')).join(), styles: new Set(as.map(st)).size, colours: rest.size, cur: cur.map((a) => a.getAttribute('href')).join(), pill: !!g, logo: Math.round(logo.width), apart: Math.round(ig.top - last.bottom), low: Math.round(R.bottom - ig.bottom), corner: Math.round(rtl ? ig.left - R.left : R.right - ig.right), side: rtl ? Math.round(R.left) : Math.round(innerWidth - R.right), tall: Math.round(R.height - innerHeight) }; });
            if (rail.hrefs !== '#cover,#menu,#charcoal,#branches,#story,#franchise' || rail.styles !== 1 || rail.colours !== 1 || rail.cur !== '#story' || !rail.pill || rail.logo < 110 || rail.apart < 40 || rail.low > 40 || rail.corner > 40 || rail.side !== 0 || rail.tall !== 0) bad(`the side panel ${JSON.stringify(rail)}`);
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
          } else {
            // A phone's bar: Menu, Branches, Franchising and Call, each at least 44px tall; the chapter being read is marked on it (Menu too, though it opens the whole menu).
            const bar = async (id) => { await page.evaluate((i) => document.querySelector(i).scrollIntoView({ behavior: 'instant' }), id); await page.waitForTimeout(1200); return page.evaluate(() => { const it = Array.from(document.querySelectorAll('nav.bar > a, nav.bar > button')); return { hrefs: it.map((a) => a.getAttribute('href') || 'call').join(), small: Math.round(Math.min.apply(null, it.map((a) => a.getBoundingClientRect().height))), cur: Array.from(document.querySelectorAll('nav.bar a[aria-current]')).map((a) => a.getAttribute('href')).join() }; }); };
            const b1 = await bar('#branches'), b2 = await bar('#menu');
            if (b1.hrefs !== 'menu.html,#branches,#franchise,call' || b1.small < 44 || b1.cur !== '#branches' || b2.cur !== 'menu.html') bad(`the phone's bar ${JSON.stringify({ b1, b2 })}`);
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
          }
        }

        // ----- the menu -----
        if (p === 'menu') {
          if (await n('.msec') !== 9) bad('menu is not 9 sections');
          if (await n('.dish') !== DISHES) bad(`menu holds ${await n('.dish')} dishes, not ${DISHES}`);
          if (phone ? await n('#tabs a') !== 9 : await n('#rail-list li a') !== 10) bad('section names are missing');
          // Every dish is written in full (22 December 2026), as it stands in menu-data.js: its name, its price in one form (0.00), and all its words, nothing cut or clamped. A
          // dish with one of Al Mankal's own photos (DISH_PHOTOS in content.js) is a button that opens that photo, and the photo stands uncropped at 4:3 in the row that walks
          // along with its section's list (in a section of one dish, in the dish itself), and no two dishes share one; a dish
          // without one is a slip or plain words, never a button that opens nothing. In a section of one dish the title is the dish.
          await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 180) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
          await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete), null, { timeout: 8000 }).catch(() => {});
          const full = await page.evaluate((ar) => { const L = ar ? 'ar' : 'en', d = Array.from(document.querySelectorAll('.dish')), by = {}, pic = (x) => x.querySelector('.ph img') || document.querySelector(`.leaf[data-id="${x.dataset.id}"] .ph img`), plain = (x) => String(x || '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim(), has = (id) => !!DISH_PHOTOS[id];
            MENU.forEach((c) => c.items.forEach((i) => { by[i.id] = i; }));
            const name = (x) => { const s = x.querySelector('.hd .nm') || x.querySelector('.tx > .sr'); return plain(s && s.textContent); }, head = (x) => x.querySelector('.hd') || x.closest('.msec').querySelector('h2 .hd');
            return { cut: d.filter((x) => { const s = x.querySelector('.s'); if (!s) return false; const cs = getComputedStyle(s); return s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1 || cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none' || cs.overflow !== 'visible'; }).length,
              names: d.filter((x) => name(x) !== plain(by[x.dataset.id][L]) || plain(head(x).querySelector('.nm').textContent) !== name(x)).map(name), caps: ar ? 0 : d.filter((x) => !/^[A-Z0-9]/.test(name(x))).length, prices: d.filter((x) => { const m = plain(head(x).querySelector('.price').textContent).match(/^(\d{1,2}\.\d\d) (\S+)$/); return !m || +m[1] !== +by[x.dataset.id].price; }).map(name),
              words: d.filter((x) => { const it = by[x.dataset.id], want = plain(MK.clean(it[ar ? 'dar' : 'den'])), got = plain((x.querySelector('.s') || { textContent: '' }).textContent); return want && got.indexOf(want) < 0; }).map(name), wide: Array.from(document.querySelectorAll('.hd')).filter((x) => x.scrollWidth > x.clientWidth + 1).length,
              pics: d.filter((x) => { const im = pic(x); return has(x.dataset.id) !== !!im || (!!im && (!im.naturalWidth || (im.currentSrc || im.src).indexOf(`/m/${DISH_PHOTOS[x.dataset.id]}-`) < 0 || Math.abs(im.clientWidth / im.clientHeight - 4 / 3) > .02 || Math.abs(im.naturalWidth / im.naturalHeight - 4 / 3) > .02)); }).map(name), photos: d.filter((x) => x.matches('button') && pic(x)).length, shared: Object.values(DISH_PHOTOS).filter((x, i, a) => a.indexOf(x) !== i), dead: d.filter((x) => x.matches('button') !== has(x.dataset.id) || (!x.matches('button') && (x.hasAttribute('role') || x.hasAttribute('tabindex')))).length }; }, l === 'ar');
          if (full.cut || full.names.length || full.caps || full.prices.length || full.words.length || full.wide || full.pics.length || full.photos !== PHOTO_N || full.shared.length || full.dead) bad(`the dishes are not written in full and alike ${JSON.stringify(full)}`);
          // The photos walk along (25 December 2026): in every section with photos the row stays in the window while its list goes by, and it turns to each dish in turn, from the
          // first to the last; one dish is marked at a time, its photo is the one in the middle of the row, and it can be seen while its dish is marked. A finger on a phone
          // and the mouse on a laptop turn it by hand; a mouse on a dish calls its photo, and a press on the photo opens it large.
          const walk = await page.evaluate(async () => {
            const wait = (ms) => new Promise((r) => setTimeout(r, ms)), secs = Array.from(document.querySelectorAll('.msec.walk')), off = [], bar = document.querySelector('#tabbar'); let hidden = 0, two = 0, other = 0, looks = 0;
            const met = new Map(secs.map((x) => [x.id, []])), low = () => { const b = document.querySelector('nav.bar'), r = b && b.getBoundingClientRect(); return r && r.height ? r.top : innerHeight; };
            for (let y = 0; y <= document.documentElement.scrollHeight - innerHeight + 24; y += 24) {
              scrollTo({ top: y, behavior: 'instant' }); await wait(20);
              secs.forEach((x) => { const r = x.getBoundingClientRect(); if (r.bottom < bar.getBoundingClientRect().bottom + 40 || r.top > innerHeight * .8) return; const on = x.querySelectorAll('.dish.on'), pic = x.querySelectorAll('.leaf.on'); if (on.length !== 1 || pic.length !== 1) { two++; return; } if (on[0].dataset.id !== pic[0].dataset.id) other++; const m = met.get(x.id); if (m[m.length - 1] !== on[0].dataset.id) { m.push(on[0].dataset.id); looks++;
                const f = x.querySelector('.show').getBoundingClientRect(); if (Math.min(f.bottom, low()) - Math.max(f.top, bar.getBoundingClientRect().bottom) < f.height * .72 && r.top < innerHeight * .3) hidden++; } });
            }
            secs.forEach((x) => { const all = Array.from(x.querySelectorAll('.dish')).map((d) => d.dataset.id), m = met.get(x.id); if (all.join() !== m.join()) off.push(`${x.id}: ${m.length} of ${all.length}`); });
            const s0 = secs[0]; scrollTo({ top: s0.getBoundingClientRect().top + scrollY + 260, behavior: 'instant' }); await wait(900);
            const f = s0.querySelector('.frame').getBoundingClientRect(), c = s0.querySelector('.leaf.on').getBoundingClientRect(); scrollTo({ top: 0, behavior: 'instant' }); await wait(500);
            return { secs: secs.length, off, two, other, hidden, looks, mid: Math.round(Math.abs(f.left + f.width / 2 - c.left - c.width / 2)), wide: Math.round(c.width) };
          });
          if (walk.secs !== 6 || walk.off.length || walk.two || walk.other || walk.hidden || walk.mid > 1 || walk.wide < 240) bad(`the photos do not walk along with the menu ${JSON.stringify(walk)}`);
          const marked = () => page.evaluate(() => { const x = document.querySelector('.msec.walk'), i = Array.from(x.querySelectorAll('.dish')).findIndex((d) => d.classList.contains('on')), f = x.querySelector('.frame').getBoundingClientRect(), c = x.querySelector('.leaf.on').getBoundingClientRect(), r = x.querySelector('.dish.on').getBoundingClientRect(); return { i, mid: Math.round(Math.abs(f.left + f.width / 2 - c.left - c.width / 2)), seen: r.top >= document.querySelector('#tabbar').getBoundingClientRect().bottom - 2 && r.bottom <= innerHeight + 2 }; });
          await page.evaluate(() => { const x = document.querySelector('.msec.walk'); scrollTo({ top: x.getBoundingClientRect().top + scrollY + 420, behavior: 'instant' }); }); await page.waitForTimeout(800);
          const w0 = await marked(); await swipeRow('.msec.walk .show'); await page.waitForTimeout(1100); const w1 = await marked(); await swipeRow('.msec.walk .show', true); await page.waitForTimeout(1100); const w2 = await marked();
          if (w1.i !== w0.i + 1 || w2.i !== w0.i || w1.mid > 1 || w2.mid > 1 || !w1.seen || !w2.seen) bad(`the menu's photo is not turned by hand ${JSON.stringify({ w0, w1, w2 })}`);
          if (!(await shut('#dish-sheet'))) bad('a swipe of the menu\'s photo opened a dish');
          if (!phone) { await page.hover(`.msec.walk .dish:nth-child(${w0.i + 3})`); await page.waitForTimeout(700); const h1 = await marked(); await page.mouse.move(2, 400); if (h1.i !== w0.i + 2 || h1.mid > 1) bad(`a mouse on a dish does not call its photo ${JSON.stringify({ w0, h1 })}`); }
          await press('.msec.walk .leaf.on'); await page.waitForTimeout(900); if (!(await open('#dish-sheet'))) bad('a press on the menu\'s photo does not open it large'); await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
          // A section's name leads straight to its section: after a press (a phone: the row of names; a laptop: the list down the side) the section's heading stands
          // just under the pinned bar, in the window, and its name is the one marked. The same when the page is opened at a section from the home page (menu.html#section).
          const lands = async (how) => { await page.waitForTimeout(1100); const g = await page.evaluate(() => { const h = document.querySelector('#sandwiches h2').getBoundingClientRect(), bar = document.querySelector('#tabbar').getBoundingClientRect(), cur = document.querySelector('#tabs a[aria-current], #rail-list a[aria-current]'); return { top: Math.round(h.top), bar: Math.round(Math.max(0, bar.bottom)), cur: cur ? cur.getAttribute('href') : '' }; }); if (g.top < g.bar - 1 || g.top > g.bar + 90 || g.cur !== '#sandwiches') bad(`${how}: the section is not at the top of the window ${JSON.stringify(g)}`); };
          await press(phone ? '#tabs a[href="#sandwiches"]' : '#rail-list a[href="#sandwiches"]'); await lands('a press on a section name');
          await page.goto(base, { waitUntil: 'load' }); await page.waitForTimeout(500);
          await page.goto(base + 'menu.html#sandwiches', { waitUntil: 'load' }); await lands('the page opened at a section');
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
          // A dish with a photo opens large with its name, its price and all its words, and nothing to order; the next photo follows with a press, a key or a swipe.
          const large = () => page.evaluate(() => { const s = document.querySelector('#dish-sheet'), f = s.querySelector('.shot:not([aria-hidden])'), im = f && f.querySelector('img'); return { all: s.querySelectorAll('.shot').length, one: s.querySelectorAll('.shot:not([aria-hidden])').length, name: f ? f.querySelector('.nm').textContent.trim() : '', price: f ? f.querySelector('.price').textContent.trim() : '', pic: !!im && im.complete && im.naturalWidth > 100 && /\/assets\/img\/m\//.test(im.currentSrc), buttons: s.querySelectorAll('button').length }; });
          const first = await page.evaluate(() => document.querySelector('button.dish .nm').textContent.trim());
          await press('button.dish'); await page.waitForTimeout(900); const d0 = await large();
          if (!(await open('#dish-sheet')) || d0.all !== PHOTO_N || d0.one !== 1 || d0.name !== first || !/\d/.test(d0.price) || !d0.pic || d0.buttons !== 3) bad(`dish sheet ${JSON.stringify({ first, d0 })}`);
          await page.screenshot({ path: join(out, `dish-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++;
          await swipeRow('#album'); await page.waitForTimeout(1000); const d1 = await large();
          if (d1.one !== 1 || !d1.name || d1.name === d0.name || !d1.pic) bad(`the next photo ${JSON.stringify(d1)}`);
          await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          if (!(await shut('#dish-sheet'))) bad('dish sheet did not close');
        }

        // ----- its search -----
        if (p === 'menu') {
          const item = '.dish';
          await page.fill('#q', l === 'ar' ? 'مثومة' : 'garlic'); await page.waitForTimeout(250);
          const hit = await page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).filter((e) => e.offsetParent !== null).length, item);
          if (!hit || hit >= DISHES) bad(`search shows ${hit} dishes`);
          // the row of photos holds the dishes that were found, and no other
          const row = await page.evaluate(() => Array.from(document.querySelectorAll('.msec.walk')).filter((x) => x.offsetParent !== null).map((x) => { const ids = (q) => Array.from(x.querySelectorAll(q)).filter((e) => !e.hidden && e.offsetParent !== null).map((e) => e.dataset.id).join(); return { sec: x.id, same: ids('.dish') === ids('.leaf'), on: x.querySelectorAll('.leaf.on:not([hidden])').length, mid: (() => { const f = x.querySelector('.frame').getBoundingClientRect(), c = x.querySelector('.leaf.on').getBoundingClientRect(); return Math.round(Math.abs(f.left + f.width / 2 - c.left - c.width / 2)); })() }; }));
          if (!row.length || row.some((x) => !x.same || x.on !== 1)) bad(`the photos do not follow the search ${JSON.stringify(row)}`);
          await page.fill('#q', 'zzzz'); await page.waitForTimeout(250);
          if (await page.evaluate(() => document.querySelector('#empty').hidden)) bad('an empty search says nothing');
          await page.fill('#q', ''); await page.waitForTimeout(250);
          if (await page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).filter((e) => e.offsetParent !== null).length, item) !== DISHES) bad('clearing the search does not bring every dish back');
        }
        // The search forgives how a word is written (22 December 2026), in both languages, and never answers with dishes that only look alike: each word here
        // must find the dishes whose names hold the word it stands for, and "water" must find the water alone. The line above the list says how many were found. Typed
        // far down the page, the answer is brought into the window, under the pinned bar. The search field and the section names stay within reach all the way down.
        if (p === 'menu') {
          const shown = () => page.evaluate(() => Array.from(document.querySelectorAll('.dish')).filter((e) => e.offsetParent !== null).map((e) => (e.querySelector('.hd .nm') || e.querySelector('.tx > .sr')).textContent.trim()));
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
          if ((await shown()).length !== DISHES) bad('clearing the search far down the page does not bring every dish back');
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
        }

        // ----- every page: the call sheet opens, holds the number and both branches, closes on Escape -----
        {
          const callSel = phone ? '.bar [data-call]' : '#rail [data-call]';
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
          await press(callSel); await page.waitForTimeout(550);
          const call = await page.evaluate(() => { const sh = document.querySelector('#call-sheet'); return { tel: sh.querySelector('.sheet-tel').getAttribute('href'), br: sh.querySelectorAll('.sheet-br li').length }; });
          if (!(await open('#call-sheet')) || call.tel !== TEL || call.br !== 2) bad(`call sheet ${JSON.stringify(call)}`);
          if (p === 'home') { await page.screenshot({ path: join(out, `call-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++; }
          await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          if (!(await shut('#call-sheet'))) bad('call sheet did not close');
        }

        // ----- low windows: a big phone on its side, a page magnified on a laptop -----
        // What stands still in the window has to fit into it. In the panel no name, button or logo lies over another, none leaves the window and none is lower than 24px; the
        // opening's two buttons end above the window's foot. On the menu page a large photo stands beside its words: its name and its price never touch, no words leave the sheet
        // and the sheet does not leave the window (the 43 dishes with a photo, one by one; 844 x 390 is a phone on its side, where the bar at the foot stands in for the panel).
        if (!phone) {
          for (const [ww, hh] of [[932, 370], [1280, 520], [844, 390]]) {
            await page.setViewportSize({ width: ww, height: hh }); await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(450);
            const low = await page.evaluate(() => {
              const off = [], ps = Array.from(document.querySelectorAll('#rail .rail-brand, #rail li a, #rail .rail-foot > *')).filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => ({ n: (e.textContent.trim() || e.getAttribute('aria-label') || 'logo').slice(0, 20), r: e.getBoundingClientRect(), tight: e.scrollWidth > e.clientWidth + 1 }));
              ps.forEach((x, i) => {
                if (x.r.top < -.5 || x.r.bottom > innerHeight + .5 || x.r.height < 23.5 || x.tight) off.push(`${x.n} ${Math.round(x.r.top)}-${Math.round(x.r.bottom)}${x.tight ? ' too tight' : ''}`);
                ps.slice(i + 1).forEach((y) => { if (x.r.left < y.r.right - 1 && y.r.left < x.r.right - 1 && x.r.top < y.r.bottom - 1 && y.r.top < x.r.bottom - 1) off.push(`${x.n} lies over ${y.n}`); });
              });
              if (innerWidth >= 900) document.querySelectorAll('.cover a.btn, .lost a.btn').forEach((b) => { if (b.getBoundingClientRect().bottom > innerHeight) off.push(`${b.textContent.trim()} is under the window's foot`); });
              return { n: ps.length, off };
            });
            if (low.off.length || (ww >= 900 && low.n < 9)) bad(`the panel in a window of ${ww} x ${hh} (${low.n} parts): ${low.off.join(', ')}`);
            if (p === 'menu') {
              await page.evaluate(() => document.querySelector('.dish[data-id]').click()); await page.waitForTimeout(600);
              const big = await page.evaluate(() => {
                const off = [], sh = document.querySelector('#dish-sheet .sheet-panel').getBoundingClientRect(), al = document.querySelector('#dish-sheet .album').getBoundingClientRect(), shots = Array.from(document.querySelectorAll('#dish-sheet .shot'));
                shots.forEach((x) => {
                  const nm = x.querySelector('.nm'), p = x.querySelector('.price').getBoundingClientRect(), pic = x.querySelector('.ph').getBoundingClientRect(), tx = x.querySelector('p'), w = document.createTreeWalker(nm, NodeFilter.SHOW_TEXT), rs = []; let t;
                  while ((t = w.nextNode())) { const g = document.createRange(); g.selectNodeContents(t); rs.push(...g.getClientRects()); }
                  if (rs.some((r) => r.left < p.right - 1 && p.left < r.right - 1 && r.top < p.bottom - 2 && p.top < r.bottom - 2)) off.push(`${nm.textContent.trim()} touches its price`);
                  if (Math.max(p.bottom, tx ? tx.getBoundingClientRect().bottom : 0) > al.bottom + 1) off.push(`${nm.textContent.trim()} runs out of the sheet`);
                  if (pic.width < 220 || pic.bottom > al.bottom + 1) off.push(`${nm.textContent.trim()}: the photo is ${Math.round(pic.width)} wide`);
                });
                return { n: shots.length, off, sheet: [sh.left, sh.top, innerWidth - sh.right, innerHeight - sh.bottom].map(Math.round) };
              });
              if (big.n !== PHOTO_N || big.off.length || big.sheet.some((x) => x < 0)) bad(`a large photo in a window of ${ww} x ${hh} (${big.n} photos, sheet ${big.sheet.join()}): ${big.off.slice(0, 5).join(', ')}`);
              await page.keyboard.press('Escape'); await page.waitForTimeout(400);
            }
          }
          await page.setViewportSize(vp); await page.waitForTimeout(500);
        }

        // ----- the full page, with every lazy image loaded -----
        await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); } scrollTo(0, 0); });
        await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete), null, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(900);
        // The small details (assets/js/polish.js): after a walk down the page no title is left waiting to rise, the year reads 1985, no picture is held back behind its sweep,
        // and each gliding highlight (the panel's chapters, the menu's sections, the phone's bar) sits exactly on its chosen item.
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
        if (!gl.rows) bad('the gliding highlight did not start');
        gl.off.forEach((m) => bad(`the highlight of ${m}`));
        const broken = await page.evaluate(() => Array.from(document.images).filter((i) => i.currentSrc && i.complete && !i.naturalWidth && i.currentSrc.startsWith(location.origin)).map((i) => i.currentSrc.split('/').pop()));
        if (broken.length) bad(`broken images ${broken.join(' ')}`);
        if (errors.length) bad(`console: ${errors.slice(0, 3).join(' | ')}`);
        await page.screenshot({ path: join(out, `${p}-${l}-${sz}.jpg`), type: 'jpeg', quality: 80, fullPage: true }); shots++;
        // From page to page: the menu lies one step further in than the home page, so it comes in over it from its own side and goes back out by it, as one movement the browser
        // carries (assets/js/pages.js); the page arrives whole and at its chapter, the bar at the foot (the side panel on a laptop) stands still meanwhile, the browser's back button knows
        // the way too, and nothing of the movement is left behind. The way out is walked on a machine slowed down four times: on a fast one the page is built before it is shown, and a
        // fault in the waiting for it would not be seen.
        if (p === 'home') {
          await page.addInitScript(() => addEventListener('pagereveal', (e) => { const v = e.viewTransition, L = window.__came = { by: !!v }; if (v) v.ready.then(() => { const c = document.documentElement.classList; L.way = c.contains('deeper') ? 'in' : c.contains('back') ? 'out' : '?'; const all = document.getAnimations().map((a) => a.effect.pseudoElement || '').join(); L.still = ['bar', 'rail'].some((n) => all.includes(`old(${n})`) && all.includes(`new(${n})`)); const sets = () => { if (c.contains('held')) return requestAnimationFrame(sets); const e = location.hash && document.querySelector(location.hash); L.off = e ? Math.round(Math.abs(e.getBoundingClientRect().top)) : 0; }; sets(); }).catch((x) => { L.way = String(x); }); if (v) v.finished.then(() => setTimeout(() => { L.left = (document.documentElement.className.match(/going|deeper|back|held/g) || []).join(' '); }, 60)); }));
          const come = async (go) => { await Promise.all([page.waitForEvent('framenavigated', (f) => f === page.mainFrame()), go()]); await page.waitForFunction(() => window.__came && window.__came.left !== undefined, null, { timeout: 9000 }).catch(() => {}); return page.evaluate(() => ({ ...window.__came, at: location.pathname, dishes: document.querySelectorAll('.dish').length })); };
          const cpu = await ctx.newCDPSession(page), slow = (rate) => cpu.send('Emulation.setCPUThrottlingRate', { rate });
          const v1 = await come(() => press(phone ? 'nav.bar a[data-at="#menu"]' : '#menu a.btn[href="menu.html"]')); await slow(4); const v2 = await come(() => press(phone ? 'nav.bar a[href="index.html#branches"]' : '#rail-list .way-home a')); await slow(1); const v3 = await come(() => page.goBack({ waitUntil: 'commit' }));
          if (![v1, v3].every((v) => v.by && v.way === 'in' && v.left === '' && v.at === '/menu' && v.dishes === DISHES) || !v2.by || v2.way !== 'out' || v2.left !== '' || v2.at !== '/' || ![v1, v2, v3].every((v) => v.still && v.off < 60)) bad(`the move from page to page ${JSON.stringify({ v1, v2, v3 })}`);
        }
        await page.close();
      }
      await ctx.close();
    }
  }
  await browser.close(); host.close();
  console.log(`${shots} captures in ${out}${runs || process.env.PAGES ? ` (only ${runs ? runs.join(' ') : 'all sizes'}, ${pages.join(' ')})` : ''}`);
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();

// Screenshots and checks for the whole site: the home page, the menu, the page for an address that does not exist, the Arabic addresses, and the forwards of the old ones.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// It meets the site at the addresses the host gives it ("/", "/menu", "/ar/"; tools/pages.cjs answers the way Cloudflare Pages does) and blocks every outside request (maps stay empty).
// Once, on the files: the stylesheets' braces, one version number for every file, the Arabic pages up to date (tools/arabic.cjs), the forwards of _redirects (each ends on a page and a
// chapter that exist, and the question page /ask/ is caught by none), the sitemap, the three noindex marks of the preview, the picture a shared link shows, the nine branches' own
// listings, and the weight of the films.
// Then for every page, phone (375) and laptop (1280), English and Arabic: console errors, files that are missing, sideways overflow, empty or broken words, broken local images and
// dead links, noindex, the phone number, that every Call dials it at once, that nothing takes an order; then it presses what can be pressed:
//   the home page, chapter by chapter: flat grounds, the opening (the title with its burning word, the film in its own colours, the two buttons), the mankal along its foot and the one
//   along the foot of the page; the story (the year is never shown as another; one coal for every year; the match that lights the first one, the fire that goes through them to today and
//   follows the mouse; again on the next visit; all lit with Reduce Motion on), the photographs that glide by, the song and the film for the forty years (nothing starts by itself, one
//   sound at a time); the signature (three films in one scene, one at a time); the reels from Instagram (one plays at a time); the nine branches (a name brings its slip, a swipe brings
//   the next, the position refused and given, the language changed on the way), the reviews that pass by; the menu's card of four pages that are swiped with every dish and price of
//   menu-data.js, a dish's photo large and the next one after it, the signature dishes that move on by themselves; contact; franchising; the panel down the side (one style, six names,
//   Instagram in its corner, the man in the logo who nods and dances), and that a press on a name lands on its chapter while nothing else moves the page;
//   the menu: every dish with its words and its photo in full, the photos that walk along with each section's list and turn to the dish being read (by reading, by a finger or the
//   mouse, by a mouse on a dish), a photo large, the section names that lead to their section, the search (which forgives spelling), the language changed at a section;
//   a link to the page that is open never loads it again; on a phone the bar pinned to the window; on a laptop's run the pages are also looked at in low windows.
// It writes full-page JPEGs, the first screen of each page and a dish opened large.
// PAGES=home,menu,lost limits a run to those pages and RUNS=en-phone,ar-laptop to those languages and sizes, so that parts can run side by side (for a pull request every page is
// checked in all four; the last line says when a run was limited).
// The enquiry form itself (mistakes, ticks, Send to Sent, a refusal, a robot's answer) has its own tool: tools/shoot-form.cjs.
const { chromium } = require('playwright');
const { readFileSync, existsSync, mkdirSync, statSync } = require('fs');
const { spawnSync } = require('child_process');
const { join, posix } = require('path');
const { serve } = require('./pages.cjs');

const root = join(__dirname, '..');
const out = process.argv[2] || join(root, '..', 'shots');
mkdirSync(out, { recursive: true });
const text = (f) => readFileSync(join(root, f), 'utf8');
const TEL = 'tel:+962793335500';
const DISHES = 53;
const SITE = 'https://al-mankal-amman.pages.dev';   // the site's own address today (sitemap.xml, robots.txt and the link picture name it too); it changes at launch
// The six names, in their order, and where each leads: on the home page, on the menu page, and on the page for a lost address.
const NAMES = { home: '#cover,#story,#branches,#menu,#contact,#franchise', menu: 'index.html,index.html#story,index.html#branches,menu.html,index.html#contact,index.html#franchise', lost: '/,/#story,/#branches,/menu.html,/#contact,/#franchise' };
// The three pages: the name used here, and where the host shows each. The last one is an address that does not exist, some way down, as an old or mistyped link would have it.
const PAGES = { home: '', menu: 'menu', lost: 'an/old/address.html' };
// Counted from content.js, so that adding a reel or a photo never needs this file changed: the films of "See it before you taste it" (WATCH), the photographs of the story (MEMORIES)
// and the dishes that have a photo (DISH_PHOTOS).
const CONTENT = text('assets/js/content.js');
const WATCH_N = ((CONTENT.match(/const WATCH = \[([^\]]*)\]/) || ['', ''])[1].match(/'[\w-]+'/g) || []).length;
const MEMORY_N = ((CONTENT.match(/const MEMORIES = \[([\s\S]*?)\n\];/) || ['', ''])[1].match(/img: '/g) || []).length;
const PHOTO_N = ((CONTENT.match(/const DISH_PHOTOS = \{([\s\S]*?)\n\};/) || ['', ''])[1].match(/\b\d+: '/g) || []).length;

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
  for (const f of ['index.html', 'menu.html', '404.html', 'ar/index.html', 'ar/menu.html', 'ar/404.html', 'ask/index.html']) for (const m of text(f).matchAll(/(?:href|src)="([^"?]+\.(?:css|js))(?:\?v=(\d+))?"/g)) {
    const file = m[1].startsWith('/') ? m[1].slice(1) : posix.join(posix.dirname(f), m[1]);
    if (!existsSync(join(root, file))) bad(`${f} asks for ${file}, which is not there`);
    if (!m[2]) bad(`${f} asks for ${file} without a version number`);
    (asked[file] = asked[file] || new Set()).add(m[2]);
  }
  Object.entries(asked).forEach(([f, v]) => { if (v.size > 1) bad(`${f} is asked for as version ${[...v].join(' and ')}`); });
  // The Arabic pages are written from the English ones and the words of content.js; one that was left behind would show old words to whoever opens its address.
  const arabic = spawnSync(process.execPath, [join(__dirname, 'arabic.cjs'), '--check'], { cwd: root, encoding: 'utf8' }); if (arabic.status !== 0) bad(`the Arabic pages are not up to date: ${(arabic.stdout + arabic.stderr).trim()}`);
  // The old addresses of the preview, as they were sent around: each is sent on in one step, to a page that exists and to a chapter that is on it.
  const ask = (path) => fetch(base + path.replace(/^\//, ''), { redirect: 'manual' });
  const old = { '/t3': '/', '/t3/': '/', '/t3/index.html': '/', '/t3/menu': '/menu', '/t3/menu.html': '/menu', '/t2/': '/', '/t2/menu.html': '/menu', '/t2/branches.html': '/#branches', '/t2/franchise.html': '/#franchise', '/templates': '/', '/templates.html': '/', '/branches': '/#branches', '/branches.html': '/#branches',
    '/story': '/#story', '/locations': '/#branches', '/contact': '/#contact', '/franchise': '/#franchise', '/franchise.html': '/#franchise', '/ar/story': '/ar/#story', '/ar/locations': '/ar/#branches', '/ar/contact': '/ar/#contact', '/ar/franchise': '/ar/#franchise' };
  rules.forEach((r) => { const from = r.from.replace('*', 'some/old/page.html'); if (!(from in old)) old[from] = r.to; });
  for (const [from, to] of Object.entries(old)) {
    const a = await ask(from), at = a.headers.get('location') || '', [path, id] = at.split('#'), b = at ? await ask(path) : a, words = b.ok ? await b.text() : '';
    if (a.status !== 302 || at !== to || b.status !== 200 || (id && !words.includes(`id="${id}"`))) bad(`the old address ${from} answers ${a.status} ${at || 'nowhere'}, and that ${b.status}${id ? ' for #' + id : ''}`);
  }
  // The site's own addresses are caught by no forward, and above all not /ask/: the answers to the story questions wait in the owner's own browser under exactly that address.
  for (const [path, code, to] of [['/', 200], ['/menu', 200], ['/menu.html', 308, '/menu'], ['/index.html', 308, '/'], ['/ask/', 200], ['/ask', 308, '/ask/'], ['/ask/ask.js', 200], ['/assets/css/main.css', 200], ['/an/old/address.html', 404], ['/ar/', 200], ['/ar', 308, '/ar/'], ['/ar/menu', 200], ['/ar/menu.html', 308, '/ar/menu'], ['/ar/an/old/address.html', 404]]) {
    const a = await ask(path); if (a.status !== code || (to && a.headers.get('location') !== to)) bad(`${path} answers ${a.status} ${a.headers.get('location') || ''}`);
    // PREVIEW: every answer asks search engines to stay away (with the pages' own mark, read below, and robots.txt). At launch the three go together, and these two lines with them.
    if (!/noindex/.test(a.headers.get('x-robots-tag') || '')) bad(`${path} is answered without noindex`);
  }
  if (!/^Disallow: \/$/m.test(text('robots.txt'))) bad('robots.txt no longer keeps crawlers out');
  // The sitemap names pages that exist, and no old ones.
  const locs = Array.from(text('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  if (locs.length !== 4) bad(`the sitemap names ${locs.length} pages, not 4`);
  for (const u of locs) { const r = await fetch(base + u.replace(SITE + '/', '')); if (!u.startsWith(SITE + '/') || r.status !== 200) bad(`the sitemap's ${u} answers ${r.status}`); }
  // The picture a shared link shows: its whole address (the apps that draw it do not know the page's folder), a JPEG of the size that is written beside it, light enough for a
  // phone app to fetch, with words for those who do not see it; the same on every page.
  for (const f of ['index.html', 'menu.html', 'ar/index.html', 'ar/menu.html']) {
    const m = {}; for (const x of text(f).matchAll(/<meta (?:property|name)="((?:og|twitter):[\w:]+)" content="([^"]*)">/g)) m[x[1]] = x[2];
    const u = m['og:image'] || '', file = u.replace(SITE + '/', '').replace(/\?.*$/, ''), there = u.startsWith(SITE + '/') && existsSync(join(root, file));
    if (!there) { bad(`${f}: the picture for shared links is missing (${u || 'no og:image'})`); continue; }
    const size = jpegSize(readFileSync(join(root, file))), kb = Math.round(statSync(join(root, file)).size / 1024);
    if (!size || size.w !== 1200 || size.h !== 630 || +m['og:image:width'] !== size.w || +m['og:image:height'] !== size.h || kb > 300 || m['og:image:type'] !== 'image/jpeg' || (m['og:image:alt'] || '').length < 20 || m['twitter:card'] !== 'summary_large_image') bad(`${f}: the picture for shared links ${JSON.stringify({ file, size, kb, ...m })}`);
  }
  // The films in use. The host hands a film out whole, and Safari's engine asks for pieces: it loses a film of more than about 2 MB in the middle of its first round (a lighter one only at
  // the end) and cannot play it on from its memory (seen at the site's own address on 27 December 2026; core.js). So each stays under 2, and has its index in front, so that it starts at once.
  const named = (src, re) => ((src.match(re) || ['', ''])[1].match(/'[\w-]+'/g) || []).map((s) => s.slice(1, -1));
  const films = [...new Set(Array.from(text('index.html').matchAll(/data-film="([\w-]+)"/g)).map((m) => m[1]).concat(['open-lg', 'open-sm', 'wal-shu-zaman-av1', 'wal-shu-zaman-hevc', 'wal-shu-zaman-h264'].filter((n) => existsSync(join(root, `assets/video/${n}.mp4`))), named(CONTENT, /const WATCH = \[([^\]]*)\]/), named(text('assets/js/core.js'), /const TOUR = \{([^}]*)\}/)))];
  if (films.length < 18 || ['open-lg', 'open-sm', 'char-coals', 'char-chicken', 'char-sides', 'wal-shu-zaman-h264'].some((n) => !films.includes(n))) bad(`only these films were found: ${films.join(' ')}`);
  for (const n of films.filter((x) => x !== 'open')) for (const f of [`assets/video/${n}.mp4`, `assets/video/${n}-sm.mp4`]) {
    if (!existsSync(join(root, f))) { if (!/-sm\.mp4$/.test(f)) bad(`the film ${f} is not there`); continue; }
    const b = readFileSync(join(root, f)), at = b.indexOf('moov');
    if (b.length >= 2e6 || at < 0 || at > b.indexOf('mdat')) bad(`the film ${f}: ${(b.length / 1e6).toFixed(2)} MB (under 2), its index ${at < 0 || at > b.indexOf('mdat') ? 'at the end' : 'in front'}`);
  }
  // The nine branches: each names its own listing (a place id and a number of its own), its own position, and has its name and its address in both languages.
  const { BUSINESS, TEXT } = new Function(CONTENT + '\nreturn { BUSINESS, TEXT };')(), B = BUSINESS.branches, own = (k) => new Set(B.map((b) => String(b[k]))).size;
  if (B.length !== 9 || ['key', 'place', 'cid', 'at'].some((k) => own(k) !== 9) || B.some((b) => !/^ChIJ[\w-]{23}$/.test(b.place) || !/^\d{17,20}$/.test(b.cid) || ['en', 'ar'].some((l) => !(TEXT[l]['br_' + b.key] || '').trim() || (TEXT[l][`br_${b.key}_addr`] || '').trim().length < 4))) bad('the nine branches do not each name their own listing, their name and their address');
}

(async () => {
  const host = await serve(root), base = host.base;
  const problems = []; let shots = 0;
  await files(base, host.rules, (m) => problems.push(`the files: ${m}`));
  const launch = existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
  const browser = await chromium.launch({ ...launch, args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader'] });
  const pages = Object.keys(PAGES).filter((x) => !process.env.PAGES || process.env.PAGES.split(',').includes(x));
  // How many points of a picture are not white (counted in an empty page: the site's own pages let nothing in from outside).
  const eye = await browser.newPage(), ink = (png) => eye.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k] < 244 || d[k + 1] < 244 || d[k + 2] < 244) n++; return n; }, 'data:image/png;base64,' + png.toString('base64'));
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

        // Every Call dials the one number at once: a plain link with a name, nothing opens in between; one of them is in sight on the first screen, and a laptop shows the number itself.
        const calls = await page.evaluate((TEL) => { const all = Array.from(document.querySelectorAll('[data-call]')), first = document.querySelector('.bar').getClientRects().length ? document.querySelector('.bar [data-call]') : document.querySelector('#rail [data-call]'), r = first && first.getBoundingClientRect(); return { n: all.length, off: all.filter((a) => a.tagName !== 'A' || a.getAttribute('href') !== TEL || !(a.getAttribute('aria-label') || a.textContent).trim()).length, seen: !!r && r.width > 40 && r.height >= 44 && r.bottom <= innerHeight + 1, says: first ? first.textContent.trim() : '' }; }, TEL);
        if (!calls.n || calls.off || !calls.seen || (!phone && calls.says !== '079 333 5500')) bad(`the way to call ${JSON.stringify(calls)}`);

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
          if (answer.status() !== 404 || page.url() !== own || !lost.words || lost.go !== '/,/menu.html' || !lost.names || lost.end < 8 || lost.rail !== NAMES.lost || lost.pic < 1200 || lost.gap > 1 || lost.coals < 50 || lost.more > 4) bad(`the page for a lost address ${JSON.stringify({ code: answer.status(), ...lost })}`);
        } else if (answer.status() !== 200) bad(`the page answers ${answer.status()}`);

        // ----- the home page and the menu: Instagram at the top, and the foot -----
        // Instagram stands alone in its corner at the top (a phone) or at the panel's foot (a laptop). The foot of the page: one closing line, the six names, the one number and the three
        // accounts, each a thumb tall, and the note that this is a preview. No map and no branch stands in it.
        if (p !== 'lost') {
          const top = await page.evaluate(() => {
            const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden', to = (q) => Array.from(document.querySelectorAll(q)).map((a) => a.getAttribute('href')), W = TEXT[document.documentElement.lang];
            return { soc: Array.from(document.querySelectorAll('nav.rail .rail-ig, .top-end a.soc')).filter(vis).map((a) => a.getAttribute('href')), line: document.querySelector('.ft .ft-line').textContent.trim() === W.ft_line, num: to('.ft .ft-num').join(), nav: to('.ft .ft-nav a').join(),
              low: Math.round(Math.min.apply(null, Array.from(document.querySelectorAll('.ft .ft-nav a, .ft .ft-num, .ft .socials a')).map((a) => a.getBoundingClientRect().height))), follow: to('.ft .socials a').sort().join(), want: [BUSINESS.instagram, BUSINESS.facebook, BUSINESS.youtube].sort().join(), preview: document.querySelector('.ft .credits').textContent.includes(W.ft_preview), maps: document.querySelectorAll('.ft iframe').length };
          });
          if (top.soc.length !== 1 || !/instagram\.com\/almankal/.test(top.soc[0])) bad(`socials at the top are ${top.soc.join(' ') || 'missing'}`);
          if (!top.line || top.num !== TEL || top.nav !== 'index.html#cover,' + NAMES.menu.split(',').slice(1).join() || top.low < 44 || top.follow !== top.want || !top.preview || top.maps) bad(`the foot ${JSON.stringify(top)}`);
        }
        // What guests say: with reviews in REVIEWS (content.js) the part shows one slip for each, word for word with the guest's name and stars, nothing cut off; with no reviews the part
        // stays hidden. The slips pass by themselves, slowly enough to read, in the reading font at 16px or more, each with the listing it stands on and its branch, with the two
        // branches' ratings beside the title, and they stop under the mouse and with their button.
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
          // How guests rate the two branches on Google: five stars each, lit as far as the rating in content.js, with the number, and about how many reviews it stands on.
          await page.evaluate(() => document.querySelector('[data-rated]').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(2300);
          const rated = await page.evaluate(() => ({ drawn: !!document.querySelector('[data-rated].drawn'), all: Array.from(document.querySelectorAll('[data-rated] .rt')).map((b, i) => ({ k: b.querySelector('.rt-k').textContent.trim() === TEXT[document.documentElement.lang]['br_' + RATED.branches[i].key], v: +b.querySelector('.rt-v').textContent.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660).replace('٫', '.'), want: RATED.branches[i].stars, lit: +Array.from(b.querySelectorAll('.st-on')).reduce((n, s) => n + s.getBoundingClientRect().width / s.parentNode.getBoundingClientRect().width, 0).toFixed(2), seen: Array.from(b.querySelectorAll('.st-on')).every((s) => getComputedStyle(s).opacity === '1'), say: (b.querySelector('.rt-stars').getAttribute('aria-label') || '').length > 3, n: b.querySelector('.rt-n').textContent.trim().length > 3 })) }));
          if (!rated.drawn || rated.all.length !== 2 || rated.all.some((b) => !b.k || b.v !== b.want || Math.abs(b.lit - b.want) > .06 || !b.seen || !b.say || !b.n)) bad(`the ratings ${JSON.stringify(rated)}`);
          // The reviews close the branches' chapter, on its own ground, and stand before the menu.
          const at = await page.evaluate(() => { const s = document.querySelector('.says'), m = document.querySelector('#menu'); return { inBranches: !!(s && s.closest('#branches')), last: !!(s && !s.nextElementSibling), beforeMenu: !!(s && m && (s.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)) }; });
          if (!at.inBranches || !at.last || !at.beforeMenu) bad(`the reviews do not close the branches' chapter ${JSON.stringify(at)}`);
        };
        // A film the phone stops by itself starts again.
        const filmBack = async (sel) => {
          const back = await page.evaluate(async (s) => { const v = document.querySelector(s); if (!v || v.paused) return null; v.pause(); await new Promise((r) => setTimeout(r, 1100)); return !v.paused; }, sel);
          if (back !== true) bad(`the opening's film did not start again after a stop (${back})`);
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
        // The nine branches: nine names, and beside them (a phone: under them) the slips, one at a time, swiped like photos. Every slip has the name, the address as the branch's own listing
        // writes it, its hours (or, where none are confirmed, that the branch says them on the phone), Directions, the one number, and a map; Directions, the map and the layer over it name
        // that branch's own Google listing, never a search for words. Two slips carry a tour film. Under each map stand a pin and the street, so the box is never blank while a map loads.
        const places = async () => {
          await page.evaluate(() => document.querySelector('.br-two').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(1600);
          const pl = await page.evaluate((TEL) => {
            const W = TEXT[document.documentElement.lang], B = BUSINESS.branches, rows = Array.from(document.querySelectorAll('#places > .place')), names = Array.from(document.querySelectorAll('#br-names .br-name')), box = document.querySelector('#places').getBoundingClientRect(), phone = document.querySelector('nav.bar').getClientRects().length > 0;
            const wrong = rows.map((x, i) => { const b = B[i], q = (s) => x.querySelector(s), hrs = q('[data-hours]').textContent.trim(), m = q('.place-map'), fr = q('.place-map iframe'), tap = q('.map-tap'), r = x.getBoundingClientRect(), mr = q('.place-map').getBoundingClientRect(), v = q('.place-tour video'), t = q('.place-tour') ? q('.place-tour').getBoundingClientRect() : null, w = q('.place-what').getBoundingClientRect(), off = [];
              const hit = (p2, r2) => p2.left < r2.right - 1 && p2.right > r2.left + 1 && p2.top < r2.bottom - 1 && p2.bottom > r2.top + 1;
              if (x.dataset.place !== b.key || q('h3').textContent.trim() !== W['br_' + b.key] || q('.addr').textContent.trim() !== W[`br_${b.key}_addr`]) off.push('its name or its address');
              if (HOURS[b.key] ? !/[\d٠-٩]/.test(hrs) : hrs !== W.hours_call) off.push('its hours: ' + hrs);
              if (q('a.way.go').getAttribute('href') !== b.dir || !b.dir.includes(`destination_place_id=${b.place}`)) off.push('its Directions');
              if (q('a[data-call-b]').getAttribute('href') !== TEL) off.push('its Call');
              if ((fr ? fr.getAttribute('src') : m.dataset.map) !== `https://www.google.com/maps?cid=${b.cid}&output=embed` || (fr && !fr.title.includes(W['br_' + b.key]))) off.push('its map');
              if (tap.getAttribute('href') !== b.map || !tap.getAttribute('aria-label') || (getComputedStyle(tap).display !== 'none') !== phone) off.push('the layer over its map');
              if (!q('.map-wait svg') || q('.map-wait').textContent.trim() !== W[`br_${b.key}_addr`]) off.push('what stands under its map');
              if (Array.from(x.querySelectorAll('.way')).some((a) => a.getBoundingClientRect().height < 48)) off.push('a button under 48px');
              if (mr.width < 150 || mr.height < 120 || r.width > box.width + 1) off.push(`its size ${Math.round(r.width)} (${Math.round(mr.width)} x ${Math.round(mr.height)})`);
              if ((v ? v.dataset.src || v.getAttribute('src') : '').replace(/^.*\//, '') !== ({ gardens: 'reel-8.mp4', sweifieh: 'reel-4.mp4' }[b.key] || '')) off.push('its tour');
              if (hit(mr, w) || (t && (hit(t, w) || hit(t, mr)))) off.push('one part lies over another');
              [mr, w, t].filter(Boolean).forEach((z) => { if (z.left < r.left - 1 || z.right > r.right + 1 || z.top < r.top - 1 || z.bottom > r.bottom + 1) off.push('a part leaves the slip'); });
              return off.length ? `${b.key}: ${off.join(', ')}` : ''; }).filter(Boolean);
            return { n: rows.length, names: names.map((x) => x.textContent.trim()).join('|') === B.map((b) => W['br_' + b.key]).join('|'), small: Math.round(Math.min.apply(null, names.map((x) => x.getBoundingClientRect().height))), first: W.br_first === (document.querySelector('.place .first') || { textContent: '' }).textContent.trim() && document.querySelectorAll('.place .first').length === 1, wrong, loaded: rows.map((x) => (x.querySelector('iframe') ? 1 : 0)).join('') };
          }, TEL);
          if (pl.n !== 9 || !pl.names || pl.small < 40 || !pl.first || pl.wrong.length || pl.loaded !== '110000000') bad(`the nine branches ${JSON.stringify(pl)}`);
          // A press on a name brings that branch's slip, sideways, and marks the name alone; on a laptop the live coal glides to it; the page itself does not move. A swipe brings the next one.
          const front = () => page.evaluate(() => { const row = document.querySelector('#places'), r = row.getBoundingClientRect(), side = parseFloat(getComputedStyle(row).scrollPaddingInlineStart) || 0, on = Array.from(document.querySelectorAll('#places > .place')).filter((x) => { const q = x.getBoundingClientRect(); return Math.abs((document.documentElement.dir === 'rtl' ? r.right - q.right : q.left - r.left) - side) < 3; }), n = Array.from(document.querySelectorAll('.br-name[aria-pressed="true"]')), c = document.querySelector('.br-coal').getBoundingClientRect(), m = n[0] ? n[0].getBoundingClientRect() : r; return { slip: on.map((x) => x.dataset.place).join(), name: n.map((x) => x.dataset.b).join(), coal: c.width ? Math.round(Math.abs(c.top + c.height / 2 - m.top - m.height / 2)) : 0, map: on.length ? !!on[0].querySelector('iframe') : false, y: Math.round(scrollY) }; });
          const on = async (how, k, go) => { const y = await page.evaluate(() => Math.round(scrollY)); await go(); await page.waitForTimeout(1300); const f = await front(); if (f.slip !== k || f.name !== k || f.coal > 3 || !f.map || Math.abs(f.y - y) > 2) bad(`${how} does not bring ${k} ${JSON.stringify({ y, ...f })}`); };
          const name = async (k) => { await page.locator(`.br-name[data-b="${k}"]`).scrollIntoViewIfNeeded(); await page.waitForTimeout(200); return on('a press on a name', k, () => press(`.br-name[data-b="${k}"]`)); };
          await name('sweileh'); await name('sweifieh');
          await page.evaluate(() => document.querySelector('#places').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(300);
          await on('a swipe on', 'tabarbour', () => swipeRow('#br-sweifieh .place-what')); await on('a swipe back', 'sweifieh', () => swipeRow('#br-tabarbour .place-what', true));
          // The two tours: the one in front plays without sound, and never two at once.
          await page.waitForTimeout(700); const tour = await page.evaluate(() => Array.from(document.querySelectorAll('.place-tour video')).map((v) => [v.closest('.place').dataset.place, !v.paused, v.muted].join(' ')).join()); if (tour !== 'gardens false true,sweifieh true true') bad(`the tours ${tour}`);
          // The language is changed on a branch: the same branch stays in front, in the other language, and the chapter stays where it was in the window.
          await name('sweileh'); const flip = async () => { await page.evaluate(() => document.querySelector('[data-lang]').click()); await page.waitForTimeout(700); return page.evaluate(() => { const W = TEXT[document.documentElement.lang], x = document.querySelector('#br-sweileh'); return { lang: document.documentElement.lang, name: x.querySelector('h3').textContent.trim() === W.br_sweileh, top: Math.round(document.querySelector('#places').getBoundingClientRect().top), win: innerHeight }; }); };
          const q0 = await page.evaluate(() => Math.round(document.querySelector('#places').getBoundingClientRect().top)), q1 = await flip(), f1 = await front(), q2 = await flip(), f2 = await front();
          if (q1.lang === l || !q1.name || f1.slip !== 'sweileh' || f1.name !== 'sweileh' || q1.top > q1.win * .8 || q1.top < -q1.win * .6 || q2.lang !== l || f2.slip !== 'sweileh' || Math.abs(q2.top - q0) > 60) bad(`the language changed on a branch ${JSON.stringify({ q0, q1, f1, q2, f2 })}`);
          // No branch is called the nearest by guesswork. The position refused: the page says so, and every branch is still there in its usual order. The position given: the slips are sorted by
          // their straight-line distance, each says its own, and the page says how it was reckoned; one more press and the usual order is back.
          const near = () => page.evaluate(() => ({ order: Array.from(document.querySelectorAll('#places > .place')).map((x) => x.dataset.place).join(), same: Array.from(document.querySelectorAll('.br-name')).map((x) => x.dataset.b).join() === Array.from(document.querySelectorAll('#places > .place')).map((x) => x.dataset.place).join(), far: Array.from(document.querySelectorAll('.place .far')).filter((x) => !x.hidden).map((x) => +(x.textContent.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660).replace('٫', '.').match(/[\d.]+/) || [0])[0]), say: document.querySelector('#near-say').textContent.trim(), btn: document.querySelector('#near').textContent.trim(), W: TEXT[document.documentElement.lang], usual: BUSINESS.branches.map((b) => b.key).join() }));
          const stand = () => page.evaluate(() => ['#br-names', '#near', '#places'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)].join('+'); }).join(' '));
          await page.locator('#near').scrollIntoViewIfNeeded(); const s0 = await stand(); await press('#near'); await page.waitForTimeout(900); const n0 = await near(), s1 = await stand();
          await ctx.grantPermissions(['geolocation'], { origin: base.replace(/\/$/, '') }); await ctx.setGeolocation({ latitude: 32.02, longitude: 35.857, accuracy: 60 });
          await press('#near'); await page.waitForTimeout(1200); const n1 = await near(), f3 = await front(), s2 = await stand(); if (s1 !== s0 || s2 !== s0) bad(`the answer to "by distance" moves the names or the slips ${JSON.stringify([s0, s1, s2])}`); await press('#near'); await page.waitForTimeout(700); const n2 = await near(); await ctx.clearPermissions();
          if (n0.order !== n0.usual || n0.far.length || n0.say !== n0.W.near_no || !n1.order.startsWith('sweileh,') || !n1.same || n1.far.length !== 9 || n1.far.some((x, i) => !(x > 0) || (i && x < n1.far[i - 1])) || n1.say !== n1.W.near_done || n1.btn !== n1.W.near_reset || f3.slip !== 'sweileh' || n2.order !== n2.usual || n2.far.length || n2.say) bad(`the branches by distance ${JSON.stringify([n0, n1, n2].map((x) => ({ order: x.order, far: x.far.join(), say: x.say, btn: x.btn })).concat(f3))}`);
        };
        // A phone's first screen: every button of the opening sits fully above the bottom bar, at the tool's size and on a short phone (667 high). There are two (the menu, the
        // branches), side by side or one under the other, never one over the other, and they are measured on four more windows, as phones show them with the browser's own bars
        // open (390 x 664, 360 x 640, 375 x 553, 320 x 568): the whole logo is to be seen there too, and nothing reaches past the window's sides.
        if (phone && p === 'home') {
          for (const [ww, hh] of [[vp.width, vp.height], [vp.width, 667], [390, 664], [360, 640], [375, 553], [320, 568]]) {
            await page.setViewportSize({ width: ww, height: hh }); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(350);
            const fs = await page.evaluate(() => { const as = Array.from(document.querySelectorAll('.cover a.btn')).map((a) => a.getBoundingClientRect()); const bar = document.querySelector('nav.bar'); return as.length && bar ? { n: as.length, end: Math.round(Math.max.apply(null, as.map((r) => r.bottom))), over: as.some((r, i) => as.some((q, k) => k > i && r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom)), out: as.some((r) => r.left < 0 || r.right > innerWidth), small: Math.round(Math.min.apply(null, as.map((r) => r.height))), bar: Math.round(bar.getBoundingClientRect().top) } : null; });
            if (!fs || fs.end > fs.bar || fs.n !== 2 || fs.over || fs.out || fs.small < 48) bad(`first screen at ${ww} x ${hh}: the opening's buttons are under the bottom bar, or lie over one another ${JSON.stringify(fs)}`);
            const lg = await page.evaluate(() => { const m = document.querySelector('.cover-top .man'), i = m && Array.from(m.querySelectorAll('img')); if (!m) return null; const r = m.getBoundingClientRect(), s = getComputedStyle(m); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), left: Math.round(r.left), right: Math.round(r.right), pics: i.length && i.every((x) => x.complete && x.naturalWidth > 0 && x.getBoundingClientRect().width > 40), shown: s.visibility === 'visible' && +s.opacity === 1 && (s.clipPath === 'none' || !s.clipPath), hit: m.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)), wide: document.documentElement.scrollWidth - innerWidth }; });
            if (!lg || lg.w < 60 || lg.h < 60 || lg.top < 0 || lg.left < 0 || lg.right > ww || !lg.pics || !lg.shown || !lg.hit || lg.wide > 0) bad(`first screen at ${ww} x ${hh}: the logo is not all there, or the page is wider than the window ${JSON.stringify(lg)}`);
          }
          await page.setViewportSize(vp); await page.waitForTimeout(250);
        }
        // A phone's bar is pinned to the window: its foot is the window's foot before and after a scroll.
        if (phone) {
          for (const y of [0, 700]) {
            await page.evaluate((yy) => scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(250);
            const pin = await page.evaluate(() => { const bar = document.querySelector('nav.bar'); if (!bar) return null; const r = bar.getBoundingClientRect(); return { pos: getComputedStyle(bar).position, foot: Math.round(r.bottom), win: innerHeight, h: Math.round(r.height) }; });
            if (!pin || pin.pos !== 'fixed' || Math.abs(pin.foot - pin.win) > 1 || pin.h < 50) bad(`the phone bar is not pinned to the window at scroll ${y} ${JSON.stringify(pin)}`);
          }
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
        }
        // A link to the page that is open never loads it again (the host shows index.html at "/" and menu.html at "/menu", and the links name the files): from far down the page each of
        // them brings the reader to its place, on the page as it stands.
        if (p !== 'lost') {
          const mine = await page.evaluate(() => { const seen = []; Array.from(document.querySelectorAll('a[href]')).forEach((a) => { const h = a.getAttribute('href'); if (h[0] === '#' || a.target === '_blank' || !a.getClientRects().length || getComputedStyle(a).visibility === 'hidden' || !MK.here(new URL(a.href)) || seen.includes(h)) return; seen.push(h); a.dataset.mine = seen.length - 1; }); return seen; });
          if (mine.join() !== (p === 'home' ? 'index.html#cover,index.html#story,index.html#branches,index.html#contact,index.html#franchise' : 'menu.html')) bad(`the links to the page that is open are ${mine.join(' ') || 'none'}`);
          for (let i = 0; i < mine.length; i++) {
            await page.evaluate(() => { window.__same = true; scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); }); await page.waitForTimeout(350);
            await press(`[data-mine="${i}"]`); await page.waitForTimeout(1600);
            const g = await page.evaluate((id) => ({ same: window.__same === true, at: location.pathname + location.hash, top: Math.round(id ? document.getElementById(id).getBoundingClientRect().top : scrollY), veil: +getComputedStyle(document.querySelector('#veil') || document.body).opacity }), mine[i].split('#')[1] || '');
            if (!g.same || g.at !== '/' + PAGES[p] + (mine[i].includes('#') ? '#' + mine[i].split('#')[1] : '') || Math.abs(g.top) > 90) bad(`a press on the link ${mine[i]} ${g.same ? 'does not land on its place' : 'loads the page again'} ${JSON.stringify(g)}`);
          }
          await page.goto(own, { waitUntil: 'load' }); await page.waitForTimeout(700);   // the checks below meet the page as it opens
        }

        // ----- the home page, chapter by chapter -----
        if (p === 'home') {
          // The order: the opening, the story, the signature with the reels, the branches with the reviews, the menu with the signature dishes, contact, franchising.
          const order = await page.evaluate(() => Array.from(document.querySelectorAll('main > section')).map((x) => x.id).join());
          if (order !== 'cover,story,charcoal,branches,menu,contact,franchise') bad(`order is ${order}`);
          if (await n('#fire-film video') !== 3 || await n('#beats .word') !== 3 || await n('#beat-tx > p') !== 3) bad('the signature is not 3 films with 3 names');
          if (await n('#plates .plate') !== 4) bad('the signature dishes are not 4');
          // The grounds are flat: no chapter, no stand and no foot has a gradient for its ground. The night of the fire, the cream of the story and the menu, the deep red of the branches
          // and the franchise: four colours, and the telephone's own wall.
          const flat = await page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll('.stand, .ch, .says, .insta, footer.ft, #rail')).map((e) => { const c = getComputedStyle(e); return [e.id || e.className, c.backgroundImage === 'none' ? c.backgroundColor : 'a gradient']; })));
          const NIGHT = 'rgb(26, 20, 16)', CREAM = 'rgb(246, 234, 211)', DEEP = 'rgb(123, 13, 29)', ground = { cover: NIGHT, story: CREAM, charcoal: NIGHT, watch: CREAM, branches: DEEP, menu: CREAM, franchise: DEEP };
          if (Object.values(flat).includes('a gradient') || Object.entries(ground).some(([k, c]) => flat[k] !== c)) bad(`a ground is not flat, or not in its colour ${JSON.stringify(flat)}`);
          // The opening's title is one block: "The", the word "ORIGINAL" and "Since 1985." in English, "الأصل" and its year in Arabic; the word and the year are as wide as the block. The
          // word is a picture of burning char that stands exactly on its own letters; the letters stay in the text. Two ways on: the menu on a red button, the branches on a lined one.
          const ttl = await page.evaluate(() => { const h = document.querySelector('#h-cover'), W = h.getBoundingClientRect(), ink = (x) => { const r = document.createRange(); r.selectNodeContents(x); return r.getBoundingClientRect(); }, ls = Array.from(h.querySelectorAll('.ln')), ch = h.querySelector('.char'), im = ch && ch.querySelector('img'), pic = im ? im.getBoundingClientRect() : { left: 0, right: 0 }, w2 = ch.getBoundingClientRect(), as = Array.from(document.querySelectorAll('.cover a.btn'));
            return { lines: ls.length, wide: ls.map((x) => +(ink(x).width / W.width).toFixed(3)), size: Math.round(parseFloat(getComputedStyle(h.querySelector('.l2')).fontSize)), word: ch.textContent.trim(), burns: !!im && im.naturalWidth >= 600 && ch.classList.contains('pic') && pic.left <= w2.left + 2 && pic.right >= w2.right - 2, label: (h.getAttribute('aria-label') || '').toUpperCase(), go: as.map((a) => a.getAttribute('href')).join(), kinds: as.map((a) => a.className.replace(/^btn\s+/, '')).join(), words: as.every((a) => a.querySelector('span').textContent.trim().length > 3) }; });
          const big = ttl.wide.slice(-2); if (ttl.lines !== (l === 'ar' ? 2 : 3) || ttl.wide.some((x) => x > 1.02) || big.some((x) => x < .94) || (l === 'en' && ttl.wide[0] > .55) || ttl.word !== (l === 'ar' ? 'الأصل' : 'ORIGINAL') || !ttl.burns || !ttl.label.includes(ttl.word) || !/1985|١٩٨٥/.test(ttl.label) || ttl.go !== '#menu,#branches' || ttl.kinds !== 'btn-red,btn-line' || !ttl.words || ttl.size < (l === 'ar' ? (phone ? 110 : 150) : phone ? 62 : 96)) bad(`the opening's title ${JSON.stringify(ttl)}`);
          // Its film: the restaurant's own film beside the words (a phone: over them), in its own colours, forward, without sound, turning over by itself, with its first picture in
          // place before it plays; it starts again after a stop.
          const film = await page.evaluate(async () => { const v = document.querySelector('.cover-film video'), im = document.querySelector('.cover-film img'); if (!v) return null; const a = v.currentTime; await new Promise((r) => setTimeout(r, 900)); const f = v.getBoundingClientRect(), g = im.getBoundingClientRect(), c = document.querySelector('#cover').getBoundingClientRect(), d = v.currentTime - a, s = getComputedStyle(v); return { src: (v.currentSrc || '').split('/').pop(), muted: v.muted, loop: v.loop, moved: d > 0 || v.currentTime < a, paused: v.paused, first: /^open-start-/.test((im.currentSrc || '').split('/').pop()) && im.naturalWidth > 700, apart: Math.round(Math.max(Math.abs(f.left - g.left), Math.abs(f.top - g.top), Math.abs(f.width - g.width), Math.abs(f.height - g.height))), wide: +(f.width / c.width).toFixed(2), tall: +(f.height / innerHeight).toFixed(2), clear: s.filter === 'none' && s.opacity === '1' && s.mixBlendMode === 'normal' }; });
          if (!film || film.src !== (phone ? 'open-sm.mp4' : 'open-lg.mp4') || !film.muted || !film.loop || film.paused || !film.moved || !film.first || film.apart > 1 || film.wide < (phone ? .98 : .55) || film.tall < (phone ? .2 : .75) || !film.clear) bad(`the opening's film ${JSON.stringify(film)}`);
          await filmBack('.cover-film video');
          // A film that broke off on the way plays on from the browser's own memory (core.js; the host hands films out whole, and Safari's engine can lose one over that).
          const kept = await page.evaluate(async () => { const v = document.querySelector('.cover-film video'), t0 = performance.now(), on = () => /^blob:/.test(v.src) && !v.paused && v.currentTime > .1; v.dispatchEvent(new Event('error')); while (performance.now() - t0 < 6000 && !on()) await new Promise((r) => setTimeout(r, 100)); return { on: on(), src: v.src.slice(0, 5), paused: v.paused, at: v.currentTime }; });
          if (!kept.on) bad(`the opening's film does not play on after it broke off ${JSON.stringify(kept)}`);
          // The mankal runs along the foot of the opening, from one side of the page to the other, its picture loaded. It is part of the first screen everywhere: a laptop shows it whole, a
          // phone shows its coals above the bottom bar, with the film, the title and both buttons over it. A second one runs along the foot of the last chapter, over the foot of the page.
          // (Where this browser can draw the living fire it does so here too, in software; how it looks on a real graphics card is looked at by hand.)
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
          const mk = await page.evaluate(() => { const st = document.querySelector('.stand'), e = document.querySelector('#mankal'), i = e && e.querySelector('img'); if (!i || !st) return null; const r = e.getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect(); const p = i.getBoundingClientRect(), s = st.getBoundingClientRect(), bar = document.querySelector('.bar').getBoundingClientRect(), foot = bar.height ? bar.top : innerHeight, go = Math.max.apply(null, Array.from(document.querySelectorAll('.cover a.btn')).map((a) => a.getBoundingClientRect().bottom)); return { file: (i.currentSrc || '').split('/').pop(), pic: i.naturalWidth, off: Math.round(Math.max(0, m.left - r.left, r.right - m.right)), gap: Math.round(Math.max(0, p.left - m.left, m.right - p.right)), seen: Math.round(foot - s.top), whole: s.bottom <= foot + 14, clear: Math.round(s.top - go), top: +(r.top / innerHeight).toFixed(2), prev: st.previousElementSibling.id, next: st.nextElementSibling.id }; });
          if (!mk || !/^(sm-)?mankal(-1484)?\.webp$/.test(mk.file) || mk.pic < (phone ? 1200 : vp.width) || mk.off || mk.gap > 1 || mk.clear < 8 || (phone ? mk.seen < 50 : !mk.whole) || mk.top > .9 || mk.prev !== 'cover' || mk.next !== 'story') bad(`the mankal ${JSON.stringify(mk)}`);
          // Neither fire goes out, not even for a moment, while the window crosses the phone's width (a phone turned on its side) and takes its pictures in the other size.
          if (!phone) {
            await page.evaluate(() => { const o = (q) => { const e = document.querySelector(q); return e ? +getComputedStyle(e).opacity : 0; }, w = window.__fires = { word: 1, mankal: 1, on: true }; (function look() { w.word = Math.min(w.word, Math.max(o('.char .ov img'), o('.char .ov canvas'))); w.mankal = Math.min(w.mankal, Math.max(o('#mankal img'), o('#mankal canvas'))); if (w.on) requestAnimationFrame(look); })(); });
            await page.setViewportSize({ width: 690, height: vp.height }); await page.waitForTimeout(700);
            await page.setViewportSize(vp); await page.waitForTimeout(900);
            const lit = await page.evaluate(() => { const w = window.__fires; w.on = false; return { word: +w.word.toFixed(2), mankal: +w.mankal.toFixed(2) }; });
            if (lit.word < .9 || lit.mankal < .9) bad(`a fire goes out while the window is turned ${JSON.stringify(lit)}`);
          }
          await page.evaluate(() => document.querySelector('.stand.last').scrollIntoView({ block: 'end', behavior: 'instant' })); await page.waitForTimeout(700);
          const mk2 = await page.evaluate(() => { const st = document.querySelector('.stand.last'), i = st.querySelector('#embers img'), p = i.getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect(); return { file: (i.currentSrc || '').split('/').pop(), pic: i.naturalWidth, gap: Math.round(Math.max(0, p.left - m.left, m.right - p.right)), prev: st.previousElementSibling.id, next: st.nextElementSibling.className }; });
          if (!/^(sm-)?mankal(-1484)?\.webp$/.test(mk2.file) || mk2.pic < (phone ? 1200 : vp.width) || mk2.gap > 1 || mk2.prev !== 'franchise' || mk2.next !== 'ft') bad(`the mankal at the foot of the page ${JSON.stringify(mk2)}`);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(250);
          // The order of sizes: the opening's title is the largest, the chapters' titles are one size (those that stand in a narrow column, or beside a larger year, a little under it), and
          // inside a chapter the page, the column and the dish follow, each smaller than the last.
          const fsz = await page.evaluate(() => { const f = (q) => Math.round(parseFloat(getComputedStyle(document.querySelector(q)).fontSize) * 10) / 10; return { h1: Math.max(f('#h-cover .l2'), f('#h-cover .l3')), menu: f('#h-menu'), fire: f('#h-fire'), feed: f('#h-feed'), says: f('.says .t'), br: f('#h-br'), st: f('#h-st'), ct: f('#h-ct'), fr: f('#h-fr'), page: f('.mpage h3'), col: f('.mcol h4'), sig: f('#h-sig'), place: f('.place h3'), dish: f('.mcol .ln') }; });
          if (!(fsz.h1 > fsz.menu * 1.35 && [fsz.feed, fsz.br, fsz.fr].every((x) => x === fsz.menu) && [fsz.fire, fsz.st, fsz.says, fsz.ct].every((x) => x > fsz.menu * .7 && x < fsz.menu * 1.15) && fsz.menu > fsz.page * 1.25 && fsz.menu > fsz.place * 1.2 && fsz.menu > fsz.sig * 1.25 && fsz.page > fsz.col && fsz.col > fsz.dish && fsz.dish >= 16)) bad(`order of sizes ${JSON.stringify(fsz)}`);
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
          const large = () => page.evaluate(() => { const s = document.querySelector('#dish-sheet'), f = s.querySelector('.shot:not([aria-hidden])'), im = f && f.querySelector('img'), r = f ? f.getBoundingClientRect() : { left: 0, right: 0 }, row = document.querySelector('#album'), b = row.getBoundingClientRect(), side = parseFloat(getComputedStyle(row).paddingInlineStart), in_ = document.documentElement.dir === 'rtl' ? b.right - r.right : r.left - b.left; return { open: !s.hidden && s.classList.contains('open'), one: s.querySelectorAll('.shot:not([aria-hidden])').length, all: s.querySelectorAll('.shot').length, name: f ? f.querySelector('.nm').textContent.trim() : '', price: f ? f.querySelector('.price').textContent.trim() : '', sec: document.querySelector('#album-sec').textContent.trim(), box: !!f && getComputedStyle(f.querySelector('.price')).backgroundColor !== getComputedStyle(s.querySelector('.sheet-panel')).backgroundColor, pic: !!im && im.complete && im.naturalWidth > 100 && /\/assets\/img\/m\//.test(im.currentSrc), rests: !!f && Math.abs(in_ - side) < 2, buttons: s.querySelectorAll('button').length }; });
          const first = await page.evaluate(() => document.querySelector('#mpages button.ln .nm').textContent.trim());
          await press('#mpages button.ln'); await page.waitForTimeout(900); const g0 = await large();
          if (!g0.open || g0.one !== 1 || g0.all !== PHOTO_N || g0.name !== first || !/\d/.test(g0.price) || !g0.sec || !g0.pic || g0.box || !g0.rests || g0.buttons !== 3) bad(`a dish of the card, large ${JSON.stringify({ first, g0 })}`);
          if (phone) await swipeRow('#album'); else await press('#dish-sheet .next'); await page.waitForTimeout(1000); const g1 = await large();
          if (phone) await swipeRow('#album', true); else await page.keyboard.press(l === 'ar' ? 'ArrowRight' : 'ArrowLeft'); await page.waitForTimeout(1000); const g2 = await large();
          if (g1.one !== 1 || g1.name === g0.name || !g1.pic || !g1.rests || g2.name !== g0.name) bad(`the large photos do not follow one another ${JSON.stringify({ g0: g0.name, g1, g2: g2.name })}`);
          await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          if (!(await shut('#dish-sheet'))) bad('the dish did not close');
          // The signature dishes: a press on a plate shows it; left alone they move on by themselves, one after the other; the mouse over them and their button both hold them.
          await page.mouse.move(2, 2); await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); document.querySelector('#sig-row').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await page.waitForTimeout(400);
          const look = () => page.evaluate(() => { const r = document.querySelector('#sig-row').getBoundingClientRect(), s = Array.from(document.querySelectorAll('#sig-row .sig')).find((x) => Math.abs(x.getBoundingClientRect().left - r.left) < 1.5), i = Array.from(document.querySelectorAll('#plates .plate')).findIndex((b) => b.getAttribute('aria-pressed') === 'true'), it = MK.SIG[i] || {}, own = TEXT[MK.lang]['four_' + (i + 1)]; return { i, name: s ? s.querySelector('.sig-n').textContent.trim() : '', price: s ? s.querySelector('.sig-p').textContent.trim() : '', same: !!s && s.querySelector('.sig-n').textContent.trim() === own && s.querySelector('.sig-p').textContent.indexOf(MK.num(it.price)) === 0, pic: !!s && s.querySelector('img').naturalWidth > 600 }; });
          // Looked at while a dish slides in there is none at rest, so a look waits for one (a slide takes about half a second; after two seconds without a dish at rest it is a fault).
          const plate = async () => { let x = await look(); for (let k = 0; k < 13 && !x.name; k++) { await page.waitForTimeout(150); x = await look(); } return x; };
          const p0 = await plate(); await page.waitForTimeout(5900); const p1 = await plate();
          if (p0.i === p1.i || p0.name === p1.name || !p0.same || !p1.same || !p1.pic) bad(`the signature dishes do not move on by themselves ${JSON.stringify({ p0, p1 })}`);
          await press('#plates .plate:nth-child(3)'); await page.waitForTimeout(1000); const p2 = await plate();
          if (p2.i !== 2 || !p2.same) bad(`a press on a signature plate shows another ${JSON.stringify(p2)}`);
          await press('#sig-stop'); await page.mouse.move(2, 2); await page.waitForTimeout(phone ? 5400 : 400); const p3 = await plate();
          if (p3.i !== 2 || (await page.getAttribute('#sig-stop', 'aria-pressed')) !== 'true') bad(`the signature dishes do not stop with their button ${JSON.stringify(p3)}`);
          await press('#sig-stop');
          if (!phone) { await page.hover('#sig-row'); await page.waitForTimeout(150); if (await page.evaluate(() => { const b = document.querySelector('#plates .plate[aria-pressed="true"] i b'); return getComputedStyle(b).animationPlayState !== 'paused'; })) bad('the signature dishes do not wait under the mouse'); await page.mouse.move(2, 2); }
          // The signature: one scene; one film plays at a time, in its own colours with nothing laid over it but the dark at its inner edge; a press on a name shows its film
          // and its words, and a film that has ended hands over to the next.
          await page.evaluate(() => document.querySelector('#fire-film').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(1500);
          const fire = () => page.evaluate(() => { const on = (q) => Array.from(document.querySelectorAll(q)).map((x) => x.classList.contains('on') ? 1 : 0).join(''), v = document.querySelector('#fire-film video.on'), s = getComputedStyle(v); return { film: on('#fire-film video'), word: on('#beats .word'), tx: on('#beat-tx > p'), plays: Array.from(document.querySelectorAll('#fire-film video')).map((x) => (x.paused ? 0 : 1)).join(''), clear: s.filter === 'none' && +s.opacity > .99 && s.mixBlendMode === 'normal' }; });
          const same = (f, k) => f.clear && [f.film, f.word, f.tx, f.plays].every((x) => x === '000'.slice(0, k) + '1' + '000'.slice(k + 1));
          // Beside the three names lies a slim mankal, and its fire always reaches the name whose film is playing: past its middle, and never to the next one.
          const bed = () => page.evaluate(() => { const b = document.querySelector('#bed'), r = b.getBoundingClientRect(), w = document.querySelector('#beats .word.on').getBoundingClientRect(), up = r.height > r.width, rtl = document.documentElement.dir === 'rtl', run = (b.reach ? b.reach.to : -9) * (up ? r.height : r.width); return { past: Math.round(run - (up ? w.top + w.height / 2 - r.top : rtl ? r.right - w.left - w.width / 2 : w.left + w.width / 2 - r.left)), room: Math.round((up ? w.height : w.width) / 2 + 12), pic: b.querySelector('img').naturalWidth }; });
          const f0 = await fire(), b0 = await bed(); await press('#beats li:nth-child(3) .word'); await page.waitForTimeout(1500); const f1 = await fire(), b1 = await bed();
          if ([b0, b1].some((b) => b.past < 0 || b.past > b.room || b.pic < 1400)) bad(`the slim mankal beside the three names ${JSON.stringify({ b0, b1 })}`);
          await page.evaluate(() => { const v = document.querySelector('#fire-film video.on'); v.dispatchEvent(new Event('ended')); }); await page.waitForTimeout(1500); const f2 = await fire();
          if (!same(f0, f0.film.indexOf('1')) || !same(f1, 2) || !same(f2, 0)) bad(`the signature's scene ${JSON.stringify({ f0, f1, f2 })}`);
          // "See it before you taste it": plainly from Instagram (the account by name, its picture large, its way to follow), and the restaurant's own reels (WATCH in content.js)
          // passing by, each with its name; one plays at a time, never two. No still picture taken from Instagram stands in the part (only the films' own opening frames).
          await strip('#reels', WATCH_N);
          const w0 = await page.evaluate(() => { const row = document.querySelector('#reels'), own = Array.from(row.querySelectorAll('.rl:not([data-copy])')), vs = own.map((x) => x.querySelector('video')), all = Array.from(row.querySelectorAll('video')), acct = Array.from(document.querySelectorAll('#watch a[href="https://www.instagram.com/almankal/"]')), files = vs.map((v) => (v.dataset.src || '').split('/').pop()); return { n: own.length, playing: all.filter((v) => !v.paused).length, names: own.filter((x) => x.querySelector('p').textContent.trim().length > 2).length, labels: Array.from(row.querySelectorAll('.reel-play')).filter((b) => (b.getAttribute('aria-label') || '').length > 4).length === all.length, imgs: Array.from(document.querySelectorAll('#watch img')).filter((i) => !/logo-/.test(i.getAttribute('src'))).length, files: files.every((f) => /^reel-\d+a?\.mp4$/.test(f)) && new Set(files).size === files.length, links: acct.filter((a) => !a.hasAttribute('aria-hidden')).length, ring: Math.round(document.querySelector('#watch .acct-ring').getBoundingClientRect().width), follow: Math.round(document.querySelector('#watch .acct-go').getBoundingClientRect().height), says: /instagram|انستغرام|إنستغرام/i.test(document.querySelector('#watch .insta-head').textContent) && /almankal/.test(document.querySelector('#watch .acct-who').textContent), tall: Math.round(row.querySelector('.tile').getBoundingClientRect().height), win: innerHeight }; });
          if (w0.n !== WATCH_N || w0.n < 4 || w0.playing !== 1 || w0.names !== w0.n || !w0.labels || w0.imgs || !w0.files || w0.links !== 2 || w0.ring < (phone ? 84 : 120) || w0.follow < 48 || !w0.says || w0.tall > w0.win * .5) bad(`the reels from Instagram ${JSON.stringify(w0)}`);
          const most = []; for (let i = 0; i < 6; i++) { most.push(await page.evaluate(() => Array.from(document.querySelectorAll('#reels video')).filter((v) => !v.paused).length)); await page.waitForTimeout(500); }
          if (Math.max.apply(null, most) > 1) bad(`more than one reel plays at once ${most.join()}`);
          // A press on a reel opens that very reel on Instagram, in a tab of its own: every tile, the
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
          // Contact: the restaurant's photograph of its telephone, the one number large and on one line, and the three accounts, with nothing lying over another.
          await page.evaluate(() => document.querySelector('#contact').scrollIntoView({ block: 'start', behavior: 'instant' })); await page.waitForTimeout(900);
          const ct = await page.evaluate(() => { const a = document.querySelector('#contact .big-num'), b = a.querySelector('b'), im = document.querySelector('.callc-ph img'), r = b.getBoundingClientRect(), s = getComputedStyle(b), so = Array.from(document.querySelectorAll('#contact .socials a')), parts = Array.from(document.querySelectorAll('#h-ct, #contact .say-line, #contact .callc-for, #contact .big-num, #contact .socials')).map((e) => e.getBoundingClientRect()); return { tel: a.getAttribute('href'), says: b.textContent.trim(), ltr: s.direction, size: Math.round(parseFloat(s.fontSize)), one: r.height < parseFloat(s.fontSize) * 1.9, pic: im.complete && im.naturalWidth > 0 && /\/dial-(sm-)?\d+\.(avif|webp)$/.test(im.currentSrc), whole: Math.abs(im.getBoundingClientRect().width / im.getBoundingClientRect().height - im.naturalWidth / im.naturalHeight) < .02 || getComputedStyle(im).objectFit === 'cover', soc: so.length, small: Math.round(Math.min.apply(null, so.map((e) => e.getBoundingClientRect().height))), over: parts.some((q, i) => i && q.top < parts[i - 1].bottom - 6) }; });
          if (ct.tel !== TEL || ct.says !== '079 333 5500' || ct.ltr !== 'ltr' || ct.size < 40 || !ct.one || !ct.pic || !ct.whole || ct.soc !== 3 || ct.small < 44 || ct.over) bad(`contact ${JSON.stringify(ct)}`);
          // Franchising: three figures that stand still (the year it began, the years since, the branches), five reasons, the form of seven questions on its slip, and one call to action that
          // leads to it. Nothing of what waits for the restaurant's own word is said.
          await page.evaluate(() => document.querySelector('.facts').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500);
          const figs = () => page.evaluate(() => Array.from(document.querySelectorAll('.facts .fact')).map((x) => x.textContent.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660).replace(/\s+/g, ' ').trim())), g0f = await figs(); await page.waitForTimeout(1200); const g1f = await figs();
          const fr = await page.evaluate(() => { const box = document.querySelector('#franchise'), cta = Array.from(box.querySelectorAll('a.btn[href="#enquire"]')), f = document.querySelector('#enq'); return { cta: cta.filter((a) => a.getClientRects().length > 0).length, beside: (() => { const a = document.querySelector('#h-fr').getBoundingClientRect(), b = document.querySelector('.enq-box').getBoundingClientRect(); return b.top < a.bottom && b.bottom > a.top && (b.left >= a.right || b.right <= a.left); })(), why: Array.from(box.querySelectorAll('.why li')).filter((x) => x.textContent.trim().length > 8).length, asks: Array.from(f.elements).filter((e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && !e.closest('.hp')).map((e) => e.name).join(), form: !f.hidden && f.getBoundingClientRect().height > 300, paper: getComputedStyle(document.querySelector('#enquire')).backgroundColor, held: (box.textContent.match(/\b120\b|١٢٠|regional expansion|التوسع الإقليمي/gi) || []) }; });
          const yrs = Math.floor((new Date().getFullYear() - 1985) / 10) * 10;
          if (g0f.join() !== g1f.join() || g0f.length !== 3 || !g0f[0].startsWith('1985') || !g0f[1].replace(/^\+/, '').startsWith(String(yrs)) || !g0f[1].includes('+') || !g0f[2].startsWith('9') || (fr.cta !== 1 && !fr.beside) || fr.why !== 5 || fr.asks !== 'name,company,place,email,phone,experience,budget' || !fr.form || fr.paper !== 'rgb(255, 250, 239)' || fr.held.length) bad(`franchising ${JSON.stringify({ g0f, g1f, ...fr })}`);
          // The story: the year is only ever 1985, also while its digits rise into their places. Beside it lies one long mankal, seen from above, with a coal for every year since: the
          // fire goes through them up to today (a phone: down the page, ahead of the reader), and under a mouse it goes back to the year it points at (reach.to: how far the fire has come,
          // 0 to 1; the picture is 50.4 coals long and begins half a coal before 1985). The four parts of the story stand along it: each begins at its own coal, the last one ends at today's.
          await page.evaluate(() => document.querySelector('#story').scrollIntoView({ block: 'start', behavior: 'instant' }));
          const yearSeen = []; for (let i = 0; i < 9; i++) { yearSeen.push(await page.evaluate(() => document.querySelector('#year').textContent.trim())); await page.waitForTimeout(90); }
          await page.evaluate(() => document.querySelector('#coals').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500);
          if (phone) for (let i = 0; i < 14; i++) { await page.evaluate(() => scrollBy({ top: 160, behavior: 'instant' })); await page.waitForTimeout(80); }
          await page.waitForFunction(() => document.querySelector('#years').classList.contains('lit'), null, { timeout: 12000 }).catch(() => bad('the fire does not come to today')); await page.waitForTimeout(500);
          const COAL = `(k) => { const b = document.querySelector('#coals'), r = b.getBoundingClientRect(), down = r.height > r.width, p = (down ? r.height : r.width) / 50.4, a = (k + .5) * p; return { down, p, last: Math.round(b.reach.to * 50.4 - 2.05), from: down ? r.top + a : document.documentElement.dir === 'rtl' ? r.right - a - p : r.left + a, mid: down ? r.left + r.width / 2 : r.top + r.height / 2 }; }`;
          const sto = await page.evaluate((fn) => { const coal = eval(fn), lat = (x) => String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)), li = Array.from(document.querySelectorAll('#dates > li')), W = TEXT[document.documentElement.lang], rtl = document.documentElement.dir === 'rtl';
            const box = document.querySelector('#year').getBoundingClientRect(), up = Array.from(document.querySelectorAll('#year i')).every((i) => { const b = i.getBoundingClientRect(); return b.top >= box.top - b.height * .3 && b.bottom <= box.bottom + b.height * .3; });
            const off = li.filter((x) => { const now = x.classList.contains('now'), c = coal(+x.dataset.k), b = x.getBoundingClientRect(); if (c.down) { const y = x.querySelector('.yr'); return y && !(Math.abs(c.from + c.p / 2 - y.getBoundingClientRect().top - y.offsetHeight / 2) < c.p * 1.6); } const edge = now ? (rtl ? b.left - c.from : c.from + c.p - b.right) : rtl ? c.from + c.p - b.right : b.left - c.from; return Math.abs(edge) > c.p * 1.2; }).map((x) => x.dataset.k);
            return { year: lat(document.querySelector('#year').textContent.trim()), up, coals: document.querySelector('#coals img').naturalWidth, lit: coal(0).last + 1, rows: li.length, off, words: li.every((x, i) => x.querySelector('p').textContent.trim() === W['story_' + (i + 1)]), first: lat(li[0].querySelector('.yr').textContent.trim()), last: li[li.length - 1].classList.contains('now') && li[li.length - 1].querySelector('.yr').textContent.trim() === W.today, waits: li.filter((x) => x.classList.contains('yet')).length, over: li.some((x, i) => i && x.getBoundingClientRect().top < li[i - 1].getBoundingClientRect().bottom - 1 && x.getBoundingClientRect().left < li[i - 1].getBoundingClientRect().right - 1 && x.getBoundingClientRect().right > li[i - 1].getBoundingClientRect().left + 1), held: (document.querySelector('#story').textContent.match(/\b120\b|١٢٠/g) || []).length }; }, COAL);
          const yearsOn = new Date().getFullYear() - 1985 + 1;
          if (new Set(yearSeen).size !== 1 || sto.year !== '1985' || !sto.up || sto.coals < 2000 || sto.lit !== yearsOn || sto.rows !== 4 || sto.off.length || !sto.words || sto.first !== '1985' || !sto.last || sto.waits || sto.over || sto.held) bad(`the story ${JSON.stringify({ yearSeen: Array.from(new Set(yearSeen)), yearsOn, sto })}`);
          if (!phone) {
            await page.evaluate(() => document.querySelector('#coals').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(250);
            const c20 = await page.evaluate((fn) => { const c = eval(fn)(20); return { x: c.from + c.p / 2, y: c.mid }; }, COAL);
            await page.mouse.move(c20.x, c20.y, { steps: 6 }); await page.waitForTimeout(700);
            const at = await page.evaluate(() => ({ year: document.querySelector('#yr-at').textContent.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)), lit: Math.round(document.querySelector('#coals').reach.to * 50.4 - 2.05) + 1 }));
            await page.mouse.move(2, 2); await page.waitForTimeout(1100); const back = await page.evaluate(() => Math.round(document.querySelector('#coals').reach.to * 50.4 - 2.05) + 1);
            if (!(+at.year >= 2003 && +at.year <= 2007) || at.lit !== +at.year - 1985 + 1 || back !== yearsOn) bad(`the fire does not follow the mouse along the years ${JSON.stringify({ at, back })}`);
          }
          // The lighting itself, on a page of its own, opened at the story, where the
          // living coals and flames are drawn in software. The coals lie there unlit and no dated line is written yet; a burning match comes to the first coal, 1985, and leaves again;
          // the fire goes through the years and never back, and no line comes up before the fire has come to its coal; it ends at today's. Whoever comes to the chapter again sees it
          // lit again, with the lines standing. (What is written down begins with the first picture a visitor sees; before it the page is still being built and nothing of it is shown.) With Reduce Motion on, everything is lit from the start and no match comes. On its way in the match carries its flame: the canvas the flame
          // is drawn on goes along with it, point for point (`part`: how far the two lie apart, which must stay the same).
          const lamp = await ctx.newPage(); lamp.on('pageerror', (e) => errors.push('pageerror (the lighting): ' + e.message));
          await lamp.addInitScript(() => {
            window.MANKAL_ANY = true; const seen = window.__fire = []; let was = '';
            window.__jump = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__jump.push([+e.value.toFixed(4), e.sources.map((s) => s.node && (s.node.id || s.node.className || s.node.nodeName)).join(' ')]); })).observe({ type: 'layout-shift', buffered: true });
            const look = () => {
              if (window.__open === undefined && document.body && getComputedStyle(document.body).visibility === 'visible') { const e = document.querySelector('#story'); window.__open = e ? Math.round(e.getBoundingClientRect().top) : 'nothing yet'; }
              const y = document.querySelector('#years'), c = document.querySelector('#coals'), m = document.querySelector('.match'); if (window.__open !== undefined && y && c && m && document.querySelector('#dates li[data-k]')) {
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
          const st3 = await until('lit', 15000); await lamp.waitForFunction(() => { const w = window.__fire; return /lit/.test(w[w.length - 1].s); }, null, { timeout: 3000 }).catch(() => {});
          const run = await lamp.evaluate(() => { const w = window.__fire, on = w.filter((x) => x.off !== null), go = w.filter((x) => /going/.test(x.s) && !/lit/.test(x.s)), lat = (x) => +String(x).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)); return { first: w[0] && [w[0].s, w[0].k < -1.9, w[0].yet], near: on.length ? +Math.min.apply(null, on.map((x) => x.off)).toFixed(2) : -1, far: on.length ? Math.round(Math.max.apply(null, on.map((x) => x.off))) : -1, back: go.some((x, i) => i && x.k < go[i - 1].k - .01), steps: go.length, early: Math.max.apply(null, w.filter((x) => !/lit/.test(x.s)).map((x) => x.early)), years: new Set(go.map((x) => x.year)).size, wrong: go.filter((x) => Math.abs(lat(x.year) - 1985 - x.k) > 1.2).length, end: w[w.length - 1], live: document.querySelector('#coals').classList.contains('live'), carried: ((l) => (l.length < 3 ? 'too few pictures' : +Math.max.apply(null, [0, 1].map((n) => Math.max.apply(null, l.map((q) => q[n])) - Math.min.apply(null, l.map((q) => q[n])))).toFixed(1)))(w.filter((x) => x.part).map((x) => x.part)) }; });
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
          // Whoever goes on while the match is still on its way leaves no flame behind, standing on the words: the air over the row is looked at alone, on white (first with the match in
          // it, so that a flame is known to be seen when there is one).
          const only = await lamp.addStyleTag({ content: 'html, body { background: #fff !important; } body * { visibility: hidden !important; } #blaze, #blaze canvas { visibility: visible !important; }' }), there = await ink(await lamp.screenshot());
          await only.evaluate((e) => { e.disabled = true; }); await lamp.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); }); await lamp.waitForTimeout(600); await lamp.evaluate(() => document.querySelector('#story').scrollIntoView({ block: 'start', behavior: 'instant' }));
          await until('struck', 9000); await lamp.waitForTimeout(phone ? 420 : 160); await lamp.evaluate(() => { const r = document.querySelector('#coals').getBoundingClientRect(); scrollBy({ top: r.bottom + 6, behavior: 'instant' }); }); await lamp.waitForTimeout(600);
          await only.evaluate((e) => { e.disabled = false; }); const left = await ink(await lamp.screenshot()); if (there < 150 || left) bad(`a flame of the match stays standing on the story's words ${JSON.stringify({ there, left })}`);
          await lamp.emulateMedia({ reducedMotion: 'reduce' }); await lamp.goto(base + '?still#story'); await lamp.waitForTimeout(900);
          const still = await lamp.evaluate(() => ({ cls: document.querySelector('#years').className, k: Math.round(parseFloat(getComputedStyle(document.querySelector('#coals')).getPropertyValue('--at')) / 100 * 50.4 - 2.05), yet: document.querySelectorAll('#dates .yet').length, match: getComputedStyle(document.querySelector('.match')).visibility }));
          if (/cold|struck|going/.test(still.cls) || still.k + 1 !== yearsOn || still.yet || still.match !== 'hidden') bad(`with Reduce Motion on the years are not simply lit ${JSON.stringify(still)}`);
          await lamp.close();
          // The restaurant's own photographs glide by at the end of the story, joined edge to edge, each shown once in the row, none of them stretched.
          await strip('#memories', MEMORY_N);
          const mem = await page.evaluate(() => { const all = Array.from(document.querySelectorAll('#memories .tile')), own = all.filter((t) => !t.closest('[data-copy]')), pic = own.map((t) => t.querySelector('img')).filter(Boolean), xs = all.map((t) => t.getBoundingClientRect()).sort((a, b) => a.left - b.left); return { pics: pic.length, names: new Set(pic.map((i) => (i.currentSrc || i.src).split('/').pop().replace(/-\d+\.\w+$/, ''))).size, bent: pic.filter((i) => i.naturalWidth && Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight) > .04 && getComputedStyle(i).objectFit !== 'cover').length, seam: +Math.max.apply(null, xs.slice(1).map((r, i) => Math.abs(r.left - xs[i].right))).toFixed(1) }; });
          if (mem.pics !== MEMORY_N || mem.names !== MEMORY_N || mem.bent || mem.seam > 1.5) bad(`the photographs of the story ${JSON.stringify(mem)}`);
          // The song made for the restaurant, and the film for its forty years. Neither starts by itself. The cassette starts the song and stops it; on a phone, where the cassette goes out
          // of sight, a small one stands at the foot of the window, above the bar; and whoever starts a sound puts the other to rest.
          const tape = phone ? '.cover-top [data-song]' : '#rail [data-song]', song = () => page.evaluate(() => { const s = document.querySelector('.tune'), r = s.getBoundingClientRect(), b = document.querySelector('nav.bar').getBoundingClientRect(), v = document.querySelector('#oldfilm video'); return { on: Array.from(document.querySelectorAll('[data-song]')).map((x) => x.getAttribute('aria-pressed')).join(), small: !s.hidden, above: s.hidden ? 0 : Math.round((b.height ? b.top : innerHeight) - r.bottom), wide: s.hidden ? 0 : Math.round(Math.max(-r.left, r.right - innerWidth)), film: v ? { on: !v.paused, sound: !v.muted, keys: v.controls } : null, fail: !document.querySelector('.of-fail').hidden }; });
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400); const t0 = await song(); await press(tape); await page.waitForTimeout(1200); const t1 = await song();
          await page.evaluate(() => document.querySelector('#oldfilm').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(700); const t2 = await song();
          await press('.of-go'); await page.waitForTimeout(1800); const t3 = await song(); await page.evaluate(() => document.querySelector('#oldfilm video').pause()); await page.waitForTimeout(200);
          if (t0.on !== 'false,false' || t0.small || t0.film || t1.on !== 'true,true' || t2.on !== 'true,true' || t2.small !== phone || t2.above < 0 || t2.wide > 0 || t3.on !== 'false,false' || !t3.film || !t3.film.on || !t3.film.sound || !t3.film.keys || t3.fail) bad(`the song and the film ${JSON.stringify({ t0, t1, t2, t3 })}`);
          if (!phone) { await press(tape); await page.waitForTimeout(700); const t4 = await song(); await press(tape); await page.waitForTimeout(500); const t5 = await song(); if (t4.on !== 'true,true' || t4.film.on || t5.on !== 'false,false') bad(`the cassette does not start and stop the song ${JSON.stringify({ t4, t5 })}`); }
          else { await page.waitForTimeout(300); if ((await song()).small) { await press('.tune button'); await page.waitForTimeout(700); const t4 = await song(); await press('.tune button'); await page.waitForTimeout(500); const t5 = await song(); if (t4.on !== 'true,true' || t5.on !== 'false,false') bad(`the small cassette does not start and stop the song ${JSON.stringify({ t4, t5 })}`); } }
          // The song that does not come: no cassette turns, the page says so and leads to the same song on YouTube; the next press asks for it once more, and it plays.
          {
          const mute = await ctx.newPage(); let away = true; await mute.route(/wal-shu-zaman\.m4a/, (r) => (away ? r.abort() : r.fallback())); await mute.goto(base); await mute.waitForTimeout(800);
          const tapSong = () => (phone ? mute.locator(tape).first().tap() : mute.locator(tape).first().click()), askSong = () => mute.evaluate(() => { const s = document.querySelector('.tune'), a = s.querySelector('p a'); return { on: Array.from(document.querySelectorAll('[data-song], .tune button')).map((x) => x.getAttribute('aria-pressed')).join(), shown: !s.hidden, to: a ? a.href : '', kept: sessionStorage.getItem('mankal-song') }; });
          await mute.evaluate(() => sessionStorage.removeItem('mankal-song')); await tapSong(); await mute.waitForTimeout(1500); const mute1 = await askSong(); away = false; await tapSong(); await mute.waitForTimeout(1200); const mute2 = await askSong(); await mute.close();
          if (mute1.on !== 'false,false,false' || !mute1.shown || mute1.kept || !/^https:\/\/www\.youtube\.com\//.test(mute1.to) || mute2.on !== 'true,true,true' || mute2.shown || mute2.to) bad(`the song that does not come ${JSON.stringify({ mute1, mute2 })}`);
          }
          // The page never moves by itself: no smooth scrolling set on the page and nothing on it that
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
          const land = async (sel, id, h) => { await press(sel); await page.waitForTimeout(1500); const g = await page.evaluate(([i, q]) => { const r = document.querySelector(q).getBoundingClientRect(), v = document.querySelector('#veil'); return { top: Math.round(r.top), end: Math.round(r.bottom), win: innerHeight, veil: v ? +getComputedStyle(v).opacity : 0, cur: (document.querySelector(`#rail li a[href="#${i}"], nav.bar a[href="#${i}"]`) || { hasAttribute() { return true; } }).hasAttribute('aria-current') }; }, [id, h]); if (g.top < 0 || g.end > g.win * .75 || g.veil > .01 || !g.cur) bad(`a press on ${id} does not land on it ${JSON.stringify(g)}`); };
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
          // A chapter that is far comes over the open one as one sheet, from below, and from above on the way back up; two quick
          // presses end at the last one (a finger's or a mouse's own press: the browser shows the names as pictures while the first sheet travels, and a picture takes none), and when it
          // stands nothing of the movement is left on the page.
          await page.evaluate(() => { window.__ways = []; new MutationObserver(() => { const c = document.documentElement.classList, w = c.contains('chap') ? (c.contains('down') ? 'down' : c.contains('up') ? 'up' : '?') : ''; if (w && window.__ways[window.__ways.length - 1] !== w) window.__ways.push(w); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); });
          const name = (id) => (phone ? `nav.bar a[href="${id}"]` : `#rail li a[href="${id}"]`), ways2 = () => page.evaluate(() => ({ ways: window.__ways.splice(0).join(), left: document.documentElement.className.match(/going|chap|held|down|up/g) || [] }));
          await press(name('#franchise')); await page.waitForTimeout(1300); const s1 = await ways2(); await press(name('#branches')); await page.waitForTimeout(1300); const s2 = await ways2();
          const at = await page.locator(name('#branches')).first().boundingBox(); await press(name('#franchise')); await page.waitForTimeout(150); if (phone) await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2); else await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2, { delay: 40 }); await page.waitForTimeout(1500); const s3 = await ways2(), s4 = await page.evaluate(() => { const e = document.querySelector('#branches'); return Math.round(e.getBoundingClientRect().top - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0)); });
          if (s1.ways !== 'down' || s2.ways !== 'up' || [s1, s2, s3].some((x) => x.left.length) || Math.abs(s4) > 4) bad(`the sheets from chapter to chapter ${JSON.stringify({ s1, s2, s3, s4 })}`);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
          if (phone) { await land('nav.bar a[href="#franchise"]', 'franchise', '#h-fr'); await land('nav.bar a[href="#branches"]', 'branches', '#h-br'); await land('nav.bar a[href="#story"]', 'story', '#h-st'); }
          else {
            // On the way the man in the logo nods; under a mouse he dances, and stops upright when it leaves.
            await page.evaluate(() => { const m = document.querySelector('.rail-brand .man'); window.nods = 0; new MutationObserver(() => { if (m.classList.contains('nod')) window.nods++; }).observe(m, { attributes: true, attributeFilter: ['class'] }); });
            await land('#rail li a[href="#branches"]', 'branches', '#h-br'); await land('#rail li a[href="#story"]', 'story', '#h-st'); await land('#rail li a[href="#menu"]', 'menu', '#h-menu'); await land('#rail li a[href="#contact"]', 'contact', '#h-ct'); await land('#rail li a[href="#franchise"]', 'franchise', '#h-fr');
            const nods = await page.evaluate(() => window.nods), man = () => page.evaluate(() => { const m = document.querySelector('.rail-brand .man'), h = m.querySelector('.man-head'); return { dance: m.classList.contains('dance'), move: getComputedStyle(h).animationName !== 'none', still: /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(getComputedStyle(h).transform) }; });
            await page.hover('.rail-brand'); await page.waitForTimeout(400); const m1 = await man(); await page.mouse.move(400, 400); await page.waitForTimeout(1900); const m2 = await man();
            if (nods < 3 || !m1.dance || !m1.move || m2.dance || !m2.still) bad(`the man in the logo ${JSON.stringify({ nods, m1, m2 })}`);
          }
          if (!phone) {
            // The panel down the side: six names in one style (one size, one weight, one colour at rest), the one being read marked, the logo large at its top, and at its foot the number,
            // the song, the language and Instagram, which stands in its corner, away from the names.
            await page.evaluate(() => document.querySelector('#story').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(700);
            const rail = await page.evaluate(() => { const as = Array.from(document.querySelectorAll('#rail li a')), cur = as.filter((a) => a.hasAttribute('aria-current')), st = (a) => { const c = getComputedStyle(a); return [c.fontFamily, c.fontSize, c.fontWeight, c.textTransform].join('|'); }, rest = new Set(as.filter((a) => a !== cur[0]).map((a) => getComputedStyle(a).color)), R = document.querySelector('#rail').getBoundingClientRect(), ig = document.querySelector('.rail-ig').getBoundingClientRect(), last = as[as.length - 1].getBoundingClientRect(), logo = document.querySelector('.rail-brand .man').getBoundingClientRect(), g = document.querySelector('#rail .glider'), rtl = document.documentElement.dir === 'rtl', keys = Array.from(document.querySelectorAll('.rail-foot > *')).map((e) => e.getBoundingClientRect());
              return { hrefs: as.map((a) => a.getAttribute('href')).join(), styles: new Set(as.map(st)).size, colours: rest.size, cur: cur.map((a) => a.getAttribute('href')).join(), mark: !!g, logo: Math.round(logo.width), apart: Math.round(ig.top - last.bottom), low: Math.round(R.bottom - ig.bottom), corner: Math.round(rtl ? ig.left - R.left : R.right - ig.right), side: rtl ? Math.round(R.left) : Math.round(innerWidth - R.right), tall: Math.round(R.height - innerHeight), keys: keys.length, small: Math.round(Math.min.apply(null, keys.map((k) => Math.min(k.width, k.height)))) }; });
            if (rail.hrefs !== NAMES.home || rail.styles !== 1 || rail.colours !== 1 || rail.cur !== '#story' || !rail.mark || rail.logo < 110 || rail.apart < 40 || rail.low > 40 || rail.corner > 40 || rail.side !== 0 || rail.tall !== 0 || rail.keys !== 4 || rail.small < 40) bad(`the side panel ${JSON.stringify(rail)}`);
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
          } else {
            // A phone's bar: Story, Locations, Menu, Franchise and Call, each at least 44px tall; the chapter being read is marked on it (the signature belongs to the story, and Menu is marked
            // too, though it opens the whole menu).
            const bar = async (id) => { await page.evaluate((i) => document.querySelector(i).scrollIntoView({ behavior: 'instant' }), id); await page.waitForTimeout(1200); return page.evaluate(() => { const it = Array.from(document.querySelectorAll('nav.bar > a, nav.bar > button')); return { hrefs: it.map((a) => a.getAttribute('href') || 'call').join(), small: Math.round(Math.min.apply(null, it.map((a) => a.getBoundingClientRect().height))), cut: it.filter((a) => { const s = a.querySelector('span'); return s.scrollWidth > a.clientWidth; }).length, cur: Array.from(document.querySelectorAll('nav.bar a[aria-current]')).map((a) => a.getAttribute('href')).join() }; }); };
            const b1 = await bar('#branches'), b2 = await bar('#menu'), b3 = await bar('#charcoal');
            if (b1.hrefs !== '#story,#branches,menu.html,#franchise,' + TEL || b1.small < 44 || b1.cut || b1.cur !== '#branches' || b2.cur !== 'menu.html' || b3.cur !== '#story') bad(`the phone's bar ${JSON.stringify({ b1, b2, b3 })}`);
            await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
          }
        }

        // ----- the menu -----
        if (p === 'menu') {
          if (await n('.msec') !== 9) bad('menu is not 9 sections');
          if (await n('.dish') !== DISHES) bad(`menu holds ${await n('.dish')} dishes, not ${DISHES}`);
          if (await n('#tabs a') !== 9) bad('section names are missing');
          const six = await page.evaluate(() => Array.from(document.querySelectorAll('#rail li a')).map((a) => a.getAttribute('href') + (a.getAttribute('aria-current') === 'page' ? '*' : '')).join()); if (six !== NAMES.menu.replace('menu.html', 'menu.html*')) bad(`the panel's names on the menu page ${six}`);
          // Every dish is written in full, as it stands in menu-data.js: its name, its price in one form (0.00), and all its words, nothing cut or clamped. A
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
          // The photos walk along: in every section with photos the row stays in the window while its list goes by, and it turns to each dish in turn, from the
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
          for (let n = 0; n < 14 && !(await page.evaluate(() => !!document.querySelector('.msec.walk .leaf.on .ph img'))); n++) { await page.evaluate(() => scrollBy({ top: 70, behavior: 'instant' })); await page.waitForTimeout(500); }
          await press('.msec.walk .leaf.on .ph'); await page.waitForTimeout(900); if (!(await open('#dish-sheet'))) bad('a press on the menu\'s photo does not open it large'); await page.keyboard.press('Escape'); await page.waitForTimeout(450);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(400);
          // A section's name leads straight to its section: after a press in the row of names the section's heading stands
          // just under the pinned bar, in the window, and its name is the one marked. The same when the page is opened at a section from the home page (menu.html#section).
          const lands = async (how) => { await page.waitForTimeout(1100); const g = await page.evaluate(() => { const h = document.querySelector('#sandwiches h2').getBoundingClientRect(), bar = document.querySelector('#tabbar').getBoundingClientRect(), cur = document.querySelector('#tabs a[aria-current]'); return { top: Math.round(h.top), bar: Math.round(Math.max(0, bar.bottom)), cur: cur ? cur.getAttribute('href') : '' }; }); if (g.top < g.bar - 1 || g.top > g.bar + 90 || g.cur !== '#sandwiches') bad(`${how}: the section is not at the top of the window ${JSON.stringify(g)}`); };
          await press('#tabs a[href="#sandwiches"]'); await lands('a press on a section name');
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
        // The search forgives how a word is written, in both languages, and never answers with dishes that only look alike: each word here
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
          if (water.length !== 1 || line !== new Function(CONTENT + '\nreturn TEXT;')()[l].mn_found_1) bad(`the search for water shows ${JSON.stringify(water)} and says "${line}"`);
          await page.fill('#q', ''); await page.waitForTimeout(220);
          await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight * .7, behavior: 'instant' })); await page.waitForTimeout(500);
          const deep = await page.evaluate(() => { const tr = document.querySelector('#tabs').getBoundingClientRect(); return { names: tr.top >= 0 && tr.bottom <= innerHeight && tr.height >= 44, pinned: getComputedStyle(document.querySelector('#tabbar')).position }; });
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

        // The language changed at a section of the menu: the same section stays in the window, in the other language.
        if (p === 'menu') {
          await press('#tabs a[href="#hot-appetizers"]'); await page.waitForTimeout(1100);
          const spot = () => page.evaluate(() => { const h = document.querySelector('#hot-appetizers h2'), cur = document.querySelector('#tabs a[aria-current]'); return { lang: document.documentElement.lang, top: Math.round(h.getBoundingClientRect().top), cur: cur ? cur.getAttribute('href') : '', title: h.textContent.trim(), win: innerHeight }; }), flip = async () => { await page.evaluate(() => document.querySelector('[data-lang]').click()); await page.waitForTimeout(800); };
          const v0 = await spot(); await flip(); const v1 = await spot(); await flip(); const v2 = await spot();
          if (v0.cur !== '#hot-appetizers' || v1.lang === l || v1.cur !== '#hot-appetizers' || v1.title === v0.title || v1.top < 0 || v1.top > v1.win * .6 || v2.lang !== l || v2.cur !== '#hot-appetizers' || Math.abs(v2.top - v0.top) > 90) bad(`the language changed at a section of the menu ${JSON.stringify({ v0, v1, v2 })}`);
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300);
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
            if (low.off.length || (ww >= 900 && low.n !== 11)) bad(`the panel in a window of ${ww} x ${hh} (${low.n} parts): ${low.off.join(', ')}`);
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
          // The foot between a phone and a laptop: each of the six names keeps one line, and nothing there lies over anything else or leaves the window (the page for an address
          // that does not exist has no foot).
          if (p !== 'lost') for (const ww of [390, 700, 768, 900, 1024, 1180, 1280]) {
            await page.setViewportSize({ width: ww, height: 800 }); await page.waitForTimeout(140);
            const ft = await page.evaluate(() => {
              const f = document.querySelector('.ft'), lines = (e) => { const g = document.createRange(); g.selectNodeContents(e); return new Set(Array.from(g.getClientRects()).map((q) => Math.round(q.top))).size; }, all = Array.from(f.querySelectorAll('.ft-nav a, .ft-num, .socials a')).map((e) => ({ n: (e.textContent.trim() || e.getAttribute('aria-label') || '').slice(0, 24), r: e.getBoundingClientRect(), e }));
              const off = Array.from(f.querySelectorAll('.ft-nav a')).filter((e) => lines(e) > 1).map((e) => `${e.textContent.trim()} breaks`);
              all.forEach((x, i) => { if (x.r.left < -.5 || x.r.right > innerWidth + .5) off.push(`${x.n} leaves the window`); all.slice(i + 1).forEach((y) => { if (!x.e.contains(y.e) && !y.e.contains(x.e) && x.r.left < y.r.right - 1 && y.r.left < x.r.right - 1 && x.r.top < y.r.bottom - 1 && y.r.top < x.r.bottom - 1) off.push(`${x.n} lies over ${y.n}`); }); });
              return { n: all.length, off };
            });
            if (ft.n < 10 || ft.off.length) bad(`the foot at ${ww} (${ft.n} parts): ${ft.off.slice(0, 5).join(', ')}`);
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
        const det = await page.evaluate(() => ({ held: Array.from(document.querySelectorAll('.rz')).filter((e) => !e.classList.contains('rz-in') || +getComputedStyle(e).opacity < .99).map((e) => e.textContent.trim().slice(0, 24)), year: (document.querySelector('#year') || { textContent: '1985' }).textContent.trim().replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660), waiting: document.querySelectorAll('.ld, img.ld-w').length }));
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
          const v1 = await come(() => press(phone ? 'nav.bar a[data-at="#menu"]' : '#menu a.btn[href="menu.html"]')); await slow(4); const v2 = await come(() => press(phone ? 'nav.bar a[href="index.html#branches"]' : '#rail li a[href="index.html#branches"]')); await slow(1); const v3 = await come(() => page.goBack({ waitUntil: 'commit' }));
          if (![v1, v3].every((v) => v.by && v.way === 'in' && v.left === '' && v.at === '/menu' && v.dishes === DISHES) || !v2.by || v2.way !== 'out' || v2.left !== '' || v2.at !== '/' || ![v1, v2, v3].every((v) => v.still && v.off < 60)) bad(`the move from page to page ${JSON.stringify({ v1, v2, v3 })}`);
        }
        await page.close();
      }
      await ctx.close();
    }
  }
  // The Arabic addresses, met by a browser set to English that has never been here: the words are Arabic in the file itself (a reader without scripts, a search engine, a shared link), and
  // with the scripts on the page stays Arabic, its links stay under /ar/, and one press on the language shows it in English.
  if (pages.includes('home') && (!runs || runs.includes('ar-phone'))) {
    const T = new Function(CONTENT + '\nreturn TEXT;')().ar, oops = (m) => problems.push(`the Arabic addresses: ${m}`);
    for (const [path, words, h1] of [['ar/', [T.story_1, T.sig_1_p, T.loc_text, T.fr_1], null], ['ar/menu', [T.mn_title], T.mn_title], ['ar/an/old/address', [T.nf_title], T.nf_title]]) {
      const plain = await browser.newContext({ viewport: sizes.phone, locale: 'en-US', javaScriptEnabled: false }), a = await plain.newPage(); await a.goto(base + path);
      const s = { lang: await a.getAttribute('html', 'lang'), dir: await a.getAttribute('html', 'dir'), h1: ((await a.textContent('h1')) || '').trim(), body: ((await a.textContent('body')) || '').replace(/\s+/g, ' ') }; await plain.close();
      if (s.lang !== 'ar' || s.dir !== 'rtl' || (h1 && s.h1 !== h1) || words.some((w) => !s.body.includes(w.replace(/\s+/g, ' ')))) oops(`${path} is not Arabic in its file ${JSON.stringify({ ...s, body: s.body.length })}`);
    }
    const ctx = await browser.newContext({ viewport: sizes.phone, locale: 'en-US', isMobile: true, hasTouch: true }), a = await ctx.newPage(); await ctx.route((u) => !u.href.startsWith(base), (r) => r.abort());
    await a.goto(base + 'ar/'); await a.waitForTimeout(900); const s1 = await a.evaluate(() => [document.documentElement.lang, document.title]);
    await a.locator('nav.bar a[data-at="#menu"]').tap(); await a.waitForURL('**/ar/menu', { timeout: 5000 }).catch(() => oops('the bar\'s Menu does not lead to /ar/menu')); await a.waitForTimeout(900); const s2 = await a.evaluate(() => [document.documentElement.lang, document.querySelector('h1').textContent.trim(), location.pathname]);
    await a.locator('.top-end [data-lang]').tap(); await a.waitForTimeout(600); const s3 = await a.evaluate(() => [document.documentElement.lang, document.documentElement.dir, document.querySelector('h1').textContent.trim()]); await ctx.close();
    if (s1[0] !== 'ar' || s2[0] !== 'ar' || s2[1] !== T.mn_title || s2[2] !== '/ar/menu' || s3[0] !== 'en' || s3[1] !== 'ltr' || s3[2] === T.mn_title) oops(JSON.stringify({ s1, s2, s3 }));
  }
  await browser.close(); host.close();
  console.log(`${shots} captures in ${out}${runs || process.env.PAGES ? ` (only ${runs ? runs.join(' ') : 'all sizes'}, ${pages.join(' ')})` : ''}`);
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();

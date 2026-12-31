// Screenshots and checks for the whole site: the home page, the menu, the page for an address that does not exist, the forwards of the old addresses, and the files behind them.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// It meets the site at the addresses the host gives it ("/", "/menu", "/ar/"; tools/pages.cjs answers the way Cloudflare Pages does) and blocks every outside request.
// Once, on the files: the stylesheets' braces, one version number for every file, the pages up to date (tools/write.cjs), the forwards of _redirects (each ends on a page and a chapter that
// exist, and the question page /ask/ is caught by none), the sitemap, the three noindex marks of the preview, the picture a shared link shows, the nine branches' own listings, and the
// weight of the films.
// Then for every page, phone (375) and laptop (1280), English and Arabic: console errors, files that are missing, sideways overflow, empty or broken words, words of the other language,
// broken pictures and dead links, noindex, the phone number, that a Call is in sight and dials at once, that nothing takes an order, that nothing is kept on the device; then it presses
// what can be pressed:
//   the home page, chapter by chapter: the opening (its words, the two ways on, the film that starts again when a phone stops it, the ring of the 5 or the 9 it closes into), the story
//   that lights up, the song, the family table and its plate, the nine branches (every fact, and the city that glides to each), the order by distance (position given and refused), the
//   round table of eight dishes, the reels, the guests, the telephone, the franchise, the end; the six names, each of which lands on its chapter with its title in sight; the language
//   changed at a chapter; the way to the menu and back, on a slow machine too;
//   the menu: every dish with its words and its price, the section names, the plate that follows the reading, the search (which forgives spelling, in both languages), a dish large, the
//   next one after it, the language changed at a dish, an address that names a dish;
//   low windows and small phones; the page with movement turned off and without scripts; Arabic readers and Arabic addresses; and that every picture in sight is drawn after each jump.
// It writes the first screen of every page, and a sheet with the whole way down each page as a visitor sees it.
// PAGES=home,menu,lost limits a run to those pages and RUNS=en-phone,ar-laptop to those languages and sizes, so that parts can run side by side (for a pull request every page is
// checked in all four; the last line says when a run was limited).
// The enquiry form itself (mistakes, Send to Sent, a refusal, a robot's answer) has its own tool: tools/shoot-form.cjs.
const { chromium } = require('playwright');
const { readFileSync, existsSync, mkdirSync, statSync } = require('fs');
const { spawnSync } = require('child_process');
const { join, posix } = require('path');
const { serve } = require('./pages.cjs');

const root = join(__dirname, '..');
const out = process.argv[2] || join(root, '..', 'shots');
mkdirSync(out, { recursive: true });
const text = (f) => readFileSync(join(root, f), 'utf8');
const TEL = 'tel:+962793335500', NUMBER = '079 333 5500';
const SITE = 'https://al-mankal-amman.pages.dev';   // the site's own address today (sitemap.xml, robots.txt and the link picture name it too); it changes at launch
const { TEXT, BUSINESS, HOURS, REVIEWS, RATED, REELS, WATCH, DISH_PHOTOS, LAID, MENU } = new Function(text('assets/js/content.js') + '\n' + text('assets/js/menu-data.js') + '\nreturn { TEXT, BUSINESS, HOURS, REVIEWS, RATED, REELS, WATCH, DISH_PHOTOS, LAID, MENU };')();
const DISHES = MENU.flatMap((s) => s.items);
// The three pages: the name used here, and where the host shows each. The last one is an address that does not exist, some way down, as an old or mistyped link would have it.
const PAGES = { home: '', menu: 'menu', lost: 'an/old/address.html' };
const ALL = ['index.html', 'menu.html', '404.html', 'ar/index.html', 'ar/menu.html', 'ar/404.html'];
const wait = (ms) => new Promise((go) => setTimeout(go, ms));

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
  for (const f of ['assets/css/round.css', 'assets/css/carte.css', 'assets/css/base.css', 'ask/ask.css']) {
    const css = text(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '');
    let depth = 0, low = false;
    for (const c of css) { if (c === '{') depth++; else if (c === '}') { depth--; if (depth < 0) { low = true; depth = 0; } } }
    if (low || depth !== 0) bad(`${f}: the braces do not balance (${low ? 'one closing brace too many' : depth + ' left open'})`);
  }
  // Every page asks for a stylesheet or a script by the same version number (a page left behind on an old number would mix old and new), and the file is there.
  const asked = {};
  for (const f of [...ALL, 'ask/index.html']) for (const m of text(f).matchAll(/(?:href|src)="([^"?]+\.(?:css|js))(?:\?v=(\d+))?"/g)) {
    const file = m[1].startsWith('/') ? m[1].slice(1) : posix.join(posix.dirname(f), m[1]);
    if (!existsSync(join(root, file))) bad(`${f} asks for ${file}, which is not there`);
    if (!m[2]) bad(`${f} asks for ${file} without a version number`);
    (asked[file] = asked[file] || new Set()).add(m[2]);
  }
  Object.entries(asked).forEach(([f, v]) => { if (v.size > 1) bad(`${f} is asked for as version ${[...v].join(' and ')}`); });
  // The pages are written from the words and facts of content.js and the menu; one that was left behind would show old words.
  const pages = spawnSync(process.execPath, [join(__dirname, 'write.cjs'), '--check'], { cwd: root, encoding: 'utf8' }); if (pages.status !== 0) bad(`the pages are not up to date: ${(pages.stdout + pages.stderr).trim()}`);
  // The old addresses of the preview, as they were sent around: each is sent on in one step, to a page that exists and to a chapter that is on it.
  const ask = (path) => fetch(base + path.replace(/^\//, ''), { redirect: 'manual' });
  const old = { '/t3': '/', '/t3/': '/', '/t3/index.html': '/', '/t3/menu': '/menu', '/t3/menu.html': '/menu', '/t2/': '/', '/t2/menu.html': '/menu', '/t2/branches.html': '/#branches', '/t2/franchise.html': '/#franchise', '/templates': '/', '/templates.html': '/', '/branches': '/#branches', '/branches.html': '/#branches',
    '/story': '/#story', '/locations': '/#branches', '/contact': '/#contact', '/franchise': '/#franchise', '/franchise.html': '/#franchise', '/ar/story': '/ar/#story', '/ar/locations': '/ar/#branches', '/ar/contact': '/ar/#contact', '/ar/franchise': '/ar/#franchise',
    '/round': '/', '/round/': '/', '/round/ar/': '/ar/', '/round/menu': '/menu', '/round/ar/menu': '/ar/menu' };
  rules.filter((r) => !r.to.includes(':splat')).forEach((r) => { const from = r.from.replace('*', 'some/old/page.html'); if (!(from in old)) old[from] = r.to; });
  for (const [from, to] of Object.entries(old)) {
    const a = await ask(from), at = a.headers.get('location') || '', [path, id] = at.split('#'), b = at ? await ask(path) : a, words = b.ok ? await b.text() : '';
    if (a.status !== 302 || at !== to || b.status !== 200 || (id && !words.includes(`id="${id}"`))) bad(`the old address ${from} answers ${a.status} ${at || 'nowhere'}, and that ${b.status}${id ? ' for #' + id : ''}`);
  }
  // Places on the home page that earlier versions, old links and the facts for search engines name.
  for (const f of ['index.html', 'ar/index.html']) for (const id of ['cover', 'story', 'charcoal', 'branches', 'menu', 'contact', 'franchise', ...BUSINESS.branches.map((b) => 'br-' + b.key)]) if (!text(f).includes(`id="${id}"`)) bad(`${f}: the place #${id} is gone`);
  // The site's own addresses are caught by no forward, and above all not /ask/: the answers to the story questions wait in the owner's own browser under exactly that address.
  for (const [path, code, to] of [['/', 200], ['/menu', 200], ['/menu.html', 308, '/menu'], ['/index.html', 308, '/'], ['/ask/', 200], ['/ask', 308, '/ask/'], ['/ask/ask.js', 200], ['/assets/css/round.css', 200], ['/an/old/address.html', 404], ['/ar/', 200], ['/ar', 308, '/ar/'], ['/ar/menu', 200], ['/ar/menu.html', 308, '/ar/menu'], ['/ar/an/old/address.html', 404]]) {
    const a = await ask(path); if (a.status !== code || (to && a.headers.get('location') !== to)) bad(`${path} answers ${a.status} ${a.headers.get('location') || ''}`);
    // PREVIEW: every answer asks search engines to stay away (with the pages' own mark, read below, and robots.txt). At launch the three go together, and these two lines with them.
    if (!/noindex/.test(a.headers.get('x-robots-tag') || '')) bad(`${path} is answered without noindex`);
  }
  if (!/^Disallow: \/$/m.test(text('robots.txt'))) bad('robots.txt no longer keeps crawlers out');
  // The sitemap names pages that exist, and no old ones.
  const locs = Array.from(text('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  if (locs.length !== 4) bad(`the sitemap names ${locs.length} pages, not 4`);
  for (const u of locs) { const r = await fetch(base + u.replace(SITE + '/', '')); if (!u.startsWith(SITE + '/') || r.status !== 200) bad(`the sitemap's ${u} answers ${r.status}`); }
  // What search engines and shared links are told: each page names its own address, both languages and the English one for everybody else; the picture's whole address (the apps that draw it
  // do not know the page's folder), a JPEG of the size that is written beside it, light enough for a phone app to fetch, with words for those who do not see it; on the home page the facts.
  for (const f of ALL.filter((x) => !x.includes('404'))) {
    const s = text(f), at = SITE + '/' + f.replace(/index\.html$/, '').replace(/\.html$/, ''), two = f.replace(/^ar\//, '').replace(/index\.html$/, '').replace(/\.html$/, ''), alt = Object.fromEntries(Array.from(s.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)).map((m) => [m[1], m[2]]));
    if (!s.includes(`<link rel="canonical" href="${at}">`) || alt.en !== `${SITE}/${two}` || alt.ar !== `${SITE}/ar/${two}` || alt['x-default'] !== alt.en) bad(`${f}: the addresses it names ${JSON.stringify(alt)}`);
    const m = {}; for (const x of s.matchAll(/<meta (?:property|name)="((?:og|twitter):[\w:]+|description)" content="([^"]*)">/g)) m[x[1]] = x[2];
    const u = m['og:image'] || '', file = u.replace(SITE + '/', '').replace(/\?.*$/, ''), there = u.startsWith(SITE + '/') && existsSync(join(root, file));
    if (m['og:url'] !== at || (m.description || '').length < 50) bad(`${f}: what it says of itself ${JSON.stringify(m)}`);
    if (!there) { bad(`${f}: the picture for shared links is missing (${u || 'no og:image'})`); continue; }
    const size = jpegSize(readFileSync(join(root, file))), kb = Math.round(statSync(join(root, file)).size / 1024);
    if (!size || size.w !== 1200 || size.h !== 630 || +m['og:image:width'] !== size.w || +m['og:image:height'] !== size.h || kb > 300 || m['og:image:type'] !== 'image/jpeg' || (m['og:image:alt'] || '').length < 20 || m['twitter:card'] !== 'summary_large_image') bad(`${f}: the picture for shared links ${JSON.stringify({ file, size, kb, ...m })}`);
    if (two === '') { let g = null; try { g = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(s)[1])['@graph']; } catch (e) {} if (!g || g.length !== 3 || g.some((x) => x.telephone !== '+962793335500')) bad(`${f}: the facts for search engines`); }
  }
  // The films in use. Safari's engine loses a film of more than about 2 MB in the middle of its first round when the host hands it out whole (seen at the site's own address on 27 December
  // 2026). So each stays under 2, and has its index in front, so that it starts at once.
  const films = [...new Set(ALL.flatMap((f) => Array.from(text(f).matchAll(/data-film="([\w-]+)"/g)).map((m) => m[1])))].flatMap((n) => (/^reel/.test(n) ? [n] : ['av1', 'hevc', 'h264'].map((k) => `${n}-${k}`))).concat(['720', '1080'].flatMap((w) => ['av1', 'hevc', 'h264'].map((k) => `open-${w}-${k}`)));
  if (films.length < 18) bad(`only these films were found: ${films.join(' ')}`);
  for (const n of films) {
    const f = `assets/video/${n}.mp4`; if (!existsSync(join(root, f))) { bad(`the film ${f} is not there`); continue; }
    const b = readFileSync(join(root, f)), at = b.indexOf('moov');
    if (b.length >= 2e6 || at < 0 || at > b.indexOf('mdat')) bad(`the film ${f}: ${(b.length / 1e6).toFixed(2)} MB (under 2), its index ${at < 0 || at > b.indexOf('mdat') ? 'at the end' : 'in front'}`);
  }
  // The nine branches: each names its own listing (a place id and a number of its own), its own position, and has its name and its address in both languages.
  const B = BUSINESS.branches, own = (k) => new Set(B.map((b) => String(b[k]))).size;
  if (B.length !== 9 || ['key', 'place', 'cid', 'at'].some((k) => own(k) !== 9) || B.some((b) => !/^ChIJ[\w-]{23}$/.test(b.place) || !/^\d{17,20}$/.test(b.cid) || !b.dir.includes(`destination_place_id=${b.place}`) || ['en', 'ar'].some((l) => !(TEXT[l]['br_' + b.key] || '').trim() || (TEXT[l][`br_${b.key}_addr`] || '').trim().length < 4))) bad('the nine branches do not each name their own listing, their name and their address');
  if (DISHES.length !== 53) bad(`the menu has ${DISHES.length} dishes, not 53`);
}

(async () => {
  const host = await serve(root), base = host.base;
  const problems = []; let shots = 0;
  await files(base, host.rules, (m) => problems.push(`the files: ${m}`));
  const launch = existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
  const browser = await chromium.launch({ ...launch, args: ['--autoplay-policy=no-user-gesture-required'] });
  const pages = Object.keys(PAGES).filter((x) => !process.env.PAGES || process.env.PAGES.split(',').includes(x));
  const sizes = { phone: { width: 375, height: 740 }, laptop: { width: 1280, height: 800 } };
  const runs = process.env.RUNS ? process.env.RUNS.split(',') : null;
  const locale = (l) => (l === 'ar' ? 'ar-JO' : 'en-US');
  // Many small pictures on one sheet, drawn in an empty page (the site's own pages let nothing in from outside).
  const eye = await browser.newPage();
  const sheet = async (pics, w, h, cols, file) => {
    const u = await eye.evaluate(async ({ pics, w, h, cols }) => {
      const c = document.createElement('canvas'), g = 12, x = c.getContext('2d'); c.width = cols * (w + g) + g; c.height = Math.ceil(pics.length / cols) * (h + g) + g; x.fillStyle = '#6b6b6b'; x.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < pics.length; i++) { const m = new Image(); m.src = 'data:image/jpeg;base64,' + pics[i]; await m.decode(); x.drawImage(m, g + (i % cols) * (w + g), g + Math.floor(i / cols) * (h + g), w, h); }
      return c.toDataURL('image/jpeg', .8).split(',')[1];
    }, { pics, w, h, cols });
    require('fs').writeFileSync(join(out, file), Buffer.from(u, 'base64')); shots++;
  };

  // The spots of a photograph of the window that hold a picture and yet are one flat colour: a picture that came and was not drawn.
  const flat = (png, list) => eye.evaluate(async ({ png, list }) => {
    const m = new Image(); m.src = 'data:image/jpeg;base64,' + png; await m.decode(); const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = m.width; c.height = m.height; x.drawImage(m, 0, 0);
    return list.filter((o) => { const a = x.getImageData(...o.r).data, n = a.length / 4; let s = 0, q = 0; for (let i = 0; i < a.length; i += 4) { const v = .3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2]; s += v; q += v * v; } return Math.sqrt(Math.max(0, q / n - (s / n) ** 2)) < 3; }).map((o) => o.n);
  }, { png, list });

  for (const l of ['en', 'ar']) for (const [sz, vp] of Object.entries(sizes)) {
    if (runs && !runs.includes(`${l}-${sz}`)) continue;
    const phone = sz === 'phone', T = TEXT[l], here = l === 'ar' ? base + 'ar/' : base;
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: locale(l), isMobile: phone, hasTouch: phone });
    await ctx.route((u) => !u.href.startsWith(base) && !u.href.startsWith('blob:'), (r) => r.abort());
    for (const p of pages) {
      const page = await ctx.newPage(), own = here + PAGES[p], where = `${l} ${sz} ${p}`, bad = (m) => problems.push(`${where}: ${m}`), errors = []; await page.addInitScript(ink);
      page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
      // A file of the site that is not there (the answer 404 belongs to the lost address alone).
      page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base) && !(p === 'lost' && r.url() === own)) errors.push(`${r.status()} ${r.url().replace(base, '/')}`); });
      const press = async (q) => { const e = typeof q === 'string' ? page.locator(q).first() : q; await (phone ? e.tap({ timeout: 6000 }) : e.click({ timeout: 6000 })); };
      const go = async (y, ms = 750) => { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), Math.round(y)); await page.waitForTimeout(ms); };
      const top = (q) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, q);
      const ask = (f, a) => page.evaluate(f, a);
      // A finger on a phone, the mouse on a laptop: one step on (or back) in the direction the page is read.
      const swipe = async (q, back) => {
        const b = await ask((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.max(90, Math.min(innerHeight - 150, r.top + r.height * .45)) }; }, q), way = (l === 'ar' ? 1 : -1) * (back ? -1 : 1);
        if (phone) {
          const cdp = await ctx.newCDPSession(page), touch = (type, dx) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: b.x - way * 60 + dx, y: b.y }] });
          await touch('touchStart', 0); for (let i = 1; i <= 8; i++) { await touch('touchMove', way * i * 14); await wait(16); } await touch('touchEnd', 0); await cdp.detach();
        } else { await page.mouse.move(b.x, b.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(b.x + way * i * 18, b.y); await wait(14); } await page.mouse.up(); await page.mouse.move(2, 300); }
        await page.waitForTimeout(900);
      };
      const answer = await page.goto(own, { waitUntil: 'load' }); await ask(() => document.fonts.ready); await page.waitForTimeout(900);
      await page.screenshot({ path: join(out, `first-${p}-${l}-${sz}.jpg`), type: 'jpeg', quality: 85 }); shots++;
      if (answer.status() !== (p === 'lost' ? 404 : 200) || page.url() !== own) bad(`the page answers ${answer.status()} at ${page.url().replace(base, '/')}`);

      // ----- what every page must hold -----
      const facts = await ask(({ TEL, W, l }) => {
        const d = document, html = d.documentElement, every = (q) => Array.from(d.querySelectorAll(q)), hrefs = every('a[href]').map((a) => a.getAttribute('href')), shown = (e) => e.getClientRects().length > 0;
        const named = (e) => (e.getAttribute('aria-label') || e.textContent).trim(), keys = (s) => { try { return Object.keys(s); } catch (e) { return []; } };
        const other = l === 'ar' ? /[A-Za-z]{2,}/ : /[\u0600-\u06FF]{2,}/, walk = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), strange = []; let n;
        while ((n = walk.nextNode())) { const e = n.parentElement; if (other.test(n.data) && !e.closest('script,style,noscript,bdi,.trap') && e.closest('[lang]').lang === l) strange.push(n.data.trim().slice(0, 40)); }
        return {
          lang: html.lang, dir: html.dir, title: d.title, noindex: /noindex/.test((d.querySelector('meta[name="robots"]') || {}).content || ''),
          over: Math.max(html.scrollWidth, innerWidth) - W,
          junk: every('body, [aria-label], [data-name]').map((e) => (e === d.body ? e.innerText : (e.getAttribute('aria-label') || '') + ' ' + (e.dataset.name || ''))).join(' ').match(/undefined|\bNaN\b|\[object|\{[a-z]+\}/g) || [],
          empty: every('h1,h2,h3,p,li,dt,dd,button,a,label,blockquote,figcaption').filter((e) => shown(e) && !named(e) && !e.matches('[role="status"]') && !e.closest('[aria-hidden="true"]') && !e.querySelector('[aria-label], img[alt]:not([alt=""])')).map((e) => e.tagName + '.' + e.className),
          tels: hrefs.filter((h) => /^tel:/.test(h) && h !== TEL), telCount: hrefs.filter((h) => h === TEL).length,
          shopLinks: hrefs.filter((h) => /makane|talabat|careem|\/products\/|almankal\.com/i.test(h)),
          shopWords: d.body.innerText.match(/\b(basket|checkout|add to|order (online|now|again)|delivery|pickup|cart)\b|السلة|سلة|الدفع|توصيل|استلام|أضف|اطلب الآن|اطلب أونلاين/gi) || [],
          stored: keys(localStorage).filter((k) => k !== 'mankal-lang').concat(keys(sessionStorage).filter((k) => k !== 'mankal-at')), cookies: d.cookie,
          local: Array.from(new Set(hrefs.filter((h) => !/^(https?:|tel:|mailto:)/.test(h)).map((h) => new URL(h, location.href).href))),
          h1: every('h1').length, strange,
          // A link that opens another site: https, in a tab of its own that knows nothing of this one, and with a name.
          away: every('a[href^="http"]').filter((a) => !/^https:/.test(a.href) || a.target !== '_blank' || !/noopener/.test(a.rel) || !named(a)).map((a) => a.getAttribute('href'))
        };
      }, { TEL, W: vp.width, l });
      if (facts.lang !== l || facts.dir !== (l === 'ar' ? 'rtl' : 'ltr')) bad(`language is ${facts.lang}/${facts.dir}`);
      if (!facts.noindex) bad('noindex is missing');
      if (facts.title !== T[{ home: 'title_home', menu: 'title_menu', lost: 'title_lost' }[p]]) bad(`the title is ${facts.title}`);
      if (facts.over > 1) bad(`sideways overflow ${facts.over}px`);
      if (facts.junk.length) bad(`broken words ${facts.junk.join(' ')}`);
      if (facts.empty.length) bad(`empty words: ${facts.empty.join(', ')}`);
      if (facts.strange.length) bad(`words of the other language: ${facts.strange.join(' | ')}`);
      if (facts.tels.length) bad(`wrong phone link ${facts.tels.join(' ')}`);
      if (!facts.telCount) bad('no phone link');
      if (facts.h1 !== 1) bad(`${facts.h1} top headings`);
      if (facts.away.length) bad(`links to other sites without a name, a tab of their own or https ${facts.away.join(' ')}`);
      if (facts.shopLinks.length) bad(`store links ${facts.shopLinks.join(' ')}`);
      if (facts.shopWords.length) bad(`ordering words ${facts.shopWords.join(', ')}`);
      if (facts.stored.length || facts.cookies) bad(`keeps ${facts.stored.join(', ')} ${facts.cookies} on the device`);
      // Every link of the site leads to a page that exists, and to a place that is on it.
      const pageOf = {}; for (const u of facts.local) { const [at, id] = u.split('#'); if (!(at in pageOf)) { const r = await page.request.get(at); pageOf[at] = r.ok() || at === own ? await r.text() : null; } if (pageOf[at] === null || (id && !pageOf[at].includes(`id="${id}"`))) bad(`dead link ${u.replace(base, '/')}`); }
      // A Call is in sight on the first screen, a thumb tall, and dials the one number at once; a laptop shows the number itself.
      const call = await ask((TEL) => Array.from(document.querySelectorAll(`a[href="${TEL}"]`)).map((a) => ({ r: a.getBoundingClientRect(), t: a.textContent.replace(/\s+/g, ' ').trim(), v: getComputedStyle(a).visibility !== 'hidden' })).filter((x) => x.v && x.r.width >= 40 && x.r.height >= 44 && x.r.top >= 0 && x.r.bottom <= innerHeight + 1).map((x) => x.t), TEL);
      if (!call.length || (!phone && !call.includes(NUMBER))) bad(`no way to call in sight ${JSON.stringify(call)}`);

      // ----- the frame: six names, and what a press on them does -----
      // Six names in the client's order, in the row at the top of a laptop and in the list of a phone; the logo, the language and, on a phone, the bar that never leaves the foot of the window.
      const NAV = ['nav_home', 'nav_story', 'nav_locations', 'nav_menu', 'nav_contact', 'nav_franchise'].map((k) => T[k]).join('|');
      const frame = await ask(() => { const shown = (e) => !!e && e.getClientRects().length > 0, r = (q) => document.querySelector(q).getBoundingClientRect(), b = r('.bar'), names = (q) => Array.from(document.querySelectorAll(q)).map((a) => a.textContent.trim()).join('|'), c = r('.top .crest'); return { row: names('.top .names .side a'), rowShown: shown(document.querySelector('.top .names .side a')), list: names('#sheet nav a'), crest: c.width > 40 && c.top >= 0 && c.left >= 0 && c.right <= innerWidth, lang: shown(document.querySelector('.top .lang')), bar: shown(document.querySelector('.bar')) ? Math.round(innerHeight - b.bottom) : null, low: Array.from(document.querySelectorAll('.bar a, .bar button')).filter((e) => e.getClientRects().length && e.getBoundingClientRect().height < 44).length }; });
      if (frame.row !== NAV || frame.list !== NAV || frame.rowShown === phone || !frame.crest || !frame.lang || (phone ? frame.bar !== 0 || frame.low : frame.bar !== null)) bad(`the frame ${JSON.stringify(frame)}`);
      if (phone) {
        await press('.b-list'); await page.waitForTimeout(750); const a = await ask(() => { const s = document.querySelector('#sheet'); return { open: s.open, keys: s.contains(document.activeElement), low: Array.from(s.querySelectorAll('a,button')).filter((e) => e.getBoundingClientRect().height < 44).length, past: Array.from(s.querySelectorAll('nav a')).filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > innerHeight || r.left < 0 || r.right > innerWidth; }).length }; });
        await page.keyboard.press('Escape'); await page.waitForTimeout(600); const z = await ask(() => ({ open: document.querySelector('#sheet').open, back: document.activeElement.className }));
        if (!a.open || !a.keys || a.low || a.past || z.open || z.back !== 'b-list') bad(`the list of names ${JSON.stringify({ a, z })}`);
      }

      if (p === 'home') await home({ page, ctx, eye, l, T, phone, bad, press, go, top, ask, swipe, own, here, vp });
      if (p === 'menu') await menu({ page, ctx, l, T, phone, bad, press, go, top, ask, swipe, own, here, vp });
      if (p === 'lost') {
        // The words in the visitor's language, a way home and to the three pages that help, all above the phone's bar, in one window.
        const x = await ask(() => { const as = Array.from(document.querySelectorAll('.lost a')), bar = document.querySelector('.bar').getBoundingClientRect(), foot = bar.height ? bar.top : innerHeight; return { h1: document.querySelector('h1').textContent.trim(), go: as.map((a) => new URL(a.href).pathname + new URL(a.href).hash).join(), names: as.every((a) => a.textContent.trim().length > 3), end: Math.round(foot - Math.max(...as.map((a) => a.getBoundingClientRect().bottom))), low: as.filter((a) => a.getBoundingClientRect().height < 44).length }; }), r = l === 'ar' ? '/ar/' : '/';
        if (x.h1 !== T.nf_title || x.go !== `${r}menu,${r}#branches,${r}#contact,${r}` || !x.names || x.end < 8 || x.low) bad(`the page for a lost address ${JSON.stringify(x)}`);
        await press('.lost .btn'); await page.waitForURL(here, { timeout: 5000 }).catch(() => bad('the way home does not lead home')); await page.goBack(); await page.waitForTimeout(700);
      }

      // ----- low windows, small phones, and the widths between -----
      for (const [w, h] of phone ? [[390, 664], [360, 640], [375, 553], [320, 568], [844, 390]] : [[1280, 520], [932, 370], [900, 1100], [1024, 700], [1600, 900], [1920, 1080]]) {
        await page.setViewportSize({ width: w, height: h }); await go(0, 650);
        const o = await ask(() => {
          const shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', bar = document.querySelector('.bar'), foot = shown(bar) ? bar.getBoundingClientRect().top : innerHeight, off = [];
          // Letters by their ink, not by the box of their line (a large title's box reaches far beyond what is drawn); everything else by its box.
          const ink = (e) => { const box = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 }; __ink(e).concat(Array.from(e.querySelectorAll('.fire,.em')).map((x) => { const q = x.getBoundingClientRect(); return { l: 1e9, r: -1e9, t: q.top, b: q.bottom }; })).forEach((q) => { box.l = Math.min(box.l, q.l); box.r = Math.max(box.r, q.r); box.t = Math.min(box.t, q.t); box.b = Math.max(box.b, q.b); }); return box.r < box.l ? null : box; };
          const parts = Array.from(document.querySelectorAll('.top .names a, .top .num, .top .lang, .bar a, .bar button, .open .go a, .open .say .w1, .open .say .w2, .open .say .yr, .lost .n404, .lost h1, .lost a')).filter(shown).map((e) => { const q = e.getBoundingClientRect(), i = e.matches('a,button') ? null : ink(e); return { e, n: (e.textContent.trim() || e.getAttribute('aria-label') || e.className).slice(0, 22), l: q.left, r: q.right, t: q.top, b: q.bottom, ...i, say: !!e.closest('.say'), flows: !!e.closest('.lost') }; });
          const last = parts.filter((x) => x.flows).pop(); if (last && innerHeight >= 640 && last.b > foot - 6) off.push(`${last.n} lies under the foot of the window`);
          parts.forEach((x, i) => {
            if (x.l < -1 || x.r > innerWidth + 1) off.push(`${x.n} leaves the window by its side`);
            if (x.e.closest('.open') && !x.say && x.b > foot + 1) off.push(`${x.n} lies under the foot of the window`);
            if (x.say && x.e.matches('.yr') && x.t + (x.b - x.t) * .62 > foot) off.push(`${x.n} lies under the bar`);
            parts.slice(i + 1).forEach((y) => { const under = (a, b) => a.flows && b.e.closest('.bar'); if (!under(x, y) && !under(y, x) && !x.say && !y.say && !x.e.contains(y.e) && !y.e.contains(x.e) && x.l < y.r - 1 && y.l < x.r - 1 && x.t < y.b - 1 && y.t < x.b - 1) off.push(`${x.n} lies over ${y.n}`); });
          });
          return { n: parts.length, over: document.documentElement.scrollWidth - innerWidth, off };
        });
        if (o.n < 5 || o.over > 0 || o.off.length) bad(`in a window of ${w} x ${h}: ${JSON.stringify(o)}`);
        const lid = await ask(covered); if (lid.length) bad(`in a window of ${w} x ${h} something unseen lies over ${lid.join(', ')}`);
        if (p === 'menu') {
          await ask(() => document.querySelector('#d-23359335 .see').click()); await page.waitForTimeout(700);
          const big = await ask(large); if (big.off.length) bad(`a dish large in a window of ${w} x ${h}: ${big.off.join(', ')}`); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
          if (w >= 900) { await go(await ask(() => MK.land.sandwiches()), 1100); const m = await ask(row); if (m.length) bad(`deep in the menu in a window of ${w} x ${h}: ${m.join(', ')}`); }
        }
      }
      await page.setViewportSize(vp); await page.waitForTimeout(500);

      // ----- a first visit in jumps of exactly a window, down to the start of a chapter with pictures: Chrome can leave a picture dark that waited just below the window (it did, with decoding="async") -----
      if (p === 'home') await Promise.all(['charcoal', 'branches', 'menu', 'watch', 'contact', 'foot'].map(async (id) => {
        const first = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: locale(l), isMobile: phone, hasTouch: phone }), v = await first.newPage(); await v.goto(own, { waitUntil: 'load' }); await v.waitForTimeout(700);
        const end = await v.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY) - 2, id);
        for (let y = end % vp.height; y <= end; y += vp.height) { await v.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await v.waitForTimeout(350); }
        await v.waitForTimeout(500); const list = await v.evaluate(spots), dark = list.length ? await flat((await v.screenshot({ type: 'jpeg', quality: 80 })).toString('base64'), list) : [];
        if (dark.length) bad(`at the start of #${id} pictures came and were not drawn: ${dark.join(', ')}`); await first.close();
      }));

      // ----- the whole way down, as a visitor sees it: every picture comes, nothing is wider than the window, and the sheet of what was seen -----
      await page.goto(own, { waitUntil: 'load' }); await ask(() => document.fonts.ready); await page.waitForTimeout(700);
      const pics = [], step = vp.height * (p === 'home' ? .5 : .8), lids = new Set(); let wide = 0;
      for (let y = 0, n = 0; ; y += step, n++) {
        const end = await ask((v) => { scrollTo({ top: v, behavior: 'instant' }); return document.documentElement.scrollHeight - innerHeight; }, y); await page.waitForTimeout(phone ? 420 : 480);
        wide = Math.max(wide, await ask(() => document.documentElement.scrollWidth - innerWidth)); (await ask(covered)).forEach((x) => lids.add(x)); pics.push((await page.screenshot({ type: 'jpeg', quality: 70 })).toString('base64')); if (y >= end || n > 90) break;
      }
      if (wide > 0) bad(`the page grows ${wide}px wider than the window on the way down`);
      if (lids.size) bad(`something unseen lies over ${[...lids].join(', ')}`);
      const k = phone ? .62 : .36; await sheet(pics, Math.round(vp.width * k), Math.round(vp.height * k), phone ? 9 : 5, `${p}-${l}-${sz}.jpg`);
      const broken = await ask(() => Array.from(document.images).filter((i) => i.getClientRects().length && !i.closest('dialog') && (!i.complete || !i.naturalWidth)).map((i) => (i.currentSrc || i.src).split('/').pop()));
      if (broken.length) bad(`pictures that did not come ${broken.join(' ')}`);
      if (errors.length) bad(`console: ${errors.slice(0, 3).join(' | ')}`);
      await page.close();
    }
    await ctx.close();
  }

  // ----- movement turned off, and no scripts: everything stands open, in both languages -----
  for (const l of ['en', 'ar']) for (const [sz, vp] of Object.entries(sizes)) for (const quiet of [true, false]) {
    if (runs && !runs.includes(`${l}-${sz}`)) continue;
    const c = await browser.newContext({ viewport: vp, locale: locale(l), reducedMotion: 'reduce', javaScriptEnabled: quiet, isMobile: sz === 'phone', hasTouch: sz === 'phone' });
    await c.route((u) => !u.href.startsWith(base) && !u.href.startsWith('blob:'), (r) => r.abort());
    await Promise.all(pages.map(async (p) => {
      const a = await c.newPage(), oops = (m) => problems.push(`${l} ${sz} ${p}, ${quiet ? 'movement turned off' : 'without scripts'}: ${m}`); await a.goto((l === 'ar' ? base + 'ar/' : base) + PAGES[p], { waitUntil: 'load' }); await a.waitForTimeout(500);
      if (quiet) {
        const s = await a.evaluate((phone) => { const hid = Array.from(document.querySelectorAll('main h1, main h2, main h3, main p, main li, main dt, main dd, main blockquote, footer p')).filter((e) => !e.matches(phone ? '[role="status"],.hid,.go' : '[role="status"],.hid') && !e.closest('[hidden]') && e.textContent.trim() && !e.closest('[aria-hidden="true"]')).filter((e) => { if (!e.getClientRects().length) return true; for (let x = e; x; x = x.parentElement) { const g = getComputedStyle(x); if (g.visibility === 'hidden' || +g.opacity < .5) return true; } return false; }).map((e) => e.textContent.trim().slice(0, 30)); return { hid, over: document.documentElement.scrollWidth - innerWidth, plays: Array.from(document.querySelectorAll('video')).filter((v) => !v.paused).length }; }, sz === 'phone');
        if (s.hid.length || s.over > 0 || s.plays) oops(JSON.stringify(s));
      } else {
        const body = ((await a.textContent('main')) || '').replace(/\s+/g, ' '), T = TEXT[l], want = { home: [T.story_1, T.sig_1_p, T.fr_1, ...BUSINESS.branches.map((b) => T['br_' + b.key]), REVIEWS[1].text], menu: DISHES.map((d) => d[l]), lost: [T.nf_title] }[p].filter((w) => !body.includes(w.replace(/\s+/g, ' ')));
        if (want.length || (await a.getAttribute('html', 'lang')) !== l) oops(`the page does not say ${want.slice(0, 4).join(' | ')}`);
      }
      await a.close();
    }));
    await c.close();
  }

  // ----- who reads which language -----
  // An Arabic address is Arabic for everybody. An Arabic reader who comes to an English address for the first time is led to the same page, and the same place on it, in Arabic; whoever has
  // chosen English keeps it.
  if (pages.includes('home') && (!runs || runs.includes('ar-phone'))) {
    const oops = (m) => problems.push(`the languages: ${m}`), see = async (loc, path, before) => { const c = await browser.newContext({ viewport: sizes.phone, locale: loc, isMobile: true, hasTouch: true }), a = await c.newPage(); await c.route((u) => !u.href.startsWith(base) && !u.href.startsWith('blob:'), (r) => r.abort()); if (before) await c.addInitScript((v) => { try { if (!localStorage.getItem('mankal-lang')) localStorage.setItem('mankal-lang', v); } catch (e) {} }, before); await a.goto(base + path); await a.waitForTimeout(700); const s = await a.evaluate(() => document.documentElement.lang + ' ' + location.pathname + location.hash); return { c, a, s }; };
    for (const [loc, path, before, want] of [['en-US', 'ar/', null, 'ar /ar/'], ['en-US', 'ar/menu', null, 'ar /ar/menu'], ['en-US', '', null, 'en /'], ['ar-JO', '', null, 'ar /ar/'], ['ar', 'menu#sauces', null, 'ar /ar/menu#sauces'], ['ar-JO', '#br-sweifieh', null, 'ar /ar/#br-sweifieh'], ['ar-JO', '', 'en', 'en /'], ['en-US', 'menu', 'ar', 'ar /ar/menu'], ['ar-JO', 'an/old/address', null, 'ar /ar/an/old/address']]) { const r = await see(loc, path, before); if (r.s !== want) oops(`${loc}${before ? ', chose ' + before : ''} at /${path} sees ${r.s}, not ${want}`); await r.c.close(); }
    // One press on the language, and the choice holds the next time.
    const r = await see('ar-JO', ''); await r.a.locator('.top .lang').tap(); await r.a.waitForURL(base, { timeout: 5000 }).catch(() => {}); await r.a.waitForTimeout(500); const s1 = await r.a.evaluate(() => document.documentElement.lang); const again = await r.c.newPage(); await again.goto(base); await again.waitForTimeout(500); const s2 = await again.evaluate(() => document.documentElement.lang + ' ' + location.pathname); if (s1 !== 'en' || s2 !== 'en /') oops(`English was chosen, and then ${s1}, ${s2}`); await r.c.close();
  }
  await browser.close(); host.close();
  console.log(`${shots} captures in ${out}${runs || process.env.PAGES ? ` (only ${runs ? runs.join(' ') : 'all sizes'}, ${pages.join(' ')})` : ''}`);
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();

// ----- letters by their ink, line by line: where they are drawn, not where the box of their line reaches (put into every page as __ink) -----
function ink() {
  const pen = document.createElement('canvas').getContext('2d');
  window.__ink = (e) => {
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), lines = []; let n;
    while ((n = walk.nextNode())) {
      if (!n.data.trim()) continue; const s = getComputedStyle(n.parentElement), g = document.createRange(); g.selectNodeContents(n); pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const m = pen.measureText(n.data); for (const q of g.getClientRects()) { if (q.width < 1) continue; const base = q.top + m.fontBoundingBoxAscent; lines.push({ l: q.left, r: q.right, t: base - m.actualBoundingBoxAscent, b: base + m.actualBoundingBoxDescent }); }
    }
    return lines;
  };
}

// ----- the pictures in sight: the middle of the part of each that is seen, when nothing lies over it and no round window cuts it off (runs in the page) -----
function spots() {
  const all = document.createElement('style'); all.textContent = '*{pointer-events:auto!important}'; document.head.append(all);
  const list = Array.from(document.images).map((e) => {
    const r = e.getBoundingClientRect(), l = Math.max(0, r.left), t = Math.max(0, r.top), w = Math.min(innerWidth, r.right) - l, h = Math.min(innerHeight, r.bottom) - t, x = l + w / 2, y = t + h / 2; let seen = 1;
    if (w < 40 || h < 40) return null; const on = document.elementFromPoint(x, y); if (!on || !(on === e || on.contains(e))) return null;
    for (let k = e; k; k = k.parentElement) {
      const s = getComputedStyle(k), q = k.getBoundingClientRect(); if (s.visibility === 'hidden') return null; seen *= +s.opacity;
      if (k !== e && s.borderRadius === '50%' && s.overflow !== 'visible' && Math.hypot(x - q.left - q.width / 2, y - q.top - q.height / 2) > q.width * .4) return null;
    }
    return seen < .5 ? null : { n: (e.currentSrc || e.src).split('/').pop(), r: [x - w * .2, y - h * .2, w * .4, h * .4].map(Math.round) };
  }).filter(Boolean);
  all.remove(); return list;
}

// ----- what can be pressed and is seen, but lies under something that is not seen: the tall empty box of a line of letters, a see-through layer (runs in the page) -----
function covered() {
  const seen = (e) => { let o = 1; for (let k = e; k; k = k.parentElement) { const s = getComputedStyle(k); if (s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
  const middle = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
  // A picture or a ground at the very point, or words close by.
  const drawn = (e, x, y) => { const s = getComputedStyle(e); return seen(e) > .3 && (e.matches('img,video,canvas,svg,svg *') || s.backgroundImage !== 'none' || !/^transparent$|, 0\)$/.test(s.backgroundColor) || __ink(e).some((q) => x > q.l - 24 && x < q.r + 24 && y > q.t - 24 && y < q.b + 24)); };
  const lost = Array.from(document.querySelectorAll('a[href],button,input,textarea')).filter((e) => {
    if (!e.getClientRects().length || (e.closest('dialog') && !e.closest('dialog').open) || e.closest('[aria-hidden="true"]')) return false;
    const [x, y, w] = middle(e); if (w < 24 || x < 0 || y < 0 || x >= innerWidth || y >= innerHeight || seen(e) < .5) return false;
    const top = document.elementFromPoint(x, y); return !!top && !e.contains(top) && !top.contains(e);
  });
  if (!lost.length) return [];
  // What lies over it may well be seen: a round window that has opened over a chapter, words that go by. Then the link itself is not in sight, and nothing is wrong. So the layers are lifted
  // off one by one, down to the link.
  const all = document.createElement('style'); all.textContent = '*{pointer-events:auto!important}'; document.head.append(all);
  const bad = lost.filter((e) => {
    const [x, y] = middle(e), up = []; let t; while ((t = document.elementFromPoint(x, y)) && !e.contains(t) && !t.contains(e)) { up.push([t, t.style.cssText]); t.style.setProperty('pointer-events', 'none', 'important'); }
    up.forEach(([k, was]) => { k.style.cssText = was; }); return !!t && e.contains(t) && !up.some(([k]) => drawn(k, x, y));
  });
  all.remove();
  return bad.map((e) => (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 30));
}

// ----- deep in the menu, on a laptop: the row of names keeps a way home, the search and the number in sight, each a thumb tall and none over another (runs in the page) -----
function row() {
  const off = [], r = (q) => document.querySelector('.secrow ' + q).getBoundingClientRect(), all = { crest: r('.crest'), names: r('nav'), search: r('.b-find'), number: r('.num') }, a = document.querySelector('.secrow .crest'), n = document.querySelector('.secrow .num');
  if (getComputedStyle(a).visibility === 'hidden' || !/^\/(ar\/)?$/.test(new URL(a.href).pathname) || !a.getAttribute('aria-label')) off.push('no way home');
  if (n.getAttribute('href') !== 'tel:+962793335500' || n.textContent.replace(/\s+/g, ' ').trim() !== '079 333 5500') off.push('no number');
  for (const [k, x] of Object.entries(all)) { if (x.height < 44 || x.width < 44 || x.top < 0 || x.left < 0 || x.right > innerWidth || x.bottom > 90) off.push(`${k} out of place`); for (const [m, y] of Object.entries(all)) if (k < m && x.left < y.right - 1 && y.left < x.right - 1) off.push(`${k} over ${m}`); }
  return off;
}

// ----- one dish large: its whole photograph, its name and its price, all inside the window and nothing over anything else (runs in the page) -----
function large() {
  const d = document.querySelector('#look'), off = [], r = (q) => { const e = d.querySelector(q); return e && e.textContent.trim() && e.getClientRects().length ? e.getBoundingClientRect() : null; };
  if (!d.open) return { off: ['it does not open'] };
  const name = r('h2'), jd = r('.jd'), ds = r('.ds'), im = Array.from(d.querySelectorAll('.strip .ly')).map((i) => i.getBoundingClientRect()).sort((a, b) => Math.abs(a.left + a.width / 2 - innerWidth / 2) - Math.abs(b.left + b.width / 2 - innerWidth / 2))[0], tx = d.querySelector('.tx').getBoundingClientRect();
  const hit = (a, b) => a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 2 && b.top < a.bottom - 2;
  if (!name || !jd || !/\d/.test(d.querySelector('.jd').textContent)) off.push('no name or no price');
  if (hit(name, jd) || hit(ds, jd) || hit(name, ds)) off.push('words lie over each other');
  if (!im || im.width < 150) off.push(`the photograph is ${im ? Math.round(im.width) : 0} wide`);
  if (im && (hit(im, name) || hit(im, jd))) off.push('the words lie on the photograph');
  if (im && (im.top < -1 || im.left < -1 || im.right > innerWidth + 1)) off.push('the photograph leaves the window');
  if (!Array.from(d.querySelectorAll('.strip img')).every((i) => i.complete && i.naturalWidth)) off.push('a photograph did not come');
  if (tx.bottom > innerHeight + 1 || tx.left < -1 || tx.right > innerWidth + 1) off.push('the words leave the window');
  return { off, name: d.querySelector('h2').textContent.trim() };
}

// ----- the home page, chapter by chapter -----
async function home({ page, ctx, eye, l, T, phone, bad, press, go, top, ask, swipe, own, here, vp }) {
  const H = vp.height, close = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(650); };
  const film = () => ask(() => { const d = document.querySelector('#show'), v = d.querySelector('video'); return { open: d.open, src: (v.currentSrc || v.src).split('/').pop(), muted: v.muted, controls: v.controls, name: d.getAttribute('aria-label'), link: d.querySelector('.cap a').hidden ? '' : d.querySelector('.cap a').href, others: Array.from(document.querySelectorAll('video')).filter((x) => x !== v && !x.paused).length }; });

  // ----- the opening: the words, the two ways on, and the film, which starts again when the phone stops it -----
  const o = await ask(() => { const as = Array.from(document.querySelectorAll('.open .go a, .bar a')).filter((a) => a.getClientRects().length && /#(menu|branches)$/.test(a.href)).map((a) => ({ to: a.hash, r: a.getBoundingClientRect() })); return { h1: document.querySelector('h1').textContent, ways: as.map((x) => x.to).sort().join(), low: as.some((x) => x.r.height < 44 || x.r.bottom > innerHeight + 1) }; });
  const plain = (s) => s.replace(/[|\s]/g, '').toLowerCase(); if (plain(o.h1) !== plain(T.hero_lines) || o.ways !== '#branches,#menu' || o.low) bad(`the opening ${JSON.stringify(o)}`);
  const runs = await page.waitForFunction(() => { const v = document.querySelector('.open video'); return v.classList.contains('on') && !v.paused && v.muted && v.currentTime > .1 && v.src.startsWith('blob:'); }, null, { timeout: 9000 }).then(() => true, () => false);
  if (!runs) bad('the film of the opening does not start');
  else { const again = await ask(async () => { const v = document.querySelector('.open video'); v.pause(); await new Promise((r) => setTimeout(r, 1200)); return !v.paused; }); if (!again) bad('the film of the opening does not start again after a stop'); }
  // It closes into the ring of the ٥ (Arabic) or of the 9 (English): whichever way one goes from its middle, one meets the letter; and the three lines above stand lit.
  const len = await ask(() => document.querySelector('.open').offsetHeight - document.querySelector('.open .pin').offsetHeight); await go(len * .88, 1000);
  const ring = await ask(() => { const a = document.querySelector('.open .lens').getBoundingClientRect(); return { x: a.left + a.width / 2, y: a.top + a.height / 2, r: a.width / 2, em: parseFloat(getComputedStyle(document.querySelector('.open .yr')).fontSize), lead: Array.from(document.querySelectorAll('.open .lead span')).map((s) => +getComputedStyle(s).opacity) }; });
  ring.met = await eye.evaluate(async ({ png, x, y, r }) => {
    const m = new Image(); m.src = 'data:image/png;base64,' + png; await m.decode(); const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }); c.width = m.width; c.height = m.height; k.drawImage(m, 0, 0); let met = 0;
    for (let i = 0; i < 24; i++) for (let d = r * .2; d < r * 1.5; d++) { const q = k.getImageData(Math.round(x + d * Math.cos(i / 24 * 2 * Math.PI)), Math.round(y + d * Math.sin(i / 24 * 2 * Math.PI)), 1, 1).data; if (q[0] > 225 && q[1] > 210 && q[2] > 180) { met++; break; } }
    return met;
  }, { png: (await page.screenshot({ type: 'png' })).toString('base64'), x: ring.x, y: ring.y, r: ring.r });
  if (ring.met < 23 || ring.r * 2 > ring.em * .6 || ring.lead.some((x) => x < .99)) bad(`the fire does not close into the year ${JSON.stringify(ring)}`);

  // ----- the story: every word is lit once it was read, and can be read before; the song in its own window, one sound at a time -----
  await go((await top('#charcoal')) - H * .3);
  const lit = await ask(() => { const w = Array.from(document.querySelectorAll('.story .lit .w')); return { n: w.length, dark: w.filter((x) => +getComputedStyle(x).opacity < .98).length, words: Array.from(document.querySelectorAll('.story .lit')).map((p) => p.textContent.replace(/\s+/g, ' ').trim()) }; });
  if (lit.n < 40 || lit.dark || lit.words[0] !== T.story_1 || lit.words[1] !== T.story_2) bad(`the story ${JSON.stringify(lit)}`);
  await ask(() => document.querySelector('.song').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(600); await press('.song'); await page.waitForTimeout(1600); const song = await film(); await close();
  const quiet = await ask(() => ({ open: document.querySelector('#show').open, back: document.activeElement.classList.contains('song'), src: document.querySelector('#show video').getAttribute('src') }));
  if (!song.open || !/^wal-shu-zaman-(av1|hevc|h264)\.mp4$/.test(song.src) || song.muted || !song.controls || song.name !== T.song || !/^https:\/\/www\.youtube\.com\/watch\?v=/.test(song.link) || song.others || quiet.open || !quiet.back || quiet.src) bad(`the song ${JSON.stringify({ song, quiet })}`);

  // ----- the family table: it fills the whole window, then one plate stays on a red ground and the words go by it, never over it -----
  const pin = await ask(() => { const t = document.querySelector('.table'); return { y: t.getBoundingClientRect().top + scrollY, len: parseFloat(getComputedStyle(t.querySelector('.rise')).paddingTop) - t.querySelector('.pin').offsetHeight - innerHeight * .08 }; });
  await go(pin.y + pin.len * .55, 900); const full = await ask(() => { const r = document.querySelector('.iris').getBoundingClientRect(), i = document.querySelector('.iris img'); return { big: r.width >= Math.hypot(innerWidth, innerHeight) - 2, come: i.complete && i.naturalWidth > 0 }; });
  if (!full.big || !full.come) bad(`the family table does not fill the window ${JSON.stringify(full)}`);
  for (const q of ['.rise .now', '.rise .end', '#h-sig', '.sig:nth-of-type(1)', '.sig:nth-of-type(2)', '.sig:nth-of-type(3)']) {
    await ask(({ q, phone }) => { const e = document.querySelector(q), r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + r.height / 2 - innerHeight * (phone ? .33 : .5), behavior: 'instant' }); }, { q, phone }); await page.waitForTimeout(600);
    const x = await ask((q) => { const e = document.querySelector(q), g = document.createRange(); g.selectNodeContents(e); const d = document.querySelector('.table .dish').getBoundingClientRect(), cx = d.left + d.width / 2, cy = d.top + d.height / 2, R = d.width / 2, shows = getComputedStyle(document.querySelector('.over')).visibility !== 'hidden'; return { over: Array.from(g.getClientRects()).filter((r) => r.width > 1 && Math.hypot(Math.max(r.left - cx, 0, cx - r.right), Math.max(r.top - cy, 0, cy - r.bottom)) < R - 3).length, shows, sides: Array.from(g.getClientRects()).every((r) => r.left >= -1 && r.right <= innerWidth + 1) }; }, q);
    if (!x.shows || x.over || !x.sides) bad(`the words beside the plate (${q}) ${JSON.stringify(x)}`);
  }

  // ----- the nine branches: every fact, and the city that glides to each -----
  const rows = await ask(() => Array.from(document.querySelectorAll('.br')).map((e) => ({ key: e.dataset.br, name: e.querySelector('h3').textContent.trim(), where: e.querySelector('.wh span').textContent.trim(), first: !!e.querySelector('.wh b'), hours: e.querySelector('.hr').textContent.trim(), dir: (e.querySelector('a[target]') || {}).href, call: (e.querySelector('a[href^="tel"]') || { getAttribute() {} }).getAttribute('href'), tour: (e.querySelector('.tour') || { dataset: {} }).dataset.film || '' })));
  BUSINESS.branches.forEach((b, i) => {
    const r = rows[i] || {}, off = [], hr = HOURS[b.key] && HOURS[b.key][0];
    if (r.key !== b.key || r.name !== T['br_' + b.key] || r.where !== T[`br_${b.key}_addr`] || r.first !== !!b.first) off.push('its name or its address');
    if (hr ? !new RegExp(String((hr[0] / 60) % 12 || 12)).test(r.hours) || !(r.hours.startsWith(T.open_daily.split(' · ')[0]) || r.hours.startsWith(T.closed_daily.split(' · ')[0])) : r.hours !== T.hours_call) off.push('its hours: ' + r.hours);
    if (new URL(r.dir || 'x:').href !== new URL(b.dir).href) off.push('its Directions'); if (r.call !== TEL) off.push('its Call'); if (r.tour !== ({ gardens: 'reel-8', sweifieh: 'reel-4' }[b.key] || '')) off.push('its tour');
    if (off.length) bad(`the branch ${b.key}: ${off.join(', ')}`);
  });
  if (rows.length !== 9) bad(`${rows.length} branches`);
  for (const b of BUSINESS.branches) {
    await ask((k) => scrollTo({ top: MK.land['br-' + k](), behavior: 'instant' }), b.key); await page.waitForTimeout(720);
    const s = await ask((k) => { const li = document.querySelector('.br.on'), e = document.querySelector(`.em[data-em="${k}"]`), w = (e.closest('.win') || document.querySelector('.win')).getBoundingClientRect(), q = e.getBoundingClientRect(), row = document.querySelector('#br-' + k), bar = document.querySelector('.bar').getBoundingClientRect(), foot = bar.height ? bar.top : innerHeight; return { on: li && li.dataset.br, em: e.classList.contains('on'), off: Math.round(Math.hypot(q.left + q.width / 2 - w.left - w.width / 2, q.top + q.height / 2 - w.top - w.height / 2)), low: Array.from(row.querySelectorAll('.do a, .do button')).filter((a) => { const r = a.getBoundingClientRect(); return r.height < 44 || r.bottom > foot; }).length, cut: Array.from(row.querySelectorAll('h3, .wh, .hr, .do')).filter((x) => { const r = x.getBoundingClientRect(); return r.top < 0 || r.left < 0 || r.right > innerWidth; }).length }; }, b.key);
    if (s.on !== b.key || !s.em || s.off > 5 || s.low || s.cut) bad(`the city at ${b.key} ${JSON.stringify(s)}`);
  }
  // The order by distance: only after a press; given, the nearest branch comes first with its straight-line distance; refused, the page says so and every branch stays.
  await ctx.grantPermissions(['geolocation'], { origin: new URL(own).origin }); await ctx.setGeolocation({ latitude: 31.8775, longitude: 35.83, accuracy: 30 });
  const nearTo = async () => { await ask(() => document.querySelector('.near').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(600); await press('.near button'); await page.waitForTimeout(900); };
  await nearTo(); const n1 = await ask(() => ({ order: Array.from(document.querySelectorAll('.br')).map((e) => e.dataset.br), far: Array.from(document.querySelectorAll('.far')).map((e) => (e.hidden ? null : parseFloat(e.textContent.replace(/[^\d.]/g, '')))), say: document.querySelector('.near p').textContent, me: !document.querySelector('.me') || !document.querySelector('.me').hidden }));
  await nearTo(); const n2 = await ask(() => ({ order: Array.from(document.querySelectorAll('.br')).map((e) => e.dataset.br).join(), far: Array.from(document.querySelectorAll('.far')).filter((e) => !e.hidden).length }));
  await ctx.clearPermissions(); await nearTo(); const n3 = await ask(() => ({ say: document.querySelector('.near p').textContent, n: document.querySelectorAll('.br').length }));
  if (n1.order[8] !== 'aqaba' || n1.far.some((x, i) => x === null || (i && x < n1.far[i - 1])) || n1.say !== T.near_done || !n1.me || n2.order !== BUSINESS.branches.map((b) => b.key).join() || n2.far || n3.say !== T.near_no || n3.n !== 9) bad(`the order by distance ${JSON.stringify({ n1, n2, n3 })}`);
  await ask(() => document.querySelector('#br-gardens .tour').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(700); await press('#br-gardens .tour'); await page.waitForTimeout(900); const tour = await film(); await close(); if (!tour.open || tour.src !== 'reel-8.mp4' || tour.name !== T.tour_gardens_a || tour.link) bad(`the tour of a branch ${JSON.stringify(tour)}`);

  // ----- the round table: eight dishes with their names and the menu's prices; a button, a finger and a press on a dish turn it; the front one leads to its place on the menu -----
  await ask(() => scrollTo({ top: MK.land.menu(), behavior: 'instant' })); await page.waitForTimeout(1000);
  const front = () => ask(() => { const li = document.querySelector('.eight li.front'), t = li.querySelector('.told').getBoundingClientRect(), bar = document.querySelector('.bar').getBoundingClientRect(), foot = bar.height ? bar.top : innerHeight, h = document.querySelector('#h-menu').getBoundingClientRect(), im = li.querySelector('img').getBoundingClientRect(); return { id: +li.querySelector('a').hash.slice(3), jd: parseFloat(li.querySelector('bdi').textContent), name: li.querySelector('b').textContent.trim(), seen: t.top > 0 && t.bottom <= foot + 1 && t.left >= 0 && t.right <= innerWidth, title: h.top >= 0 && h.bottom <= foot, mid: Math.round(Math.abs(im.left + im.width / 2 - innerWidth / 2)), open: +getComputedStyle(document.querySelector('.menu .page')).opacity }; });
  const way = []; for (let i = 0; i < 8; i++) { const f = await front(), d = DISHES.find((x) => x.id === f.id); way.push(f.id); if (!d || d.price !== f.jd || !f.name || !f.seen || !f.title || f.mid > 4 || f.open < 1) bad(`the dish in front ${JSON.stringify(f)}`); await press('.eight .turns [data-by="1"]'); await page.waitForTimeout(720); }
  if (new Set(way).size !== 8 || (await front()).id !== way[0]) bad(`the round table goes ${way.join()}`);
  await swipe('.eight'); const f1 = (await front()).id; await swipe('.eight', true); const f2 = (await front()).id; if (f1 !== way[1] || f2 !== way[0]) bad(`a swipe turns the table from ${way[0]} to ${f1} and back to ${f2}`);
  const list = await ask(() => Array.from(document.querySelectorAll('.carte .part a')).map((a) => a.textContent.trim() + ' ' + a.hash).join('|')); if (list !== MENU.map((s) => `${s[l]} #${s.key}`).join('|')) bad(`the sections in the sentence ${list}`);

  // ----- the reels: one plays at a time, without sound; the ring's buttons, a finger and the stop; the middle one opens large, with its own page on Instagram -----
  await go((await top('.reels')) + H * .8, 1200);
  const reel = () => ask(() => { const m = document.querySelector('.ring li.mid button'), v = Array.from(document.querySelectorAll('.ring video')), on = v.filter((x) => !x.paused); return { mid: m.dataset.film, code: m.dataset.code, cap: document.querySelector('.reels .cap').textContent, on: on.length, own: on.every((x) => m.contains(x)), muted: v.every((x) => x.muted), t: on[0] ? on[0].currentTime : 0, open: !document.querySelector('.open video').paused }; });
  await page.waitForFunction(() => { const v = document.querySelector('.ring li.mid video'); return v && !v.paused && v.currentTime > .1; }, null, { timeout: 7000 }).catch(() => {});
  const r1 = await reel(); await press('.reels .turns [data-by="1"]'); await page.waitForTimeout(1500); const r2 = await reel(); await swipe('.ring'); const r3 = await reel(); await press('.reels .hold'); await page.waitForTimeout(500); const r4 = await reel(); await press('.reels .hold'); await page.waitForTimeout(700); const r5 = await reel();
  const order = WATCH.concat(REELS.map((x) => x.file).filter((f) => !WATCH.includes(f)));
  if (r1.mid !== order[0] || r1.on !== 1 || !r1.own || !r1.muted || r1.open || r2.mid !== order[1] || r2.on !== 1 || !r2.own || r3.mid !== order[2] || r4.on || r5.on !== 1 || r3.cap !== REELS.find((x) => x.file === order[2])[l]) bad(`the reels ${JSON.stringify({ r1, r2, r3, r4: r4.on, r5: r5.on })}`);
  await press(page.locator('.ring li.mid button')); await page.waitForTimeout(1000); const big = await film(); await close(); if (!big.open || big.src !== order[2] + '.mp4' || big.muted || big.others || big.link !== `https://www.instagram.com/reel/${REELS.find((x) => x.file === order[2]).code}/`) bad(`a reel large ${JSON.stringify(big)}`);

  // ----- the guests: word for word, with their name, where they wrote it and the branch; one at a time, and they stand still when asked -----
  const said = await ask(() => Array.from(document.querySelectorAll('.says blockquote, .voices blockquote')).map((q) => ({ t: q.querySelector('p').textContent, by: q.nextElementSibling.textContent.replace(/\s+/g, ' ').trim(), lang: q.lang })));
  if (said.length !== REVIEWS.length || said.some((s, i) => s.t !== REVIEWS[i].text || s.lang !== REVIEWS[i].lang || s.by !== `${REVIEWS[i].name} ${REVIEWS[i].source} · ${T['br_' + REVIEWS[i].branch]}`)) bad(`the reviews ${JSON.stringify(said)}`);
  await ask(() => document.querySelector('.voices').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(700); await press('.guests .hold'); const seen = new Set();
  for (let i = 0; i < REVIEWS.length - 1; i++) { const v = await ask(() => { const f = Array.from(document.querySelectorAll('.voices figure')).filter((x) => x.className === 'on'), r = f[0].getBoundingClientRect(), b = document.querySelector('.voices').getBoundingClientRect(), t = document.querySelector('.guests .turns').getBoundingClientRect(); return { n: f.length, by: f[0].querySelector('b').textContent, cut: r.bottom > t.top + 1 || r.left < -1 || r.right > innerWidth + 1 || r.top < b.top - 1 }; }); seen.add(v.by); if (v.n !== 1 || v.cut) bad(`a voice ${JSON.stringify(v)}`); await press('.guests .turns [data-by="1"]'); await page.waitForTimeout(1050); }
  const held = await ask(async () => { const who = () => document.querySelector('.voices .on b').textContent, a = who(); await new Promise((r) => setTimeout(r, 600)); return { same: who() === a, pressed: document.querySelector('.guests .hold').getAttribute('aria-pressed'), rated: Array.from(document.querySelectorAll('.rated li')).map((x) => x.textContent) }; });
  const digits = (s) => s.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660).replace('٫', '.').replace('٬', ',');
  if (seen.size !== REVIEWS.length - 1 || !held.same || held.pressed !== 'true' || held.rated.length !== 2 || RATED.branches.some((r, i) => !digits(held.rated[i]).includes(r.stars.toFixed(1)) || !held.rated[i].includes(T['br_' + r.key]) || !digits(held.rated[i]).includes(r.about.toLocaleString('en-US')))) bad(`the guests ${JSON.stringify({ seen: [...seen], held })}`);

  // ----- the telephone: the number stands whole and lit beside it, and dials -----
  await ask(() => scrollTo({ top: MK.land.contact(), behavior: 'instant' })); await page.waitForTimeout(1000);
  const ct = await ask(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(), n = document.querySelector('.ct .no'), p = r('.contact .phone'), b = r('.bar'), foot = b.height ? b.top : innerHeight, hit = (a, b) => { const cx = b.left + b.width / 2, cy = b.top + b.height / 2; return Math.hypot(Math.max(a.l - cx, 0, cx - a.r), Math.max(a.t - cy, 0, cy - a.b)) < b.width / 2 - 2; }, txt = (q) => __ink(document.querySelector(q)); return { n: n.textContent.replace(/\s+/g, ' ').trim(), to: n.getAttribute('href'), lit: Array.from(n.querySelectorAll('i')).every((i) => +getComputedStyle(i).opacity > .98), sides: n.getBoundingClientRect().left >= 0 && n.getBoundingClientRect().right <= innerWidth, one: Math.round(r('.ct .no bdi').height) < parseFloat(getComputedStyle(n).fontSize) * 1.9, over: txt('.ct h2').concat(txt('.ct .no')).filter((x) => hit(x, p)).length, call: r('.ct .btn').bottom <= foot, said: document.querySelector('#h-ct').textContent.trim() }; });
  if (ct.n !== NUMBER || ct.to !== TEL || !ct.lit || !ct.sides || !ct.one || ct.over || !ct.call || ct.said !== T.ct_line) bad(`the telephone ${JSON.stringify(ct)}`);

  // ----- the franchise: the words, three figures, five reasons, and the form that opens and closes (its answers: tools/shoot-form.cjs) -----
  const fr = await ask(() => ({ facts: Array.from(document.querySelectorAll('.facts dd')).map((x) => x.textContent.trim()).join('|'), keys: Array.from(document.querySelectorAll('.facts dt')).map((x) => x.textContent.trim()).join('|'), why: document.querySelectorAll('.why li').length }));
  if (fr.facts !== [1, 2, 3].map((n) => T['fact_' + n]).join('|') || fr.keys !== [1, 2, 3].map((n) => T[`fact_${n}_k`]).join('|') || fr.why !== 5) bad(`the franchise ${JSON.stringify(fr)}`);
  await ask(() => document.querySelector('[data-form]').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500); await press('[data-form]'); await page.waitForTimeout(800); const form = await ask(() => ({ open: document.querySelector('#ask').open, in: document.querySelector('#ask').contains(document.activeElement), over: document.querySelector('#ask').scrollWidth - innerWidth })); await close(); const after = await ask(() => ({ open: document.querySelector('#ask').open, back: document.activeElement.hasAttribute('data-form') }));
  if (!form.open || !form.in || form.over > 0 || after.open || !after.back) bad(`the form's window ${JSON.stringify({ form, after })}`);

  // ----- the end: the logo whole, one closing line, the three accounts a thumb tall, the note that this is a preview; no map and no branch -----
  await go(1e7, 1100);
  const end = await ask(() => { const f = document.querySelector('.foot'), a = Array.from(f.querySelectorAll('.links a')), s = f.querySelector('.sign img').getBoundingClientRect(), bar = document.querySelector('.bar').getBoundingClientRect(), foot = bar.height ? bar.top : innerHeight, rs = Array.from(f.querySelectorAll('.fin p')).map((x) => x.getBoundingClientRect()); return { line: f.querySelector('.big').textContent.trim(), follow: a.map((x) => x.href).join(), low: a.filter((x) => x.getBoundingClientRect().height < 44).length, words: f.textContent, logo: s.top >= -1 && s.bottom <= rs[0].top + 2 && s.width > 100, seen: rs.every((r) => r.top >= 0 && r.bottom <= foot + 1), shut: getComputedStyle(f.querySelector('.shut')).visibility, maps: f.querySelectorAll('iframe').length }; });
  if (end.line !== T.ft_line || end.follow !== [BUSINESS.instagram, BUSINESS.facebook, BUSINESS.youtube].join() || end.low || !end.words.includes(T.ft_preview) || !end.words.includes(T.ft_since) || !end.logo || !end.seen || end.shut !== 'hidden' || end.maps) bad(`the end ${JSON.stringify({ ...end, words: 0 })}`);

  // ----- the six names: each lands on its chapter, with the chapter's title in sight and nothing over it, from above and from below; a link to the open page never loads it again -----
  await ask(() => { window.__same = 1; });
  const ids = ['story', 'branches', 'menu', 'contact', 'franchise'], heads = { story: '#h-story', branches: '#h-loc', menu: '#h-menu', contact: '#h-ct', franchise: '#h-fr' };
  for (const id of [...ids, ...ids.slice().reverse(), 'cover']) {
    if (phone) { await press('.b-list'); await page.waitForTimeout(700); await press(`#sheet nav a[href="#${id}"]`); } else { await ask(() => scrollBy({ top: -60, behavior: 'instant' })); await page.waitForTimeout(450); await press(`.top .names .side a[href="#${id}"]`); }
    await page.waitForTimeout(1350);
    const s = await ask(({ id, q }) => { const h = q && document.querySelector(q).getBoundingClientRect(), t = document.querySelector('.top'), tb = t.getBoundingClientRect(), bar = document.querySelector('.bar').getBoundingClientRect(), foot = bar.height ? bar.top : innerHeight, solid = getComputedStyle(t).backgroundColor !== 'rgba(0, 0, 0, 0)' && tb.bottom > 1; return { same: window.__same, y: Math.round(scrollY), want: id === 'cover' ? 0 : MK.land[id] ? Math.round(MK.land[id]()) : null, hash: location.hash, focus: document.activeElement.id, title: !h || (h.top >= (solid ? tb.bottom - 2 : 0) && h.bottom <= foot + 1), sheet: document.querySelector('#sheet').open, h: h && [Math.round(h.top), Math.round(h.bottom), solid, Math.round(tb.bottom)] }; }, { id, q: heads[id] });
    if (!s.same || (s.want !== null && Math.abs(s.y - s.want) > 2) || s.hash !== '#' + id || s.focus !== id || !s.title || s.sheet) bad(`the name of ${id} ${JSON.stringify(s)}`);
  }
  for (const q of phone ? ['.bar .b-menu', '.bar .b-near', '.top .crest'] : ['.top .crest', '.open .go a[href="#branches"]']) { if (q.startsWith('.top') || q.startsWith('.open')) await go(0, 500); await press(q); await page.waitForTimeout(900); if (!(await ask(() => window.__same))) bad(`a press on ${q} loads the page again`); }

  // ----- the other language opens at the same chapter -----
  await ask(() => scrollTo({ top: MK.land.menu() + 40, behavior: 'instant' })); await page.waitForTimeout(700);
  if (phone) { await press('.b-list'); await page.waitForTimeout(700); await press('#sheet .lang'); } else { await ask(() => scrollBy({ top: -30, behavior: 'instant' })); await page.waitForTimeout(450); await press('.top .lang'); }
  await page.waitForTimeout(1900); const other = await ask(() => ({ lang: document.documentElement.lang, hash: location.hash, off: Math.round(Math.abs(scrollY - MK.land.menu())), kept: localStorage.getItem('mankal-lang') }));
  if (other.lang === l || other.hash !== '#menu' || other.off > 2 || other.kept !== other.lang) bad(`the other language ${JSON.stringify(other)}`);
  await ask((v) => localStorage.setItem('mankal-lang', v), l); await page.goto(own, { waitUntil: 'load' }); await page.waitForTimeout(900);

  // ----- from page to page: the new page opens as a circle out of the name that was pressed and arrives whole, at its place; the way back too. The way out is walked on a machine slowed
  // down four times: on a fast one the page is built before it is shown, and a fault in the waiting for it would not be seen. -----
  await page.addInitScript(() => addEventListener('pagereveal', (e) => { const v = e.viewTransition, L = window.__came = { by: !!v }; if (v) v.ready.then(() => { L.round = document.getAnimations().some((a) => /view-transition/.test((a.effect && a.effect.pseudoElement) || '')); }, (x) => { L.round = String(x); }); if (v) v.finished.then(() => setTimeout(() => { L.left = (document.documentElement.className.match(/closing|held/g) || []).join(' '); }, 60)); }));
  const come = async (f) => { await Promise.all([page.waitForEvent('framenavigated', (x) => x === page.mainFrame()), f()]); await page.waitForFunction(() => window.__came && window.__came.left !== undefined, null, { timeout: 9000 }).catch(() => {}); await page.waitForTimeout(800); return ask(() => ({ ...window.__came, at: location.pathname, dishes: document.querySelectorAll('.it').length, y: Math.round(scrollY), want: location.hash && MK.land[location.hash.slice(1)] ? Math.round(MK.land[location.hash.slice(1)]()) : null })); };
  await ask(() => scrollTo({ top: MK.land.menu(), behavior: 'instant' })); await page.waitForTimeout(900); const y0 = await ask(() => Math.round(scrollY));
  const cpu = await ctx.newCDPSession(page), slow = (rate) => cpu.send('Emulation.setCPUThrottlingRate', { rate }), menuAt = new URL('menu', here).pathname, homeAt = new URL(here).pathname;
  const back = () => come(() => page.goBack({ waitUntil: 'commit' })), name = phone ? '.bar .b-near' : '.top .names .side a[href$="#branches"]', all = [], off = [];
  const step = (what, v, at, y, y2) => { all.push(v); if (!v.by || v.round !== true || v.left !== '' || v.at !== at || Math.abs(v.y - y) > y2) off.push(what); };
  let v = await come(() => press('.eight li.front a')); step('to a dish', v, menuAt, v.want, 2); if (v.dishes !== DISHES.length) off.push(`${v.dishes} dishes`);
  // The menu left deep in its list: by the way home that stands beside the names of a laptop, by the bar of a phone; the way back finds the same dish. (The mouse goes there itself: the
  // tool's own click would first scroll the page to a thing that sticks to the window's edge.)
  const home = async () => { const b = await page.locator('.secrow .crest').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  const y1 = await ask(() => Math.round(scrollY)); await slow(4); v = await come(() => (phone ? press(name) : home())); step('out of the list', v, homeAt, phone ? v.want : 0, 2); await slow(1); step('back to the list', await back(), menuAt, y1, 4);
  // And left from its head, by a name of the row at the top.
  if (!phone) { await go(0); await slow(4); v = await come(() => press(name)); step('to a chapter', v, homeAt, v.want, 2); await slow(1); step('back to the head', await back(), menuAt, 0, 4); }
  step('back home', await back(), homeAt, y0, 4);
  if (off.length) bad(`the move from page to page: ${off.join(', ')} ${JSON.stringify({ y0, y1, all })}`);
}

// ----- the menu -----
async function menu({ page, ctx, l, T, phone, bad, press, go, top, ask, swipe, own, here, vp }) {
  const other = l === 'ar' ? 'en' : 'ar', close = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(700); };
  // Every dish of every section, in the shop's order, with its name, its words and its price, and nothing that is not on the menu.
  const got = await ask(() => Array.from(document.querySelectorAll('.sec')).map((s) => ({ key: s.id, name: s.querySelector('h2').textContent.trim(), its: Array.from(s.querySelectorAll('.it')).map((e) => ({ id: +e.id.slice(2), name: e.querySelector('h3').textContent.trim(), jd: e.querySelector('.jd').textContent.replace(/\s+/g, ' ').trim(), ds: e.querySelector('.ds') ? e.querySelector('.ds').textContent.trim() : '', hot: !!e.querySelector('.hot') })) })));
  MENU.forEach((s, i) => { const g = got[i] || { its: [] }; if (g.key !== s.key || g.name !== s[l] || g.its.length !== s.items.length) { bad(`the section ${s.key} ${JSON.stringify(g)}`); return; } s.items.forEach((d, k) => { const x = g.its[k], say = [d.label ? d.label[l] : '', d['d' + l] || ''].filter(Boolean).join(' · '); if (x.id !== d.id || x.name !== d[l] || x.jd !== `${d.price.toFixed(2)} ${T.jd}` || x.ds !== say || x.hot !== !!d.spicy) bad(`the dish ${d.id} ${JSON.stringify(x)}`); }); });
  if (got.length !== MENU.length) bad(`${got.length} sections`);
  // The names of the sections lead to them, and the ember stands under the one that is read; on the round table lies the dish that is being read.
  for (const s of MENU) {
    await press(`.secrow nav a[href="#${s.key}"]`); await page.waitForTimeout(1500);
    const x = await ask((id) => { const h = document.querySelector('#s-' + id).getBoundingClientRect(), it = document.querySelector('.it.on'), a = document.querySelector('.secrow a[aria-current]'), sp = document.querySelector('.spark').getBoundingClientRect(), ar = a && a.getBoundingClientRect(), b = document.querySelector('.bar').getBoundingClientRect(), foot = b.height ? b.top : innerHeight, desk = document.querySelector('.desk'), im = Array.from(document.querySelectorAll('.plate img')).map((i) => i.currentSrc.split('/').pop().replace(/-(480|960)\..*$/, '')); const of = it && (it.dataset.pic || it.dataset.laid || ''); return { title: matchMedia('(min-width:900px)').matches && !of ? document.querySelector('.round .word').textContent.trim() === document.querySelector('#s-' + id).textContent.trim() : h.bottom > 0 && h.top < foot && h.height > 10, on: it && it.closest('.sec').id, now: a && a.hash, ember: ar ? Math.round(Math.abs(sp.left + sp.width / 2 - ar.left - ar.width / 2)) : -1, plate: of ? of.split(' ').every((n) => im.includes(n)) : document.querySelector('.round .word').textContent.length > 1, y: Math.round(scrollY), want: Math.round(MK.land[id]()) }; }, s.key);
    if (!x.title || x.on !== s.key || x.now !== '#' + s.key || x.ember > 3 || !x.plate || Math.abs(x.y - x.want) > 2) bad(`the section's name ${s.key} ${JSON.stringify(x)}`);
  }
  // The search forgives how a word is written, in both languages at once, counts what it found, and says so when it finds nothing.
  const find = async (w) => { await page.fill('#q', w); await page.waitForTimeout(450); return ask(() => ({ ids: Array.from(document.querySelectorAll('.it')).filter((e) => e.getClientRects().length).map((e) => +e.id.slice(2)), say: document.querySelector('.find [role="status"]').textContent.trim(), none: !document.querySelector('.none').hidden })); };
  await go(0); await press('.b-find'); await page.waitForTimeout(700); if (!(await ask(() => document.activeElement.id === 'q'))) bad('the search does not take the cursor');
  const has = (id) => (r) => r.ids.includes(id), water = DISHES.find((d) => /water/i.test(d.en)), only = (r) => r.ids.length === 1 && r.ids[0] === water.id;
  for (const [w, ok] of [['garlc', has(23359396)], ['مثومه', has(23359396)], ['tikka', (r) => r.ids.length > 3], ['تكا', (r) => r.ids.length > 3], ['biriani', has(23359360)], ['water', only], ['مي', (r) => r.ids.includes(water.id)], ['قهوة', (r) => r.none && !r.ids.length], ['coffee', (r) => r.none && !r.ids.length]]) { const r = await find(w); if (!ok(r) || (!r.none && !r.say)) bad(`the search for "${w}" ${JSON.stringify(r)}`); }
  await page.fill('#q', ''); await page.waitForTimeout(300); await close(); if ((await ask(() => Array.from(document.querySelectorAll('.it')).filter((e) => e.getClientRects().length).length)) !== DISHES.length) bad('after the search not every dish is back');
  // One dish large: every one that has a picture opens with its whole photograph, its name and its price; a finger, the buttons and the arrow keys bring the next.
  const pics = DISHES.filter((d) => DISH_PHOTOS[d.id] || LAID[d.id]), names = pics.map((d) => d[l]);
  await ask(() => document.querySelector('#d-23359335 .see').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500); await press('#d-23359335 .see'); await page.waitForTimeout(950);
  const at0 = names.indexOf(DISHES.find((d) => d.id === 23359335)[l]), g0 = await ask(large); await swipe('#look .strip'); const g1 = await ask(large); await press('#look .turns [data-by="-1"]'); await page.waitForTimeout(700); const g2 = await ask(large);
  if (g0.name !== names[at0] || g1.name !== names[at0 + 1] || g2.name !== names[at0] || g0.off.length) bad(`a dish large ${JSON.stringify({ g0, g1, g2 })}`);
  await close(); if (await ask(() => document.querySelector('#look').open || !document.activeElement.closest('#d-23359335'))) bad('the large picture does not close back onto its dish');
  await ask((id) => document.querySelector(`#d-${id} .see`).click(), pics[0].id); await page.waitForTimeout(800); const seen = [];
  for (let i = 0; i < pics.length; i++) { const g = await ask(large); seen.push(g.name); if (g.off.length) bad(`${g.name} large: ${g.off.join(', ')}`); if (i < pics.length - 1) { await page.keyboard.press(l === 'ar' ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(120); await page.waitForFunction(() => !document.querySelector('#look').glide, null, { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(60); } }
  if (seen.join('|') !== names.join('|')) bad(`the dishes one after the other: ${seen.length} seen, ${names.length} with a picture`); await close();
  // The other language opens at the same dish.
  await ask(() => scrollTo({ top: MK.land['d-23359396'](), behavior: 'instant' })); await page.waitForTimeout(900); await go((await ask(() => scrollY)) - 1, 400); const dish = await ask(() => document.querySelector('.it.on').id);
  if (phone) { await press('.b-list'); await page.waitForTimeout(700); await press('#sheet .lang'); } else { await ask(() => document.querySelector('.top .lang').click()); }
  await page.waitForTimeout(1800); const o = await ask(() => ({ lang: document.documentElement.lang, on: document.querySelector('.it.on').id, off: Math.round(Math.abs(scrollY - MK.land[location.hash.slice(1)]())) })); if (o.lang !== other || o.on !== dish || o.off > 2) bad(`the other language at ${dish} ${JSON.stringify(o)}`);
  await ask((v) => localStorage.setItem('mankal-lang', v), l); await page.goto(own, { waitUntil: 'load' }); await page.waitForTimeout(700);
}

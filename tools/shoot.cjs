// Screenshots and checks for the whole site: the home page, the menu, the page for an address that does not exist, the forwards of the old addresses, and the files behind them.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// It meets the site at the addresses the host gives it ("/", "/menu", "/ar/"; tools/pages.cjs answers the way Cloudflare Pages does) and blocks every outside request.
// Once, on the files: the stylesheets' braces, one version number for every file, the pages up to date (tools/write.cjs), the forwards of _redirects (each ends on a page and a chapter that
// exist, and the question page /ask/ is caught by none), the sitemap, the three noindex marks of the preview, the picture a shared link shows, the nine branches' own listings, and the
// weight of the films.
// Then for every page, phone (375) and laptop (1280), English and Arabic: console errors, files that are missing, sideways overflow, empty or broken words, words of the other language,
// broken pictures and dead links, noindex, the phone number, that a Call is in sight and dials at once, that nothing takes an order, that nothing is kept on the device; then it presses
// what can be pressed:
//   the home page, chapter by chapter: the opening (its words, the two ways on, the film that stops at a press and starts again when a phone stops it, the 9 or the ٥ it closes into), the
//   story (word for word; the match, the fire that comes along and stays), the song, the family table, the plate of the signature that turns, the two strips that go along by themselves,
//   the printed card with all its dishes, the four plates, the nine branches (every fact, by name and by the map), the order by distance (position given and refused), the telephone, the
//   franchise, the end; the six names, each of which lands on its chapter with its title in sight; the language changed at a chapter and at a branch; the way to the menu and back, on a
//   slow machine too;
//   the menu: every dish with its words and its price, the section names, the photographs that walk along with the reading, the search (which forgives spelling, in both languages), a dish
//   large, the next one after it, the language changed at a dish, an address that names a dish;
//   low windows and small phones; the page with movement turned off and without scripts; Arabic readers and Arabic addresses; that every picture in sight is drawn after each jump, and that
//   no word in the window is ever see-through.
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
  for (const f of ['index.html', 'ar/index.html']) for (const id of ['cover', 'story', 'charcoal', 'watch', 'menu', 'branches', 'guests', 'contact', 'franchise', ...BUSINESS.branches.map((b) => 'br-' + b.key)]) if (!text(f).includes(`id="${id}"`)) bad(`${f}: the place #${id} is gone`);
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
  const films = [...new Set(ALL.flatMap((f) => Array.from(text(f).matchAll(/data-film="([\w-]+)"/g)).map((m) => m[1])))].flatMap((n) => (/^reel/.test(n) ? [n] : ['av1', 'hevc', 'h264'].map((k) => `${n}-${k}`))).concat(['tall-720-av1', 'tall-720-hevc', 'tall-720-h264', 'wide-720-av1', 'wide-720-hevc', 'wide-720-h264', 'wide-1080-av1', 'wide-1080-hevc'].map((k) => 'cover-' + k), 'coal-fire', 'coal-fire-sm');
  if (films.length < 23) bad(`only these films were found: ${films.join(' ')}`);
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
        const named = (e) => (e.getAttribute('aria-label') || e.textContent).trim(), face = (f) => f.split(',')[0].replace(/["']/g, '').trim(), keys = (s) => { try { return Object.keys(s); } catch (e) { return []; } };
        const other = l === 'ar' ? /[A-Za-z]{2,}/ : /[\u0600-\u06FF]{2,}/, walk = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), strange = []; let n;
        while ((n = walk.nextNode())) { const e = n.parentElement; if (other.test(n.data) && !e.closest('script,style,noscript,bdi,.trap') && e.closest('[lang]').lang === l) strange.push(n.data.trim().slice(0, 40)); }
        return {
          lang: html.lang, dir: html.dir, title: d.title, noindex: /noindex/.test((d.querySelector('meta[name="robots"]') || {}).content || ''),
          over: Math.max(html.scrollWidth, innerWidth) - W,
          junk: every('body, [aria-label], [data-name]').map((e) => (e === d.body ? e.innerText : (e.getAttribute('aria-label') || '') + ' ' + (e.dataset.name || ''))).join(' ').match(/undefined|\bNaN\b|\[object|\{[a-z]+\}/g) || [],
          empty: every('h1,h2,h3,p,li,dt,dd,button,a,label,blockquote,figcaption').filter((e) => shown(e) && !named(e) && !e.matches('[role="status"]') && !e.closest('[aria-hidden="true"],[role="presentation"]') && !e.querySelector('[aria-label], img[alt]:not([alt=""])')).map((e) => e.tagName + '.' + e.className),
          tels: hrefs.filter((h) => /^tel:/.test(h) && h !== TEL), telCount: hrefs.filter((h) => h === TEL).length,
          shopLinks: hrefs.filter((h) => /makane|talabat|careem|\/products\/|almankal\.com/i.test(h)),
          shopWords: d.body.innerText.match(/\b(basket|checkout|add to|order (online|now|again)|delivery|pickup|cart)\b|السلة|سلة|الدفع|توصيل|استلام|أضف|اطلب الآن|اطلب أونلاين/gi) || [],
          stored: keys(localStorage).filter((k) => k !== 'mankal-lang').concat(keys(sessionStorage).filter((k) => k !== 'mankal-page')), cookies: d.cookie,
          local: Array.from(new Set(hrefs.filter((h) => !/^(https?:|tel:|mailto:)/.test(h)).map((h) => new URL(h, location.href).href))),
          h1: every('h1').length, strange, lit: every('.years .lit').length,
          // Whatever is written large is written in the brand's own fat letters, in the windows that open too.
          plain: every('body *').filter((e) => { const s = getComputedStyle(e); return parseFloat(s.fontSize) >= 26 && Array.from(e.childNodes).some((c) => c.nodeType === 3 && c.data.trim()) && (face(s.fontFamily) !== face(getComputedStyle(html).getPropertyValue('--title')) || +s.fontWeight < (l === 'ar' ? 800 : 400)); }).map((e) => e.textContent.trim().slice(0, 40)),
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
      if (facts.lit) bad('the grill burns before the reader is there');
      if (facts.plain.length) bad(`large words that are not in the brand's letters: ${facts.plain.join(' | ')}`);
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
      const frame = () => ask(() => { const shown = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', r = (q) => document.querySelector(q).getBoundingClientRect(), b = r('.bar'), names = (q) => Array.from(document.querySelectorAll(q)).map((a) => a.textContent.trim()).join('|'), c = r('.top .crest'); return { row: names('.top .side a'), rowShown: shown(document.querySelector('.top .side a')), list: names('#sheet nav a'), crest: c.width > 40 && c.left >= 0 && c.right <= innerWidth, lang: shown(document.querySelector('.top .lang')), number: shown(document.querySelector('.top .num')), bar: shown(document.querySelector('.bar')) ? Math.round(innerHeight - b.bottom) : null, low: Array.from(document.querySelectorAll('.bar a, .top a, .top button')).filter((e) => shown(e) && e.getBoundingClientRect().height < 44).length }; });
      // On a phone's home page the bar steps aside while the opening shows its own two buttons; until it is back the telephone stands in the sign. So a call is always one press away, and never twice.
      const f0 = await frame(), open = phone && p === 'home'; if (f0.row !== NAV || f0.list !== NAV || f0.rowShown === phone || !f0.crest || !f0.lang || f0.low || (phone ? (open ? f0.bar !== null : f0.bar !== 0) : f0.bar !== null) || f0.number !== (phone ? open : true)) bad(`the frame ${JSON.stringify(f0)}`);
      if (open) { await go(vp.height, 900); const f1 = await frame(); if (f1.bar !== 0 || f1.number || f1.low) bad(`the frame on the way down ${JSON.stringify(f1)}`); await go(0, 700); }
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
          const ink = (e) => { const box = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 }; __ink(e).forEach((q) => { box.l = Math.min(box.l, q.l); box.r = Math.max(box.r, q.r); box.t = Math.min(box.t, q.t); box.b = Math.max(box.b, q.b); }); return box.r < box.l ? null : box; };
          const parts = Array.from(document.querySelectorAll('.top .side a, .top .num, .top .b-list, .top .crest, .top .lang, .bar a, .open .two a, .open .b-film, .open .lead, .open h1>span, .lost .n404, .lost h1, .lost a')).filter(shown).map((e) => { const q = e.getBoundingClientRect(), i = e.matches('a,button') ? null : ink(e); return { e, n: (e.textContent.trim() || e.getAttribute('aria-label') || e.className).slice(0, 22), l: q.left, r: q.right, t: q.top, b: q.bottom, ...i, say: !!e.closest('h1'), flows: !!e.closest('.lost') }; });
          const last = parts.filter((x) => x.flows).pop(); if (last && innerHeight >= 640 && last.b > foot - 6) off.push(`${last.n} lies under the foot of the window`);
          parts.forEach((x, i) => {
            if (x.l < -1 || x.r > innerWidth + 1) off.push(`${x.n} leaves the window by its side`);
            if (x.e.closest('.open') && x.b > foot + 1) off.push(`${x.n} lies under the foot of the window`);
            parts.slice(i + 1).forEach((y) => { const under = (a, b) => a.flows && b.e.closest('.bar'); if (!under(x, y) && !under(y, x) && !(x.say && y.say) && !x.e.contains(y.e) && !y.e.contains(x.e) && x.l < y.r - 1 && y.l < x.r - 1 && x.t < y.b - 1 && y.t < x.b - 1) off.push(`${x.n} lies over ${y.n}`); });
          });
          return { n: parts.length, over: document.documentElement.scrollWidth - innerWidth, off };
        });
        if (o.n < 5 || o.over > 0 || o.off.length) bad(`in a window of ${w} x ${h}: ${JSON.stringify(o)}`);
        const lid = await ask(covered); if (lid.length) bad(`in a window of ${w} x ${h} something unseen lies over ${lid.join(', ')}`);
        if (p === 'menu') {
          await ask(() => document.querySelector('#d-23359335 .see').click()); await page.waitForTimeout(700);
          const big = await ask(large); if (big.off.length) bad(`a dish large in a window of ${w} x ${h}: ${big.off.join(', ')}`); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
          { await go(await ask(() => MK.land.sandwiches()), 1100); const m = await ask(row); if (m.length) bad(`deep in the menu in a window of ${w} x ${h}: ${m.join(', ')}`); }
        }
      }
      await page.setViewportSize(vp); await page.waitForTimeout(500);

      // ----- a first visit in jumps of exactly a window, down to the start of a chapter with pictures: Chrome can leave a picture dark that waited just below the window (it did, with decoding="async") -----
      if (p === 'home') for (const some of [['charcoal', 'watch', 'menu', 'branches'], ['guests', 'contact', 'franchise', 'foot']]) await Promise.all(some.map(async (id) => {
        const first = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: locale(l), isMobile: phone, hasTouch: phone }), v = await first.newPage(); await v.goto(own, { waitUntil: 'load' }); await v.waitForTimeout(700);
        const end = await v.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY) - 2, id);
        for (let y = end % vp.height; y <= end; y += vp.height) { await v.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await v.waitForTimeout(350); }
        await v.waitForTimeout(500); const list = await v.evaluate(spots), dark = list.length ? await flat((await v.screenshot({ type: 'jpeg', quality: 80 })).toString('base64'), list) : [];
        if (dark.length) bad(`at the start of #${id} pictures came and were not drawn: ${dark.join(', ')}`); await first.close();
      }));

      // ----- the whole way down, as a visitor sees it: every picture comes, nothing is wider than the window, and the sheet of what was seen -----
      await page.goto(own, { waitUntil: 'load' }); await ask(() => document.fonts.ready); await page.waitForTimeout(700);
      const pics = [], step = vp.height * (p === 'home' ? .5 : .8), lids = new Set(), pale = new Set(); let wide = 0;
      for (let y = 0, n = 0; ; y += step, n++) {
        const end = await ask((v) => { scrollTo({ top: v, behavior: 'instant' }); return document.documentElement.scrollHeight - innerHeight; }, y); await page.waitForTimeout(phone ? 420 : 480);
        wide = Math.max(wide, await ask(() => document.documentElement.scrollWidth - innerWidth)); (await ask(covered)).forEach((x) => lids.add(x)); (await ask(dim)).forEach((x) => pale.add(x)); pics.push((await page.screenshot({ type: 'jpeg', quality: 70 })).toString('base64')); if (y >= end || n > 90) break;
      }
      if (wide > 0) bad(`the page grows ${wide}px wider than the window on the way down`);
      if (lids.size) bad(`something unseen lies over ${[...lids].join(', ')}`);
      if (pale.size) bad(`words that are not fully there on the way down: ${[...pale].join(' | ')}`);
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
      // Without movement every word stands there, but for what a tab, a name or a button brings up; without scripts all of it, and nothing plays by itself.
      const s = await a.evaluate((quiet) => { const away = quiet ? '.pg:not(.on),.plates li:not(.on),.br:not(.on) .det' : '.pick', hid = Array.from(document.querySelectorAll('main h1, main h2, main h3, main h4, main p, main li, main dt, main dd, main blockquote, main figcaption, footer p')).filter((e) => !e.matches('[role="status"],.hid') && !e.closest('[hidden],[aria-hidden="true"],noscript') && !e.closest(away) && !e.querySelector(':scope>[hidden]:only-child') && e.textContent.trim()).filter((e) => { if (!e.getClientRects().length) return true; for (let x = e; x; x = x.parentElement) { const g = getComputedStyle(x); if (g.visibility === 'hidden' || +g.opacity < .98) return true; } return false; }).map((e) => e.textContent.trim().slice(0, 30)); return { hid, over: document.documentElement.scrollWidth - innerWidth, plays: Array.from(document.querySelectorAll('video')).filter((v) => !v.paused).length, moves: quiet ? document.getAnimations().filter((x) => x.playState === 'running' && !(x.effect && x.effect.getTiming().duration < 400)).length : 0 }; }, quiet);
      if (s.hid.length || s.over > 0 || s.plays || s.moves) oops(JSON.stringify(s));
      // And the picture of the opening fills its place, in both directions of reading.
      if (p === 'home') { const f = await a.evaluate(() => { const r = (q) => { const x = document.querySelector(q).getBoundingClientRect(); return [x.left, x.top, x.right, x.bottom].map(Math.round); }, i = document.querySelector('.film .pic img'); return { box: r('.open .box'), pic: r('.film .pic img'), come: i.complete && i.naturalWidth > 0 }; }); if (!f.come || f.pic[0] > f.box[0] || f.pic[1] > f.box[1] || f.pic[2] < f.box[2] || f.pic[3] < f.box[3]) oops(`the picture of the opening ${JSON.stringify(f)}`); }
      if (!quiet) {
        const body = ((await a.textContent('main')) || '').replace(/\s+/g, ' '), T = TEXT[l], want = { home: [T.lead, T.lead_2, T.story_1, T.story_2, T.story_3, T.story_4, T.sig_1_p, T.mn_text, T.loc_text, T.ct_for, T.fr_1, T.fr_2, T.fr_3, T.fr_4, ...[1, 2, 3, 4, 5].map((n) => T['why_' + n]), ...BUSINESS.branches.map((b) => T['br_' + b.key]), ...REVIEWS.map((r) => r.text), ...DISHES.map((d) => d[l])], menu: DISHES.map((d) => d[l]), lost: [T.nf_title] }[p].filter((w) => !body.includes(w.replace(/\s+/g, ' ')));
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
      if (!n.data.trim() || n.parentElement.closest('.hid')) continue; const s = getComputedStyle(n.parentElement), g = document.createRange(); g.selectNodeContents(n); pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const m = pen.measureText(s.textTransform === 'uppercase' ? n.data.toUpperCase() : n.data); for (const q of g.getClientRects()) { if (q.width < 1) continue; const base = q.top + m.fontBoundingBoxAscent; lines.push({ l: q.left, r: q.right, t: base - m.actualBoundingBoxAscent, b: base + m.actualBoundingBoxDescent }); }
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

// ----- words in the window that are not fully there: see-through, or hidden. What a tab, a name or a button brings up is left out while it is away (runs in the page) -----
function dim() {
  const out = new Set(), walk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); let n;
  while ((n = walk.nextNode())) {
    const e = n.parentElement; if (!n.data.trim() || e.closest('script,style,noscript,dialog,[hidden],.hid,.by,[aria-hidden="true"],.pg:not(.on),.plates li:not(.on),.b-ring') || !e.getClientRects().length) continue;
    const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    for (let x = e, o = 1; x; x = x.parentElement) { const s = getComputedStyle(x); o *= +s.opacity; if (o < .98 || s.visibility === 'hidden') { out.add(n.data.trim().slice(0, 30)); break; } }
  }
  return [...out];
}

// ----- the home page, chapter by chapter -----
async function home({ page, ctx, l, T, phone, bad, press, go, top, ask, swipe, own, here, vp }) {
  const close = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(700); };
  const show = async (q, ms = 700) => { await ask((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), q); await page.waitForTimeout(ms); };
  const film = () => ask(() => { const d = document.querySelector('#show'), v = d.querySelector('video'), a = d.querySelector('.cap a'); return { open: d.open, src: (v.currentSrc || v.src).split('/').pop(), muted: v.muted, controls: v.controls, name: d.getAttribute('aria-label'), cap: d.querySelector('.cap b').textContent, link: a.hidden ? '' : a.href, others: Array.from(document.querySelectorAll('video')).filter((x) => x !== v && !x.paused).length }; });
  const quiet = (q) => ask((q) => { const d = document.querySelector('#show'); return { open: d.open, back: !!document.activeElement.closest(q), src: d.querySelector('video').getAttribute('src') }; }, q);
  const shut = (x) => !x.open && x.back && !x.src;
  const plain = (s) => s.replace(/[|\s]/g, '').toLowerCase(), one = (s) => s.replace(/\s+/g, ' ').trim();

  // ----- the opening: the words and the two ways on, all in the first window; the film behind them, which stops and goes on at a press, and starts again when the phone stops it -----
  const o = await ask(() => { const as = Array.from(document.querySelectorAll('.open .two a')), r = (e) => e.getBoundingClientRect(), b = document.querySelector('.b-film'); return { h1: document.querySelector('h1').textContent, lead: document.querySelector('.open .lead').textContent, ways: as.map((a) => (a.pathname === location.pathname ? '' : a.pathname.split('/').pop()) + a.hash).join(), says: as.map((a) => a.textContent).join('|'), out: as.concat(document.querySelector('.open .lead')).filter((e) => r(e).bottom > innerHeight || (e.matches('a') && r(e).height < 44)).length, stop: r(b).width >= 44 && r(b).height >= 44 && r(b).top >= 0 && r(b).bottom <= innerHeight, film: r(document.querySelector('.open .box')).height / innerHeight }; });
  if (plain(o.h1) !== plain(T.hero_lines) || o.lead !== T.lead || o.ways !== 'menu,#branches' || o.says !== `${T.explore_menu}|${T.find_branch}` || o.out || o.film < .3) bad(`the opening ${JSON.stringify(o)}`);
  const plays = () => ask(() => { const v = document.querySelector('.open video'), b = document.querySelector('.b-film'); return { on: v.classList.contains('on') && !v.paused && v.muted && v.src.startsWith('blob:'), t: v.currentTime, off: b.getAttribute('aria-pressed'), say: b.getAttribute('aria-label'), seen: !b.hidden && b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44 }; });
  const runs = await page.waitForFunction(() => { const v = document.querySelector('.open video'); return v.classList.contains('on') && !v.paused && v.muted && v.currentTime > .1 && v.src.startsWith('blob:'); }, null, { timeout: 9000 }).then(() => true, () => false);
  if (!runs) bad('the film of the opening does not start');
  else {
    if (!(await ask(async () => { const v = document.querySelector('.open video'); v.pause(); await new Promise((r) => setTimeout(r, 1200)); return !v.paused; }))) bad('the film of the opening does not start again after a stop');
    await press('.b-film'); await page.waitForTimeout(1200); const p1 = await plays(); await page.waitForTimeout(500); const p2 = await plays(); await press('.b-film'); await page.waitForTimeout(900); const p3 = await plays();
    if (!p1.seen || p1.on || p2.t !== p1.t || p1.off !== 'true' || p1.say !== T.film_play || !p3.on || p3.off !== 'false' || p3.say !== T.film_pause) bad(`the button that stops the film ${JSON.stringify({ p1, p2, p3 })}`);
  }
  // With the page the film closes into the plate that is the 9 of 1985 (the ٥ of ١٩٨٥), exactly, and while that plate is in sight; the ring of the plate never lies over the line above it.
  const ring = () => ask(() => { const a = document.querySelector('.open .lens').getBoundingClientRect(), n = document.querySelector('.nine svg').getBoundingClientRect(), k = n.width / 116, cx = n.left + n.width / 2, cy = n.top + n.width / 2, line = document.querySelector('.open h1>span').firstChild, box = __ink(document.querySelector('.open h1>span'))[0], g = document.createRange(), near = Math.min(...Array.from(line.data, (x, i) => { g.setStart(line, i); g.setEnd(line, i + 1); const q = g.getBoundingClientRect(); return x.trim() ? Math.hypot(Math.max(q.left - cx, 0, cx - q.right), Math.max(box.t - cy, 0, cy - box.b)) : 1e9; })); return { off: Math.round(Math.hypot(a.left + a.width / 2 - n.left - n.width / 2, a.top + a.height / 2 - n.top - n.width / 2) * 10) / 10, big: Math.round((a.width / 2 - 43 * k) * 10) / 10, top: Math.round(n.top - document.querySelector('#top').getBoundingClientRect().bottom), foot: Math.round(innerHeight - n.top - n.width), clear: Math.round(near - n.width / 2) }; });
  let shutAt = 0, g = null; const first = await ring(); for (let y = 40; y < vp.height; y += 30) { await go(y, 60); g = await ring(); if (Math.abs(g.big) < 1.5 && g.off < 1.5) { await page.waitForTimeout(500); g = await ring(); shutAt = y; break; } }
  if (!shutAt || g.off > 1.5 || Math.abs(g.big) > 1.5 || g.top < 0 || g.foot < 0 || first.clear < 0) bad(`the film does not close into the year ${JSON.stringify({ shutAt, g, clear: first.clear })}`);
  await go(0, 600); const again = await ask(() => { const a = document.querySelector('.open .lens').getBoundingClientRect(), b = document.querySelector('.open .box').getBoundingClientRect(); return a.left <= b.left + 1 && a.right >= b.right - 1 && a.width >= Math.hypot(b.width, b.height) - 1; }); if (!again) bad('the film does not open again on the way back up');

  // ----- the story: word for word; a match lights the grill, the fire comes along and goes on burning behind the visitor -----
  const tale = await ask(() => { const t = (q) => Array.from(document.querySelectorAll(q)).map((e) => e.textContent.replace(/\s+/g, ' ').trim()), st = document.querySelector('.story'); return { lead: t('.intro .read')[0], line: t('#h-story')[0], said: t('.story .said'), end: t('.end .t')[0], where: t('.where')[0], cap: t('.s85 .cap span')[0], three: Array.from(st.querySelectorAll('.three a')).map((a) => a.hash).join(), facts: t('.facts dd').join('|'), keys: t('.facts dt').join('|') }; });
  if (tale.lead !== T.lead_2 || tale.line !== one(T.story_title + ' ' + T.story_line.replace(/\|/g, ' ')) || tale.said.join('#') !== [1, 2, 3, 4].map((n) => one(T['story_' + n])).join('#') || tale.end !== one(T.story_end.replace(/\|/g, ' ')) || tale.where !== T.st_where || tale.cap !== T.st_gardens || tale.three !== '#d-23359360,#d-34818923,#d-23359364' || tale.facts !== [1, 2, 3].map((n) => T['fact_' + n]).join('|') || tale.keys !== [1, 2, 3].map((n) => T[`fact_${n}_k`]).join('|') ) bad(`the story ${JSON.stringify(tale)}`);
  await go((await top('.years')) - vp.height * .45, 2600); const f1 = await ask(() => document.querySelectorAll('.years .lit').length);
  await go(await top('#charcoal') - vp.height * .6, 1600); const f2 = await ask(() => [document.querySelectorAll('.years .lit').length, document.querySelectorAll('.years .st,.years .family,.years .end').length]);
  await go(await top('.years'), 700); const f3 = await ask(() => document.querySelectorAll('.years .lit').length); if (!f1 || f1 >= f2[1] || f2[0] !== f2[1] || f3 !== f2[0]) bad(`the fire through the years ${JSON.stringify({ f1, f2, f3 })}`);
  // The song opens on a page of its own, with sound, and nothing else plays meanwhile; the family table fills the width; the picture of the first branch leads to that branch today.
  await show('.tape'); await press('.tape'); await page.waitForTimeout(1600); const song = await film(); await close(); const s0 = await quiet('.tape');
  if (!song.open || !/^wal-shu-zaman-(av1|hevc|h264)\.mp4$/.test(song.src) || song.muted || !song.controls || song.name !== T.song || song.cap !== T.song || !/^https:\/\/www\.youtube\.com\/watch\?v=/.test(song.link) || song.others || !shut(s0)) bad(`the song ${JSON.stringify({ song, s0 })}`);
  await show('.family .view', 900); const table = await ask(async () => { const i = document.querySelector('.family img'), r = document.querySelector('.family .view').getBoundingClientRect(); for (let n = 0; n < 30 && !i.complete; n++) await new Promise((r) => setTimeout(r, 100)); return { come: i.complete && i.naturalWidth > 0 && +i.currentSrc.match(/-(\d+)\.\w+$/)[1] >= Math.min(1920, innerWidth), wide: Math.round(r.width) >= innerWidth - 1, alt: i.alt }; }); if (!table.come || !table.wide || table.alt !== T.pic_table) bad(`the family table ${JSON.stringify(table)}`);
  await show('.s85 .cap .go'); await press('.s85 .cap .go'); await page.waitForTimeout(1500); const back85 = await ask(() => { const r = document.querySelector('#br-gardens').getBoundingClientRect(); return { on: document.querySelector('.br.on').id, seen: r.top > 0 && r.top < innerHeight, hash: location.hash }; }); if (back85.on !== 'br-gardens' || !back85.seen || back85.hash !== '#br-gardens') bad(`from the first picture to the branch ${JSON.stringify(back85)}`);

  // ----- the signature: three points beside the plate, never over it; the plate turns by itself and with the finger; the button leads to the dish -----
  await go(await top('#charcoal') - 60, 500); const angle = () => ask(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector('.dish1 .turn')).transform); return Math.atan2(m.b, m.a) * 180 / Math.PI; }), a0 = await angle(); await page.waitForTimeout(1900);
  const a1 = await angle(), more = (x, y) => Math.abs(((x - y + 540) % 360) - 180); await ask(() => document.querySelector('.dish1').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(400); const a2 = await angle(); await swipe('.dish1'); const a3 = await angle();
  const sig = await ask(() => { const d = document.querySelector('.dish1 .turn').getBoundingClientRect(), t = document.querySelector('.dish1 .turn'), R = t.offsetWidth / 2, cx = d.left + d.width / 2, cy = d.top + d.height / 2, es = Array.from(document.querySelectorAll('.pts h2,.pts h3,.pts p')); return { words: es.map((e) => e.textContent.trim()).join('|'), over: es.flatMap((e) => __ink(e)).filter((q) => Math.hypot(Math.max(q.l - cx, 0, cx - q.r), Math.max(q.t - cy, 0, cy - q.b)) < R - 1).length, to: document.querySelector('.pts .btn').hash }; });
  if (more(a0, a1) < 15 || more(a2, a3) < 8 || sig.over || sig.to !== '#d-23359335' || sig.words !== [T.sig_title, ...[1, 2, 3].flatMap((n) => [T['sig_' + n], T[`sig_${n}_p`]]), T.four_1].join('|')) bad(`the signature ${JSON.stringify({ a0, a1, a2, a3, sig })}`);

  // ----- the strips, the reels and the guests: they go along by themselves, stand still at a press and go on at the next, and follow a finger -----
  const at = (q) => ask((q) => new DOMMatrix(getComputedStyle(document.querySelector(q + ' ul')).transform).e, q);
  const strip = async (q, say) => {
    await show(q, 1400); const x0 = await at(q); await page.waitForTimeout(700); const x1 = await at(q), hold = q.includes('reels') ? '.reels .hold' : '.guests .hold'; await press(hold); await page.mouse.move(2, 2); await page.waitForTimeout(1300);
    const x2 = await at(q); await page.waitForTimeout(600); const x3 = await at(q), b = await ask((h) => { const e = document.querySelector(h); return { off: e.getAttribute('aria-pressed'), say: e.getAttribute('aria-label'), high: e.getBoundingClientRect().height }; }, hold), play = q.includes('reels') ? await reel() : null;
    await swipe(q); const x4 = await at(q); await press(hold); await page.mouse.move(2, 2); await page.waitForTimeout(1500); const x5 = await at(q); await page.waitForTimeout(500); const x6 = await at(q);
    if (Math.abs(x1 - x0) < 3 || Math.abs(x3 - x2) > .5 || b.off !== 'true' || b.say !== T[say] || b.high < 44 || Math.abs(x4 - x3) < 60 || Math.abs(x6 - x5) < 3 || (play && play.on)) bad(`the strip ${q} ${JSON.stringify({ x0, x1, x2, x3, b, x4, x5, x6, play })}`);
  };
  const reel = () => ask(() => { const v = Array.from(document.querySelectorAll('.reels video')), on = v.filter((x) => !x.paused), c = (e) => { const r = e.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - innerWidth / 2); }, lis = Array.from(document.querySelectorAll('.reels li')), mid = lis.slice().sort((a, b) => c(a) - c(b))[0]; return { on: on.length, near: on.every((x) => c(x.closest('li')) <= c(mid) + mid.offsetWidth), muted: v.every((x) => x.muted), t: on[0] ? on[0].currentTime : 0, open: !document.querySelector('.open video').paused }; });
  // What goes along is pressed where it is at that moment: a finger simply lands on it, and for a mouse it stands still first.
  const caught = async (q) => { const mid = () => ask((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, q); let [x, y] = await mid(); if (phone) { await page.touchscreen.tap(x, y); return; } await page.mouse.move(x, y); await page.waitForTimeout(700); [x, y] = await mid(); await page.mouse.click(x, y); };
  const order = WATCH.concat(REELS.map((x) => x.file).filter((f) => !WATCH.includes(f))).map((f) => REELS.find((x) => x.file === f));
  const reels = await ask(() => Array.from(document.querySelectorAll('.reels li:not(.copy)')).map((li) => { const b = li.querySelector('button'); return [b.dataset.film, b.dataset.code, b.dataset.name, li.querySelector('.nm').textContent, b.getAttribute('aria-label')].join('/'); }).join('|')); if (reels !== order.map((x) => [x.file, x.code, x[l], x[l], T.watch_film.replace('{n}', x[l])].join('/')).join('|')) bad(`the reels ${reels}`);
  await show('.reels .strip', 400); await page.waitForFunction(() => Array.from(document.querySelectorAll('.reels video')).some((v) => !v.paused && v.currentTime > .1), null, { timeout: 8000 }).catch(() => {}); const r1 = await reel(); if (r1.on !== 1 || !r1.near || !r1.muted || r1.open) bad(`the reel in the middle ${JSON.stringify(r1)}`);
  await strip('[data-strip=reels]', 'watch_play');
  // A reel large, with its sound and its own page on Instagram.
  const pick = await ask(() => { const e = Array.from(document.querySelectorAll('.reels li button')).filter((b) => { const r = b.getBoundingClientRect(); return r.left > 4 && r.right < innerWidth - 4; })[0]; e.id = 'pick'; return e.dataset.film; }); await caught('#pick'); await page.waitForTimeout(1000); const big = await film(); await close(); const s1 = await quiet('.reels');
  const of = REELS.find((x) => x.file === pick); if (!big.open || big.src !== pick + '.mp4' || big.muted || big.others || big.cap !== of[l] || big.link !== `https://www.instagram.com/reel/${of.code}/` || !shut(s1)) bad(`a reel large ${JSON.stringify({ pick, big, s1 })}`);

  // ----- the printed card: every dish of the menu with its price, each a link to its place; four pages, by their tabs and by a finger; nothing cut, and the last line within the card -----
  const cardAll = await ask(() => Array.from(document.querySelectorAll('#card .ro')).map((a) => `${a.hash.slice(3)} ${a.querySelector('.nm').textContent.trim()} ${a.querySelector('b').textContent}`).sort().join('|')); if (cardAll !== DISHES.map((d) => `${d.id} ${d[l]} ${d.price.toFixed(2)}`).sort().join('|')) bad(`the card ${cardAll.slice(0, 200)}`);
  const head = await ask(() => ({ line: document.querySelector('#h-menu').textContent.replace(/\s+/g, ' ').trim(), text: document.querySelector('.mtop .said').textContent.replace(/\s+/g, ' ').trim(), all: document.querySelector('.mtop .btn').textContent + ' ' + new URL(document.querySelector('.mtop .btn').href).pathname })); if (head.line !== one(T.mn_line.replace(/\|/g, ' ')) || head.text !== one(T.mn_text) || head.all !== `${T.whole_menu} ${new URL('menu', here).pathname}`) bad(`the head of the menu ${JSON.stringify(head)}`);
  const leaf = () => ask(() => { const p = document.querySelector('.pg.on'), box = document.querySelector('.pages').getBoundingClientRect(), r = p.getBoundingClientRect(), rows = Array.from(p.querySelectorAll('.ro')), last = Math.max(...rows.map((a) => a.getBoundingClientRect().bottom)); return { n: document.querySelectorAll('.pg.on').length, id: p.id, tab: document.querySelector('.tabs [aria-current]').getAttribute('aria-controls'), title: p.querySelector('h3').textContent.trim(), say: document.querySelector('.tabs [aria-current]').textContent, still: Math.abs(r.left - box.left) < 1, in: last <= box.bottom + 1, low: Array.from(document.querySelectorAll('.tabs button')).concat(rows).filter((e) => e.getBoundingClientRect().height < 24).length, over: rows.filter((a) => { const w = __ink(a.querySelector('.nm')), b = __ink(a.querySelector('b'))[0]; return w.some((q) => q.l < b.r + 2 && q.r > b.l - 2 && q.t < b.b && q.b > b.t) || w.some((q) => q.l < box.left || q.r > box.right); }).map((a) => a.textContent.trim()) }; });
  await show('#card .tabs', 500); for (const i of [1, 2, 3, 0]) { await press(`.tabs [data-n="${i}"]`); await page.waitForTimeout(800); const x = await leaf(); if (x.n !== 1 || x.id !== `pg-${i + 1}` || x.tab !== x.id || x.title !== T['mn_page_' + (i + 1)] || x.say !== T['mn_tab_' + (i + 1)] || !x.still || !x.in || x.low || x.over.length) bad(`the card's page ${i + 1} ${JSON.stringify(x)}`); }
  await show('#card .pages', 500); await swipe('#card .pages'); const c1 = (await leaf()).id; await swipe('#card .pages', true); const c2 = (await leaf()).id; if (c1 !== 'pg-2' || c2 !== 'pg-1') bad(`a swipe turns the card to ${c1} and back to ${c2}`);

  // ----- the four dishes of the house: they go round by themselves until one is chosen, by its name or with a finger; name, portion, price and the way to the dish come together -----
  await show('#four', 900); const plate = () => ask(() => { const f = document.querySelector('#four'), li = f.querySelector('.plates li.on'), t = li.querySelector('.tx').getBoundingClientRect(), im = li.querySelector('.food').getBoundingClientRect(), b = Array.from(f.querySelectorAll('.pick button')); return { n: f.querySelectorAll('.plates li.on').length, to: +li.querySelector('a').hash.slice(3), name: li.querySelector('.tx b').textContent, say: li.querySelector('.tx>span').textContent, jd: parseFloat(li.querySelector('strong bdi').textContent), pick: b.findIndex((x) => x.getAttribute('aria-pressed') === 'true'), low: b.filter((x) => x.getBoundingClientRect().height < 44).length, seen: t.left >= 0 && t.right <= innerWidth && im.width > 120 && +getComputedStyle(li.querySelector('.tx')).opacity > .99, run: f.classList.contains('run') }; });
  const own4 = [23359335, 23359360, 34818923, 23359364], good4 = (x, i) => x.n === 1 && x.to === own4[i] && x.pick === i && x.name === T['four_' + (i + 1)] && x.say === T[`four_${i + 1}_p`] && x.jd === DISHES.find((d) => d.id === own4[i]).price && !x.low && x.seen;
  const q0 = await plate(); if (!q0.run) bad('the four dishes do not go round by themselves'); for (const i of [2, 0, 3, 1]) { await press(`.pick [data-n="${i}"]`); await page.waitForTimeout(1100); const x = await plate(); if (!good4(x, i) || x.run) bad(`the dish ${i + 1} of the house ${JSON.stringify(x)}`); }
  await show('#four .plates', 500); await swipe('#four'); const q1 = await plate(); await swipe('#four', true); const q2 = await plate(); if (!good4(q1, 2) || !good4(q2, 1)) bad(`a swipe over the four dishes ${JSON.stringify({ q1, q2 })}`);

  // ----- the nine branches: every fact; a name or a light on the map shows the same branch, on the map and in words; its photograph is its own or none -----
  const rows = await ask(() => Array.from(document.querySelectorAll('.br')).map((e) => ({ key: e.dataset.br, name: e.querySelector('h3 a').textContent.trim(), where: e.querySelector('.wh span').textContent.trim(), first: e.querySelector('.wh b') ? e.querySelector('.wh b').textContent : '', hours: e.querySelector('.hr').textContent.trim(), dir: (e.querySelector('a[target]') || {}).href, call: (e.querySelector('a[href^="tel"]') || { getAttribute() {} }).getAttribute('href'), says: (e.querySelector('a[href^="tel"]') || {}).textContent, tour: (e.querySelector('[data-film]') || { dataset: {} }).dataset.film || '', shot: e.querySelector('.shot img') ? e.querySelector('.shot img').getAttribute('src').split('/').pop().replace(/-\d+\.webp$/, '') : '', board: e.querySelector('.board') ? e.querySelector('.board b').textContent : '' })));
  BUSINESS.branches.forEach((b, i) => {
    const r = rows[i] || {}, off = [], hr = HOURS[b.key] && HOURS[b.key][0], has = b.key === 'gardens' || b.key === 'sweifieh';
    if (r.key !== b.key || r.name !== T['br_' + b.key] || r.where !== T[`br_${b.key}_addr`] || r.first !== (b.first ? T.br_first : '')) off.push('its name or its address');
    if (hr ? !new RegExp(String((hr[0] / 60) % 12 || 12)).test(r.hours) || !(r.hours.startsWith(T.open_daily.split(' · ')[0]) || r.hours.startsWith(T.closed_daily.split(' · ')[0])) : r.hours !== T.hours_call) off.push('its hours: ' + r.hours);
    if (new URL(r.dir || 'x:').href !== new URL(b.dir).href) off.push('its Directions'); if (r.call !== TEL || r.says !== T.br_call) off.push('its Call'); if (r.tour !== ({ gardens: 'reel-8', sweifieh: 'reel-4' }[b.key] || '')) off.push('its tour');
    if (has ? r.shot !== b.key || r.board : r.shot || r.board !== T['br_' + b.key]) off.push('its picture');
    if (off.length) bad(`the branch ${b.key}: ${off.join(', ')}`);
  });
  if (rows.length !== 9) bad(`${rows.length} branches`);
  const over = await ask(() => ['.l-name', '.order .what'].map((q) => document.querySelector(q).textContent)); if (over[0] !== T.loc_title || over[1] !== T.ct_title) bad(`the names over the branches and on the order slip ${over.join(', ')}`);
  const chosen = (k) => ask((k) => {
    const li = document.querySelector('.br.on'), row = document.querySelector('#br-' + k), m = document.querySelector('.map'), mr = m.getBoundingClientRect(), p = document.querySelector(`.pin[data-pin="${k}"]`), q = p.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, city = p.parentNode, d = row.querySelector('.det'), rs = Array.from(d.querySelectorAll('.at, .wh, .hr, .do')).filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect());
    return { on: li && li.dataset.br, n: document.querySelectorAll('.br.on').length, open: Array.from(document.querySelectorAll('.br h3 a')).filter((a) => a.getAttribute('aria-expanded') === 'true').map((a) => a.parentNode.parentNode.dataset.br).join(), pin: document.querySelectorAll('.pin.on').length === 1 && p.classList.contains('on'), map: x > mr.left + 20 && x < mr.right - 20 && y > mr.top + 20 && y < mr.bottom - 20, town: getComputedStyle(city).visibility === 'visible' && Array.from(m.querySelectorAll('.city')).filter((c) => getComputedStyle(c).visibility === 'visible').length === 1, aq: m.classList.contains('aq'), low: Array.from(d.querySelectorAll('.do a, .do button')).filter((a) => a.getBoundingClientRect().height < 44).length, cut: rs.length < 3 || rs.some((r) => r.left < 0 || r.right > innerWidth || r.height < 8), all: rs.length && rs.every((r) => r.top > 0 && r.bottom < innerHeight) };
  }, k);
  const fine = (s, k) => s.on === k && s.n === 1 && s.open === k && s.pin && s.map && s.town && s.aq === (k === 'aqaba') && !s.low && !s.cut;
  if (!phone) await go((await top('.finder')) - 90, 700);
  for (const b of BUSINESS.branches.slice(1).concat(BUSINESS.branches[0])) {
    if (phone) { await show(`#br-${b.key} h3 a`, 300); const y0 = await ask((k) => document.querySelector(`#br-${k} h3`).getBoundingClientRect().top, b.key); await press(`#br-${b.key} h3 a`); await page.waitForTimeout(1250); const y1 = await ask((k) => document.querySelector(`#br-${k} h3`).getBoundingClientRect().top, b.key); if (Math.abs(y1 - y0) > 2) bad(`the name of ${b.key} moves ${Math.round(y1 - y0)}px away from under the finger`); } else { await press(`#br-${b.key} h3 a`); await page.waitForTimeout(1250); }
    const s = await chosen(b.key); if (!fine(s, b.key) || (!phone && !s.all)) bad(`the branch ${b.key} chosen by its name ${JSON.stringify(s)}`);
  }
  if (phone) { await press('#br-gardens h3 a'); await page.waitForTimeout(600); const n0 = await ask(() => document.querySelectorAll('.br.on').length); await press('#br-gardens h3 a'); await page.waitForTimeout(900); if (n0 || (await ask(() => document.querySelectorAll('.br.on').length)) !== 1) bad('a second press on the open name does not close it'); }
  // On a phone's small map a press beside the lights shows all nine again. Then a light: the one nearest to the middle that lies free.
  if (phone) {
    const g = await ask(() => { const m = document.querySelector('.map'); m.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = m.getBoundingClientRect(); for (let y = r.top + 40; y < r.bottom - 40; y += 20) for (let x = 24; x < r.right - 24; x += 20) { const e = document.elementFromPoint(x, y); if (e && m.contains(e) && !e.closest('.pin')) return { x, y }; } return null; });
    if (g) await page.touchscreen.tap(g.x, g.y); await page.waitForTimeout(1300); const all = await ask(() => { const r = document.querySelector('.map').getBoundingClientRect(); return { on: document.querySelectorAll('.br.on').length, out: Array.from(document.querySelectorAll('.pin')).filter((p) => { const q = p.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; return x < r.left || x > r.right || y < r.top || y > r.bottom; }).map((p) => p.dataset.pin) }; }); if (!g || all.on || all.out.length) bad(`a press beside the lights ${JSON.stringify({ g, all })}`);
  }
  const light = await ask((phone) => { const m = document.querySelector('.map'); if (phone) m.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = m.getBoundingClientRect(), c = [r.left + r.width / 2, r.top + r.height / 2]; return Array.from(m.querySelectorAll('.pin:not(.on)')).map((p) => { const q = p.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; return { k: p.dataset.pin, x, y, d: Math.hypot(x - c[0], y - c[1]) }; }).filter((p) => { const e = document.elementFromPoint(p.x, p.y); return e && e.closest(`[data-pin="${p.k}"]`); }).sort((a, b) => a.d - b.d)[0] || null; }, phone);
  if (!light) bad('no light on the map can be pressed'); else { await (phone ? page.touchscreen.tap(light.x, light.y) : page.mouse.click(light.x, light.y)); await page.waitForTimeout(1300); const s = await chosen(light.k); if (!fine(s, light.k)) bad(`the branch ${light.k} chosen on the map ${JSON.stringify(s)}`); }
  const osm = await ask(() => { const a = document.querySelector('.osm'), r = a.getBoundingClientRect(); return { to: a.href, px: parseFloat(getComputedStyle(a).fontSize), w: r.width, in: r.left >= 0 && r.right <= innerWidth }; }); if (osm.to !== 'https://www.openstreetmap.org/copyright' || osm.px < 12 || !osm.in) bad(`the credit of the map ${JSON.stringify(osm)}`);
  // The order by distance: only after a press; given, the nearest branch comes first with its straight-line distance and is the one that is open; refused, the page says so and every branch stays.
  await ctx.grantPermissions(['geolocation'], { origin: new URL(own).origin }); await ctx.setGeolocation({ latitude: 31.8775, longitude: 35.83, accuracy: 30 });
  const nearTo = async () => { await show('.near', 600); await press('.near button'); await page.waitForTimeout(1300); };
  await nearTo(); const n1 = await ask(() => ({ order: Array.from(document.querySelectorAll('.br')).map((e) => e.dataset.br), far: Array.from(document.querySelectorAll('.far')).map((e) => (e.hidden ? null : parseFloat(e.textContent.replace(/[^\d.]/g, '')))), say: document.querySelector('.near p').textContent, me: !document.querySelector('.me').hidden, on: document.querySelector('.br.on').dataset.br, label: document.querySelector('.near button').textContent }));
  await nearTo(); const n2 = await ask(() => ({ order: Array.from(document.querySelectorAll('.br')).map((e) => e.dataset.br).join(), far: Array.from(document.querySelectorAll('.far')).filter((e) => !e.hidden).length, me: document.querySelector('.me').hidden, on: document.querySelector('.br.on').dataset.br }));
  await ctx.clearPermissions(); await nearTo(); const n3 = await ask(() => ({ say: document.querySelector('.near p').textContent, n: document.querySelectorAll('.br').length, label: document.querySelector('.near button').textContent }));
  if (n1.order[8] !== 'aqaba' || n1.far.some((x, i) => x === null || (i && x < n1.far[i - 1])) || n1.say !== T.near_done || !n1.me || n1.on !== n1.order[0] || n1.label !== T.near_reset || n2.order !== BUSINESS.branches.map((b) => b.key).join() || n2.far || !n2.me || n2.on !== 'gardens' || n3.say !== T.near_no || n3.n !== 9 || n3.label !== T.near) bad(`the order by distance ${JSON.stringify({ n1, n2, n3 })}`);
  // The tour of a branch, and back to the same branch.
  await show('#br-gardens [data-film]', 500); await press('#br-gardens [data-film]'); await page.waitForTimeout(900); const tour = await film(); await close(); const s2 = await quiet('#br-gardens'); if (!tour.open || tour.src !== 'reel-8.mp4' || tour.name !== T.tour_gardens_a || tour.link || !shut(s2) || (await ask(() => document.querySelector('.br.on').id)) !== 'br-gardens') bad(`the tour of a branch ${JSON.stringify({ tour, s2 })}`);

  // ----- the guests: word for word, with their name, where they wrote it and the branch; the ratings with their source and their month -----
  const said = await ask(() => Array.from(document.querySelectorAll('.story blockquote, .guests li:not(.copy) blockquote')).map((q) => ({ t: q.querySelector('p').textContent, by: q.nextElementSibling.textContent.replace(/\s+/g, ' ').trim(), lang: q.lang })));
  if (said.length !== REVIEWS.length || said.some((s, i) => s.t !== REVIEWS[i].text || s.lang !== REVIEWS[i].lang || s.by !== `${REVIEWS[i].name} ${REVIEWS[i].source} · ${T['br_' + REVIEWS[i].branch]}`)) bad(`the reviews ${JSON.stringify(said)}`);
  await strip('[data-strip=says]', 'says_play');
  const rated = await ask(() => Array.from(document.querySelectorAll('.rated li')).map((x) => x.textContent)), digits = (s) => s.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660).replace('٫', '.').replace('٬', ',');
  if (rated.length !== 2 || RATED.branches.some((r, i) => !digits(rated[i]).includes(r.stars.toFixed(1)) || !rated[i].includes(T['br_' + r.key]) || !digits(rated[i]).includes(r.about.toLocaleString('en-US')) || !/Google|غوغل|جوجل/.test(rated[i]) || !/2026|٢٠٢٦/.test(rated[i]))) bad(`the ratings ${JSON.stringify(rated)}`);

  // ----- the telephone: the number whole, on paper of its own, and it dials; a laptop can take it along -----
  await go(await ask(() => MK.topOf(document.querySelector('#contact')) - MK.sign()), 900);
  const ct = await ask(async () => { const n = document.querySelector('.order .no'), r = n.getBoundingClientRect(), p = document.querySelector('.order').getBoundingClientRect(), i = __ink(n), b = document.querySelector('.order .btn').getBoundingClientRect(); return { n: n.textContent.replace(/\s+/g, ' ').trim(), to: n.getAttribute('href'), in: i.length && i.every((q) => q.l >= Math.max(0, p.left) + 8 && q.r <= Math.min(innerWidth, p.right) - 8), one: new Set(i.map((q) => Math.round(q.t))).size === 1, ltr: getComputedStyle(n.querySelector('bdi')).direction, tall: r.height >= 44 && b.height >= 44, paper: getComputedStyle(document.querySelector('.order')).backgroundColor, title: document.querySelector('#h-ct').textContent.trim(), why: document.querySelector('.order .for').textContent, pic: await (async (i) => { for (let n = 0; n < 30 && !i.complete; n++) await new Promise((r) => setTimeout(r, 100)); return i.complete && i.naturalWidth > 0 && +i.currentSrc.match(/-(\d+)\.\w+$/)[1] >= Math.min(1920, innerWidth); })(document.querySelector('.phone img')) }; });
  if (ct.n !== NUMBER || ct.to !== TEL || !ct.in || !ct.one || ct.ltr !== 'ltr' || !ct.tall || /, 0\)$|transparent/.test(ct.paper) || ct.title !== T.ct_line || ct.why !== T.ct_for || !ct.pic) bad(`the telephone ${JSON.stringify(ct)}`);
  if (!phone) { await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(own).origin }); await show('.order', 500); await press('[data-copy]'); await page.waitForTimeout(300); const k = await ask(async () => ({ say: document.querySelector('[data-copy]').textContent, got: await navigator.clipboard.readText() })); await page.waitForTimeout(2300); if (k.say !== T.ct_copied || k.got !== NUMBER || (await ask(() => document.querySelector('[data-copy]').textContent)) !== T.ct_copy) bad(`the number to take along ${JSON.stringify(k)}`); await ctx.clearPermissions(); }

  // ----- the franchise: the words, the plate that rolls on over the border, five reasons whose coals catch fire, and the form that opens and closes (its answers: tools/shoot-form.cjs) -----
  const fr = await ask(() => { const t = (q) => Array.from(document.querySelectorAll('.franchise ' + q)).map((e) => e.textContent.replace(/\s+/g, ' ').trim()); return { line: t('#h-fr')[0], said: t('.said').join('#'), vis: t('.fvis .read')[0] + ' ' + t('.fvis li').join(' '), why: t('.why li').join('|'), title: t('.why h3')[0], end: t('.last .t')[0], cta: t('[data-form]')[0], lumps: document.querySelectorAll('.why .lump').length, pics: document.querySelectorAll('.fvis .med').length }; });
  if (fr.line !== one(T.fr_line.replace(/\|/g, ' ')) || fr.said !== [1, 2, 3].map((n) => one(T['fr_' + n])).join('#') || fr.vis !== one(T.fr_4) || fr.why !== [1, 2, 3, 4, 5].map((n) => T['why_' + n]).join('|') || fr.title !== T.why_title || fr.end !== T.fr_end || fr.cta !== T.fr_cta || fr.lumps !== 5 || fr.pics !== 4) bad(`the franchise ${JSON.stringify(fr)}`);
  const roll = () => ask(() => new DOMMatrix(getComputedStyle(document.querySelector('.onward .plate')).transform).e), y9 = await top('.onward'); await go(y9 - vp.height * .8, 500); const w1 = await roll(); await go(y9 - vp.height * .2, 700); const w2 = await roll(); if (Math.abs(w2 - w1) < vp.width * .3 || Math.sign(w2 - w1) !== (l === 'ar' ? -1 : 1)) bad(`the plate on the border rolls from ${w1} to ${w2}`);
  await show('.why', 900); if (!(await ask(() => document.querySelector('.why ul').classList.contains('in')))) bad('the coals beside the reasons stay cold');
  await show('[data-form]', 500); await press('[data-form]'); await page.waitForTimeout(800); const form = await ask(() => ({ open: document.querySelector('#ask').open, in: document.querySelector('#ask').contains(document.activeElement), over: document.querySelector('#ask').scrollWidth - innerWidth })); await close(); const after = await ask(() => ({ open: document.querySelector('#ask').open, back: document.activeElement.hasAttribute('data-form') }));
  if (!form.open || !form.in || form.over > 0 || after.open || !after.back) bad(`the form's window ${JSON.stringify({ form, after })}`);

  // ----- the end: the logo, the name and the year, one closing line, the six names, the number, the three accounts, the note that this is a preview, and the fire; no map -----
  await go(1e7, 1100);
  const end = await ask(() => { const f = document.querySelector('.foot'), t = (q) => Array.from(f.querySelectorAll(q)).map((e) => e.textContent.replace(/\s+/g, ' ').trim()), a = Array.from(f.querySelectorAll('a')), m = f.querySelector('.mark img'), k = f.querySelector('.mankal').getBoundingClientRect(), c = f.querySelector('.fine').getBoundingClientRect(); return { name: t('.name')[0], yr: t('.nm .yr')[0], line: t('.read')[0], names: t('nav a').join('|'), no: t('.call a')[0], dial: f.querySelector('.call a').getAttribute('href'), follow: Array.from(f.querySelectorAll('.social a')).map((x) => x.href).join(), fine: t('.fine span').join('|'), low: a.filter((x) => x.getBoundingClientRect().height < 44).map((x) => x.textContent.trim()), logo: m.complete && m.naturalWidth > 0 && /logo-(380|760)\.webp$/.test(m.currentSrc) && m.getBoundingClientRect().width >= 100, fire: f.querySelector('.mankal img').naturalWidth > 0 && k.bottom >= innerHeight - 90 && c.bottom <= k.top + k.height * .5, maps: f.querySelectorAll('iframe').length }; });
  if (end.name !== T.brand || end.yr !== T.since || end.line !== T.ft_line || end.names !== ['nav_home', 'nav_story', 'nav_locations', 'nav_menu', 'nav_contact', 'nav_franchise'].map((k) => T[k]).join('|') || end.no !== NUMBER || end.dial !== TEL || end.follow !== [BUSINESS.instagram, BUSINESS.facebook, BUSINESS.youtube].join() || end.fine !== [T.ft_since, T.ft_c, T.ft_made, T.ft_preview].join('|') || end.low.length || !end.logo || !end.fire || end.maps) bad(`the end ${JSON.stringify(end)}`);

  // ----- the six names: each lands on its chapter, with the chapter's title in sight and nothing over it, from above and from below; a link to the open page never loads it again -----
  await ask(() => { window.__same = 1; window.__want = (id) => (id === 'cover' ? 0 : Math.min(document.documentElement.scrollHeight - innerHeight, Math.round(MK.topOf(document.getElementById(id)) - MK.sign() - (id === 'menu' ? 12 : 0)))); });
  const ids = ['story', 'branches', 'menu', 'contact', 'franchise'], heads = { story: '.intro .read', branches: '#h-loc', menu: '#h-menu', contact: '#h-ct', franchise: '#h-fr' };
  for (const id of [...ids, ...ids.slice().reverse(), 'cover']) {
    if (phone) { await press('.b-list'); await page.waitForTimeout(700); await press(`#sheet nav a[href="#${id}"]`); } else await press(`.top .side a[href="#${id}"]`);
    await page.waitForTimeout(1500);
    const s = await ask(({ id, q }) => { const ink = q && __ink(document.querySelector(q)), h = ink && { top: Math.min(...ink.map((x) => x.t)), bottom: Math.max(...ink.map((x) => x.b)) }, tb = document.querySelector('#top').getBoundingClientRect(), bar = document.querySelector('.bar'), b = bar.getBoundingClientRect(), foot = b.height && getComputedStyle(bar).visibility !== 'hidden' ? b.top : innerHeight; return { same: window.__same, y: Math.round(scrollY), want: __want(id), hash: location.hash, focus: document.activeElement.id, title: !h || (h.top >= tb.bottom - 2 && h.bottom <= foot + 1), sheet: document.querySelector('#sheet').open, now: Array.from(document.querySelectorAll('.top .side a[aria-current]')).map((a) => a.hash).join(), left: (document.documentElement.className.match(/jump|back/g) || []).join(), h: h && [Math.round(h.top), Math.round(h.bottom), Math.round(tb.bottom), Math.round(foot)] }; }, { id, q: heads[id] });
    if (!s.same || Math.abs(s.y - s.want) > 2 || s.hash !== '#' + id || s.focus !== id || !s.title || s.sheet || s.now !== '#' + id || s.left) bad(`the name of ${id} ${JSON.stringify(s)}`);
  }
  for (const q of phone ? ['.bar a:nth-child(1)', '.bar a:nth-child(2)', '.top .crest'] : ['.top .crest', '.open .two a[href="#branches"]']) { if (q.startsWith('.open')) await go(0, 500); else if (q.startsWith('.bar')) await go(900, 700); await press(q); await page.waitForTimeout(1100); if (!(await ask(() => window.__same))) bad(`a press on ${q} loads the page again`); }

  // ----- the other language opens at the same chapter, and in the branches at the same branch -----
  const swap = async () => { await press('.top .lang'); await page.waitForTimeout(1900); return ask(() => { const t = document.getElementById(location.hash.slice(1) || 'cover').getBoundingClientRect().top; return { lang: document.documentElement.lang, hash: location.hash, top: Math.round(t), on: document.querySelector('.br.on').id, kept: localStorage.getItem('mankal-lang') }; }); };
  await go(await ask(() => __want('menu') + 40), 700); const o1 = await swap(); if (o1.lang === l || o1.hash !== '#menu' || o1.top < 0 || o1.top > 120 || o1.kept !== o1.lang) bad(`the other language ${JSON.stringify(o1)}`);
  await ask((v) => localStorage.setItem('mankal-lang', v), l); await page.goto(own + '#br-aqaba', { waitUntil: 'load' }); await page.waitForTimeout(1500); const o2 = await ask(() => { const r = document.querySelector(innerWidth < 900 ? '#br-aqaba' : '.finder').getBoundingClientRect(); return { on: document.querySelector('.br.on').id, seen: r.top > 0 && r.top < innerHeight * .5 }; }); const o3 = await swap(); if (o2.on !== 'br-aqaba' || !o2.seen || o3.lang === l || o3.hash !== '#br-aqaba' || o3.on !== 'br-aqaba') bad(`a branch in the address, and in the other language ${JSON.stringify({ o2, o3 })}`);
  await ask((v) => localStorage.setItem('mankal-lang', v), l); await page.goto(own, { waitUntil: 'load' }); await page.waitForTimeout(900);

  // ----- from page to page: the menu lies beside the home page; the new page slides in whole and stands at its place, and so does the way back. The way out is walked on a machine slowed
  // down four times: on a fast one the page is built before it is shown, and a fault in the waiting for it would not be seen. -----
  await page.addInitScript(() => addEventListener('pagereveal', (e) => { const v = e.viewTransition, L = window.__came = { by: !!v }; if (v) v.ready.then(() => { L.slide = document.getAnimations().some((a) => /view-transition/.test((a.effect && a.effect.pseudoElement) || '')); }, (x) => { L.slide = String(x); }); if (v) v.finished.then(() => setTimeout(() => { L.left = (document.documentElement.className.match(/side|same|back|held/g) || []).join(' '); }, 60)); }));
  const come = async (f) => { await Promise.all([page.waitForEvent('framenavigated', (x) => x === page.mainFrame()), f()]); await page.waitForFunction(() => window.__came && window.__came.left !== undefined, null, { timeout: 9000 }).catch(() => {}); await page.waitForTimeout(800); return ask(() => { const id = location.hash.slice(1), el = id && document.getElementById(id), max = document.documentElement.scrollHeight - innerHeight; return { ...window.__came, at: location.pathname, dishes: document.querySelectorAll('.it').length, y: Math.round(scrollY), want: !el ? 0 : Math.max(0, Math.min(max, Math.round(MK.land[id] ? MK.land[id]() : MK.topOf(el) - MK.sign() - (id === 'menu' ? 12 : 0)))) }; }); };
  await show('#four', 900); const y0 = await ask(() => Math.round(scrollY));
  const cpu = await ctx.newCDPSession(page), slow = (rate) => cpu.send('Emulation.setCPUThrottlingRate', { rate }), menuAt = new URL('menu', here).pathname, homeAt = new URL(here).pathname;
  const back = () => come(() => page.goBack({ waitUntil: 'commit' })), name = phone ? '.bar a[href$="#branches"]' : '.top .side a[href$="#branches"]', all = [], off = [];
  const step = (what, v, at, y, y2) => { all.push(v); if (!v.by || v.slide !== true || v.left !== '' || v.at !== at || Math.abs(v.y - y) > y2) off.push(what); };
  // Pressed where it stands, as a finger does: the tool's own press first scrolls what lies near the foot a little way up, and the place to come back to would be another one.
  const there = async (q) => { const b = await page.locator(q).first().boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)); };
  await press('.pick [data-n="0"]'); await page.waitForTimeout(900); let v = await come(() => press('.plates li.on a')); step('to a dish', v, menuAt, v.want, 2); if (v.dishes !== DISHES.length) off.push(`${v.dishes} dishes`);
  // The menu left deep in its list: by the small logo in the bar of a laptop, by the bar of a phone; the way back finds the same dish.
  const y1 = await ask(() => Math.round(scrollY)); await slow(4); v = await come(() => there(phone ? name : '.tabbar .home')); step('out of the list', v, homeAt, phone ? v.want : 0, 2); await slow(1); step('back to the list', await back(), menuAt, y1, 4);
  // And left from its head, by a name of the sign.
  if (!phone) { await go(0); await slow(4); v = await come(() => press(name)); step('to a chapter', v, homeAt, v.want, 2); await slow(1); step('back to the head', await back(), menuAt, 0, 4); }
  step('back home', await back(), homeAt, y0, 4);
  // Whoever is hungry: the first button of the opening leads straight to the whole menu, and back to the opening.
  await go(0, 500); v = await come(() => there('.open .two a')); step('from the first button', v, menuAt, 0, 2); step('back to the opening', await back(), homeAt, 0, 4);
  if (off.length) bad(`the move from page to page: ${off.join(', ')} ${JSON.stringify({ y0, y1, all })}`);
}

// ----- deep in the menu: the yellow bar stays, with a way home, the search, the names and, on a laptop, the number; each a thumb tall, none over another (runs in the page) -----
function row() {
  const off = [], wide = innerWidth >= 900, b = document.querySelector('.tabbar'), shown = (e) => getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .98 && e.getClientRects().length > 0, all = { names: b.querySelector('.cats ul') };
  const home = b.querySelector('.home'), n = b.querySelector('.b-ring'), low = document.querySelector('.bar'), homes = wide ? home : low.querySelector('a'), call = wide ? n : low.querySelector('.b-call');
  if (!shown(homes) || !/^\/(ar\/)?$/.test(new URL(homes.href).pathname) || !(homes.getAttribute('aria-label') || homes.textContent).trim()) off.push('no way home');
  if (!shown(call) || call.getAttribute('href') !== 'tel:+962793335500' || !/079 333 5500/.test(call.getAttribute('aria-label').replace(/\u00A0/g, ' '))) off.push('no number');
  if (wide) { all.home = home; all.number = n; all.search = b.querySelector('.find'); } else all.search = b.querySelector('.b-find');
  const box = {}; for (const [k, e] of Object.entries(all)) { if (!shown(e)) off.push(`${k} is not seen`); const r = e.getBoundingClientRect(), d = k === 'number' ? 46 : 0; box[k] = d ? (document.documentElement.dir === 'rtl' ? { left: r.left, right: r.left + d } : { left: r.right - d, right: r.right }) : { left: r.left, right: r.right }; if (r.height < 44 || r.top < -1 || r.left < -1 || r.right > innerWidth + 1 || r.bottom > 92) off.push(`${k} out of place`); }
  for (const [k, x] of Object.entries(box)) for (const [m, y] of Object.entries(box)) if (k < m && !(!wide && [k, m].includes('names')) && x.left < y.right - 1 && y.left < x.right - 1) off.push(`${k} over ${m}`);
  return off;
}

// ----- one dish large: its whole photograph, its name and its price, all inside the window and nothing over anything else (runs in the page) -----
function large() {
  const d = document.querySelector('#look'), off = [], r = (q) => { const e = d.querySelector(q); return e && e.textContent.trim() && e.getClientRects().length ? e.getBoundingClientRect() : null; };
  if (!d.open) return { off: ['it does not open'] };
  const lane = d.querySelector('.lane').getBoundingClientRect(), mid = (a) => Math.abs(a.left + a.width / 2 - lane.left - lane.width / 2), pen = (q) => { const k = r(q) && __ink(d.querySelector(q)); return k && k.length ? { left: Math.min(...k.map((x) => x.l)), right: Math.max(...k.map((x) => x.r)), top: Math.min(...k.map((x) => x.t)), bottom: Math.max(...k.map((x) => x.b)) } : null; }, name = pen('#look-n'), jd = pen('.tx .ro>b'), ds = pen('.ds'), cell = Array.from(d.querySelectorAll('.lane .cell')).sort((a, b) => mid(a.getBoundingClientRect()) - mid(b.getBoundingClientRect()))[0], im = cell && cell.querySelector('.ph').getBoundingClientRect(), tx = d.querySelector('.tx').getBoundingClientRect();
  const hit = (a, b) => a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  if (!name || !jd || !/\d/.test(d.querySelector('.tx .ro>b').textContent)) off.push('no name or no price');
  if (hit(name, jd) || hit(ds, jd) || hit(name, ds)) off.push('words lie over each other');
  if (!im || im.width < 150) off.push(`the photograph is ${im ? Math.round(im.width) : 0} wide`);
  if (im && (hit(im, name) || hit(im, jd) || hit(im, ds))) off.push('the words lie on the photograph');
  if (im && (im.top < -1 || im.left < -1 || im.right > innerWidth + 1 || im.bottom > innerHeight + 1)) off.push('the photograph leaves the window');
  if (!Array.from(d.querySelectorAll('.lane img')).every((i) => i.complete && i.naturalWidth)) off.push('a photograph did not come');
  if (tx.bottom > innerHeight + 1 || tx.left < -1 || tx.right > innerWidth + 1) off.push('the words leave the window');
  if (Array.from(d.querySelectorAll('button')).some((b) => b.getClientRects().length && (b.getBoundingClientRect().height < 44 || b.getBoundingClientRect().bottom > innerHeight + 1))) off.push('a button is small or out of the window');
  const n = d.querySelector('#look-n').cloneNode(true); n.querySelectorAll('.hid').forEach((x) => x.remove());
  return { off, name: n.textContent.trim(), pics: cell ? Array.from(cell.querySelectorAll('picture img')).map((i) => i.src.split('/').pop().replace(/-480\.webp$/, '')).join(' ') : '' };
}

// ----- the menu -----
async function menu({ page, ctx, l, T, phone, bad, press, go, top, ask, swipe, own, here, vp }) {
  const other = l === 'ar' ? 'en' : 'ar', close = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(700); };
  // Every dish of every section, in the shop's order, with its name, its words and its price, and nothing that is not on the menu.
  const got = await ask(() => { const w = (e) => { if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('.hid').forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }; return Array.from(document.querySelectorAll('.sec')).map((s) => ({ key: s.id, name: w(s.querySelector('h2')), its: Array.from(s.querySelectorAll('.it')).map((e) => ({ id: +e.id.slice(2), name: w(e.querySelector('.nm')), jd: e.querySelector('.ro>b').textContent.replace(/\s+/g, ' ').trim(), ds: w(e.querySelector('.ds')), hot: !!e.querySelector('.i-chilli') })) })); });
  MENU.forEach((s, i) => { const g = got[i] || { its: [] }; if (g.key !== s.key || g.name !== s[l] || g.its.length !== s.items.length) { bad(`the section ${s.key} ${JSON.stringify(g)}`); return; } s.items.forEach((d, k) => { const x = g.its[k], say = [d.label ? d.label[l] : '', d['d' + l] || ''].filter(Boolean).join(' · '); if (x.id !== d.id || x.name !== d[l] || x.jd !== `${d.price.toFixed(2)} ${T.jd}` || x.ds !== say || x.hot !== !!d.spicy) bad(`the dish ${d.id} ${JSON.stringify(x)}`); }); });
  if (got.length !== MENU.length) bad(`${got.length} sections`);
  // The names of the sections lead to them, the red line stands under the one that is read, and beside (or over) the list stands the photograph of the dish that is being read.
  const reads = () => ask(() => { const lit = document.querySelector('.cats a[aria-current]'), sec = lit && document.querySelector(lit.hash + '.walk'), it = sec && sec.querySelector('.it.on'), lf = sec ? Array.from(sec.querySelectorAll('.leaf')) : [], on = lf.findIndex((x) => x.classList.contains('on')), show = sec && sec.querySelector('.pics').getBoundingClientRect(), r = on > -1 && lf[on].getBoundingClientRect(), i = it && Array.from(sec.querySelectorAll('.it')).indexOf(it); return { ok: !it || (on === i && Array.from(lf[on].querySelectorAll('picture img')).map((x) => x.src.split('/').pop().replace(/-480\.webp$/, '')).join(' ') === (it.dataset.pic || it.dataset.laid) && Math.abs(r.left + r.width / 2 - show.left - show.width / 2) < 2), id: it && it.id, sec: sec && sec.id, at: it && Math.round(it.getBoundingClientRect().top), on, i }; });
  for (const s of MENU) {
    await press(`.cats a[href="#${s.key}"]`); await page.waitForTimeout(1600);
    const x = await ask((id) => { const h = __ink(document.querySelector('#s-' + id)), sec = document.getElementById(id), a = document.querySelector('.cats a[aria-current]'), ln = document.querySelector('.cats .line').getBoundingClientRect(), ar = a && a.getBoundingClientRect(), b = document.querySelector('.bar').getBoundingClientRect(), foot = b.height ? b.top : innerHeight, bar = document.querySelector('.tabbar').getBoundingClientRect(), p = a && parseFloat(getComputedStyle(a).paddingLeft), max = document.documentElement.scrollHeight - innerHeight; return { title: h.length && h[0].t >= bar.top + 40 && h[0].b <= foot, now: a && a.hash, line: ar ? Math.round(Math.abs(ln.left - ar.left - p) + Math.abs(ln.width - ar.width + 2 * p)) : -1, names: ar && ar.left >= 0 && ar.right <= innerWidth, y: Math.round(scrollY), want: Math.round(Math.min(max, MK.land[id]())), kind: sec.className, pic: Array.from(sec.querySelectorAll('.pic img')).every((i) => i.complete && i.naturalWidth) }; }, s.key), rd = await reads();
    if (!x.title || x.now !== '#' + s.key || x.line > 3 || !x.names || Math.abs(x.y - x.want) > 2 || !x.pic || !rd.ok || (/walk/.test(x.kind) && (rd.sec !== s.key || rd.i !== 0))) bad(`the section's name ${s.key} ${JSON.stringify({ x, rd })}`);
  }
  const deep = await ask(row); if (deep.length) bad(`deep in the menu: ${deep.join(', ')}`);
  // Asked for by its name, a section begins with its first dish. Read on through the longest one: the photograph goes along dish by dish, misses none, and always shows the dish that is marked.
  const walk = []; await press('.cats a[href="#meals"]'); await page.waitForTimeout(1600); const endOf = await ask(() => { const r = document.querySelector('#meals').getBoundingClientRect(); return r.bottom + scrollY - innerHeight * .4; });
  for (let y = await ask(() => scrollY); y < endOf; y += phone ? 40 : 30) { await go(y, 45); const x = await reads(); if (x.sec === 'meals') { if (!x.ok) { await page.waitForTimeout(600); const z = await reads(); if (!z.ok) bad(`the photograph beside the list ${JSON.stringify(z)}`); } if (walk[walk.length - 1] !== x.i) walk.push(x.i); } }
  if (walk.join() !== MENU[0].items.map((d, i) => i).join()) bad(`the photographs of the meals go ${walk.join()}`);
  // A swipe over the photograph turns to the next dish, and the list goes along.
  await ask(() => scrollTo({ top: MK.land.chicken(), behavior: 'instant' })); await page.waitForTimeout(900); const w0 = await reads(); await swipe('#chicken .pics'); const w1 = await reads(); await swipe('#chicken .pics', true); const w2 = await reads(); if (w1.i !== w0.i + 1 || w2.i !== w0.i || !w1.ok || !w2.ok) bad(`a swipe over the photograph ${JSON.stringify({ w0, w1, w2 })}`);
  // The search forgives how a word is written, in both languages at once, counts what it found, and says so when it finds nothing; sections without a match step out of the bar.
  const find = async (w) => { await page.fill('#q', w); await page.waitForTimeout(450); return ask(() => ({ ids: Array.from(document.querySelectorAll('.it')).filter((e) => e.getClientRects().length).map((e) => +e.id.slice(2)), say: document.querySelector('.find [role="status"]').textContent.trim(), none: !document.querySelector('.none').hidden, tabs: Array.from(document.querySelectorAll('.cats li:not(.line)')).filter((e) => e.getClientRects().length).length, secs: Array.from(document.querySelectorAll('.sec')).filter((e) => e.getClientRects().length).length })); };
  await ask(() => scrollTo({ top: MK.land.sandwiches(), behavior: 'instant' })); await page.waitForTimeout(700); await press((await page.locator('.b-find').isVisible()) ? '.b-find' : '#q'); await page.waitForTimeout(500); if (!(await ask(() => document.activeElement.id === 'q' && document.querySelector('#q').getBoundingClientRect().width > 150 && document.querySelector('#q').getBoundingClientRect().top >= 0))) bad('the search does not take the cursor');
  const has = (id) => (r) => r.ids.includes(id), water = DISHES.find((d) => /water/i.test(d.en)), only = (r) => r.ids.length === 1 && r.ids[0] === water.id;
  for (const [w, ok] of [['garlc', has(23359396)], ['مثومه', has(23359396)], ['tikka', (r) => r.ids.length > 3], ['تكا', (r) => r.ids.length > 3], ['biriani', has(23359360)], ['water', only], ['مي', (r) => r.ids.includes(water.id)], ['قهوة', (r) => r.none && !r.ids.length], ['coffee', (r) => r.none && !r.ids.length]]) { const r = await find(w); if (!ok(r) || (!r.none && !r.say) || r.tabs !== r.secs) bad(`the search for "${w}" ${JSON.stringify(r)}`); }
  await press('.b-clear'); await page.waitForTimeout(300); await close(); if ((await ask(() => Array.from(document.querySelectorAll('.it')).filter((e) => e.getClientRects().length).length)) !== DISHES.length) bad('after the search not every dish is back');
  // One dish large: every one that has a picture opens with its whole photograph, its name and its price; a finger, the buttons and the arrow keys bring the next.
  const pics = DISHES.filter((d) => DISH_PHOTOS[d.id] || LAID[d.id]), names = pics.map((d) => d[l]), of = (d) => DISH_PHOTOS[d.id] || LAID[d.id];
  await ask(() => document.querySelector('#d-23359335 .see').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500); await press('#d-23359335 .see'); await page.waitForTimeout(950);
  const at0 = names.indexOf(DISHES.find((d) => d.id === 23359335)[l]), g0 = await ask(large); await swipe('#look .lane'); const g1 = await ask(large); await press('#look .turns [data-by="-1"]'); await page.waitForTimeout(700); const g2 = await ask(large);
  if (g0.name !== names[at0] || g1.name !== names[at0 + 1] || g2.name !== names[at0] || g0.off.length) bad(`a dish large ${JSON.stringify({ g0, g1, g2 })}`);
  await close(); if (await ask(() => document.querySelector('#look').open || !document.activeElement.closest('#d-23359335'))) bad('the large picture does not close back onto its dish');
  // A press on the price opens the dish as well: the whole line is one thing to press.
  const jd = await ask(() => { const r = document.querySelector('#d-23359335 .ro>b').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await (phone ? page.touchscreen.tap(...jd) : page.mouse.click(...jd)); await page.waitForTimeout(900); const g3 = await ask(large); if (g3.off.length || g3.name !== names[at0]) bad(`a press on the price ${JSON.stringify(g3)}`); await close();
  await ask((id) => document.querySelector(`#d-${id} .see`).click(), pics[0].id); await page.waitForTimeout(800); const seen = [];
  for (let i = 0; i < pics.length; i++) { const g = await ask(large); seen.push(g.name); if (g.off.length || g.pics !== of(pics[i])) bad(`${g.name} large: ${g.off.join(', ')} ${g.pics}`); if (i < pics.length - 1) { await page.keyboard.press(l === 'ar' ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(120); await page.waitForFunction(() => !document.querySelector('#look').glide, null, { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(90); } }
  if (seen.join('|') !== names.join('|')) bad(`the dishes one after the other: ${seen.length} seen, ${names.length} with a picture`);
  await close(); const lastOne = pics[pics.length - 1].id; if (!(await ask((id) => { const r = document.querySelector('#d-' + id).getBoundingClientRect(); return !!document.activeElement.closest('#d-' + id) && r.top >= 0 && r.bottom <= innerHeight; }, lastOne))) bad('closed at another dish, the list does not stand at that dish');
  // The other language opens at the same dish.
  await ask(() => scrollTo({ top: MK.land['d-23359396'](), behavior: 'instant' })); await page.waitForTimeout(900); await go((await ask(() => scrollY)) - 1, 400); const dish = (await reads()).id;
  await ask(() => document.querySelector('.top .lang').click()); await page.waitForTimeout(1800); const o = await ask((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { lang: document.documentElement.lang, hash: location.hash, on: (document.getElementById(id).closest('.sec').querySelector('.it.on') || {}).id, seen: r.top > 60 && r.bottom < innerHeight }; }, dish); if (o.lang !== other || o.hash !== '#' + dish || o.on !== dish || !o.seen) bad(`the other language at ${dish} ${JSON.stringify(o)}`);
  await ask((v) => localStorage.setItem('mankal-lang', v), l); await page.goto(own, { waitUntil: 'load' }); await page.waitForTimeout(700);
}

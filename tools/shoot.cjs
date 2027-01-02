// Screenshots and checks for the whole site, in both of its layouts: the first at "/" and "/menu", the second at "/b/" and "/b/menu"; each with its page for an address that does not exist.
// Also the forwards of the old addresses, and the files behind the pages.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// It meets the site at the addresses the host gives it ("/", "/menu", "/ar/"; tools/pages.cjs answers the way Cloudflare Pages does) and blocks every outside request.
// Once, on the files: the stylesheets' braces, one version number for every file, the pages up to date (tools/write.cjs), the forwards of _redirects (each ends on a page and a chapter that
// exist, and the question page /ask/ is caught by none), the sitemap, the three noindex marks of the preview, the picture a shared link shows, the nine branches' own listings, and the
// weight of the films.
// Then for every page, phone (375) and laptop (1280), English and Arabic: console errors, files that are missing, sideways overflow, empty or broken words, words of the other language,
// broken pictures and dead links, noindex, the phone number, that a Call is in sight and dials at once, that nothing takes an order, that nothing is kept on the device; then it presses
// what can be pressed:
//   the home page, chapter by chapter: the opening (its words, the two ways on, the film that stops at a press, starts again when a phone stops it, and rests while it is out of sight), the
//   story (word for word, on the page and in its sheet), the song, the three points of the signature, the nine branches (every fact; the order by distance, position given and refused), the
//   four dishes of the house, the guests, the telephone, the franchise (the reasons, the vision in its sheet, the form), the end; the six names, each of which lands on its chapter with its
//   title in sight; the language changed at a chapter and at a branch; the way to the menu and back, on a slow machine too. In the first layout also the line that is drawn along the
//   years, the table that opens, the deep red wall that stands still, the branches opened by name and on the map; in the second the strips that go along by themselves, the three films that
//   take turns, and the card with its four tabs;
//   the menu: every dish with its words and its price, the section names, the photographs that walk along with the reading, the search (which forgives spelling, in both languages), a dish
//   large, the next one after it, the language changed at a dish, an address that names a dish;
//   low windows and small phones; the page with movement turned off and without scripts; Arabic readers and Arabic addresses; that every picture in sight is drawn after each jump, and that
//   no word in the window is ever see-through, or nearly of the colour it stands on.
// It writes the first screen of every page, and a sheet with the whole way down each page as a visitor sees it.
// PAGES=home,menu,lost,b-home,b-menu,b-lost limits a run to some of those pages and RUNS=en-phone,ar-laptop to those languages and sizes, so that parts can run side by side (for a pull
// request every page is checked in all four; the last line says when a run was limited).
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
const { TEXT, BUSINESS, HOURS, REVIEWS, DISH_PHOTOS, LAID, MENU } = new Function(text('assets/js/content.js') + '\n' + text('assets/js/menu-data.js') + '\nreturn { TEXT, BUSINESS, HOURS, REVIEWS, DISH_PHOTOS, LAID, MENU };')();
const DISHES = MENU.flatMap((s) => s.items);
// The pages: the name used here, and where the host shows each. "b-" is the second layout. The third one of each is an address that does not exist, some way down, as an old or mistyped
// link would have it.
const REST = { home: '', menu: 'menu', lost: 'an/old/address.html' }, PAGES = ['home', 'menu', 'lost', 'b-home', 'b-menu', 'b-lost'];
const folder = (p, l) => (p.startsWith('b-') ? 'b/' : '') + (l === 'ar' ? 'ar/' : ''), kindOf = (p) => p.replace('b-', '');
const ALL = ['', 'b/'].flatMap((d) => ['index.html', 'menu.html', '404.html', 'ar/index.html', 'ar/menu.html', 'ar/404.html'].map((f) => d + f));
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
// What the two layouts call the same things.
const look = (B, phone) => (B
  ? { open: '.s-open', head: '.s-head', bar: '.s-bar', row: '.rail nav a', mark: phone ? '.s-top .mark' : '.rail .mark', tongue: phone ? '.s-top .lang' : '.rail .lang', number: '.rail .btn', br: '.s-br', dishes: '.dish', foot: '.s-foot', low: phone ? 44 : 36 }
  : { open: '.open', head: '.top', bar: '.bar', row: '.top .side a', mark: '.top .crest', tongue: '.top .lang', number: '.top .num', br: '.br', dishes: '.food .deck', foot: '.foot', low: 44 });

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
  for (const f of ['assets/css/round.css', 'assets/css/carte.css', 'assets/css/b.css', 'assets/css/base.css', 'ask/ask.css']) {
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
  // Places on the home page that earlier versions, old links and the facts for search engines name; both layouts have them, so that an address of one works in the other.
  for (const f of ALL.filter((x) => x.includes('index'))) for (const id of ['cover', 'story', 'charcoal', 'menu', 'branches', 'guests', 'contact', 'franchise', ...BUSINESS.branches.map((b) => 'br-' + b.key)]) if (!text(f).includes(`id="${id}"`)) bad(`${f}: the place #${id} is gone`);
  // The site's own addresses are caught by no forward, and above all not /ask/: the answers to the story questions wait in the owner's own browser under exactly that address.
  for (const [path, code, to] of [['/', 200], ['/menu', 200], ['/menu.html', 308, '/menu'], ['/index.html', 308, '/'], ['/ask/', 200], ['/ask', 308, '/ask/'], ['/ask/ask.js', 200], ['/assets/css/round.css', 200], ['/an/old/address.html', 404], ['/ar/', 200], ['/ar', 308, '/ar/'], ['/ar/menu', 200], ['/ar/menu.html', 308, '/ar/menu'], ['/ar/an/old/address.html', 404],
    ['/b/', 200], ['/b', 308, '/b/'], ['/b/menu', 200], ['/b/menu.html', 308, '/b/menu'], ['/b/ar/', 200], ['/b/ar/menu', 200], ['/b/an/old/address.html', 404], ['/b/ar/an/old/address.html', 404]]) {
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
  // The second layout is another look of the same pages, so it names the addresses of the first one as its own.
  for (const f of ALL.filter((x) => !x.includes('404'))) {
    const s = text(f), one = f.replace(/^b\//, ''), at = SITE + '/' + one.replace(/index\.html$/, '').replace(/\.html$/, ''), two = one.replace(/^ar\//, '').replace(/index\.html$/, '').replace(/\.html$/, ''), alt = Object.fromEntries(Array.from(s.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)).map((m) => [m[1], m[2]]));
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
  const films = [...new Set(ALL.flatMap((f) => Array.from(text(f).matchAll(/data-film="([\w-]+)"/g)).map((m) => m[1])))].flatMap((n) => (/^reel/.test(n) ? [n] : ['av1', 'hevc', 'h264'].map((k) => `${n}-${k}`))).concat([...new Set(ALL.flatMap((f) => Array.from(text(f).matchAll(/data-loop="([\w-]+)"/g)).map((m) => m[1])))].flatMap((n) => [n, n + '-sm']), [...new Set(ALL.flatMap((f) => Array.from(text(f).matchAll(/data-(?:tall|wide|large)="([\w-]+)"/g)).map((m) => m[1])))].flatMap((n) => ['av1', 'hevc', ...(/1080$/.test(n) ? [] : ['h264'])].map((k) => `${n}-${k}`)), 'coal-fire', 'coal-fire-sm');
  if (films.length < 27) bad(`only these films were found: ${films.join(' ')}`);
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
  const pages = PAGES.filter((x) => !process.env.PAGES || process.env.PAGES.split(',').includes(x));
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
    const phone = sz === 'phone', T = TEXT[l];
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: locale(l), isMobile: phone, hasTouch: phone });
    await ctx.route((u) => !u.href.startsWith(base) && !u.href.startsWith('blob:'), (r) => r.abort());
    for (const p of pages) {
      const B = p.startsWith('b-'), kind = kindOf(p), Q = look(B, phone), here = base + folder(p, l), page = await ctx.newPage(), own = here + REST[kind], where = `${l} ${sz} ${p}`, bad = (m) => problems.push(`${where}: ${m}`), errors = []; await page.addInitScript(ink);
      page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
      // A file of the site that is not there (the answer 404 belongs to the lost address alone).
      page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base) && !(kind === 'lost' && r.url() === own)) errors.push(`${r.status()} ${r.url().replace(base, '/')}`); });
      const press = async (q) => { const e = typeof q === 'string' ? page.locator(q).first() : q; await (phone ? e.tap({ timeout: 6000 }) : e.click({ timeout: 6000 })); };
      const go = async (y, ms = 750) => { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), Math.round(y)); await page.waitForTimeout(ms); };
      const top = (q) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, q);
      const ask = (f, a) => page.evaluate(f, a);
      // A finger on a phone, the mouse on a laptop: one step on (or back) in the direction the page is read.
      const swipe = async (q, back) => {
        const b = await ask((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: Math.max(0, r.left) + (Math.min(innerWidth, r.right) - Math.max(0, r.left)) / 2, y: Math.max(90, Math.min(innerHeight - 150, r.top + r.height * .45)) }; }, q), way = (l === 'ar' ? 1 : -1) * (back ? -1 : 1);
        if (phone) {
          const cdp = await ctx.newCDPSession(page), touch = (type, dx) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: b.x - way * 60 + dx, y: b.y }] });
          await touch('touchStart', 0); for (let i = 1; i <= 8; i++) { await touch('touchMove', way * i * 14); await wait(16); } await touch('touchEnd', 0); await cdp.detach();
        } else { await page.mouse.move(b.x, b.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(b.x + way * i * 18, b.y); await wait(14); } await page.mouse.up(); await page.mouse.move(2, 300); }
        await page.waitForTimeout(900);
      };
      // The list of the six names: behind its sign in the bar at the foot of a phone; in the second layout also at the top, while the opening still stands there, and on a laptop's menu page.
      const list = async () => { await press(!B ? '.b-list' : !phone ? '.ways a' : (await ask(() => document.querySelector('.s-bar').classList.contains('off'))) ? '.s-top .all' : '.s-bar a[data-leaf]'); await page.waitForTimeout(750); };
      const answer = await page.goto(own, { waitUntil: 'load' }); await ask(() => document.fonts.ready); await page.waitForTimeout(900);
      await page.screenshot({ path: join(out, `first-${p}-${l}-${sz}.jpg`), type: 'jpeg', quality: 85 }); shots++;
      if (answer.status() !== (kind === 'lost' ? 404 : 200) || page.url() !== own) bad(`the page answers ${answer.status()} at ${page.url().replace(base, '/')}`);

      // ----- what every page must hold -----
      const facts = await ask(({ TEL, W, l }) => {
        const d = document, html = d.documentElement, every = (q) => Array.from(d.querySelectorAll(q)), hrefs = every('a[href]').map((a) => a.getAttribute('href')), shown = (e) => e.getClientRects().length > 0;
        const named = (e) => (e.getAttribute('aria-label') || e.textContent).trim(), face = (f) => f.split(',')[0].replace(/["']/g, '').trim(), keys = (s) => { try { return Object.keys(s); } catch (e) { return []; } }, brand = ['--hand', '--latin'].map((k) => face(getComputedStyle(html).getPropertyValue(k)));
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
          h1: every('h1').length, strange,
          // Whatever is written large is written in the brand's own letters, in the sheets that open too.
          plain: every('body *').filter((e) => { const s = getComputedStyle(e); return parseFloat(s.fontSize) >= 28 && Array.from(e.childNodes).some((c) => c.nodeType === 3 && c.data.trim()) && !brand.includes(face(s.fontFamily)); }).map((e) => e.textContent.trim().slice(0, 40)),
          // A link that opens another site: https, in a tab of its own that knows nothing of this one, and with a name.
          away: every('a[href^="http"]').filter((a) => !/^https:/.test(a.href) || a.target !== '_blank' || !/noopener/.test(a.rel) || !named(a)).map((a) => a.getAttribute('href'))
        };
      }, { TEL, W: vp.width, l });
      if (facts.lang !== l || facts.dir !== (l === 'ar' ? 'rtl' : 'ltr')) bad(`language is ${facts.lang}/${facts.dir}`);
      if (!facts.noindex) bad('noindex is missing');
      if (facts.title !== T['title_' + kind]) bad(`the title is ${facts.title}`);
      if (facts.over > 1) bad(`sideways overflow ${facts.over}px`);
      if (facts.junk.length) bad(`broken words ${facts.junk.join(' ')}`);
      if (facts.empty.length) bad(`empty words: ${facts.empty.join(', ')}`);
      if (facts.strange.length) bad(`words of the other language: ${facts.strange.join(' | ')}`);
      if (facts.tels.length) bad(`wrong phone link ${facts.tels.join(' ')}`);
      if (!facts.telCount) bad('no phone link');
      if (facts.plain.length) bad(`large words that are not in the brand's letters: ${facts.plain.join(' | ')}`);
      if (facts.h1 !== 1) bad(`${facts.h1} top headings`);
      if (facts.away.length) bad(`links to other sites without a name, a tab of their own or https ${facts.away.join(' ')}`);
      if (facts.shopLinks.length) bad(`store links ${facts.shopLinks.join(' ')}`);
      if (facts.shopWords.length) bad(`ordering words ${facts.shopWords.join(', ')}`);
      if (facts.stored.length || facts.cookies) bad(`keeps ${facts.stored.join(', ')} ${facts.cookies} on the device`);
      // Every link of the site leads to a page that exists, and to a place that is on it; and a layout never leads into the other one.
      const pageOf = {}; for (const u of facts.local) { const [at, id] = u.split('#'); if (!(at in pageOf)) { const r = await page.request.get(at); pageOf[at] = r.ok() || at === own ? await r.text() : null; } if (pageOf[at] === null || (id && !pageOf[at].includes(`id="${id}"`))) bad(`dead link ${u.replace(base, '/')}`); if (!at.startsWith(base + 'assets/') && B !== at.startsWith(base + 'b/')) bad(`a link into the other layout ${u.replace(base, '/')}`); }
      // A Call is in sight on the first screen, a thumb tall, and dials the one number at once; a laptop shows the number itself.
      const call = await ask((TEL) => Array.from(document.querySelectorAll(`a[href="${TEL}"]`)).map((a) => ({ r: a.getBoundingClientRect(), t: a.textContent.replace(/\s+/g, ' ').trim(), v: getComputedStyle(a).visibility !== 'hidden' })).filter((x) => x.v && x.r.width >= 40 && x.r.height >= 44 && x.r.top >= 0 && x.r.bottom <= innerHeight + 1).map((x) => x.t), TEL);
      if (!call.length || (!phone && !call.includes(NUMBER))) bad(`no way to call in sight ${JSON.stringify(call)}`);

      // ----- the frame: six names, and what a press on them does -----
      // Six names in the client's order, in the row at the top (or the panel at the side) of a laptop and in the list of a phone; the logo, the language and, on a phone, the bar at the foot.
      const NAV = ['nav_home', 'nav_story', 'nav_locations', 'nav_menu', 'nav_contact', 'nav_franchise'].map((k) => T[k]).join('|'), inList = B && kind === 'menu';      // (the panel of the second layout's menu page lists the sections of the menu; the six names are in the list there)
      const SAYS = B ? [T.bar_more, T.bar_menu, T.bar_locations, T.call].join('|') : kind === 'menu' ? [T.nav_open, T.call, T.find_branch].join('|') : [T.nav_open, T.explore_menu, T.find_branch, T.call_a].join('|').replace(/\u00A0/g, ' ');
      const f0 = await ask(frame, Q), late = B && phone && kind === 'home';      // the second layout's bar comes when the opening with its own two buttons has gone up
      if ((inList ? f0.row !== '' : f0.row !== NAV) || f0.list !== NAV || f0.rowShown !== (!phone && !inList) || !f0.mark || !f0.lang || f0.low || f0.number !== !phone || f0.bar !== (phone && !late ? 0 : null) || f0.says !== (phone && !late ? SAYS : '')) bad(`the frame ${JSON.stringify(f0)}`);
      if (late) { await go(vp.height * 1.2, 900); const f1 = await ask(frame, Q); if (f1.bar !== 0 || f1.says !== SAYS || f1.low) bad(`the frame on the way down ${JSON.stringify(f1)}`); await go(0, 700); if ((await ask(frame, Q)).bar !== null) bad('the bar stays over the opening'); }
      if (phone || inList) {
        await list(); const a = await ask(() => { const s = document.querySelector('#sheet'); return { open: s.open, keys: s.contains(document.activeElement), low: Array.from(s.querySelectorAll('a,button')).filter((e) => e.getBoundingClientRect().height < 44).length, past: Array.from(s.querySelectorAll('nav a')).filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > innerHeight || r.left < 0 || r.right > innerWidth; }).length, no: !!s.querySelector('a[href^="tel"]').getClientRects().length, lang: !!s.querySelector('.lang').getClientRects().length }; });
        await page.keyboard.press('Escape'); await page.waitForTimeout(600); const z = await ask(() => ({ open: document.querySelector('#sheet').open, back: document.activeElement.dataset.leaf === 'sheet' }));
        if (!a.open || !a.keys || a.low || a.past || !a.no || !a.lang || z.open || !z.back) bad(`the list of names ${JSON.stringify({ a, z })}`);
      }

      const kit = { page, ctx, l, T, phone, B, Q, bad, press, go, top, ask, swipe, list, own, here, vp };
      if (kind === 'home') await home(kit);
      if (kind === 'menu') await menu(kit);
      if (kind === 'lost') {
        // What happened, in the visitor's language, and one way home, all in one window.
        const x = await ask((q) => { const s = document.querySelector(q), bar = document.querySelector('#bar').getBoundingClientRect(), foot = bar.height ? bar.top : innerHeight, as = Array.from(s.querySelectorAll('a')), r = as[0].getBoundingClientRect(); return { h1: s.querySelector('h1').textContent.trim(), line: s.querySelector('.line,.lead').textContent.trim(), go: as.map((a) => new URL(a.href).pathname).join(), name: as[0].textContent.trim(), in: r.top >= 0 && r.bottom <= foot - 8, tall: r.height >= 44 }; }, B ? '.gone' : '.lost');
        if (x.h1 !== T.nf_title || x.line !== T.nf_text || x.go !== new URL(here).pathname || x.name !== T.nf_home || !x.in || !x.tall) bad(`the page for a lost address ${JSON.stringify(x)}`);
        await press(B ? '.gone .btn' : '.lost .btn'); await page.waitForURL(here, { timeout: 5000 }).catch(() => bad('the way home does not lead home')); await page.goBack(); await page.waitForTimeout(700);
      }

      // ----- low windows, small phones, and the widths between -----
      for (const [w, h] of phone ? [[390, 664], [360, 640], [375, 553], [320, 568], [844, 390]] : [[1280, 520], [932, 370], [900, 1100], [1024, 700], [1600, 900], [1920, 1080]]) {
        await page.setViewportSize({ width: w, height: h }); await go(0, 650);
        const o = await ask((Q) => {
          const shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', bar = document.querySelector('#bar'), foot = shown(bar) ? bar.getBoundingClientRect().top : innerHeight, off = [];
          // Letters by their ink, not by the box of their line (a large title's box reaches far beyond what is drawn); everything else by its box.
          const ink = (e) => { const box = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 }; __ink(e).forEach((q) => { box.l = Math.min(box.l, q.l); box.r = Math.max(box.r, q.r); box.t = Math.min(box.t, q.t); box.b = Math.max(box.b, q.b); }); return box.r < box.l ? null : box; };
          const parts = Array.from(document.querySelectorAll(`${Q.head} a, ${Q.bar} a, ${Q.open} .two a, ${Q.open} .b-film, ${Q.open} .lead>span, ${Q.open} h1>span, .lost h1, .lost .line, .lost a`)).filter(shown).map((e) => { const q = e.getBoundingClientRect(), i = e.matches('a,button') ? null : ink(e); return { e, n: (e.textContent.trim() || e.getAttribute('aria-label') || e.className).slice(0, 22), l: q.left, r: q.right, t: q.top, b: q.bottom, ...i, say: e.closest('h1,.lead') }; });
          parts.forEach((x, i) => {
            if (x.l < -1 || x.r > innerWidth + 1) off.push(`${x.n} leaves the window by its side`);
            if (x.e.closest(Q.open + ',.lost') && x.b > foot + 1) off.push(`${x.n} lies under the foot of the window`);
            parts.slice(i + 1).forEach((y) => { if (!(x.say && x.say === y.say) && !x.e.contains(y.e) && !y.e.contains(x.e) && x.l < y.r - 1 && y.l < x.r - 1 && x.t < y.b - 1 && y.t < x.b - 1) off.push(`${x.n} lies over ${y.n}`); });
          });
          return { n: parts.length, over: document.documentElement.scrollWidth - innerWidth, off };
        }, Q);
        if (o.n < (p === 'b-menu' ? 3 : 4) || o.over > 0 || o.off.length) bad(`in a window of ${w} x ${h}: ${JSON.stringify(o)}`);
        const lid = await ask(covered); if (lid.length) bad(`in a window of ${w} x ${h} something unseen lies over ${lid.join(', ')}`);
        if (kind === 'menu') {
          await ask(() => document.querySelector('#d-23359335 .see').click()); await page.waitForTimeout(700);
          const big = await ask(large); if (big.off.length) bad(`a dish large in a window of ${w} x ${h}: ${big.off.join(', ')}`); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
          await go(await ask(() => MK.land.sandwiches()), 1100); const m = await ask(row, Q); if (m.length) bad(`deep in the menu in a window of ${w} x ${h}: ${m.join(', ')}`);
        }
      }
      await page.setViewportSize(vp); await page.waitForTimeout(500);

      // ----- a first visit in jumps of exactly a window, down to the start of a chapter with pictures: Chrome can leave a picture dark that waited just below the window (it did, with decoding="async") -----
      if (kind === 'home') for (const some of [['charcoal', 'branches', 'menu'], ['guests', 'contact', 'franchise', 'foot']]) await Promise.all(some.map(async (id) => {
        const first = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: locale(l), isMobile: phone, hasTouch: phone }), v = await first.newPage(); await v.goto(own, { waitUntil: 'load' }); await v.waitForTimeout(700);
        const end = await v.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY) - 2, id);
        for (let y = end % vp.height; y <= end; y += vp.height) { await v.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await v.waitForTimeout(350); }
        await v.waitForTimeout(500); const list = await v.evaluate(spots), dark = list.length ? await flat((await v.screenshot({ type: 'jpeg', quality: 80 })).toString('base64'), list) : [];
        if (dark.length) bad(`at the start of #${id} pictures came and were not drawn: ${dark.join(', ')}`); await first.close();
      }));

      // ----- the whole way down, as a visitor sees it: every picture comes, nothing is wider than the window, and the sheet of what was seen -----
      await page.goto(own, { waitUntil: 'load' }); await ask(() => document.fonts.ready); await page.waitForTimeout(700);
      const pics = [], step = vp.height * (kind === 'home' ? .5 : .8), lids = new Set(), pale = new Set(), faint = new Set(); let wide = 0;
      for (let y = 0, n = 0; ; y += step, n++) {
        const end = await ask((v) => { scrollTo({ top: v, behavior: 'instant' }); return document.documentElement.scrollHeight - innerHeight; }, y); await page.waitForTimeout(phone ? 420 : 480);
        wide = Math.max(wide, await ask(() => document.documentElement.scrollWidth - innerWidth)); (await ask(covered)).forEach((x) => lids.add(x)); (await ask(dim)).forEach((x) => pale.add(x)); (await ask(washed)).forEach((x) => faint.add(x)); pics.push((await page.screenshot({ type: 'jpeg', quality: 70 })).toString('base64')); if (y >= end || n > 90) break;
      }
      if (wide > 0) bad(`the page grows ${wide}px wider than the window on the way down`);
      if (lids.size) bad(`something unseen lies over ${[...lids].join(', ')}`);
      if (pale.size) bad(`words that are not fully there on the way down: ${[...pale].join(' | ')}`);
      if (faint.size) bad(`words too near to the colour they stand on: ${[...faint].join(' | ')}`);
      const k = phone ? .62 : .36; await sheet(pics, Math.round(vp.width * k), Math.round(vp.height * k), phone ? 9 : 5, `${p}-${l}-${sz}.jpg`);
      await page.waitForTimeout(900); const broken = await ask(() => Array.from(document.images).filter((i) => { const q = i.getBoundingClientRect(); return q.width && q.right > 0 && q.left < innerWidth && !i.closest('dialog') && (!i.complete || !i.naturalWidth); }).map((i) => (i.currentSrc || i.src).split('/').pop()));      // (a photograph waiting beside the window is fetched when its turn comes)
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
      const a = await c.newPage(), B = p.startsWith('b-'), kind = kindOf(p), oops = (m) => problems.push(`${l} ${sz} ${p}, ${quiet ? 'movement turned off' : 'without scripts'}: ${m}`); await a.goto(base + folder(p, l) + REST[kind], { waitUntil: 'load' }); await a.waitForTimeout(500);
      // Without movement every word stands there, but for what a name or a button brings up; without scripts all of it but the form, which nothing could send, and nothing plays by itself. (Rows of buttons are left out: on a phone the
      // bar at its foot holds some of them, and each is pressed elsewhere.)
      const s = await a.evaluate((quiet) => { const away = quiet ? '[data-deck] li:not(.on),.br:not(.on) .det,.trio li:not(.on),.pick,.ask' : '.pick,.map,.ask', seen = [], all = Array.from(document.querySelectorAll('main h1, main h2, main h3, main h4, main p, main li, main dt, main dd, main blockquote, main figcaption, footer p')).filter((e) => !e.matches('[role="status"],.hid') && !e.closest('[hidden],[aria-hidden="true"],noscript,.hid') && !e.closest(away) && !e.matches('.two, .do') && !e.querySelector(':scope>[hidden]:only-child') && getComputedStyle(e).display !== 'contents' && e.textContent.trim()).filter((e) => { const off = () => { if (!e.getClientRects().length) return true; for (let x = e; x; x = x.parentElement) { const g = getComputedStyle(x); if (g.visibility === 'hidden' || +g.opacity < .98) return true; } return false; }; if (!off()) { seen.push(e.textContent.trim()); return false; } return true; }), hid = all.filter((e) => !seen.some((t) => t.includes(e.textContent.trim()))).map((e) => e.textContent.trim().slice(0, 30));      /* (a line that has two places, one for each kind of window, has to stand in one of them) */ return { hid, over: document.documentElement.scrollWidth - innerWidth, plays: Array.from(document.querySelectorAll('video')).filter((v) => !v.paused).length, moves: quiet ? document.getAnimations().filter((x) => x.playState === 'running' && !(x.effect && x.effect.getTiming().duration < 400)).length : 0 }; }, quiet);
      if (s.hid.length || s.over > 0 || s.plays || s.moves) oops(JSON.stringify(s));
      // And the picture of the opening fills its place, in both directions of reading.
      if (kind === 'home') { const f = await a.evaluate((q) => { const r = (q) => { const x = document.querySelector(q).getBoundingClientRect(); return [x.left, x.top, x.right, x.bottom].map(Math.round); }, i = document.querySelector(q + ' img'); return { box: r(q), pic: r(q + ' img'), come: i.complete && i.naturalWidth > 0, tall: r(q)[3] - r(q)[1] }; }, look(B).open + ' .film'); if (!f.come || f.tall < 200 || f.pic[0] > f.box[0] || f.pic[1] > f.box[1] || f.pic[2] < f.box[2] || f.pic[3] < f.box[3]) oops(`the picture of the opening ${JSON.stringify(f)}`); }
      if (!quiet) {
        const plain = (w) => w.replace(/[\u2066-\u2069]/g, '').replace(/\|/g, ' ').replace(/\s+/g, ' '), body = plain((await a.textContent('body')) || ''), T = TEXT[l], n = (k, to) => Array.from({ length: to }, (x, i) => T[k + (i + 1)]);
        const both = [T.lead, T.lead_2, T.story_line, T.y1985_p, ...n('story_', 4), T.story_end, ...[1, 2, 3].flatMap((i) => [T['sig_' + i], T[`sig_${i}_p`]]), T.loc_text, ...BUSINESS.branches.map((b) => T['br_' + b.key]), ...[1, 2, 3, 4].flatMap((i) => [T['four_' + i], T[`four_${i}_p`]]), T.ct_line, T.ct_for, ...n('why_', 5), ...n('fr_', 4), T.fr_end, T.ft_line];
        const want = { home: B ? both.concat(REVIEWS.map((r) => r.text)) : both, menu: DISHES.map((d) => d[l]), lost: [T.nf_title, T.nf_text] }[kind].map(plain).filter((w) => !body.includes(w));
        if (want.length || (await a.getAttribute('html', 'lang')) !== l) oops(`the page does not say ${want.slice(0, 4).join(' | ')}`);
      }
      await a.close();
    }));
    await c.close();
  }

  // ----- who reads which language -----
  // An Arabic address is Arabic for everybody. An Arabic reader who comes to an English address for the first time is led to the same page, and the same place on it, in Arabic; whoever has
  // chosen English keeps it. In both layouts.
  for (const d of ['', 'b/']) if (pages.includes(d ? 'b-home' : 'home') && (!runs || runs.includes('ar-phone'))) {
    const oops = (m) => problems.push(`the languages: ${m}`), see = async (loc, path, before) => { const c = await browser.newContext({ viewport: sizes.phone, locale: loc, isMobile: true, hasTouch: true }), a = await c.newPage(); await c.route((u) => !u.href.startsWith(base) && !u.href.startsWith('blob:'), (r) => r.abort()); if (before) await c.addInitScript((v) => { try { if (!localStorage.getItem('mankal-lang')) localStorage.setItem('mankal-lang', v); } catch (e) {} }, before); await a.goto(base + d + path); await a.waitForTimeout(700); const s = await a.evaluate(() => document.documentElement.lang + ' ' + location.pathname + location.hash); return { c, a, s }; };
    for (const [loc, path, before, want] of [['en-US', 'ar/', null, 'ar ar/'], ['en-US', 'ar/menu', null, 'ar ar/menu'], ['en-US', '', null, 'en '], ['ar-JO', '', null, 'ar ar/'], ['ar', 'menu#sauces', null, 'ar ar/menu#sauces'], ['ar-JO', '#br-sweifieh', null, 'ar ar/#br-sweifieh'], ['ar-JO', '', 'en', 'en '], ['en-US', 'menu', 'ar', 'ar ar/menu'], ['ar-JO', 'an/old/address', null, d ? 'ar b/ar/an/old/address' : 'ar ar/an/old/address']]) { const r = await see(loc, path, before), w = d && !want.includes(' b/') ? want.replace(' ', ' b/') : want; if (r.s !== w.replace(' ', ' /')) oops(`${loc}${before ? ', chose ' + before : ''} at /${d}${path} sees ${r.s}, not ${w}`); await r.c.close(); }
    // One press on the language, and the choice holds the next time.
    const r = await see('ar-JO', ''); await r.a.locator(d ? '.s-top .lang' : '.top .lang').tap(); await r.a.waitForURL(base + d, { timeout: 5000 }).catch(() => {}); await r.a.waitForTimeout(500); const s1 = await r.a.evaluate(() => document.documentElement.lang); const again = await r.c.newPage(); await again.goto(base + d); await again.waitForTimeout(500); const s2 = await again.evaluate(() => document.documentElement.lang + ' ' + location.pathname); if (s1 !== 'en' || s2 !== 'en /' + d) oops(`English was chosen, and then ${s1}, ${s2}`); await r.c.close();
  }
  await browser.close(); host.close();
  console.log(`${shots} captures in ${out}${runs || process.env.PAGES ? ` (only ${runs ? runs.join(' ') : 'all sizes'}, ${pages.join(' ')})` : ''}`);
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();

// ----- the frame as it stands: the names, the logo, the language, the number, the bar (runs in the page) -----
function frame(Q) {
  const shown = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', one = (q) => document.querySelector(q), names = (q) => Array.from(document.querySelectorAll(q)).map((a) => a.textContent.replace(/\s+/g, ' ').trim()).join('|'), bar = one(Q.bar), c = one(Q.mark).getBoundingClientRect(), up = shown(bar);
  return { row: names(Q.row), rowShown: shown(one(Q.row)), list: names('#sheet nav a'), mark: c.width > 40 && c.left >= 0 && c.right <= innerWidth && c.top >= 0, lang: shown(one(Q.tongue)), number: shown(one(Q.number)), bar: up ? Math.round(innerHeight - bar.getBoundingClientRect().bottom) : null, says: up ? Array.from(bar.querySelectorAll('a')).map((a) => (a.textContent.trim() || a.getAttribute('aria-label')).replace(/\u00A0/g, ' ')).join('|') : '', low: Array.from(document.querySelectorAll(`${Q.head} a, ${Q.head} button, ${Q.bar} a`)).filter((e) => shown(e) && e.getBoundingClientRect().height < Q.low).length };
}

// ----- letters by their ink, line by line: where they are drawn, not where the box of their line reaches (put into every page as __ink) -----
function ink() {
  const pen = document.createElement('canvas').getContext('2d');
  window.__ink = (e) => {
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), lines = []; let n;
    while ((n = walk.nextNode())) {
      if (!n.data.trim() || n.parentElement.closest('.hid')) continue; const s = getComputedStyle(n.parentElement), g = document.createRange(); g.selectNodeContents(n); pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const m = pen.measureText(s.textTransform === 'uppercase' ? n.data.toUpperCase() : n.data); const all = Array.from(g.getClientRects()).filter((q) => q.width >= 1), one = all.length === 1 && /^(normal|0px)$/.test(s.letterSpacing) && s.direction === 'ltr' && n.data === n.data.trim();      // in one line its first and its last letter are measured too
      for (const q of all) { const base = q.top + m.fontBoundingBoxAscent; lines.push({ l: one ? q.left - m.actualBoundingBoxLeft : q.left, r: one ? q.left + m.actualBoundingBoxRight : q.right, t: base - m.actualBoundingBoxAscent, b: base + m.actualBoundingBoxDescent }); }
    }
    return lines;
  };
}

// ----- the pictures in sight: the middle of the part of each that is seen, when nothing lies over it and no round window cuts it off (runs in the page) -----
function spots() {
  const all = document.createElement('style'); all.textContent = '*{pointer-events:auto!important}'; document.head.append(all);
  const list = Array.from(document.images).map((e) => {
    const r = e.getBoundingClientRect(), l = Math.max(0, r.left), t = Math.max(0, r.top), w = Math.min(innerWidth, r.right) - l, h = Math.min(innerHeight, r.bottom) - t, x = l + w / 2, y = t + h / 2; let seen = 1;
    if (w < 60 || h < Math.min(110, r.height * .4)) return null; const on = document.elementFromPoint(x, y); if (!on || !(on === e || on.contains(e))) return null;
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
  const ground = (s) => s.backgroundImage !== 'none' || !/^transparent$|, 0\)$/.test(s.backgroundColor), side = (e) => ['::before', '::after'].some((p) => { const s = getComputedStyle(e, p); return s.content !== 'none' && +s.opacity > .3 && ground(s); });
  const drawn = (e, x, y) => seen(e) > .3 && (e.matches('img,video,canvas,svg,svg *') || ground(getComputedStyle(e)) || side(e) || __ink(e).some((q) => x > q.l - 24 && x < q.r + 24 && y > q.t - 24 && y < q.b + 24));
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
    const e = n.parentElement; if (!n.data.trim() || e.closest('script,style,noscript,dialog,[hidden],.hid,.by,[aria-hidden="true"],[data-deck] li:not(.on),.br:not(.on) .det,.trio li:not(.on),.tabbar') || !e.getClientRects().length) continue;
    const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    for (let x = e, o = 1; x; x = x.parentElement) { const s = getComputedStyle(x); o *= +s.opacity; if (o < .98 || s.visibility === 'hidden') { out.add(n.data.trim().slice(0, 30)); break; } }
  }
  return [...out];
}

// ----- words too near to the colour they stand on (a title that is red on red is there, and nobody reads it). Where a picture, a film or a run of colours lies under a word, its contrast is
// measured in photographs instead (runs in the page) -----
function washed(q) {
  const num = (c) => { const m = (c.match(/-?[\d.]+(?:e-?\d+)?/g) || []).map(Number), f = /^color\(srgb/.test(c) ? 255 : /^rgba?\(/.test(c) ? 1 : 0; return f && m.length > 2 ? [m[0] * f, m[1] * f, m[2] * f, m.length > 3 ? m[3] : 1] : null; };
  const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const through = (e) => { let o = 1; for (let k = e; k; k = k.parentElement) o *= +getComputedStyle(k).opacity; return o; }, out = new Map(), all = document.createElement('style'); all.textContent = '*{pointer-events:auto!important}'; document.head.append(all);
  const walk = document.createTreeWalker(document.querySelector(q || 'body'), NodeFilter.SHOW_TEXT), g = document.createRange(); let n;
  while ((n = walk.nextNode())) {
    const e = n.parentElement, d = e.closest('dialog'); if (!n.data.trim() || e.closest('script,style,noscript,.hid,[aria-hidden="true"]') || (d && !d.open) || getComputedStyle(e).visibility === 'hidden') continue;
    g.selectNodeContents(n); const r = Array.from(g.getClientRects()).find((r) => r.width > 2 && r.left >= 0 && r.right <= innerWidth && r.top + r.height / 2 > 0 && r.top + r.height / 2 < innerHeight); if (!r || through(e) < .98) continue;
    const at = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2), i = at.findIndex((x) => x === e); if (i < 0) continue;
    let ground = [0, 0, 0], left = 1, known = true;      // the colours under the word, one laid over the other, until nothing shines through
    for (const [k, x] of at.entries()) {
      const s = getComputedStyle(x), c = num(s.backgroundColor), side = ['::before', '::after'].some((p) => { const t = getComputedStyle(x, p); return t.content !== 'none' && t.position === 'absolute' && (t.backgroundImage !== 'none' || (num(t.backgroundColor) || [0, 0, 0, 1])[3] > 0) && parseFloat(t.height) > r.height * .6; });
      if (x.matches('img,video,canvas,svg,svg *') || s.backgroundImage !== 'none' || !c || side) { known = false; break; } const a = c[3] * through(x); if (!a) continue; if (k < i) { known = false; break; }      // (something lies over the word: it is not the word that is seen)
      ground = ground.map((v, j) => v + c[j] * a * left); left *= 1 - a; if (left < .01) break;
    }
    const s = getComputedStyle(e), ink = num(s.webkitTextFillColor || s.color); if (!known || left > .01 || !ink) continue;
    const ratioNow = ratio(ground.map((v, j) => ink[j] * ink[3] + v * (1 - ink[3])), ground), px = parseFloat(s.fontSize), big = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700); if (ratioNow < (big ? 3 : 4.5)) out.set(n.data.trim().slice(0, 30), `${n.data.trim().slice(0, 30)} ${ratioNow.toFixed(1)}`);
  }
  all.remove(); return [...out.values()];
}

// ----- the home page, chapter by chapter. Both layouts say the same things; where they do them in another way, B is the second one -----
async function home({ page, ctx, l, T, phone, B, Q, bad, press, go, top, ask, swipe, list, own, here, vp }) {
  const close = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(700); };
  const show = async (q, ms = 700) => { await ask((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), q); await page.waitForTimeout(ms); };
  const clean = (s) => s.replace(/[\u2066-\u2069]/g, '').replace(/\|/g, ' ').replace(/\s+/g, ' ').trim(), words = async (q) => (await ask((q) => Array.from(document.querySelectorAll(q)).map((e) => e.textContent), q)).map(clean);
  const same = (what, got, want) => { const w = want.map(clean); if (got.join('#') !== w.join('#')) { const i = Math.max(0, got.findIndex((x, k) => x !== w[k])); bad(`${what}: "${got[i]}" and not "${w[i]}" (${got.length} of ${w.length})`); } };
  const film = () => ask(() => { const d = document.querySelector('#show'), v = d.querySelector('video'), a = d.querySelector('.cap a'); return { open: d.open, src: (v.currentSrc || v.src).split('/').pop(), muted: v.muted, controls: v.controls, name: d.getAttribute('aria-label'), cap: d.querySelector('.cap b').textContent, say: d.querySelector('.cap span').textContent, link: a.hidden ? '' : a.href, others: Array.from(document.querySelectorAll('video')).filter((x) => x !== v && !x.paused).length }; });
  const quiet = (q) => ask((q) => { const d = document.querySelector('#show'); return { open: d.open, back: !!document.activeElement.closest(q), src: d.querySelector('video').getAttribute('src') }; }, q), shut = (x) => !x.open && x.back && !x.src;
  // What goes along by itself is pressed where it is at that moment, in the part of it that is in the window: a finger simply lands on it, and for a mouse it stands still first.
  const caught = async (q) => {
    const mid = () => ask((q) => { const r = document.querySelector(q).getBoundingClientRect(), a = Math.max(8, r.left), b = Math.min(innerWidth - 8, r.right); return [(a + b) / 2, r.top + r.height / 2, b - a]; }, q); let [x, y, w] = await mid();
    for (let n = 0; w < 60 && n < 12; n++) { await swipe(q.split(' ')[0]); [x, y, w] = await mid(); } if (w < 60) { bad(`${q} does not come into the window`); return; }
    if (phone) { await page.touchscreen.tap(x, y); return; } await page.mouse.move(x, y); await page.waitForTimeout(500); [x, y] = await mid(); await page.mouse.click(x, y);
  };
  // A sheet over the page: it opens at a press, takes the keyboard, says its words, and goes again, back to what was pressed.
  const leaf = async (q, id, want, out) => {
    await show(q, 500); await press(q); await page.waitForTimeout(850); const got = await words(`#${id} h2, #${id} p:not(.do)`);
    const a = await ask(async (id) => { const d = document.getElementById(id), i = Array.from(d.querySelectorAll('img')); for (let n = 0; n < 30 && i.some((x) => !x.complete); n++) await new Promise((r) => setTimeout(r, 100)); return { open: d.open, in: d.contains(document.activeElement), over: d.scrollWidth - d.clientWidth, pics: i.every((x) => x.naturalWidth > 0), low: Array.from(d.querySelectorAll('a,button')).filter((e) => e.getBoundingClientRect().height < 44).length }; }, id);
    const near = await ask(washed, '#' + id); if (near.length) bad(`the sheet ${id}: words too near to the colour they stand on: ${near.join(' | ')}`);
    same(`the sheet ${id}`, got, want); const y0 = await ask(() => Math.round(scrollY)), at0 = page.url(); if (out) { await page.goBack(); await page.waitForTimeout(700); } else await close();      // (the browser's own way back takes a sheet away as well, and leaves the page where it stands)
    const z = await ask(({ id, q }) => ({ open: document.getElementById(id).open, back: document.activeElement === document.querySelector(q), y: Math.round(scrollY) }), { id, q }); if (!a.open || !a.in || a.over > 0 || !a.pics || a.low || z.open || !z.back || z.y !== y0 || page.url() !== at0) bad(`the sheet ${id} ${JSON.stringify({ a, z })}`);
  };

  // ----- the opening: the words and the two ways on, all in the first window (on a phone the first layout has them in its bar); the film stops and goes on at a press, starts again when the
  // phone stops it, and rests while it cannot be seen -----
  const bare = (s) => clean(s).replace(/ /g, ''), ways = B || !phone ? `${Q.open} .two a` : '.bar .m, .bar a[href$="#branches"]', say = await words(`h1, ${Q.open} .lead`), says = await words(ways);
  const o = await ask(({ Q, ways }) => { const r = (e) => e.getBoundingClientRect(), as = Array.from(document.querySelectorAll(ways)), lead = document.querySelector(Q.open + ' .lead'); return { ways: as.map((a) => (a.pathname === location.pathname ? '' : a.pathname.split('/').pop()) + a.hash).join(), out: as.concat(lead).filter((e) => r(e).top < 0 || r(e).bottom > innerHeight + 1 || (e.matches('a') && r(e).height < 44)).length, film: r(document.querySelector(Q.open + ' .film')).height / innerHeight }; }, { Q, ways });
  if (bare(say[0]) !== bare(T.hero_lines) || say[1] !== clean(`${T.lead} ${T.lead_2}`) || o.ways !== 'menu,#branches' || says.join('|') !== `${T.explore_menu}|${T.find_branch}` || o.out || o.film < .3) bad(`the opening ${JSON.stringify({ say, says, o })}`);
  const plays = () => ask((q) => { const v = document.querySelector(q), b = document.querySelector('.b-film'); return { on: v.classList.contains('on') && !v.paused && v.muted && v.src.startsWith('blob:'), t: v.currentTime, off: b.getAttribute('aria-pressed'), say: b.getAttribute('aria-label'), seen: !b.hidden && b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44 }; }, Q.open + ' video');
  const runs = await page.waitForFunction((q) => { const v = document.querySelector(q); return v.classList.contains('on') && !v.paused && v.muted && v.currentTime > .1 && v.src.startsWith('blob:'); }, Q.open + ' video', { timeout: 9000 }).then(() => true, () => false);
  if (!runs) bad('the film of the opening does not start');
  else {
    if (!(await ask(async (q) => { const v = document.querySelector(q); v.pause(); await new Promise((r) => setTimeout(r, 1200)); return !v.paused; }, Q.open + ' video'))) bad('the film of the opening does not start again after a stop');
    await press('.b-film'); await page.waitForTimeout(1200); const p1 = await plays(); await page.waitForTimeout(500); const p2 = await plays(); await press('.b-film'); await page.waitForTimeout(900); const p3 = await plays();
    if (!p1.seen || p1.on || p2.t !== p1.t || p1.off !== 'true' || p1.say !== T.move_play || !p3.on || p3.off !== 'false' || p3.say !== T.move_pause) bad(`the button that stops the film ${JSON.stringify({ p1, p2, p3 })}`);
    await go(vp.height * 1.7, 900); const r1 = await plays(); await go(0, 1200); const r2 = await plays(); if (r1.on || !r2.on) bad(`the film out of sight and back ${JSON.stringify({ r1, r2 })}`);
    // The same sign stops whatever else moves by itself: the strips, the signature, the dishes, the three films, the fire.
    await press('.b-film'); await page.mouse.move(2, 2); const stir = [];
    const rests = async (name, box, ms, read, more) => { await show(box, 1500); const a = JSON.stringify(await ask(read, more || box)); await page.waitForTimeout(ms); if (JSON.stringify(await ask(read, more || box)) !== a) stir.push(name); };
    const which = (q) => Array.from(document.querySelectorAll(q + ' li')).findIndex((x) => x.classList.contains('on')), slid = (q) => new DOMMatrix(getComputedStyle(document.querySelector(q + ' ul')).transform).e;
    if (B) { await rests('the photographs', '.s-story .strip', 1100, slid); await rests('the three films', '.trio', 700, (q) => Array.from(document.querySelectorAll(q + ' video')).map((v) => v.currentTime)); await rests('the guests', '.s-says .strip', phone ? 7000 : 1100, slid); } else await rests('the signature', '.sig ul', 8200, which, '.sig');
    if (B || phone) await rests('the dishes', `${Q.dishes}>ul`, 5600, which, Q.dishes);
    if (!B) { await go(1e7, 1500); const n = await ask(async () => { const P = CanvasRenderingContext2D.prototype, was = P.drawImage; let n = 0; P.drawImage = function (...a) { n++; return was.apply(this, a); }; await new Promise((r) => setTimeout(r, 900)); P.drawImage = was; return n; }); if (n) stir.push(`the fire (${n})`); }
    if (stir.length) bad(`the sign in the opening does not stop ${stir.join(', ')}`);
    await go(0, 700); await press('.b-film'); await page.waitForTimeout(900); if (!(await plays()).on) bad('the sign in the opening does not let things move again');
  }

  // ----- the story: word for word, short on the page and whole in its sheet -----
  same('the story', await words(B ? '.y85 p:last-child, #h-story, .s-story .hd .line, .s-story .first, .figs p>span, .sums .fam, .s-story .strip li:first-child .tape span, #ends' : '#h-story, .story .hd .line, .years .one p, .years figcaption, .years li>p:not(.hid)'), B ? [T.fact_1_k, T.story_title, T.story_line, T.y1985_p, T.fact_2_k, T.fact_3_k, T.story_3, `${T.song} ${T.reel_text}`, T.story_end] : [T.story_title, T.story_line, T.fact_1_k, T.y1985_p, T.st_gardens, T.fact_2_k, T.reel_text, T.fact_3_k]);
  same('the three figures', await words(B ? '.s-story .year, .sums b.t' : '.years b.t'), [T.fact_1, T.fact_2, T.fact_3]);
  await leaf('.more[href="#tale"]', 'tale', [T.story_title, T.story_line, T.story_1, T.story_2, T.story_3, T.story_4, T.story_end]);
  if (!B) {
    // One thin line goes along the years: it is not there before them, half there in the middle, and whole at their end.
    const drawn = () => ask(() => Array.from(document.querySelectorAll('.years .rule i')).filter((i) => i.getClientRects().length).map((i) => { const m = new DOMMatrix(getComputedStyle(i).transform); return Math.round(Math.min(Math.abs(m.a), Math.abs(m.d)) * 100) / 100; }));
    const y0 = await top('.years'), high = await ask(() => document.querySelector('.years').offsetHeight); await go(y0 - vp.height * .98, 900); const d0 = await drawn(); await go(y0 - vp.height * .45, 1100); const d1 = await drawn(); await go(y0 + high - vp.height * .5, 1100); const d2 = await drawn();
    if (!d0.length || d0.some((x) => x > .1) || !d1.some((x) => x > .02 && x < .98) || d2.some((x) => x < .99)) bad(`the line along the years ${JSON.stringify({ d0, d1, d2 })}`);
  }
  // The song opens on a page of its own, with sound, and nothing else plays meanwhile.
  await show('.tape'); await (B ? caught('.strip .tape') : press('.tape')); await page.waitForTimeout(1600); const song = await film(); await close(); const s0 = await quiet('.tape');
  if (!song.open || !/^wal-shu-zaman-(av1|hevc|h264)\.mp4$/.test(song.src) || song.muted || !song.controls || song.name !== T.song || song.cap !== T.song || song.say !== T.reel_text || !/^https:\/\/www\.youtube\.com\/watch\?v=/.test(song.link) || song.others || !shut(s0)) bad(`the song ${JSON.stringify({ song, s0 })}`);

  // ----- a strip goes along by itself, stands still at a press and goes on at the next, and follows a finger (the second layout) -----
  const strip = async (box, stop, goOn) => {
    const at = () => ask((q) => new DOMMatrix(getComputedStyle(document.querySelector(q + ' ul')).transform).e, box), hold = box + ' .hold'; await page.mouse.move(2, 2); await show(box, 1400); const from = await at(); for (let n = 0; n < 45 && Math.abs((await at()) - from) < 2; n++) await page.waitForTimeout(200);      // (the one that begins with the song leaves it standing for some seconds first)
    const x0 = await at(); await page.waitForTimeout(700); const x1 = await at(); await press(hold); await page.mouse.move(2, 2); await page.waitForTimeout(900);
    const x2 = await at(); await page.waitForTimeout(600); const x3 = await at(), b = await ask((h) => { const e = document.querySelector(h); return { off: e.getAttribute('aria-pressed'), say: e.getAttribute('aria-label'), high: e.getBoundingClientRect().height }; }, hold);
    await swipe(box); const x4 = await at(); await press(hold); await page.mouse.move(2, 2); await page.waitForTimeout(1500); const x5 = await at(); await page.waitForTimeout(500); const x6 = await at();
    if (Math.abs(x1 - x0) < 3 || Math.abs(x3 - x2) > .5 || b.off !== 'true' || b.say !== T[goOn] || b.high < 44 || Math.abs(x4 - x3) < 60 || Math.abs(x6 - x5) < 3) bad(`the strip ${box} ${JSON.stringify({ x0, x1, x2, x3, b, x4, x5, x6 })}`);
    const own = await ask((q) => { const i = Array.from(document.querySelectorAll(q + ' li:not([aria-hidden]) img')).map((x) => x.src.split('/').pop()); return i.length - new Set(i).size; }, box); if (own) bad(`the strip ${box} shows a picture twice`);
  };
  if (B) { await ask(() => document.activeElement.blur()); await strip('.s-story .strip', 'mem_pause', 'mem_play'); }

  // ----- the family table and the deep red wall (the first layout): the picture opens to the whole width; the wall stands still while the next sheet slides over it -----
  if (!B) {
    const open = () => ask(async () => { const p = document.querySelector('.table .ph'), i = p.querySelector('img'), r = p.getBoundingClientRect(), c = getComputedStyle(p).clipPath; for (let n = 0; n < 30 && !i.complete; n++) await new Promise((r) => setTimeout(r, 100)); return { cut: c === 'none' ? 0 : parseFloat(c.split(' ')[1] || c.replace(/[^\d.]/g, '')), wide: Math.round(r.width) >= Math.floor(document.body.getBoundingClientRect().width) - 1, come: i.complete && i.naturalWidth > 0, alt: i.alt }; });
    const y0 = await top('.hinge'); await go(y0 - vp.height * .8, 700); const a = await open(); await go(y0 - vp.height * .1, 900); const b = await open(); if (!(a.cut > 4) || b.cut || !b.wide || !b.come || b.alt !== T.pic_table) bad(`the family table ${JSON.stringify({ a, b })}`);
    const still = () => ask(() => ({ wall: Math.round(document.querySelector('.deep').getBoundingClientRect().top), next: Math.round(document.querySelector('.places').getBoundingClientRect().top), want: Math.min(MK.sign(), MK.high() - document.querySelector('.deep').offsetHeight) })), y1 = await top('.places'); await go(y1 - vp.height * .6, 600); const c = await still(); await go(y1 - vp.height * .3, 600); const d = await still();
    if (Math.abs(c.wall - c.want) > 1 || Math.abs(d.wall - d.want) > 1 || Math.abs(c.next - d.next - vp.height * .3) > 2) bad(`the deep red wall ${JSON.stringify({ c, d })}`);
    same('the last words of the story', await words('.deep .then, .deep .last'), [T.story_3, T.story_end]);
  }

  // ----- the signature: its three points, each with its picture (the first layout) or its film (the second), by name and with a finger -----
  const sig = B ? '.trio' : '.sig';
  same('the signature', await words(`#h-sig, ${sig} h3, ${sig} .tx p`), [T.sig_title, ...[1, 2, 3].flatMap((n) => [T['sig_' + n], T[`sig_${n}_p`]])]);
  const point = () => ask((q) => { const lis = Array.from(document.querySelectorAll(q + ' li')), on = lis.findIndex((x) => x.classList.contains('on')), e = lis[on], i = e.querySelector('.ph img'), r = e.querySelector('.tx').getBoundingClientRect(), v = lis.map((x) => x.querySelector('video')); return { on, n: lis.filter((x) => x.classList.contains('on')).length, name: Array.from(document.querySelectorAll(q + ' button[aria-pressed]:not(.hold)')).findIndex((b) => b.getAttribute('aria-pressed') === 'true'), come: i.complete && i.naturalWidth > 0, in: r.left >= -1 && r.right <= innerWidth + 1, plays: v.map((x, k) => (x && !x.paused ? k : '')).join('') }; }, sig);
  const chapter = async () => (B ? show('.trio ul', 1600) : go(await ask(() => MK.land.charcoal()), 1600)); await chapter();
  const on = () => ask((q) => Array.from(document.querySelectorAll(q + ' li')).findIndex((x) => x.classList.contains('on')), sig), from = await on(); await page.mouse.move(2, 2); for (let n = 0; n < 60 && (await on()) === from; n++) await page.waitForTimeout(200); if ((await on()) === from) bad('the signature does not go on by itself');
  const good3 = (x, n) => x.on === n && x.n === 1 && x.name === n && x.come && x.in && x.plays === (B ? String(n) : '');
  for (const n of [1, 2, 0]) { if (B && phone) await show(`.trio li:nth-child(${n + 1}) button`, 300); await press(B ? `.trio li:nth-child(${n + 1}) h3 button` : `.sig .pick [data-n="${n}"]`); await page.waitForTimeout(1200); const x = await point(); if (!good3(x, n)) bad(`the point ${n + 1} of the signature ${JSON.stringify(x)}`); }
  if (!phone) { await page.mouse.move(2, 2); await page.waitForTimeout(9000); if ((await on()) !== 0) bad('the signature goes on although a point was chosen'); }
  if (B) { await press('.trio .hold'); await page.waitForTimeout(600); const x = await point(), b = await ask(() => document.querySelector('.trio .hold').getAttribute('aria-label')); await press('.trio .hold'); await page.waitForTimeout(700); const z = await point(); if (x.plays !== '' || b !== T.film_play || z.plays === '') bad(`the button that stops the three films ${JSON.stringify({ x, b, z })}`); }
  else if (phone) { await chapter(); await swipe('.sig ul'); const x = await point(); await swipe('.sig ul', true); const z = await point(); if (!good3(x, 1) || !good3(z, 0)) bad(`a swipe over the signature ${JSON.stringify({ x, z })}`); }

  // ----- the nine branches: every fact -----
  same('the head of the branches', await words(B ? '#h-loc, .s-places .line, .s-places .also' : '#h-loc, .places .names>.line, .places .names>.also'), [T.loc_title, T.loc_line, T.loc_text]);
  const rows = await ask(({ q, B }) => Array.from(document.querySelectorAll(q)).map((e) => { const t = (s) => { const x = e.querySelector(s); return x ? x.textContent.replace(/\s+/g, ' ').trim() : ''; }, a = Array.from(e.querySelectorAll('.do a')); return { key: e.id.slice(3), name: t(B ? 'h3 a' : 'h3 a>span'), first: t(B ? '.who small' : 'h3 small'), where: t(B ? 'p>span:first-child' : '.in>p'), hours: t('.hr'), map: e.querySelector(B ? 'h3 a' : '.spot').href, dir: a[0].href, dirs: a[0].textContent.replace(/\s+/g, ' ').trim(), call: a[1].getAttribute('href'), says: a[1].textContent.replace(/\s+/g, ' ').trim(), tour: (e.querySelector('[data-film]') || { dataset: {} }).dataset.film || '', pics: Array.from(e.querySelectorAll('img')).map((i) => i.src.split('/').pop()) }; }), { q: Q.br, B });
  BUSINESS.branches.forEach((b, i) => {
    const r = rows[i] || {}, off = [], hr = HOURS[b.key] && HOURS[b.key][0];
    if (r.key !== b.key || r.name !== T['br_' + b.key] || r.where !== T[`br_${b.key}_addr`] || r.first !== (b.first ? T.br_first : '')) off.push('its name or its address');
    if (hr ? !new RegExp(String((hr[0] / 60) % 12 || 12)).test(r.hours) || !(r.hours.startsWith(T.open_daily.split(' · ')[0]) || r.hours.startsWith(T.closed_daily.split(' · ')[0])) : r.hours !== (B ? '' : T.hours_call)) off.push('its hours: ' + r.hours);
    if (new URL(r.map || 'x:').href !== new URL(b.map).href) off.push('its place on Google Maps'); if (new URL(r.dir || 'x:').href !== new URL(b.dir).href || r.dirs !== T.br_dir) off.push('its Directions'); if (r.call !== TEL || r.says !== T.br_call) off.push('its Call');
    if (!B && r.tour !== ({ gardens: 'reel-8', sweifieh: 'reel-4' }[b.key] || '')) off.push('its tour'); if (off.length) bad(`the branch ${b.key}: ${off.join(', ')}`);
  });
  const shots = rows.flatMap((r) => r.pics || []); if (rows.length !== 9 || new Set(shots).size !== shots.length) bad(`${rows.length} branches, and ${shots.length - new Set(shots).size} pictures that stand with two of them`);
  if (B) {
    // One board: every branch with its two buttons at once, nothing to open; a line under them for the hours that are not written.
    const all = await ask(() => { const rs = Array.from(document.querySelectorAll('.s-list>li')).map((e) => e.getBoundingClientRect()), low = Array.from(document.querySelectorAll('.s-list .do a')).filter((a) => { const r = a.getBoundingClientRect(); return r.height < 44 || r.width < 44 || r.left < 0 || r.right > innerWidth; }).length, a = document.querySelector('.rest a'); return { low, flat: rs.every((r) => r.height > 40 && r.width > 200), rest: a.textContent.trim() + ' ' + a.getAttribute('href') }; }); if (all.low || !all.flat || all.rest !== `${T.hours_call} ${TEL}`) bad(`the board of the branches ${JSON.stringify(all)}`);
  } else {
    // A name opens its branch and closes the one before; the name stays under the finger; a second press closes it again. On a laptop the map goes along, and its marks do the same.
    const chosen = (k) => ask((k) => {
      const row = document.querySelector('#br-' + k), d = row.querySelector('.det'), m = document.querySelector('.map'), mr = m.getBoundingClientRect(), p = document.querySelector(`.pin[data-pin="${k}"]`), q = p.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, as = Array.from(d.querySelectorAll('a')), up = (e) => e.getClientRects().length > 0, rs = as.concat(Array.from(d.querySelectorAll('p'))).filter(up).map((e) => e.getBoundingClientRect()), i = Array.from(d.querySelectorAll('img')).filter(up);
      return { on: Array.from(document.querySelectorAll('.br.on')).map((e) => e.dataset.br).join(), open: Array.from(document.querySelectorAll('.br h3 a[aria-expanded="true"]')).map((a) => a.hash.slice(4)).join(), map: !mr.width || (document.querySelectorAll('.pin.on').length === 1 && p.classList.contains('on') && x > mr.left + 20 && x < mr.right - 20 && y > mr.top + 20 && y < mr.bottom - 20 && getComputedStyle(p.parentNode).visibility === 'visible' && Array.from(m.querySelectorAll('.city')).filter((c) => getComputedStyle(c).visibility === 'visible').length === 1 && m.classList.contains('aq') === (k === 'aqaba')), low: as.filter((a) => up(a) && a.getBoundingClientRect().height < 44).length, cut: rs.some((r) => r.left < 0 || r.right > innerWidth || r.height < 8), pics: i.every((e) => e.complete && e.naturalWidth > 0) };
    }, k), fine = (s, k) => s.on === k && s.open === k && s.map && !s.low && !s.cut && s.pics;
    if (!phone) await go(await ask(() => MK.topOf(document.querySelector('.finder')) - MK.sign()), 700);
    for (const b of BUSINESS.branches.slice(1).concat(BUSINESS.branches[0])) {
      const q = `#br-${b.key} h3 a`, at = () => ask((q) => document.querySelector(q).getBoundingClientRect().top, q); await show(q, 300); const y0 = await at(); await press(q); await page.waitForTimeout(1250); const y1 = await at(); if (Math.abs(y1 - y0) > 2) bad(`the name of ${b.key} moves ${Math.round(y1 - y0)}px away from under the finger`);
      const s = await chosen(b.key); if (!fine(s, b.key)) bad(`the branch ${b.key} chosen by its name ${JSON.stringify(s)}`);
    }
    await press('#br-gardens h3 a'); await page.waitForTimeout(700); const n0 = await ask(() => document.querySelectorAll('.br.on').length); await press('#br-gardens h3 a'); await page.waitForTimeout(900); if (n0 || (await ask(() => document.querySelectorAll('.br.on').length)) !== 1) bad('a second press on the open name does not close it');
    if (!phone) {
      await go(await ask(() => MK.topOf(document.querySelector('.finder')) - MK.sign()), 900);
      const light = await ask(() => { const m = document.querySelector('.map'), r = m.getBoundingClientRect(), c = [r.left + r.width / 2, r.top + r.height / 2]; return Array.from(m.querySelectorAll('.pin:not(.on)')).map((p) => { const q = p.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; return { k: p.dataset.pin, x, y, d: Math.hypot(x - c[0], y - c[1]) }; }).filter((p) => { const e = document.elementFromPoint(p.x, p.y); return e && e.closest(`[data-pin="${p.k}"]`); }).sort((a, b) => a.d - b.d)[0] || null; });
      if (!light) bad('no mark on the map can be pressed'); else { await page.mouse.click(light.x, light.y); await page.waitForTimeout(1300); const s = await chosen(light.k); if (!fine(s, light.k)) bad(`the branch ${light.k} chosen on the map ${JSON.stringify(s)}`); }
    }
    const osm = await ask(() => { const a = document.querySelector('.foot a[href*="openstreetmap"]'); return a ? a.href + ' ' + parseFloat(getComputedStyle(a).fontSize) : ''; }); if (!/^https:\/\/www\.openstreetmap\.org\/copyright (1[2-9]|[2-9]\d)/.test(osm)) bad(`the credit of the map ${osm}`);
  }
  // The order by distance: only after a press; given, the nearest branch comes first with its straight-line distance; refused, the page says so and every branch stays.
  await ctx.grantPermissions(['geolocation'], { origin: new URL(own).origin }); await ctx.setGeolocation({ latitude: 31.8775, longitude: 35.83, accuracy: 30 });
  const nearTo = async () => { await show('.near', 600); await press('.near button'); await page.waitForTimeout(1300); return ask((q) => ({ order: Array.from(document.querySelectorAll(q)).map((e) => e.id.slice(3)), far: Array.from(document.querySelectorAll('.far')).map((e) => (e.hidden ? null : parseFloat(e.textContent.replace(/[^\d.]/g, '')))), say: document.querySelector('.near p').textContent.replace(/\s+/g, ' '), me: !!document.querySelector('.me') && !document.querySelector('.me').hidden, on: (document.querySelector('.br.on') || { id: '' }).id.slice(3), label: document.querySelector('.near button>span').textContent.replace(/\s+/g, ' ') }), Q.br); };
  const n1 = await nearTo(), n2 = await nearTo(); await ctx.clearPermissions(); const n3 = await nearTo(), usual = BUSINESS.branches.map((b) => b.key).join();
  if (n1.order[8] !== 'aqaba' || n1.far.some((x, i) => x === null || (i && x < n1.far[i - 1])) || n1.say !== T.near_done || n1.me === B || n1.on !== (B ? '' : n1.order[0]) || n1.label !== T.near_reset || n2.order.join() !== usual || n2.far.some((x) => x !== null) || n2.me || n2.on !== '' || n3.say !== T.near_no || n3.order.join() !== usual || n3.label !== T.near) bad(`the order by distance ${JSON.stringify({ n1, n2, n3 })}`);
  // The tour of a branch, and back to the same place.
  const tour = B ? '.tours [data-film="reel-8"]' : '#br-gardens [data-film]'; if (!B) { await show('#br-gardens h3 a', 300); await press('#br-gardens h3 a'); await page.waitForTimeout(700); } await show(tour, 500); await press(tour); await page.waitForTimeout(900); const t1 = await film(); await close(); const t2 = await quiet(tour);
  if (!t1.open || t1.src !== 'reel-8.mp4' || t1.name !== T.tour_gardens_a || t1.say || t1.others || !/^https:\/\/www\.instagram\.com\/reel\//.test(t1.link) || !shut(t2)) bad(`the tour of a branch ${JSON.stringify({ t1, t2 })}`);

  // ----- the four dishes of the house: name, portion, price and the way to the dish come together; they go by until one is chosen, by its name (its picture) or with a finger. On a laptop the
  // first layout has all four side by side -----
  same('the head of the menu', await words('#h-menu, #menu .hd .line'), [T.mn_title, T.mn_line]);
  const own4 = [23359335, 23359360, 34818923, 23359364], four = await ask((q) => Array.from(document.querySelectorAll(q + '>ul>li')).map((li) => { const a = li.querySelector('a'); return [a.hash.slice(3), li.querySelector('.ro b').textContent.replace(/\s+/g, ' ').trim(), li.querySelector('.ds').textContent.replace(/\s+/g, ' ').trim(), li.querySelector('strong').textContent.replace(/\s+/g, ' ').trim()].join(' / '); }), Q.dishes);
  same('the four dishes', four, own4.map((id, i) => [id, T['four_' + (i + 1)], T[`four_${i + 1}_p`], `${DISHES.find((d) => d.id === id).price.toFixed(2)} ${T.jd}`].join(' / ')));
  await show(`${Q.dishes}>ul`, 900); const side = !B && !phone;
  const plate = () => ask((q) => { const f = document.querySelector(q), lis = Array.from(f.querySelectorAll(':scope>ul>li')), on = lis.findIndex((x) => x.classList.contains('on')), b = Array.from(f.querySelectorAll('.pick button')), e = lis[on], im = e.querySelector('img').getBoundingClientRect(), t = e.querySelector('.ro').getBoundingClientRect(); return { on, n: lis.filter((x) => x.classList.contains('on')).length, pick: b.findIndex((x) => x.getAttribute('aria-pressed') === 'true'), low: b.filter((x) => x.getClientRects().length && x.getBoundingClientRect().height < 44).length, in: im.width > 120 && t.left >= -1 && t.right <= innerWidth + 1, come: lis.every((x) => x.querySelector('img').naturalWidth > 0), all: lis.every((x) => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.width > 150 && getComputedStyle(x).visibility === 'visible'; }) }; }, Q.dishes);
  if (side) { const x = await plate(); if (!x.all || !x.come) bad(`the four dishes side by side ${JSON.stringify(x)}`); }
  else {
    const q0 = await plate(); await page.waitForTimeout(5600); const q1 = await plate(); if (q1.on === q0.on) bad('the four dishes do not go by themselves');
    // Once round, and then they rest on the first (what turns by itself for longer than that is in the reader's way).
    if (phone) { const path = [q1.on]; for (let n = 0; n < 75 && path[path.length - 1] !== 0; n++) { await page.waitForTimeout(250); const x = (await plate()).on; if (x !== path[path.length - 1]) path.push(x); } await page.waitForTimeout(6200); const z = (await plate()).on; if (path.join() !== '1,2,3,0' || z !== 0) bad(`the four dishes go ${path}, and then ${z}`); }
    const good4 = (x, i) => x.on === i && x.n === 1 && x.pick === i && !x.low && x.in && x.come;
    for (const i of [2, 0, 3, 1]) { await press(`${Q.dishes} .pick button:nth-of-type(${i + 1})`); await page.waitForTimeout(900); const x = await plate(); if (!good4(x, i)) bad(`the dish ${i + 1} of the house ${JSON.stringify(x)}`); }
    await show(`${Q.dishes}>ul`, 500); await swipe(`${Q.dishes}>ul`); const s1 = await plate(); await swipe(`${Q.dishes}>ul`, true); const s2 = await plate(); await page.waitForTimeout(5400); const s3 = await plate(); if (!good4(s1, 2) || !good4(s2, 1) || s3.on !== 1) bad(`a swipe over the four dishes ${JSON.stringify({ s1, s2, s3 })}`);
  }
  if (!B) { const w = await ask((phone) => { const a = document.querySelector(phone ? '.bar .m' : '.food .do a'); return { say: a.textContent.trim(), to: a.pathname }; }, phone); if (w.say !== T.whole_menu || w.to !== new URL('menu', here).pathname) bad(`the way to the whole menu ${JSON.stringify(w)}`); }
  else {
    // The printed card: four pages by their tabs and by a finger, seven lines each, every line a dish of the menu with its name and its price, nothing cut.
    const card = await ask(() => Array.from(document.querySelectorAll('.card>ul>li')).map((li) => ({ t: li.querySelector('h3').textContent.trim(), its: Array.from(li.querySelectorAll('.ro')).map((a) => `${a.hash.slice(3)} ${a.querySelector('b').textContent.trim()} ${a.querySelector('bdi').textContent}`) }))), known = new Set(DISHES.map((d) => `${d.id} ${d[l]} ${d.price.toFixed(2)}`));
    if (card.map((c) => c.t).join('|') !== [1, 2, 3, 4].map((n) => T['mn_tab_' + n]).join('|') || card.some((c) => c.its.length !== 7 || c.its.some((x) => !known.has(x)))) bad(`the card ${JSON.stringify(card).slice(0, 300)}`);
    const sideOf = () => ask(() => { const c = document.querySelector('.card'), r = c.getBoundingClientRect(), lis = Array.from(c.querySelectorAll(':scope>ul>li')), on = lis.findIndex((x) => x.classList.contains('on')), b = Array.from(c.querySelectorAll('.pick button')), rows = Array.from(lis[on].querySelectorAll('.ro')); return { on, n: lis.filter((x) => x.classList.contains('on')).length, tab: b.findIndex((x) => x.getAttribute('aria-pressed') === 'true'), low: b.concat(rows).filter((x) => x.getBoundingClientRect().height < 44).length, cut: rows.filter((a) => { const w = __ink(a.querySelector('b')), p = __ink(a.querySelector('strong'))[0]; return w.some((q) => q.l < r.left || q.r > r.right || (q.l < p.r + 2 && q.r > p.l - 2 && q.t < p.b && q.b > p.t)); }).map((a) => a.textContent.trim()) }; });
    await show('.card .pick', 500); for (const i of [1, 2, 3, 0]) { await press(`.card .pick button:nth-of-type(${i + 1})`); await page.waitForTimeout(900); const x = await sideOf(); if (x.on !== i || x.n !== 1 || x.tab !== i || x.low || x.cut.length) bad(`the card's page ${i + 1} ${JSON.stringify(x)}`); }
    await show('.card>ul', 500); await swipe('.card>ul'); const c1 = (await sideOf()).on; await swipe('.card>ul', true); const c2 = (await sideOf()).on; if (c1 !== 1 || c2 !== 0) bad(`a swipe turns the card to ${c1} and back to ${c2}`);
    const end = await ask(() => { const e = document.querySelector('.card .end'), a = e.querySelector('a'); return [e.querySelector('span').textContent, a.textContent, a.pathname].join('|'); }); if (end !== `${T.mn_note}|${T.whole_menu}|${new URL('menu', here).pathname}`) bad(`the foot of the card ${end}`);
  }

  // ----- the guests: word for word, in the language they wrote in, with their name, where they wrote it and the branch -----
  const said = await ask(() => Array.from(document.querySelectorAll('#guests figure')).filter((f) => !f.closest('[aria-hidden="true"]')).map((f) => { const q = f.querySelector('blockquote'); return { t: q.textContent.trim().replace(/^“|”$/g, '').replace(/\u00A0…$/, ''), cut: /\u00A0…”$/.test(q.textContent.trim()), by: f.querySelector('figcaption').textContent.replace(/\s+/g, ' ').trim(), lang: q.lang }; })), of = (s) => REVIEWS.find((r) => r.text === s.t && !!r.more === s.cut && r.lang === s.lang && s.by === `${r.name} · ${r.source} · ${T['br_' + r.branch]}`);
  if (said.length !== (B ? REVIEWS.length : 1) || said.some((s) => !of(s)) || new Set(said.map((s) => s.t)).size !== said.length) bad(`the guests' words ${JSON.stringify(said.filter((s) => !of(s)))}`);
  if (B) {
    same('the title over the guests', await words('#h-says'), [T.says_title]); if (!phone) await strip('.s-says .strip', 'says_pause', 'says_play');
    else {
      // On a phone one guest at a time: whole in the window, standing still while there is time to read, then the next; a swipe brings exactly one (the strip follows the finger, and runs from left to right in both languages, because the guests wrote in English), and the sign under them holds them.
      const box = '.s-says .strip', now = () => ask((q) => { const f = Array.from(document.querySelectorAll(q + ' li')).map((x) => [x, x.querySelector('figure').getBoundingClientRect()]).filter(([x, r]) => r.left >= -1 && r.right <= innerWidth + 1); return { n: f.length, by: f.length ? f[0][0].querySelector('figcaption').textContent.trim() : '', words: f.length ? f[0][0].querySelector('blockquote').textContent.trim().split(/\s+/).length : 0, x: new DOMMatrix(getComputedStyle(document.querySelector(q + ' ul')).transform).e }; }, box);
      await show(box, 1300); const g0 = await now(), t0 = Date.now(); let g1 = g0; while (Date.now() - t0 < 24000 && Math.abs(g1.x - g0.x) < 2) { await page.waitForTimeout(150); g1 = await now(); } const stood = Date.now() - t0; await page.waitForTimeout(1300); g1 = await now();
      if (g0.n !== 1 || g1.n !== 1 || g1.by === g0.by || stood < 1000 + 150 * g0.words) bad(`the guests go by one at a time ${JSON.stringify({ g0, g1, stood })}`);
      await press(box + ' .hold'); await page.waitForTimeout(300); const g2 = await now(); await swipe(box); await page.waitForTimeout(500); const g3 = await now(), own1 = await ask((q) => Array.from(document.querySelectorAll(q + ' li:not([aria-hidden]) figcaption')).map((x) => x.textContent.trim()), box), step = (own1.indexOf(g3.by) - own1.indexOf(g2.by) + own1.length) % own1.length; await page.waitForTimeout(6000); const g4 = await now(), b = await ask((q) => { const e = document.querySelector(q + ' .hold'); return [e.getAttribute('aria-pressed'), e.getAttribute('aria-label')].join(); }, box);
      if (g2.n !== 1 || g3.n !== 1 || step !== (l === 'ar' ? own1.length - 1 : 1) || Math.abs(g4.x - g3.x) > .5 || b !== `true,${T.says_play}`) bad(`a swipe over the guests, and the sign that holds them ${JSON.stringify({ g2, g3, step, g4, b })}`); await press(box + ' .hold');
    }
  }

  // ----- the telephone: the number whole, in one line, and it dials; a laptop can take it along -----
  same('the words of the contact', (await words(B ? '#h-ct, .s-call .line, .s-call .do>span' : '#h-ct, .contact .line, .contact .also')), [T.ct_title, T.ct_line, T.ct_for]);
  await go(await ask(() => MK.topOf(document.querySelector('#contact')) - MK.sign()), 900);
  const ct = await ask(async () => { const s = document.querySelector('#contact'), n = s.querySelector('.no'), i = __ink(n), b = s.querySelector('.do .btn'), g = s.querySelector('.ph img'); for (let k = 0; k < 30 && !g.complete; k++) await new Promise((r) => setTimeout(r, 100)); return { n: n.textContent.replace(/\s+/g, ' ').trim(), to: n.getAttribute('href'), in: i.length && i.every((q) => q.l >= 8 && q.r <= innerWidth - 8), one: new Set(i.map((q) => Math.round(q.t))).size === 1, ltr: getComputedStyle(n.querySelector('bdi')).direction, big: parseFloat(getComputedStyle(n).fontSize), tall: n.getBoundingClientRect().height >= 44, btn: !b.getClientRects().length || b.getBoundingClientRect().height >= 44 ? b.getAttribute('href') + b.textContent.replace(/\s+/g, ' ').trim() : 'low', pic: g.naturalWidth > 0 }; });
  if (ct.n !== NUMBER || ct.to !== TEL || !ct.in || !ct.one || ct.ltr !== 'ltr' || ct.big < 40 || !ct.tall || ct.btn !== TEL + T.call || !ct.pic) bad(`the telephone ${JSON.stringify(ct)}`);
  if (!phone) { await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(own).origin }); await show('[data-copy]', 500); await press('[data-copy]'); await page.waitForTimeout(300); const k = await ask(async () => ({ say: document.querySelector('[data-copy]').textContent, got: await navigator.clipboard.readText() })); await page.waitForTimeout(2300); if (k.say !== T.ct_copied || k.got !== NUMBER || (await ask(() => document.querySelector('[data-copy]').textContent)) !== T.ct_copy) bad(`the number to take along ${JSON.stringify(k)}`); await ctx.clearPermissions(); }

  // ----- the franchise: the reasons, the vision in its sheet, and the form (its answers: tools/shoot-form.cjs) -----
  same('the franchise', await words('#h-fr, #franchise .tx .line, #franchise .tx .also, #franchise .tx h3, #franchise .tx li, #franchise .tx [data-form]'), [T.fr_title, T.fr_line, T.fr_3, T.why_title, ...[1, 2, 3, 4, 5].map((n) => T['why_' + n]), T.fr_cta]);
  await leaf('.more[href="#vision"]', 'vision', [T.fr_more, T.fr_1, T.fr_2, T.fr_3, T.fr_4, T.fr_end], true);
  const form = async () => { await page.waitForTimeout(1000); return ask(() => { const d = document.querySelector('#ask'), f = d.querySelector('form'), r = f.getBoundingClientRect(), i = document.querySelector('#q-name').getBoundingClientRect(); return { seen: f.getClientRects().length > 0 && i.top >= 0 && i.bottom <= innerHeight, in: d.contains(document.activeElement), over: r.right > innerWidth + 1 || r.left < -1, sheet: d.tagName === 'DIALOG' ? d.open : null, other: document.querySelector('#vision').open }; }); };
  const stands = B && !phone; if (stands) { await show('#ask form', 700); const f = await ask(() => { const f = document.querySelector('#ask form').getBoundingClientRect(), b = document.querySelector('#franchise .tx [data-form]'); return { seen: f.width > 300 && f.height > 300 && f.left >= 0 && f.right <= innerWidth + 1, button: b.getClientRects().length }; }); if (!f.seen || f.button) bad(`the form beside the reasons ${JSON.stringify(f)}`); }      // on a laptop the second layout has the form open beside the reasons, without a button to it
  else { await show('#franchise .tx [data-form]', 500); await press('#franchise .tx [data-form]'); }
  const g1 = stands ? null : await form(); let g2 = { back: true };
  if (!B) { await close(); g2 = await ask(() => ({ open: document.querySelector('#ask').open, back: document.activeElement.hasAttribute('data-form') })); }
  await show('.more[href="#vision"]', 500); await press('.more[href="#vision"]'); await page.waitForTimeout(800); await ask(() => document.querySelector('#vision [data-form]').scrollIntoView({ block: 'center' })); await page.waitForTimeout(300); await press('#vision [data-form]'); const g3 = await form(); if (!B) await close();
  if ([g1, g3].filter(Boolean).some((g) => !g.seen || !g.in || g.over || g.sheet === false || g.other) || g2.open || !g2.back) bad(`the way to the form ${JSON.stringify({ g1, g2, g3 })}`);

  // ----- the end: the year, one closing line, the six names, the number, the three accounts, the language, the note that this is a preview; the fire (in the first layout) -----
  await go(1e7, 1100);
  const end = await ask((q) => { const f = document.querySelector(q), t = (q) => Array.from(f.querySelectorAll(q)).map((e) => e.textContent.replace(/\s+/g, ' ').trim()), a = Array.from(f.querySelectorAll('a')), m = f.querySelector('.mankal img'); return { since: t('.since')[0], line: t('.line,.last,.born')[0], names: t('nav a').join('|'), no: t('.tel a')[0], dial: f.querySelector('.tel a').getAttribute('href'), follow: Array.from(f.querySelectorAll('.social a:not(.lang)')).map((x) => x.href).join(), lang: f.querySelectorAll('.social .lang').length, fine: t('.fine>*').join('|'), low: a.filter((x) => !x.closest('.fine') && x.getBoundingClientRect().height < 44).map((x) => x.textContent.trim()), fire: m ? m.naturalWidth > 0 : null, maps: f.querySelectorAll('iframe').length }; }, Q.foot);
  if (end.since !== T.since || end.line !== clean(T.ft_line) || end.names !== ['nav_home', 'nav_story', 'nav_locations', 'nav_menu', 'nav_contact', 'nav_franchise'].map((k) => T[k]).join('|') || end.no !== NUMBER || end.dial !== TEL || end.follow !== [BUSINESS.instagram, BUSINESS.facebook, BUSINESS.youtube].join() || end.lang !== 1 || end.fine !== [T.ft_since, T.ft_c, T.ft_made, ...(B ? [] : ['© OpenStreetMap contributors']), T.ft_preview].join('|') || end.low.length || end.fire !== (B ? null : true) || end.maps) bad(`the end ${JSON.stringify(end)}`);

  // ----- the six names: each lands on its chapter, with the chapter's title in sight and nothing over it, from above and from below; a link to the open page never loads it again -----
  await ask(() => { window.__same = 1; window.__want = (id) => { const el = document.getElementById(id), max = document.documentElement.scrollHeight - innerHeight; return Math.max(0, Math.min(max, Math.round(MK.where(id)))); }; });
  const ids = ['story', 'branches', 'menu', 'contact', 'franchise'], heads = { story: '#h-story', branches: '#h-loc', menu: '#h-menu', contact: phone ? '#contact .no' : '#h-ct', franchise: '#h-fr' };      // (on a phone who asks for the number sees the number)
  await go(900, 700);      // (at the very end the head has gone up with the last sheet, and the foot holds the same names)
  for (const id of [...ids, ...ids.slice().reverse(), 'cover']) {
    if (phone) { await list(); await press(`#sheet nav a[href="#${id}"]`); } else await press(`${Q.row}[href="#${id}"]`);
    await page.waitForTimeout(1500);
    const s = await ask(({ id, q, Q }) => { const ink = q && __ink(document.querySelector(q)), h = ink && { top: Math.min(...ink.map((x) => x.t)), bottom: Math.max(...ink.map((x) => x.b)) }, bar = document.querySelector('#bar'), b = bar.getBoundingClientRect(), foot = b.height && getComputedStyle(bar).visibility !== 'hidden' ? b.top : innerHeight; return { same: window.__same, y: Math.round(scrollY), want: __want(id), hash: location.hash, focus: document.activeElement.id, title: !h || (h.top >= MK.sign() - 2 && h.bottom <= foot + 1), sheet: document.querySelector('#sheet').open, now: Array.from(document.querySelectorAll(Q.row + '[aria-current]')).map((a) => a.hash).join(), left: (document.documentElement.className.match(/jump|back/g) || []).join(), h: h && [Math.round(h.top), Math.round(h.bottom), MK.sign(), Math.round(foot)] }; }, { id, q: heads[id], Q });
    if (!s.same || Math.abs(s.y - s.want) > 2 || s.hash !== '#' + id || s.focus !== id || !s.title || s.sheet || s.now !== '#' + id || s.left) bad(`the name of ${id} ${JSON.stringify(s)}`);
  }
  for (const q of [Q.bar + ' a[href$="#branches"]', Q.mark, ...(B || !phone ? [Q.open + ' .two a[href="#branches"]'] : [])]) { if (q.startsWith(Q.bar) && !phone) continue; await go(q.startsWith(Q.bar) ? 1100 : 0, 600); await press(q); await page.waitForTimeout(1100); if (!(await ask(() => window.__same))) bad(`a press on ${q} loads the page again`); }

  // ----- the other language opens at the same chapter, and in the branches at the same branch -----
  const swap = async () => { if (phone) { await list(); await press('#sheet .lang'); } else await press(Q.tongue); await page.waitForTimeout(1900); return ask(() => { const t = document.getElementById(location.hash.slice(1) || 'cover').getBoundingClientRect().top; return { lang: document.documentElement.lang, hash: location.hash, top: Math.round(t), on: (document.querySelector('.br.on') || {}).id || '', kept: localStorage.getItem('mankal-lang') }; }); };
  await go(await ask(() => __want('menu') + 40), 700); const o1 = await swap(), title = await ask(() => Math.round(Math.min(...__ink(document.querySelector('#h-menu')).map((x) => x.t)) - MK.sign())); if (o1.lang === l || o1.hash !== '#menu' || title < -2 || title > 260 || o1.kept !== o1.lang) bad(`the other language ${JSON.stringify({ ...o1, title })}`);
  await ask((v) => localStorage.setItem('mankal-lang', v), l); await page.goto(own, { waitUntil: 'load' }); await page.waitForTimeout(900); await go(1e7, 1200);
  const low = () => ask(() => ({ lang: document.documentElement.lang, left: Math.round(document.documentElement.scrollHeight - innerHeight - scrollY) })), w0 = await low(); await press(`${Q.foot} .lang`); await page.waitForTimeout(2100); const w1 = await low(); await page.goBack({ waitUntil: 'load' }); await page.waitForTimeout(1500); const w2 = await low();
  if (w0.lang !== l || w1.lang === l || w1.left > 4 || w2.lang !== l || w2.left > 4) bad(`the other language at the end of the page, and back ${JSON.stringify({ w0, w1, w2 })}`);
  await ask((v) => localStorage.setItem('mankal-lang', v), l); await page.goto(own + '#br-aqaba', { waitUntil: 'load' }); await page.waitForTimeout(1500); const o2 = await ask((B) => { const r = document.querySelector('#br-aqaba').getBoundingClientRect(); return { on: B ? '' : document.querySelector('.br.on').id, seen: r.top > 0 && r.top < innerHeight * .9 }; }, B); const o3 = B ? null : await swap();
  if (!o2.seen || o2.on !== (B ? '' : 'br-aqaba') || (o3 && (o3.lang === l || o3.hash !== '#br-aqaba' || o3.on !== 'br-aqaba'))) bad(`a branch in the address, and in the other language ${JSON.stringify({ o2, o3 })}`);
  await ask((v) => localStorage.setItem('mankal-lang', v), l); await page.goto(own, { waitUntil: 'load' }); await page.waitForTimeout(900);

  // ----- from page to page: the menu lies beside the home page; the new page slides in whole and stands at its place, and so does the way back. The way out is walked on a machine slowed
  // down four times: on a fast one the page is built before it is shown, and a fault in the waiting for it would not be seen. -----
  await page.addInitScript(() => addEventListener('pagereveal', (e) => { const v = e.viewTransition, L = window.__came = { by: !!v }; if (v) v.ready.then(() => { L.slide = document.getAnimations().some((a) => /view-transition/.test((a.effect && a.effect.pseudoElement) || '')); }, (x) => { L.slide = String(x); }); if (v) v.finished.then(() => setTimeout(() => { L.left = (document.documentElement.className.match(/side|same|back|held/g) || []).join(' '); }, 60)); }));
  const come = async (f) => { await Promise.all([page.waitForEvent('framenavigated', (x) => x === page.mainFrame()), f()]); await page.waitForFunction(() => window.__came && window.__came.left !== undefined, null, { timeout: 9000 }).catch(() => {}); await page.waitForTimeout(800); return ask(() => { const id = location.hash.slice(1), el = id && document.getElementById(id), max = document.documentElement.scrollHeight - innerHeight; return { ...window.__came, at: location.pathname, dishes: document.querySelectorAll('.it').length, y: Math.round(scrollY), want: !el ? 0 : Math.max(0, Math.min(max, Math.round(MK.where(id)))) }; }); };
  await show(`${Q.dishes}>ul`, 900); if (!side) { await press(`${Q.dishes} .pick button:nth-of-type(1)`); await page.waitForTimeout(900); } const y0 = await ask(() => Math.round(scrollY));
  const cpu = await ctx.newCDPSession(page), slow = (rate) => cpu.send('Emulation.setCPUThrottlingRate', { rate }), menuAt = new URL('menu', here).pathname, homeAt = new URL(here).pathname;
  const back = () => come(() => page.goBack({ waitUntil: 'commit' })), all = [], off = [];
  const step = (what, v, at, y, y2) => { all.push(v); if (!v.by || v.slide !== true || v.left !== '' || v.at !== at || Math.abs(v.y - y) > y2) off.push(what); };
  // Pressed where it stands, as a finger does: the tool's own press first scrolls what lies near the foot a little way up, and the place to come back to would be another one.
  const there = async (q) => { const b = await page.locator(q).first().boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)); };
  let v = await come(() => there(`${Q.dishes}>ul>li.on a .ph`)); step('to a dish', v, menuAt, v.want, 2); if (v.dishes !== DISHES.length) off.push(`${v.dishes} dishes`);
  // The menu left deep in its list: by the logo of a laptop, by the bar of a phone; the way back finds the same dish.
  const y1 = await ask(() => Math.round(scrollY)), name = phone ? Q.bar + ' a[href$="#branches"]' : B ? '.rail .mark' : '.tabbar .home'; await slow(4); v = await come(() => there(name)); step('out of the list', v, homeAt, phone ? v.want : 0, 2); await slow(1); step('back to the list', await back(), menuAt, y1, 4);
  // And left from its head, by one of the six names.
  if (!phone) { await go(0); if (B) await list(); await slow(4); v = await come(() => press(B ? '#sheet nav a[href$="#branches"]' : '.top .side a[href$="#branches"]')); step('to a chapter', v, homeAt, v.want, 2); await slow(1); step('back to the head', await back(), menuAt, 0, 4); }
  step('back home', await back(), homeAt, y0, 4);
  // Whoever is hungry: the first button of the opening leads straight to the whole menu, and back to the opening.
  await go(0, 500); v = await come(() => there(B || !phone ? Q.open + ' .two a' : '.bar .m')); step('from the first button', v, menuAt, 0, 2); step('back to the opening', await back(), homeAt, 0, 4);
  if (off.length) bad(`the move from page to page: ${off.join(', ')} ${JSON.stringify({ y0, y1, all })}`);
}

// ----- deep in the menu, what stays in the window: a way home, the names of the sections, the search and a way to call; each a thumb tall, none over another (runs in the page) -----
function row(Q) {
  const off = [], one = (q) => document.querySelector(q), shown = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .98, wide = innerWidth >= 900, B = Q.bar === '.s-bar', b = one('.tabbar');
  const all = { home: wide ? one(B ? '.rail .mark' : '.tabbar .home') : one(Q.bar + ' a[href$="#branches"]'), call: wide ? one(B ? '.rail .btn' : '.tabbar .num') : one(Q.bar + ' a[href^="tel"]'), names: one('.cats ul'), search: wide && B ? one('.find input') : one('.b-find') };
  if (!shown(all.home) || !/^\/(b\/)?(ar\/)?$/.test(new URL(all.home.href).pathname) || !(all.home.getAttribute('aria-label') || all.home.textContent).trim()) off.push('no way home');
  if (!shown(all.call) || all.call.getAttribute('href') !== 'tel:+962793335500' || !/079 333 5500/.test(all.call.getAttribute('aria-label').replace(/\u00A0/g, ' '))) off.push('no way to call');
  const box = {}; for (const [k, e] of Object.entries(all)) { if (!shown(e)) { off.push(`${k} is not seen`); continue; } const r = box[k] = e.getBoundingClientRect(); if (r.height < 40 || r.top < -1 || r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) off.push(`${k} out of place`); }
  for (const [k, x] of Object.entries(box)) for (const [m, y] of Object.entries(box)) if (k < m && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) off.push(`${k} over ${m}`);
  // On a laptop all nine names are there at once; on a phone (and in the first layout's bar up to 999 px, where the language stands beside them) the row is drawn along, and the one that is read stands whole in the window.
  const u = box.names, all9 = wide && (B || innerWidth >= 1000), cut = Array.from(document.querySelectorAll('.cats li:not(.now) a')).filter((a) => { const r = a.getBoundingClientRect(); return u && (all9 || a.hasAttribute('aria-current')) && (r.left < u.left - 1 || r.right > u.right + 1 || r.top < u.top - 1 || r.bottom > u.bottom + 1); }); if (cut.length) off.push(`names cut: ${cut.map((a) => a.textContent).join(', ')}`);
  return off;
}

// ----- one dish large: its whole photograph, its name and its price, all inside the window and nothing over anything else (runs in the page) -----
function large() {
  const d = document.querySelector('#look'), off = [], r = (q) => { const e = d.querySelector(q); return e && e.textContent.trim() && e.getClientRects().length ? e.getBoundingClientRect() : null; };
  if (!d.open) return { off: ['it does not open'] };
  const lane = d.querySelector('.lane').getBoundingClientRect(), mid = (a) => Math.abs(a.left + a.width / 2 - lane.left - lane.width / 2), pen = (q) => { const k = r(q) && __ink(d.querySelector(q)); return k && k.length ? { left: Math.min(...k.map((x) => x.l)), right: Math.max(...k.map((x) => x.r)), top: Math.min(...k.map((x) => x.t)), bottom: Math.max(...k.map((x) => x.b)) } : null; }, name = pen('#look-n'), jd = pen('.tx .ro>b'), ds = pen('.ds'), cell = Array.from(d.querySelectorAll('.lane .cell')).sort((a, b) => mid(a.getBoundingClientRect()) - mid(b.getBoundingClientRect()))[0], im = cell && cell.querySelector('.face').getBoundingClientRect(), tx = d.querySelector('.tx').getBoundingClientRect();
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

// ----- the menu. Both layouts hold the same dishes and the same way of reading them; the names of the sections stand in a bar (the first layout, and every phone) or in the panel at the side -----
async function menu({ page, ctx, l, T, phone, B, Q, bad, press, go, top, ask, swipe, list, own, here, vp }) {
  const other = l === 'ar' ? 'en' : 'ar', close = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(700); };
  // Every dish of every section, in the shop's order, with its name, its words and its price, and nothing that is not on the menu.
  const got = await ask(() => { const w = (e) => { if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('.hid').forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }; return Array.from(document.querySelectorAll('.sec')).map((s) => ({ key: s.id, name: w(s.querySelector('h2')), its: Array.from(s.querySelectorAll('.it')).map((e) => ({ id: +e.id.slice(2), name: w(e.querySelector('.nm')), jd: e.querySelector('.ro>b').textContent.replace(/\s+/g, ' ').trim(), ds: w(e.querySelector('.ds')), hot: !!e.querySelector('.i-chilli') })) })); });
  MENU.forEach((s, i) => { const g = got[i] || { its: [] }; if (g.key !== s.key || g.name !== s[l] || g.its.length !== s.items.length) { bad(`the section ${s.key} ${JSON.stringify(g)}`); return; } s.items.forEach((d, k) => { const x = g.its[k], say = [d.label ? d.label[l] : '', d['d' + l] || ''].filter(Boolean).join(' · '); if (x.id !== d.id || x.name !== d[l] || x.jd !== `${d.price.toFixed(2)} ${T.jd}` || x.ds !== say || x.hot !== !!d.spicy) bad(`the dish ${d.id} ${JSON.stringify(x)}`); }); });
  if (got.length !== MENU.length) bad(`${got.length} sections`);
  // The head says whose menu it is and in what the prices are; nothing else.
  const head = await ask(() => Array.from(document.querySelectorAll('.mhead h1, .mhead .also, .mhead .note span')).map((e) => e.textContent.replace(/\s+/g, ' ').trim())), says = [T.mn_title, T.mn_text, T.mn_note, T.mn_legend]; if (head.join('|') !== says.join('|')) bad(`the head of the menu ${JSON.stringify(head)}`);
  // The names of the sections lead to them, the mark stands at the one that is read, and beside (or over) the list stands the photograph of the dish that is being read.
  const reads = () => ask(() => { const lit = document.querySelector('.cats a[aria-current]'), sec = lit && document.querySelector(lit.hash + '.walk'), it = sec && sec.querySelector('.it.on'), lf = sec ? Array.from(sec.querySelectorAll('.pane')) : [], on = lf.findIndex((x) => x.classList.contains('on')), show = sec && sec.querySelector('.pics').getBoundingClientRect(), r = on > -1 && lf[on].getBoundingClientRect(), i = it && Array.from(sec.querySelectorAll('.it')).indexOf(it); return { ok: !it || (on === i && Array.from(lf[on].querySelectorAll('picture img')).map((x) => x.src.split('/').pop().replace(/-480\.webp$/, '')).join(' ') === (it.dataset.pic || it.dataset.laid) && (Math.abs(r.left + r.width / 2 - show.left - show.width / 2) < 2 || ((!i || i === lf.length - 1) && r.left > 8 && r.right < innerWidth - 8))), id: it && it.id, sec: sec && sec.id, at: it && Math.round(it.getBoundingClientRect().top), on, i }; });
  for (const s of MENU) {
    await press(`.cats a[href="#${s.key}"]`); if (!phone) await page.mouse.move(2, 300); await page.waitForTimeout(1600);      // (a mouse that lies over the list calls the dish under it)
    const x = await ask(({ id, Q }) => {
      const h = __ink(document.querySelector('#s-' + id)), sec = document.getElementById(id), a = document.querySelector('.cats a[aria-current]'), ln = document.querySelector('.cats .now').getBoundingClientRect(), ar = a && a.getBoundingClientRect(), b = document.querySelector('#bar').getBoundingClientRect(), foot = b.height ? b.top : innerHeight, bar = document.querySelector('.tabbar').getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight;
      const block = Q.bar === '.s-bar', p = !a || block ? 0 : parseFloat(getComputedStyle(a).paddingLeft), down = block && innerWidth >= 900;      // a line under the word, or a block behind the name
      return { title: h.length && h[0].t >= bar.bottom - 1 && h[0].b <= foot, now: a && a.hash, line: !ar ? -1 : Math.round(down ? Math.abs(ln.top - ar.top) + Math.abs(ln.height - ar.height) : Math.abs(ln.left - ar.left - p) + Math.abs(ln.width - ar.width + 2 * p)), names: ar && ar.left >= 0 && ar.right <= innerWidth && ar.top >= 0 && ar.bottom <= innerHeight, y: Math.round(scrollY), want: Math.round(Math.min(max, MK.land[id]())), kind: sec.className, pic: Array.from(sec.querySelectorAll('.pic img')).every((i) => i.complete && i.naturalWidth) };
    }, { id: s.key, Q }), rd = await reads();
    if (!x.title || x.now !== '#' + s.key || x.line > 3 || !x.names || Math.abs(x.y - x.want) > 2 || !x.pic || !rd.ok || (/walk/.test(x.kind) && (rd.sec !== s.key || rd.i !== 0))) bad(`the section's name ${s.key} ${JSON.stringify({ x, rd })}`);
  }
  const deep = await ask(row, Q); if (deep.length) bad(`deep in the menu: ${deep.join(', ')}`);
  // Asked for by its name, a section begins with its first dish. Read on through the longest one: the photograph goes along dish by dish, misses none, and always shows the dish that is marked.
  const walk = []; await press('.cats a[href="#meals"]'); if (!phone) await page.mouse.move(2, 300); await page.waitForTimeout(1600); const endOf = await ask(() => { const r = document.querySelector('#meals').getBoundingClientRect(); return r.bottom + scrollY - innerHeight * .4; });
  for (let y = await ask(() => scrollY); y < endOf; y += phone ? 40 : 30) { await go(y, phone ? 120 : 45); const x = await reads();      // (while a phone's page flies the photographs wait)
    if (x.sec === 'meals') { if (!x.ok) { await page.waitForTimeout(600); const z = await reads(); if (!z.ok) bad(`the photograph beside the list ${JSON.stringify(z)}`); } if (walk[walk.length - 1] !== x.i) walk.push(x.i); } }
  if (walk.join() !== MENU[0].items.map((d, i) => i).join()) bad(`the photographs of the meals go ${walk.join()}`);
  // A swipe over the photograph turns to the next dish, and the list goes along.
  await ask(() => scrollTo({ top: MK.land.chicken(), behavior: 'instant' })); await page.waitForTimeout(900); const w0 = await reads(); await swipe('#chicken .pics'); const w1 = await reads(); await swipe('#chicken .pics', true); const w2 = await reads(); if (w1.i !== w0.i + 1 || w2.i !== w0.i || !w1.ok || !w2.ok) bad(`a swipe over the photograph ${JSON.stringify({ w0, w1, w2 })}`);
  // The search opens behind its sign (in the panel layout of a laptop it stands open), takes the cursor, forgives how a word is written, in both languages at once, counts what it found, and
  // says so when it finds nothing; sections without a match step out of the bar; its cross empties it first and then puts it away.
  const open = B && !phone, find = async (w) => { await page.fill('#q', w); await page.waitForTimeout(450); return ask(() => ({ ids: Array.from(document.querySelectorAll('.it')).filter((e) => e.getClientRects().length).map((e) => +e.id.slice(2)), say: document.querySelector('.find [role="status"]').textContent.trim(), none: !document.querySelector('.none').hidden, tabs: Array.from(document.querySelectorAll('.cats li:not(.now)')).filter((e) => e.getClientRects().length).length, secs: Array.from(document.querySelectorAll('.sec')).filter((e) => e.getClientRects().length).length })); };
  const field = () => ask(() => { const f = document.querySelector('.find'), q = document.querySelector('#q'), r = q.getBoundingClientRect(); return { seen: getComputedStyle(f).visibility === 'visible' && +getComputedStyle(f).opacity > .98, in: document.activeElement === q, wide: r.width > 150 && r.top >= 0 && r.left >= 0 && r.right <= innerWidth, text: q.value }; });
  await ask(() => scrollTo({ top: MK.land.sandwiches(), behavior: 'instant' })); await page.waitForTimeout(700); await press(open ? '#q' : '.b-find'); await page.waitForTimeout(500); const f1 = await field(); if (!f1.seen || !f1.in || !f1.wide) bad(`the search does not open ${JSON.stringify(f1)}`);
  const has = (id) => (r) => r.ids.includes(id), water = DISHES.find((d) => /water/i.test(d.en)), only = (r) => r.ids.length === 1 && r.ids[0] === water.id;
  for (const [w, ok] of [['garlc', has(23359396)], ['مثومه', has(23359396)], ['tikka', (r) => r.ids.length > 3], ['تكا', (r) => r.ids.length > 3], ['biriani', has(23359360)], ['water', only], ['مي', (r) => r.ids.includes(water.id)], ['قهوة', (r) => r.none && !r.ids.length], ['coffee', (r) => r.none && !r.ids.length], ['pepsi', has(32509051)], ['naan', has(23359364)], ['مشاوي', has(23359335)]]) { const r = await find(w); if (!ok(r) || !r.say || (r.none && r.say !== T.mn_empty) || r.tabs !== r.secs) bad(`the search for "${w}" ${JSON.stringify(r)}`); }
  await press('.b-clear'); await page.waitForTimeout(300); const f2 = await field(), back = await ask(() => Array.from(document.querySelectorAll('.it')).filter((e) => e.getClientRects().length).length); if (f2.text || !f2.in || !f2.seen || back !== DISHES.length) bad(`the cross of the search ${JSON.stringify({ f2, back })}`);
  if (!open) { await press('.b-clear'); await page.waitForTimeout(500); const f3 = await ask(() => ({ seen: getComputedStyle(document.querySelector('.find')).visibility === 'visible', on: document.activeElement.className })); if (f3.seen || f3.on !== 'b-find') bad(`the search does not close ${JSON.stringify(f3)}`); } else { await close(); await ask(() => document.activeElement.blur()); }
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
  if (phone) { await list(); await press('#sheet .lang'); } else if (B) await press(Q.tongue); else await ask((q) => document.querySelector(q).click(), Q.tongue); await page.waitForTimeout(1800);
  const o = await ask((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { lang: document.documentElement.lang, hash: location.hash, on: (document.getElementById(id).closest('.sec').querySelector('.it.on') || {}).id, seen: r.top > 60 && r.bottom < innerHeight }; }, dish); if (o.lang !== other || o.hash !== '#' + dish || o.on !== dish || !o.seen) bad(`the other language at ${dish} ${JSON.stringify(o)}`);
  await ask((v) => localStorage.setItem('mankal-lang', v), l); await page.goto(own, { waitUntil: 'load' }); await page.waitForTimeout(700);
}

// Screenshots and checks for the whole site, in both languages.
//   NODE_PATH=$(npm root -g) node tools/shoot.cjs [outdir]
// It meets the pages at the addresses the host gives them (tools/pages.cjs answers the way Cloudflare Pages does) and blocks every request to the outside, so maps stay empty.
//
// Once, on the files (part "files"): the pages are what the build writes; the style sheets' braces; every file a page asks for is there, by one version number; the forwards of the old
//   addresses, and that the question page /ask/ is caught by none; the three "stay away" marks of the preview; the sitemap; each page's own address and its partner in the other language; the
//   picture a shared link shows; the weight of the films and the song; the restaurant's own lines, word for word, and nothing that waits for its approval; the 53 dishes with their portions and
//   prices; the nine branches, each with its own listing and no picture twice.
// Once, across the widths (part "widths"): at fifteen widths from 320 to 2560 no page is wider than the screen, no name on the drawn map meets another, no price leaves its line, no word is broken in two.
// Then every page, phone (375) and laptop (1280), English and Arabic (parts "home", "story", "locations", "menu", "contact", "franchise", "lost"): console errors, missing files, language and
//   direction, one top heading, broken words, broken pictures, dead links, the phone number (its address, and that it is read from left to right inside Arabic), that nothing takes an order,
//   the size of letters and of what is pressed; and then it presses what can be pressed:
//   the home page: the first screen holds the headline, the year in one piece, the way to the menu and the way to the nearest branch; the opening film plays and can be stopped; the song starts
//     only after a press, goes on when another page opens and gives way to the film; the eight sections in their order; the band at the top, the bar under the thumb and the list of pages;
//   the locations: a name leads to its branch, and a phone then shows all of it with its call button; nothing is asked of Google before a press; with a position the branches are sorted rightly and the page says how it measured; without one
//     everything stays and the page says so;
//   the menu: a section's name leads to it; the search, which forgives spelling; a photograph large and back;
//   and on every page: the other language is the same page, at the same place on it.
//   At last every page without JavaScript (part "bare"): the words, the ways and the number are all still there; and the home page when films, the song or all pictures do not arrive, and for a
//   visitor who has asked for less movement (part "trouble").
// It writes the first screen and the whole page as JPEG. PAGES=files,home,menu limits a run to those parts and RUNS=en-phone,ar-laptop to those languages and sizes, so that parts can run side by
// side (for a pull request everything is run; the last line says when a run was limited). The franchise form has its own tool: tools/shoot-form.cjs. Accessibility (axe) is checked beside these two.
'use strict';
const { chromium } = require('playwright');
const { readFileSync, existsSync, mkdirSync, statSync } = require('fs');
const { join, posix } = require('path');
const { spawnSync } = require('child_process');
const { serve } = require('./pages.cjs');
const { SITE, MENU, BRANCHES, PHOTOS, FOUR, SOCIAL, PHONE } = require('./build.cjs');
const WORDS = require('../content/copy.cjs');
const title = require('./title-words.cjs'), DRAWN = new Set(JSON.parse(readFileSync(title.LIST, 'utf8')));

const root = join(__dirname, '..'), out = process.argv[2] || join(root, '..', 'shots'); mkdirSync(out, { recursive: true });
const text = (f) => readFileSync(join(root, f), 'utf8');
const TEL = 'tel:+962793335500', DISHES = 53, NAMES = ['home', 'story', 'locations', 'menu', 'contact', 'franchise'];
const at = (p, l) => (l === 'ar' ? 'ar/' : '') + ({ home: '', lost: 'an/old/address.html' }[p] ?? p);   // the last one is an address that does not exist, some way down, as an old or mistyped link would have it
const file = (p, l) => (l === 'ar' ? 'ar/' : '') + ({ home: 'index', lost: '404' }[p] || p) + '.html';
const PARTS = ['files', 'widths', ...NAMES, 'lost', 'bare', 'trouble'], parts = PARTS.filter((x) => !process.env.PAGES || process.env.PAGES.split(',').includes(x));
const runs = process.env.RUNS ? process.env.RUNS.split(',') : null;
const problems = []; let shots = 0, looked = 0;
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
const bare = (s) => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ');

// ---------- the files, looked at once ----------
function jpegSize(b) {   // the width and height written inside a JPEG
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1]; if (m === 0xFF) { i++; continue; }
    if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    if (m === 0x01 || (m >= 0xD0 && m <= 0xD9)) { i += 2; continue; } i += 2 + b.readUInt16BE(i + 2);
  }
  return {};
}
async function files(base, rules) {
  const bad = (m) => problems.push('the files: ' + m), PAGES = [...NAMES, 'lost'].flatMap((p) => ['en', 'ar'].map((l) => [p, l, file(p, l), text(file(p, l))]));
  const b = spawnSync(process.execPath, [join(__dirname, 'build.cjs'), '--check'], { encoding: 'utf8' }); if (b.status) bad(b.stdout.trim().replace(/\n/g, '; '));

  // A style sheet with one closing brace too many silently loses the rule that follows it.
  for (const f of ['assets/css/site.css', 'assets/css/base.css', 'ask/ask.css']) {
    const css = text(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, ''); let depth = 0, low = false;
    for (const c of css) { if (c === '{') depth++; else if (c === '}') { depth--; if (depth < 0) { low = true; depth = 0; } } }
    if (low || depth) bad(`${f}: the braces do not balance`);
  }
  // Every file a page or the style sheet names is there; a style sheet or script is asked for by the same number on every page.
  const asked = {}, lost = new Set();
  for (const [, , f, html] of PAGES.concat([['', '', 'ask/index.html', text('ask/index.html')], ['', '', 'assets/css/site.css', text('assets/css/site.css')]])) {
    const names = [...html.matchAll(/(?:href|src|data-(?:lg|sm|song))="([^"#]+)"/g)].map((m) => m[1]).concat([...html.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(' ')[0])), [...html.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]), [...html.matchAll(/data-reel="([^"]+)"/g)].flatMap((m) => ['av1', 'hevc', 'h264'].map((x) => `${m[1]}-${x}.mp4`)));
    for (const n of names) {
      if (!/\.(webp|avif|png|jpg|mp4|m4a|woff2|css|js)(\?|$)/.test(n) || /^https?:/.test(n)) continue; const [p, v] = n.split('?v='), where = p.startsWith('/') ? p.slice(1) : posix.join(posix.dirname(f), p);
      if (!existsSync(join(root, where))) lost.add(`${f} asks for ${where}`); if (/\.(css|js)$/.test(p) && f !== 'ask/index.html') { if (!v) bad(`${f} asks for ${where} without a number`); (asked[where] = asked[where] || new Set()).add(v); }
    }
  }
  lost.forEach((x) => bad(x + ', which is not there')); Object.entries(asked).forEach(([f, v]) => { if (v.size > 1) bad(`${f} is asked for as version ${[...v].join(' and ')}`); });

  // The old addresses of the preview, as they were sent around: each is sent on in one step, to a page that exists.
  const ask = (path) => fetch(base + path.replace(/^\//, ''), { redirect: 'manual' });
  const old = { '/t3': '/', '/t3/': '/', '/t3/index.html': '/', '/t3/menu': '/menu', '/t3/menu.html': '/menu', '/t2/': '/', '/t2/menu.html': '/menu', '/t2/branches.html': '/locations', '/t2/franchise.html': '/franchise', '/templates': '/', '/templates.html': '/', '/branches': '/locations', '/branches.html': '/locations' };
  rules.forEach((r) => { const from = r.from.replace('*', 'some/old/page.html'); if (!(from in old)) old[from] = r.to; });
  for (const [from, to] of Object.entries(old)) { const a = await ask(from), go = a.headers.get('location') || '', z = go ? await ask(go) : a; if (a.status !== 302 || go !== to || z.status !== 200) bad(`the old address ${from} answers ${a.status} ${go || 'nowhere'}, and that ${z.status}`); }
  // The site's own addresses are caught by no forward, and above all not /ask/: the answers to the story questions wait in the owner's own browser under exactly that address.
  const own = [['/index.html', 308, '/'], ['/ar', 308, '/ar/'], ['/ask/', 200], ['/ask', 308, '/ask/'], ['/ask/ask.js', 200], ['/assets/css/site.css', 200], ['/an/old/address.html', 404], ['/ar/none', 404]];
  for (const p of NAMES) for (const l of ['en', 'ar']) { own.push(['/' + at(p, l), 200]); if (p !== 'home') own.push([`/${at(p, l)}.html`, 308, '/' + at(p, l)]); }
  for (const [path, code, to] of own) {
    const a = await ask(path); if (a.status !== code || (to && a.headers.get('location') !== to)) bad(`${path} answers ${a.status} ${a.headers.get('location') || ''}`);
    if (!/noindex/.test(a.headers.get('x-robots-tag') || '')) bad(`${path} is answered without noindex`);   // PREVIEW. At launch the three marks go together, and these lines with them
  }
  if (!/^Disallow: \/$/m.test(text('robots.txt'))) bad('robots.txt no longer keeps crawlers out');

  // The sitemap, each page's own address, and its partner in the other language: all three say the same, both ways.
  const map = text('sitemap.xml'), locs = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]); if (locs.length !== 12 || new Set(locs).size !== 12) bad(`the sitemap names ${locs.length} pages, not 12`);
  for (const u of locs) { const r = await fetch(base + u.replace(SITE + '/', ''), { redirect: 'manual' }); if (!u.startsWith(SITE + '/') || r.status !== 200) bad(`the sitemap's ${u} answers ${r.status}`); }
  const titles = new Map();
  for (const [p, l, f, html] of PAGES) {
    const head = (re) => (html.match(re) || [])[1] || '', t = bare(head(/<title>([^<]*)</)), d = head(/<meta name="description" content="([^"]*)"/); if (!/<meta name="robots" content="noindex, nofollow">/.test(html)) bad(`${f}: the noindex mark is missing`);
    if (p !== 'lost') {
      const me = `${SITE}/${at(p, l)}`; if (head(/<link rel="canonical" href="([^"]+)"/) !== me || head(/<meta property="og:url" content="([^"]+)"/) !== me || !locs.includes(me)) bad(`${f}: its own address is not ${me} everywhere`);
      for (const [x, y] of [['en', at(p, 'en')], ['ar', at(p, 'ar')], ['x-default', at(p, 'en')]]) if (!html.includes(`<link rel="alternate" hreflang="${x}" href="${SITE}/${y}">`)) bad(`${f}: its address in "${x}" is missing`);
      if (t.length < 15 || t.length > 65 || d.length < 50 || d.length > 175 || titles.has(t)) bad(`${f}: title ${t.length} letters, description ${d.length}${titles.has(t) ? ', the same title as ' + titles.get(t) : ''}`); titles.set(t, f);
    }
    const u = head(/<meta property="og:image" content="([^"]+)"/), pic = u.replace(SITE + '/', ''), there = u.startsWith(SITE + '/') && existsSync(join(root, pic)), size = there ? jpegSize(readFileSync(join(root, pic))) : {};
    if (!there || head(/<meta property="og:image:type" content="([^"]+)"/) !== 'image/jpeg' || size.w !== 1200 || size.h !== 630 || statSync(join(root, pic)).size > 3e5 || !new RegExp(`-${l}-`).test(pic) || head(/<meta property="og:image:alt" content="([^"]*)"/).length < 20) bad(`${f}: the picture for shared links (${u || 'none'})`);
  }
  // The films. The host hands a film out whole, and Safari's engine loses one of more than about 2 MB in the middle of its first round. So each stays under 2, with its index in front.
  for (const f of ['open-lg', 'open-sm', 'wal-shu-zaman-av1', 'wal-shu-zaman-hevc', 'wal-shu-zaman-h264'].map((x) => `assets/video/${x}.mp4`).concat('assets/audio/wal-shu-zaman.m4a')) {
    const z = readFileSync(join(root, f)), i = z.indexOf('moov'); if (z.length >= 2e6 || i < 0 || i > z.indexOf('mdat')) bad(`${f}: ${(z.length / 1e6).toFixed(2)} MB (under 2), its index ${i > z.indexOf('mdat') ? 'at the end' : 'in front'}`);
  }

  // The restaurant's own lines stand on the pages word for word, each paragraph of the story once; what waits for its approval stands nowhere.
  for (const l of ['en', 'ar']) {
    const O = WORDS[l].own, all = {}; for (const p of NAMES) all[p] = bare(text(file(p, l))); const some = Object.values(all).join(' | ');
    const flat = (x) => (typeof x === 'string' ? [x] : Object.values(x).flatMap(flat)); flat(O).forEach((s) => { if (!some.includes(s)) bad(`${l}: the restaurant's own words are not on any page: "${s.slice(0, 60)}"`); });
    O.story.forEach((s) => { const n = all.story.split(s).length - 1; if (n !== 1) bad(`${l}: a paragraph of the story stands ${n} times on its page`); });
    O.fr_text.forEach((s) => { if (all.franchise.split(s).length !== 2) bad(`${l}: a paragraph of the franchise text does not stand once on its page`); });
    const held = some.match(/\b120\b|١٢٠|regional expansion|التوسع الإقليمي|beyond jordan|بنصح|milk ?shake|ميلك|FellowFlow|\bAI\b|CONFIRM|\bTODO\b/i); if (held) bad(`${l}: a page shows "${held[0]}"`);
  }
  // The menu: every dish of the list, once, with its portion and its price, in both languages; the four of the home page show the same prices.
  const list = MENU.flatMap((s) => s.items); if (list.length !== DISHES || new Set(list.map((i) => i.id)).size !== DISHES) bad(`the menu has ${list.length} dishes, not ${DISHES}`);
  for (const l of ['en', 'ar']) {
    const html = text(file('menu', l)), rows = new Map([...html.matchAll(/<li class="dish" id="d-(\d+)"[\s\S]*?<\/li>/g)].map((m) => [+m[1], m[0]])); if (rows.size !== DISHES) bad(`${l}: the menu page shows ${rows.size} dishes`);
    for (const i of list) { const r = rows.get(i.id) || '', t = bare(r); if (!t.includes(i[l]) || !r.includes(`<span class="price">${i.price.toFixed(2)}</span>`) || (i.label && !t.includes(i.label[l])) || (i.spicy && !t.includes(WORDS[l].spicy)) || /data-photo/.test(r) !== !!PHOTOS[i.id]) bad(`${l}: the dish ${i.id} (${i.en}) is not shown as it is in the list`); }
    FOUR.forEach((f) => { const i = list.find((x) => x.id === f.id); if (!new RegExp(`href="menu#d-${f.id}">[\\s\\S]*?<span class="price">${i.price.toFixed(2)}</span>`).test(text(file('home', l)))) bad(`${l}: the home page shows another price for ${i.en}`); });
  }
  // The nine branches: each once, each with its own name in both languages and its own Google listing, Gardens alone the original, and no picture under two of them.
  const only = (k) => new Set(BRANCHES.map(k)).size === 9; if (BRANCHES.length !== 9 || !only((x) => x.id) || !only((x) => x.en) || !only((x) => x.ar) || !only((x) => x.place) || !only((x) => x.cid) || BRANCHES.filter((x) => x.original).map((x) => x.id).join() !== 'gardens') bad('the nine branches are not nine different ones');
  const pics = BRANCHES.map((x) => x.photo).filter(Boolean); if (new Set(pics).size !== pics.length) bad('one picture stands for two branches');
  for (const l of ['en', 'ar']) {
    const html = text(file('locations', l)), rows = [...html.matchAll(/<li class="br" id="([\w-]+)"[\s\S]*?<\/li>/g)]; if (rows.map((m) => m[1]).join() !== BRANCHES.map((x) => x.id).join()) bad(`${l}: the locations page shows ${rows.length} branches`);
    rows.forEach((m) => { const x = BRANCHES.find((y) => y.id === m[1]), t = bare(m[0]); if (!t.includes(x[l]) || !m[0].includes('query_place_id=' + x.place) || !m[0].includes('cid=' + x.cid) || !m[0].includes(`href="${TEL}"`) || !t.includes(WORDS[l].central_b) || (x.hours ? !/\d/.test(t) : !t.includes(WORDS[l].hours_call)) || (/<figure/.test(m[0])) !== !!x.photo) bad(`${l}: the record of ${x.en} is not shown as it is kept`); });
  }
}

// ---------- the whole site, at every width ----------
async function widths(browser, base) {
  await Promise.all(['en', 'ar'].flatMap((l) => [[...NAMES.slice(0, 3)], [...NAMES.slice(3), 'lost']].map(async (some) => {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 700 }, locale: l === 'ar' ? 'ar-JO' : 'en-US' }); await ctx.addInitScript((x) => { try { localStorage.setItem('mankal-lang', x); } catch (e) {} }, l); await ctx.route((u) => !u.href.startsWith(base), (r) => r.abort());
    for (const p of some) {
      const page = await ctx.newPage(); await page.goto(base + at(p, l), { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
      for (const w of [320, 360, 375, 390, 430, 600, 768, 899, 900, 1024, 1100, 1280, 1440, 1710, 2560]) {
        await page.setViewportSize({ width: w, height: w < 900 ? 740 : 900 }); await wait(60); looked++;
        const r = await page.evaluate((W) => {
          const box = (n) => n.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, seen = (n) => n.getClientRects().length > 0, say = [];
          const over = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - W; if (over > 0) say.push('wider than the screen by ' + over);
          document.querySelectorAll('[data-map]').forEach((m) => { const n = Array.from(m.querySelectorAll('li a > *')).filter(seen).map((x) => [x.closest('li').textContent, box(x)]); n.forEach(([a, r], i) => { if (r.left < 0 || r.right > W) say.push('a name on the map leaves the screen: ' + a); n.slice(i + 1).forEach(([b, q]) => { if (a !== b && hit(r, q)) say.push(`two names on the map meet: ${a}, ${b}`); }); }); });
          document.querySelectorAll('.d-top, .rows a').forEach((x) => { const b = x.querySelector('b'), c = x.querySelector('.price'); if (seen(x) && (hit(box(b), box(c)) || box(c).right > box(x).right + 1 || box(c).left < box(x).left - 1)) say.push('a price meets its name or leaves its line: ' + b.textContent); });
          document.querySelectorAll('.d-top b, .rows a b, .names b, h1, h2, h3, .btn, .nav a, .bar a').forEach((x) => { if (!seen(x)) return; const t = document.createTreeWalker(x, NodeFilter.SHOW_TEXT); while (t.nextNode()) for (const m of t.currentNode.data.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(t.currentNode, m.index); r.setEnd(t.currentNode, m.index + m[0].length); if (new Set([...r.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top / 6))).size > 1) say.push('a word is broken in two: ' + m[0]); } });
          document.querySelectorAll('.tel, .price').forEach((x) => { if (seen(x) && x.getClientRects().length > 1) say.push('a number is broken over two lines: ' + x.textContent); });
          return [...new Set(say)].slice(0, 4);
        }, w);
        r.forEach((x) => problems.push(`${l} ${p} at ${w}: ${x}`));
      }
      await page.close();
    }
    await ctx.close();
  })));
}

// ---------- without JavaScript ----------
async function noScript(browser, base) {
  for (const l of ['en', 'ar']) {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 740 }, javaScriptEnabled: false, isMobile: true, hasTouch: true, locale: l === 'ar' ? 'ar-JO' : 'en-US' }); await ctx.route((u) => !u.href.startsWith(base), (r) => r.abort());
    for (const p of NAMES) {
      const page = await ctx.newPage(), bad = (m) => problems.push(`${l} ${p} without JavaScript: ${m}`); await page.goto(base + at(p, l), { waitUntil: 'load' }); looked++; const O = WORDS[l].own;
      if (!(await page.locator('.bar .bar-call').isVisible()) || (await page.locator('.bar .bar-call').getAttribute('href')) !== TEL) bad('no number under the thumb');
      await page.locator('.burger').first().tap(); await wait(250); if (!(await page.locator('#pages a').first().isVisible()) || !/#pages$/.test(page.url())) bad('the list of pages cannot be reached');
      if (p === 'menu' && ((await page.locator('.dish:visible').count()) !== DISHES || (await page.locator('[data-find]').isVisible()))) bad('the dishes are not all there, or a search that cannot work is shown');
      if (p === 'locations' && ((await page.locator('.br:visible').count()) !== 9 || (await page.locator('[data-near], [data-show]').filter({ visible: true }).count()))) bad('the branches are not all there, or a button that cannot work is shown');
      if (p === 'franchise' && ((await page.locator('[data-ask] button').isEnabled()) || !bare(await page.locator('[data-ask]').innerHTML()).includes(PHONE.show))) bad('the form does not say what to do instead');
      if (p === 'home' && (!(await page.locator('.open-film img').isVisible()) || !(await page.getByText(O.story_line).first().isVisible()) || (await page.locator('.song-go').getAttribute('href')) !== WORDS[l].song_yt)) bad('the opening or the way to the song is not there');
      await page.close();
    }
    await ctx.close();
  }
}

// ---------- when something does not arrive ----------
async function trouble(browser, base) {
  await Promise.all(['en', 'ar'].flatMap((l) => ['phone', 'laptop'].map(async (sz) => {
    const phone = sz === 'phone', bad = (m) => problems.push(`${l} ${sz}, something does not arrive: ${m}`), w = WORDS[l];
    const set = async (what, calm) => { const ctx = await browser.newContext({ viewport: phone ? { width: 375, height: 740 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone, reducedMotion: calm ? 'reduce' : 'no-preference', locale: l === 'ar' ? 'ar-JO' : 'en-US' }); ctx.asked = []; await ctx.route((u) => { if (what.test(u.pathname)) ctx.asked.push(u.pathname); return !u.href.startsWith(base) || what.test(u.pathname); }, (r) => r.abort()); const page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => { if (!/^Transition was/.test(e.message)) errs.push(e.message); }); page.errs = errs; await page.goto(base + at('home', l), { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); looked++; return [ctx, page]; };
    const press = (page, sel) => { const x = page.locator(sel).first(); return phone ? x.tap() : x.click(); };
    // No film and no song: the opening keeps its picture, the song and the 40-year film say so and lead to the restaurant's own channel.
    let [ctx, page] = await set(/\.(mp4|m4a)$/); await wait(1300); const still = await page.evaluate(() => { const i = document.querySelector('.open-film img'), v = document.querySelector('.open-film video'), r = i.getBoundingClientRect(); return { pic: i.complete && i.naturalWidth > 0 && r.width > 200, film: !!v && getComputedStyle(v).opacity !== '0', btn: document.querySelector('.film-btn').getAttribute('aria-label') }; }); if (!still.pic || still.film || still.btn !== w.film_play) bad(`without the film the opening is ${JSON.stringify(still)}`);
    await press(page, '.song-go'); await wait(500); const song = await page.evaluate(() => { const a = document.querySelector('.song-say a'); return a ? a.textContent + ' ' + a.href : ''; }); if (!song.includes(w.song_fail) || !song.includes(w.song_yt)) bad('without the song the page says "' + song + '"');
    await page.locator('[data-reel-go]').scrollIntoViewIfNeeded(); await press(page, '[data-reel-go]'); await wait(900); const reel = await page.evaluate(() => { const g = document.querySelector('[data-reel-go]'), p = document.querySelector('.reel picture'); return { video: !!document.querySelector('.reel video'), pic: p.getClientRects().length > 0 && !p.hidden, say: g.textContent.trim(), to: g.href, tab: g.target }; }); if (reel.video || !reel.pic || !reel.say.includes(w.reel_fail) || reel.to !== w.song_yt || reel.tab !== '_blank') bad(`without the 40-year film the page is ${JSON.stringify(reel)}`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0 || page.errs.length) bad(`without films: ${over}px too wide, ${page.errs.join(' | ')}`); await ctx.close();
    // No pictures at all: every word stands where it stood, readable, and nothing falls over.
    [ctx, page] = await set(/\.(webp|avif|png|jpg|mp4|m4a)$/); const none = await page.evaluate(() => { const box = (n) => n.getBoundingClientRect(), H = innerHeight; return { over: document.documentElement.scrollWidth - innerWidth, first: ['.lock', '.open-line', '.open .btn', '.open .go'].filter((s) => box(document.querySelector(s)).bottom > H), logo: (document.querySelector('.mark').getAttribute('aria-label') || '').length > 5, heads: [...document.querySelectorAll('main h2')].filter((h) => !h.getClientRects().length).length, mute: [...document.querySelectorAll('main img')].filter((i) => !i.alt && !i.closest('[aria-hidden="true"], a[aria-label], .song')).length }; }); if (none.over > 0 || none.first.length || !none.logo || none.heads || none.mute || page.errs.length) bad(`without pictures the page is ${JSON.stringify(none)} ${page.errs.join(' | ')}`);
    await page.screenshot({ path: join(out, `no-pictures-${l}-${sz}.jpg`), type: 'jpeg', quality: 80 }); shots++; await ctx.close();
    // A visitor who has asked for less movement: the film is not even fetched, the picture stands, and the button still plays it.
    [ctx, page] = await set(/nothing-is-refused/, true); let got = 0; page.on('request', (r) => { if (/\.mp4/.test(r.url())) got++; }); await page.reload({ waitUntil: 'load' }); await wait(1300); if (got || await page.locator('.open-film video').count()) bad('the film moves although less movement was asked for'); await press(page, '.film-btn'); await wait(900); if (!(await page.evaluate(() => { const v = document.querySelector('.open-film video'); return v && !v.paused; }))) bad('with less movement asked for, the button does not play the film'); await ctx.close();
  })));
}

// ---------- one page, in one language, at one size ----------
async function one(browser, base, p, l, sz) {
  const phone = sz === 'phone', vp = phone ? { width: 375, height: 740 } : { width: 1280, height: 800 }, w = WORDS[l], O = w.own, bad = (m) => problems.push(`${l} ${sz} ${p}: ${m}`), U = base + (l === 'ar' ? 'ar/' : '');
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: l === 'ar' ? 'ar-JO' : 'en-US', isMobile: phone, hasTouch: phone }), asks = [], errors = []; looked++;
  await ctx.addInitScript((x) => { try { if (!localStorage.getItem('mankal-lang')) localStorage.setItem('mankal-lang', x); } catch (e) {} }, l);
  await ctx.route((u) => !u.href.startsWith(base), (r) => { asks.push(r.request().url()); r.abort(); });
  const open = async (path) => {
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); }); page.on('pageerror', (e) => { if (!/^Transition was (aborted|skipped)/.test(e.message)) errors.push(`${e.message} (on ${page.url().replace(base, '/')})`); });   // that one is the browser's own note that it left out the fade between two pages (this tool holds up every request on its way, so it does now and then); the page itself is shown
    page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base) && !(p === 'lost' && r.url() === base + path)) errors.push(`${r.status()} ${r.url().replace(base, '/')}`); });
    page.answer = await page.goto(base + path, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await wait(350); return page;
  };
  const page = await open(at(p, l)), press = (sel, pg) => { const x = (pg || page).locator(sel).first(); return phone ? x.tap() : x.click(); }, still = async (y, pg) => { await (pg || page).evaluate((z) => scrollTo({ top: z, behavior: 'instant' }), y); await wait(220); };
  const rest = async (pg) => { let was = -1, same = 0; for (let i = 0; i < 40 && same < 3; i++) { await wait(80); const y = await (pg || page).evaluate(() => scrollY); same = y === was ? same + 1 : 0; was = y; } }, up = async (pg) => { await (pg || page).evaluate(() => scrollBy({ top: -60, behavior: 'instant' })); await wait(420); };   // until the page stands still; a little way back up, so that the band at the top is there to be pressed
  const inside = (sel, pg) => (pg || page).evaluate((s) => { const n = document.querySelector(s), r = n && n.getBoundingClientRect(); if (!r || !r.width) return false; const t = document.querySelector('.top').getBoundingClientRect(), b = document.querySelector('.bar').getBoundingClientRect(), top = Math.max(0, t.bottom), foot = b.height && b.top < innerHeight ? b.top : innerHeight; return r.top >= top - 1 && r.top < foot - 20; }, sel);
  await page.screenshot({ path: join(out, `first-${p}-${l}-${sz}.jpg`), type: 'jpeg', quality: 86 }); shots++;
  if (page.answer.status() !== (p === 'lost' ? 404 : 200)) bad(`answers ${page.answer.status()}`);

  // ----- what every page must hold -----
  const f = await page.evaluate(({ TEL, phone }) => {
    const d = document, seen = (n) => n.getClientRects().length > 0 && getComputedStyle(n).visibility !== 'hidden', hrefs = [...d.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')), say = [];
    const t = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), small = new Set(), spaced = new Set(), odd = new Set();
    while (t.nextNode()) { const n = t.currentNode, e = n.parentElement; if (!n.data.trim() || !seen(e) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName)) continue; const s = getComputedStyle(e); if (parseFloat(s.fontSize) < 15) small.add(n.data.trim().slice(0, 30)); if (/[\u0621-\u064A]/.test(n.data) && s.letterSpacing !== 'normal' && parseFloat(s.letterSpacing) !== 0) spaced.add(n.data.trim().slice(0, 30)); if (/undefined|NaN|\[object|\{\w+\}/.test(n.data)) odd.add(n.data.trim().slice(0, 40)); }
    // Read from left to right: the first digit stands to the left of the last one, wherever the number is.
    const ltr = (e) => { const n = d.createTreeWalker(e, NodeFilter.SHOW_TEXT); const all = []; while (n.nextNode()) for (let i = 0; i < n.currentNode.length; i++) if (/\d/.test(n.currentNode.data[i])) { const r = d.createRange(); r.setStart(n.currentNode, i); r.setEnd(n.currentNode, i + 1); all.push(r.getBoundingClientRect().left); } return all.every((x, i) => !i || x >= all[i - 1] - .5); };
    [...d.querySelectorAll('.tel, .price')].filter(seen).forEach((e) => { if (!ltr(e)) say.push('a number is not read from left to right: ' + e.textContent); });
    if (phone) [...d.querySelectorAll('a, button, input, textarea')].filter((n) => seen(n) && !n.closest('p.read, blockquote')).forEach((n) => { const r = n.getBoundingClientRect(); if (Math.round(r.height) < 44 || Math.round(r.width) < 44) say.push(`too small for a finger: ${(n.getAttribute('aria-label') || n.textContent).trim().slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`); });
    const levels = [...d.querySelectorAll('main :is(h1, h2, h3, h4)')].filter(seen).map((h) => +h.tagName[1]); levels.forEach((x, i) => { if (i && x > levels[i - 1] + 1) say.push(`the headings jump from ${levels[i - 1]} to ${x}`); });
    let kept = []; try { kept = Object.keys(localStorage).filter((k) => k !== 'mankal-lang'); } catch (e) {}
    return { lang: d.documentElement.lang + '/' + d.documentElement.dir, h1: d.querySelectorAll('h1').length, over: d.documentElement.scrollWidth - innerWidth, say, small: [...small], spaced: [...spaced], odd: [...odd], kept, tels: hrefs.filter((h) => /^tel:/.test(h) && h !== TEL), tel: hrefs.filter((h) => h === TEL).length,
      shop: hrefs.filter((h) => /makane|talabat|careem|\/products\/|almankal\.com|wa\.me/i.test(h)), order: d.body.innerText.match(/\b(basket|checkout|add to|order (online|now)|delivery|pickup|cart)\b|السلة|سلة|الدفع|توصيل|أضف|اطلب الآن|اطلب أونلاين/gi) || [],
      away: [...d.querySelectorAll('a[href^="http"]')].filter((a) => !/^https:/.test(a.href) || (a.getAttribute('role') !== 'button' && a.target !== '_blank') || !/noopener/.test(a.rel) || !(a.textContent.trim() || a.getAttribute('aria-label'))).map((a) => a.href), noalt: [...d.images].filter((i) => !i.hasAttribute('alt')).length,
      local: [...new Set(hrefs.filter((h) => !/^(https?:|tel:|mailto:)/.test(h)).map((h) => new URL(h, location.href).href))], nav: [...d.querySelectorAll('.nav a')].map((a) => a.textContent.trim()), here: [...d.querySelectorAll('.nav a[aria-current="page"]')].map((a) => a.textContent.trim()), social: [...d.querySelectorAll('.foot-social a')].map((a) => a.href), other: d.querySelector('.top .lang').getAttribute('href') };
  }, { TEL, phone });
  if (f.lang !== l + (l === 'ar' ? '/rtl' : '/ltr')) bad('language ' + f.lang); if (f.h1 !== 1) bad(f.h1 + ' top headings'); if (f.over > 0) bad(`sideways overflow ${f.over}px`); if (f.noalt) bad(f.noalt + ' pictures without a line for those who do not see them');
  if (f.small.length) bad('letters under 15px: ' + f.small.join(', ')); if (f.spaced.length) bad('Arabic letters pulled apart: ' + f.spaced.join(', ')); if (f.odd.length) bad('broken words: ' + f.odd.join(', ')); f.say.slice(0, 5).forEach(bad);
  const loose = (await page.evaluate(title.words)).filter((x) => !DRAWN.has(x)); if (loose.length) bad('words the title font has not got as one piece (run tools/title-words.cjs): ' + loose.join(' '));
  if (f.tels.length || f.tel < 4) bad(`the number: ${f.tel} links, wrong ones ${f.tels.join(' ')}`); if (f.shop.length || f.order.length) bad('something takes an order: ' + f.shop.concat(f.order).join(', ')); if (f.kept.length) bad('keeps on the device: ' + f.kept.join(', '));
  if (f.away.length) bad('links to other sites without a name, a tab of their own or https: ' + f.away.join(' ')); if (f.nav.join() !== NAMES.map((x) => O.nav[x]).join() || f.here.join() !== (p === 'lost' ? '' : O.nav[p])) bad(`the six names at the top are ${f.nav.join()}, the open one ${f.here.join()}`);
  if (f.social.join() !== Object.values(SOCIAL).join()) bad('the social accounts in the foot'); if (!asks.every((u) => !/google|instagram|youtube/.test(u))) bad('asks another site before anybody pressed: ' + asks.join(' '));
  for (const u of f.local) { const [path, id] = u.split('#'), r = await page.request.get(path); if (!r.ok() && !(p === 'lost' && path === page.url().split('#')[0])) { bad(`dead link ${u.replace(base, '/')}`); continue; } if (id && !(await r.text()).includes(`id="${id}"`)) bad(`the link ${u.replace(base, '/')} leads to a place that is not there`); }

  // ----- the band at the top steps aside on the way down and comes back on the way up; every picture arrives -----
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  if (tall > vp.height * 2) {
    await page.evaluate(async () => { for (let i = 0; i < 9; i++) { scrollBy({ top: 80, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 30)); } }); await wait(420); if (!(await page.evaluate(() => document.querySelector('.top').getBoundingClientRect().bottom < 2))) bad('the band at the top does not step aside');
    await page.evaluate(async () => { for (let i = 0; i < 3; i++) { scrollBy({ top: -40, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 30)); } }); await wait(420); if (!(await page.evaluate(() => Math.abs(document.querySelector('.top').getBoundingClientRect().top) < 2))) bad('the band at the top does not come back');
  }
  for (let y = 0; y < tall; y += vp.height * .8) { await page.evaluate((z) => scrollTo({ top: z, behavior: 'instant' }), y); await wait(45); }
  await page.evaluate(() => Promise.race([Promise.all([...document.images].filter((i) => i.getClientRects().length).map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 6000))]));
  const broken = await page.evaluate(() => [...document.images].filter((i) => i.getClientRects().length && !(i.complete && i.naturalWidth)).map((i) => i.currentSrc || i.src)); if (broken.length) bad('pictures that do not arrive: ' + broken.join(' '));
  await still(0); await wait(250); await page.screenshot({ path: join(out, `${p}-${l}-${sz}.jpg`), type: 'jpeg', quality: 82, fullPage: true }); shots++;

  // ----- the list of pages on a phone -----
  if (phone) {
    await press('.burger'); await wait(420); const d = await page.evaluate(() => { const x = document.querySelector('#drawer'), r = x.getBoundingClientRect(); return { open: x.open, names: [...x.querySelectorAll('nav a')].map((a) => a.textContent.trim()).join(), fits: x.scrollHeight <= x.clientHeight + 1 && r.width === innerWidth, in: x.contains(document.activeElement) }; });
    if (!d.open || d.names !== NAMES.map((x) => O.nav[x]).join() || !d.fits || !d.in) bad(`the list of pages ${JSON.stringify(d)}`); await page.keyboard.press('Escape'); await wait(380); if (await page.evaluate(() => document.querySelector('#drawer').open || !document.activeElement.matches('.burger'))) bad('Escape does not close the list of pages, or the place is lost');
  }

  // ----- page by page -----
  if (p === 'home') {
    const h = await page.evaluate(() => { const box = (n) => n.getBoundingClientRect(), H = innerHeight, q = (s) => document.querySelector(s), lines = (n) => { const r = document.createRange(); r.selectNodeContents(n); return new Set([...r.getClientRects()].filter((x) => x.width > 2).map((x) => Math.round(x.top / 8))).size; };
      return { first: ['.mark img', '#first', '.open-line', '.open .btn', '.open .go', '.top-call', '.open-film img'].filter((s) => { const r = box(q(s)); return r.top < 0 || r.bottom > H || r.width < 20; }), year: lines(q('#first span:last-child')), ways: [...document.querySelectorAll('.open .acts a')].map((a) => a.getAttribute('href')).join(), order: [...document.querySelectorAll('main > section')].map((s) => s.id || 'open').join(), bar: getComputedStyle(q('.bar')).display !== 'none' && box(q('.bar')).top < H - 5 }; });
    if (h.first.length || h.year !== 1 || h.ways !== 'menu,locations' || h.bar) bad(`the first screen ${JSON.stringify(h)}`); if (h.order !== 'open,story,film,charcoal,branches,menu,contact,franchise') bad('the sections stand as ' + h.order);
    if (phone) { await still(900); await wait(350); if (!(await page.evaluate(() => { const b = document.querySelector('.bar').getBoundingClientRect(); return b.bottom <= innerHeight + 1 && b.top > innerHeight - 90; }))) bad('the bar under the thumb does not come'); await still(0); await wait(350); }
    // The opening film plays by itself, silently, and stops when it is asked to.
    const film = () => page.evaluate(() => { const v = document.querySelector('.open-film video'); return v ? { t: v.currentTime, on: !v.paused, muted: v.muted, shown: v.classList.contains('on') } : null; }); await wait(1300); const a = await film(); await wait(500); const b = await film();
    if (!a || !b || !b.on || !b.muted || !b.shown || a.t === b.t) bad(`the opening film ${JSON.stringify(b)}`); await press('.film-btn'); await wait(150); const c = await film(); await wait(350); const e = await film(); if (!c || c.on || c.t !== e.t) bad('the opening film cannot be stopped');
    // The song waits for a press. Then it plays, goes on over the next page, and can be stopped there.
    const song = (pg) => pg.evaluate(() => ({ on: document.documentElement.classList.contains('song-on'), mini: !document.querySelector('[data-song-mini]').hidden })); if ((await song(page)).on) bad('the song plays by itself');
    await press('.song-go'); await wait(900); if (!(await song(page)).on) bad('the song does not start'); await press('.open .btn'); await page.waitForURL(U + 'menu'); await wait(1500); const s2 = await song(page); if (!s2.on || !s2.mini) bad(`the song does not go on over the next page ${JSON.stringify(s2)}`);
    await press('[data-song-mini]'); await wait(300); if ((await song(page)).on) bad('the song cannot be stopped on the next page'); await page.close();
    // The 40-year film: a picture until it is asked for, then the film with its own controls, and the song gives way.
    const q = await open(at(p, l)); if (await q.locator('.reel video').count()) bad('the 40-year film is there before anybody asked'); await press('.song-go', q); await wait(700); await q.locator('[data-reel-go]').scrollIntoViewIfNeeded(); await press('[data-reel-go]', q); await wait(1500);
    const v = await q.evaluate(() => { const x = document.querySelector('.reel video'); return x ? { on: !x.paused, controls: x.controls, loud: !x.muted, name: !!x.getAttribute('aria-label') && ((document.getElementById(x.getAttribute('aria-describedby')) || {}).textContent || '').length > 150, t: x.currentTime } : null; }); if (!v || !v.on || !v.controls || !v.loud || !v.name || v.t <= 0 || (await song(q)).on) bad(`the 40-year film ${JSON.stringify(v)}`); await q.close();
    // Every name on the drawn map leads to its own branch.
    const g = await open(at(p, l)); await g.locator('.names a[data-branch="sweileh"]').scrollIntoViewIfNeeded(); await press('.names a[data-branch="sweileh"]', g); await g.waitForURL(/locations#sweileh$/); await rest(g); if (!(await inside('#sweileh h3', g))) bad('a name on the map does not lead to its branch'); await g.close();
  }

  if (p === 'locations') {
    await press('.names a[data-branch="sweifieh"]'); await rest(); if (!/#sweifieh$/.test(page.url()) || !(await inside('#sweifieh h3'))) bad('a name does not lead to its branch');
    await up();
    await press('.top .lang'); await page.waitForURL(base + at(p, l === 'ar' ? 'en' : 'ar') + '#sweifieh'); await rest(); if (!(await inside('#sweifieh h3'))) bad('the other language opens at another place'); await page.close();
    // A link to a branch opens at its record and shows all of it, down to the call and the directions, also on a phone whose own bars leave 664 px; nothing of the branch before it is left standing under the band.
    const a = await open(at(p, l)); if (phone) await a.setViewportSize({ width: 390, height: 664 }); for (const b of BRANCHES) { await a.evaluate((i) => { location.hash = i; }, b.id); await rest(a); const r = await a.evaluate((i) => { const n = document.getElementById(i), q = (x) => x.getBoundingClientRect(), t = q(document.querySelector('.top')), f = q(document.querySelector('.bar')), foot = f.height ? f.top : innerHeight, end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2; return { gap: Math.round(q(n).top - t.height), end, ways: [...n.querySelectorAll('.br-do a')].every((x) => q(x).bottom <= foot + 1) }; }, b.id); if (!r.ways || r.gap < -1 || (!r.end && r.gap > 1)) bad(`a link to ${b.id} opens at ${JSON.stringify(r)}`); } await a.close();
    // Without a position: the page says so, and every branch is still there in the usual order.
    const n = await open(at(p, l)); await press('[data-near]', n); await wait(700); const no = await n.evaluate(() => ({ say: document.querySelector('[data-near-say]').textContent, order: [...document.querySelectorAll('.br')].map((x) => x.id).join(), far: [...document.querySelectorAll('.br-far')].filter((x) => !x.hidden).length }));
    if (no.say !== w.near_no || no.order !== BRANCHES.map((x) => x.id).join() || no.far) bad(`a refused position ${JSON.stringify(no)}`); if (!(await n.evaluate(() => { const r = document.querySelector('[data-near-say]').getBoundingClientRect(), b = document.querySelector('.bar').getBoundingClientRect(); return r.top >= 0 && r.bottom <= (b.height ? b.top : innerHeight); }))) bad('the word about a refused position is out of sight');
    // One map, only after a press, and it is that branch's own.
    if (asks.some((u) => /google/.test(u))) bad('Google is asked before a press'); await n.locator('#sweileh button[data-show]').scrollIntoViewIfNeeded(); await press('#sweileh button[data-show]', n); await wait(500); const maps = asks.filter((u) => /google/.test(u)); if (maps.length !== 1 || !maps[0].includes('cid=' + BRANCHES.find((x) => x.id === 'sweileh').cid)) bad('the map under Sweileh asks for ' + maps.join(' ')); await n.close();
    // With a position: sorted as an independent calculation sorts them, said to be straight lines, and back again.
    const me = [31.992, 35.862]; await ctx.grantPermissions(['geolocation']); await ctx.setGeolocation({ latitude: me[0], longitude: me[1], accuracy: 30 }); const y = await open(at(p, l)); await press('[data-near]', y); await wait(1500);
    const far = (b) => { const r = Math.PI / 180, x = Math.sin(me[0] * r) * Math.sin(b.at[0] * r) + Math.cos(me[0] * r) * Math.cos(b.at[0] * r) * Math.cos((b.at[1] - me[1]) * r); return 6371 * Math.acos(Math.min(1, x)); }, want = [...BRANCHES].sort((i, j) => far(i) - far(j));
    const got = await y.evaluate(() => ({ order: [...document.querySelectorAll('.br')].map((x) => x.id).join(), far: [...document.querySelectorAll('.br-far')].map((x) => parseFloat(x.textContent.match(/[\d.]+/)[0])), say: document.querySelector('[data-near-done]').textContent }));
    if (got.order !== want.map((x) => x.id).join() || got.far.some((n2, i) => Math.abs(n2 - far(want[i])) > .6) || got.say !== w.near_done) bad(`sorting by distance ${JSON.stringify(got)}`); await y.locator('[data-near]').scrollIntoViewIfNeeded(); await press('[data-near]', y); await wait(300); if ((await y.evaluate(() => [...document.querySelectorAll('.br')].map((x) => x.id).join())) !== BRANCHES.map((x) => x.id).join()) bad('the usual order does not come back'); await y.close();
  }

  if (p === 'menu') {
    for (const id of ['sandwiches', 'drinks', 'meals']) { await page.locator(`.cats a[href="#${id}"]`).scrollIntoViewIfNeeded(); await press(`.cats a[href="#${id}"]`); await rest(); const r = await page.evaluate((i) => { const h = document.querySelector('#' + i + ' h2').getBoundingClientRect(), c = document.querySelector('.cats').getBoundingClientRect(); return { top: Math.round(h.top), clear: innerWidth >= 900 || h.top >= c.bottom - 1, marked: (document.querySelector('.cats a[aria-current]') || {}).hash }; }, id); if (r.top < 0 || r.top > 320 || !r.clear || r.marked !== '#' + id) bad(`the section ${id} ${JSON.stringify(r)}`); }
    await still(0); const find = async (word) => { await page.locator('#q').fill(word); await wait(120); return page.evaluate(() => ({ n: [...document.querySelectorAll('.dish')].filter((x) => x.getClientRects().length).length, say: document.querySelector('[data-find-say]').textContent, first: ([...document.querySelectorAll('.dish')].find((x) => x.getClientRects().length) || { id: '' }).id })); };
    for (const [word, min, max] of [['tikka', 3, 30], ['garlick', 4, 25], ['tawouk', 4, 20], ['humus', 1, 6], ['كباب', 4, 12], ['حمص', 1, 6], ['ثوم', 3, 25], ['الكاري', 1, 25], ['puri', 3, 30]]) { const r = await find(word); if (r.n < min || r.n > max || r.say !== w.found.replace('{n}', r.n)) bad(`the search for "${word}" finds ${r.n}`); }
    const none = await find('pizza'); if (none.n || none.say !== w.none) bad(`the search for something that is not there ${JSON.stringify(none)}`); await page.locator('#q').press('Escape'); await wait(120); if ((await page.locator('.dish:visible').count()) !== DISHES) bad('the search cannot be cleared');
    // A photograph large, with its name and its price, and back to the same place.
    const id = 'd-23359335', dish = MENU.flatMap((s) => s.items).find((i) => i.id === 23359335); await page.locator(`#${id} a[data-photo]`).scrollIntoViewIfNeeded(); await press(`#${id} a[data-photo]`); await wait(700); const k = await page.evaluate(() => { const d = document.querySelector('#look'), i = d.querySelector('img'), r = d.getBoundingClientRect(); return { open: d.open, name: d.querySelector('#look-name').textContent, price: d.querySelector('.price').textContent, pic: i.naturalWidth, fits: r.width <= innerWidth && r.top >= 0 && r.bottom <= innerHeight + 1 && d.querySelector('a[href^="tel:"]').getBoundingClientRect().bottom <= r.bottom }; });
    if (!k.open || k.name !== dish[l] || k.price !== dish.price.toFixed(2) || k.pic < 480 || !k.fits) bad(`the large photograph ${JSON.stringify(k)}`); await page.keyboard.press('Escape'); await wait(200); if (await page.evaluate((i) => document.querySelector('#look').open || !document.activeElement.closest('#' + i), id)) bad('the large photograph does not close, or the place is lost'); await page.close();
    // A link to a dish shows that dish, and the other language shows it too.
    const g = await open(at(p, l) + '#d-23359392'), y0 = await g.evaluate(() => scrollY); await wait(300); if (y0 < 900 || Math.abs((await g.evaluate(() => scrollY)) - y0) > 60) bad('a link to a dish runs past the whole menu'); await rest(g); if (!(await inside('#d-23359392 b', g))) bad('a link to a dish does not show it'); await up(g); await press('.top .lang', g); await g.waitForURL(base + at(p, l === 'ar' ? 'en' : 'ar') + '#d-23359392'); await rest(g); if (!(await inside('#d-23359392 b', g))) bad('the other language shows another dish'); await g.close();
  }

  if (p === 'lost') { const no = await page.evaluate(() => [...document.querySelectorAll('.no .acts a')].map((a) => a.getAttribute('href')).join()), b = l === 'ar' ? '/ar/' : '/'; if (no !== `${b}menu,${b}locations`) bad('the ways back lead to ' + no); }
  if (/^(story|contact|franchise)$/.test(p)) { await press('.top .lang'); await page.waitForURL(base + at(p, l === 'ar' ? 'en' : 'ar')); if ((await page.evaluate(() => document.documentElement.lang)) === l) bad('the other language is not another language'); }
  if (errors.length) bad('errors: ' + [...new Set(errors)].slice(0, 4).join(' | ')); await ctx.close();
}

(async () => {
  const host = await serve(root), base = host.base, began = Date.now();
  const browser = await chromium.launch({ ...(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), args: ['--autoplay-policy=no-user-gesture-required'] });
  if (parts.includes('files')) await files(base, host.rules); if (parts.includes('widths')) await widths(browser, base); if (parts.includes('bare')) await noScript(browser, base); if (parts.includes('trouble')) await trouble(browser, base);
  for (const p of parts.filter((x) => NAMES.includes(x) || x === 'lost')) await Promise.all(['en', 'ar'].flatMap((l) => ['phone', 'laptop'].map(async (sz) => { if (runs && !runs.includes(`${l}-${sz}`)) return; try { await one(browser, base, p, l, sz); } catch (e) { problems.push(`${l} ${sz} ${p}: the check itself stopped: ${e.message.split('\n')[0]}`); } })));
  await browser.close(); host.close();
  console.log(`${looked} views, ${shots} screenshots in ${out}, ${Math.round((Date.now() - began) / 1000)} s${parts.length < PARTS.length || runs ? ' (a limited run: ' + parts.join(', ') + (runs ? '; ' + runs.join(', ') : '') + ')' : ''}`);
  console.log(problems.length ? `${problems.length} problems\n` + problems.join('\n') : 'no problems'); process.exitCode = problems.length ? 1 : 0;
})();

// AL MANKAL: writes the website's pages, in English and in Arabic, from one set of words and records.
//   node tools/build.cjs          writes every page again
//   node tools/build.cjs --check  writes nothing; says which pages are not what the build would write (exit 1), so nobody edits a written page by hand
// What it reads:   content/copy.cjs (all words, both languages) · content/branches.cjs (nine branches) · content/dishes.cjs (dish photos) · assets/js/menu-data.js (dishes, prices)
// What it writes:  index, story, locations, menu, contact, franchise, 404 (.html) and the same seven under ar/, plus sitemap.xml
// The pages are plain files. Nothing runs at the host, nothing is installed: this script needs Node and nothing else.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { createHash } = require('crypto');
const ROOT = path.join(__dirname, '..');
const { PHONE, SOCIAL, INQUIRY, en, ar } = require('../content/copy.cjs');
const BRANCHES = require('../content/branches.cjs');
const { PHOTOS, FOUR } = require('../content/dishes.cjs');
const box = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/menu-data.js'), 'utf8') + ';this.MENU=MENU;', box); const MENU = box.MENU;
// A hole in the data stops the build with a plain sentence: no page ever shows an empty price or a guess. (A dish may have no words and no photo, a branch no street, hours or photo: the pages then say less.)
for (const s of MENU) for (const i of s.items) { if (!i.en || !i.ar) throw new Error(`the menu: dish ${i.id} has no name in both languages`); if (!(typeof i.price === 'number' && i.price > 0)) throw new Error(`the menu: "${i.en}" has no price`); }
for (const b of BRANCHES) if (!b.id || !b.en || !b.ar || !b.at || !b.ask) throw new Error(`the branches: "${b.en || b.id}" has no name in both languages, or no place on the map`);

// The address the pages name as their own (language pairs, the picture a shared link shows, the structured data). At launch this one line changes.
const SITE = 'https://al-mankal-amman.pages.dev';

// ---------- small tools ----------
const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// The phone number inside a sentence keeps its own direction, or an Arabic line would show its three groups in reverse. In attributes and page heads, where no tag fits, two unseen marks do the same.
const words = (s) => e(s).split(PHONE.show).join(`<bdi class="tel" dir="ltr">${PHONE.show.replace(/ /g, '&nbsp;')}</bdi>`);
const plain = (s, w) => e(w && w.lang === 'ar' ? s.split(PHONE.show).join(`\u2066${PHONE.show}\u2069`) : s);
const held = (s, w) => plain(s, w).split(PHONE.show).join(PHONE.show.replace(/ /g, '\u00a0'));   // the same for the lines a script writes on the page: there the number also stays in one piece
// Two short sentences in one line of English break between the sentences.
const spoken = (s, w) => (w.lang === 'en' && /[.!?] /.test(s) ? s.split(/(?<=[.!?]) /).map((x) => `<span class="nb">${words(x)}</span>`).join(' ') : words(s));
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
const money = (n) => n.toFixed(2);
const read = (f) => fs.readFileSync(path.join(ROOT, f));
const V = {}; const stamp = (f) => (V[f] = V[f] || f + '?v=' + createHash('sha256').update(read(f)).digest('hex').slice(0, 8));   // a changed file gets a new address by itself
function size(f) {   // width and height of a .webp, read from its first bytes
  const b = read(f), k = b.toString('latin1', 12, 16);
  if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}
const files = {}; const widths = (dir, name) => { const all = files[dir] = files[dir] || fs.readdirSync(path.join(ROOT, dir)); return all.map((f) => f.match(new RegExp('^' + name + '-(\\d+)\\.avif$'))).filter(Boolean).map((m) => +m[1]).sort((a, b) => a - b); };

// A picture: the small modern file first, the older kind for browsers that need it, in the width the screen asks for. sm = another crop of the same photograph for phones.
function pic(w, name, o) {
  const dir = o.dir || 'assets/img/h', set = (n, x) => widths(dir, n).map((k) => `${w.up}${dir}/${n}-${k}.${x} ${k}w`).join(', ');
  const last = (n) => { const k = widths(dir, n); if (!k.length) throw new Error('no picture: ' + dir + '/' + n); return size(`${dir}/${n}-${k[k.length - 1]}.webp`); };
  const [W, H] = last(name), src = widths(dir, name).filter((k) => k <= 1300).pop();
  let s = '<picture>';
  if (o.sm) { const [a, b] = last(o.sm); for (const x of ['avif', 'webp']) s += `<source media="(max-width: 56.24em)" type="image/${x}" srcset="${set(o.sm, x)}" sizes="${o.smSizes || '100vw'}" width="${a}" height="${b}">`; }
  s += `<source type="image/avif" srcset="${set(name, 'avif')}" sizes="${o.sizes}">`;
  s += `<img src="${w.up}${dir}/${name}-${src}.webp" srcset="${set(name, 'webp')}" sizes="${o.sizes}" width="${W}" height="${H}" alt="${e(o.alt || '')}"${o.now ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${o.style ? ` style="${o.style}"` : ''}></picture>`;
  return s;
}
const ICON = {   // drawn for this site, all on a 24 grid
  call: '<path d="M6 3h4l1.5 5-2.3 1.6a12.2 12.2 0 0 0 5.2 5.2l1.6-2.3 5 1.5v4a3 3 0 0 1-3.2 3A15.8 15.8 0 0 1 3 6.2 3 3 0 0 1 6 3z"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/>',
  close: '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/>',
  dishes: '<path d="M5 6h9M5 12h9M5 18h9M18 6h1.5M18 12h1.5M18 18h1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/>',
  pin: '<path d="M12 2.5c-3.7 0-6.5 2.8-6.5 6.4 0 4.6 6.5 12.1 6.5 12.1s6.5-7.5 6.5-12.1c0-3.6-2.8-6.4-6.5-6.4zm0 9a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>'
};
const icon = (n, c) => `<svg class="i${c ? ' ' + c : ''}" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">${ICON[n]}</svg>`;
const tel = `tel:${PHONE.tel}`, number = `<bdi class="tel" dir="ltr">${PHONE.show.replace(/ /g, '&nbsp;')}</bdi>`;
const PAGES = ['home', 'story', 'locations', 'menu', 'contact', 'franchise'];
const to = (p) => (p === 'home' ? './' : p);                                  // from one page to another in the same language
const dots = '<i class="dots" aria-hidden="true"></i>';

// Hours are kept in 24-hour time and written the way each language says them.
function clock(t, w) {
  const [h, m] = t.split(':').map(Number), at = `${h % 12 || 12}:${String(m).padStart(2, '0')}`;
  if (w.lang === 'en') return `${at}&nbsp;${h < 12 ? 'am' : 'pm'}`;
  return `<bdi dir="ltr">${at}</bdi> ${h < 12 ? 'صباحاً' : h < 16 ? 'ظهراً' : 'مساءً'}`;
}
const hours = (b, w) => (b.hours ? (w.lang === 'en' ? `Every day, ${clock(b.hours[0], w)} to ${clock(b.hours[1], w)}` : `يومياً من ${clock(b.hours[0], w)} إلى ${clock(b.hours[1], w)}`) : null);
const mapsAt = (b) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.ask)}${b.place ? `&query_place_id=${b.place}` : ''}`;
const isolate = (s) => `<bdi>${e(s)}</bdi>`;

// ---------- the drawn map: the nine names where the branches lie ----------
// The positions are the recorded ones, to one scale, north at the top. It is never mirrored: Tabarbour lies east of Gardens in both languages. Aqaba is 280 km to the south, so it stands under the
// others at the end of a broken line, in its true direction but not at its true distance.
const near = BRANCHES.filter((b) => !b.south), LAT = near.map((b) => b.at[0]), LON = near.map((b) => b.at[1]), K = Math.cos(31.95 * Math.PI / 180);
const north = Math.max(...LAT), west = Math.min(...LON), wide = (Math.max(...LON) - west) * K, high = north - Math.min(...LAT);
const spot = (at) => [(at[1] - west) * K / wide, (north - at[0]) / high];
const RATIO = high / wide, FOOT = 1.17;   // the drawing's height for a width of 1; where Aqaba stands, in heights of the drawing
const first = BRANCHES.find((b) => b.original);
function mapOfNames(w, base) {
  const [gx, gy] = spot(first.at), H = 1000 * RATIO, n = (x) => +x.toFixed(1);
  const lines = near.filter((b) => b !== first).map((b) => { const [x, y] = spot(b.at); return `<path d="M${n(gx * 1000)} ${n(gy * H)}L${n(x * 1000)} ${n(y * H)}" data-to="${b.id}"/>`; }).join('');
  const aq = BRANCHES.find((b) => b.south), lean = (aq.at[1] - first.at[1]) * K / (first.at[0] - aq.at[0]), ay = FOOT * H, ax = gx * 1000 + lean * (ay - gy * H);
  const name = (b) => {
    const [x, y] = b.south ? [ax / 1000, FOOT] : spot(b.at), sub = b.original ? `<small>${e(w.map_original)}</small>` : b.south ? `<small>${e(w.map_south)}</small>` : '';
    return `<li class="at-${b.side}${b.original ? ' first' : ''}" style="--x:${n(x * 100)}%;--y:${n(y / FOOT * 100)}%"><a href="${base}#${b.id}" data-branch="${b.id}"><b>${e(b[w.lang])}</b>${sub}</a></li>`;
  };
  // Read in the order Al Mankal gave; drawn where they lie.
  return `<div class="names" dir="ltr" data-map data-w="${wide}" data-h="${high}" data-north="${north}" data-west="${west}" data-k="${K}" data-foot="${FOOT}">
          <svg viewBox="0 0 1000 ${n(FOOT * H)}" aria-hidden="true" focusable="false" preserveAspectRatio="none">${lines}<path class="far" d="M${n(gx * 1000)} ${n(gy * H)}L${n(ax)} ${n(ay)}" data-to="${aq.id}"/></svg>
          <ol aria-label="${e(w.map_a)}" dir="${w.dir}">${BRANCHES.map(name).join('')}</ol>
        </div>`;
}

// ---------- the parts that stand on more than one page ----------
function songStrip(w) {
  return `<div class="song" data-song="${w.up}${stamp('assets/audio/wal-shu-zaman.m4a')}" data-fail="${e(w.song_fail)}">
          ${pic(w, 'tape', { sizes: '(min-width: 56.25em) 220px, 150px', alt: w.tape_alt, now: true }).replace(' fetchpriority="high"', '')}
          <p><b>${e(w.song)}</b><span>${e(w.song_sub)}</span></p>
          <a class="song-go" href="${w.song_yt}" target="_blank" rel="noopener" aria-label="${e(w.song_play)}: ${e(w.song)}">${icon('play', 'a')}${icon('pause', 'b')}</a>
          <i class="song-line" aria-hidden="true"></i>
          <span class="song-say" role="status"></span>
        </div>`;
}
function reel(w, id) {
  return `<section class="reel ink" id="${id}" aria-labelledby="t-${id}">
      <div class="reel-in">
        <h2 class="title" id="t-${id}">${e(w.song)}</h2>
        <figure class="reel-pic" data-reel="${w.up}assets/video/wal-shu-zaman" data-label="${e(w.reel_text)}" data-desc="d-${id}" data-fail="${e(w.reel_fail)}">
          ${pic(w, 'film', { sizes: '(min-width: 56.25em) 62vw, 100vw', alt: w.reel_alt })}
          <span class="reel-mark" aria-hidden="true">${icon('play')}</span>
          <figcaption>${e(w.reel_cap)}</figcaption>
        </figure>
        <div class="reel-say">
          <p class="read">${e(w.reel_text)}</p>
          <p class="sr" id="d-${id}">${e(w.reel_desc)}</p>
          <a class="btn" href="${w.song_yt}" target="_blank" rel="noopener" data-reel-go>${icon('play')}<span>${e(w.reel_go)}</span></a>
          <p class="note">${e(w.reel_time)}</p>
        </div>
      </div>
    </section>`;
}
const facts = (w) => `<dl class="facts">${w.own.facts.map(([k, v]) => `<div><dt>${e(k)}</dt>${dots}<dd>${e(v).replace('+', '<i class="plus">+</i>')}</dd></div>`).join('')}</dl>`;
// Whose house this is and where it stands are set in bold in the line that tells it, so that they are caught by an eye that only passes over.
const named = (s, w) => w.names.reduce((t, n) => t.split(e(n)).join(`<b>${e(n)}</b>`), e(s));
const title = (w, id, h, line, tag) => `<${tag || 'h2'} class="title" id="${id}">${e(h)}</${tag || 'h2'}>\n        <p class="line">${spoken(line, w)}</p>`;

// ---------- the frame of every page ----------
function frame(w, page, main, o = {}) {
  const O = w.own, [t, d] = w.heads[page], at = page === 'lost' ? null : page === 'home' ? '' : page, home = SITE + '/' + (w.lang === 'ar' ? 'ar/' : ''), pair = (l) => SITE + '/' + (l === 'ar' ? 'ar/' : '') + at;
  const other = page === 'lost' ? (w.lang === 'ar' ? '/' : '/ar/') : w.lang === 'ar' ? '../' + at : 'ar/' + at;
  const go = page === 'lost' ? (p) => (w.lang === 'ar' ? '/ar/' : '/') + (p === 'home' ? '' : p) : to;
  const nav = (cls) => PAGES.map((p) => `<a href="${go(p)}"${p === page ? ' aria-current="page"' : ''}${cls ? ` class="${cls}"` : ''}>${e(O.nav[p])}</a>`);
  const f = (n) => w.up + 'assets/fonts/' + n, font = (n) => `<link rel="preload" href="${f(n)}" as="font" type="font/woff2" crossorigin>`;
  const social = Object.keys(SOCIAL).map((k) => `<a href="${SOCIAL[k]}" target="_blank" rel="noopener">${e(w.social[k])}</a>`).join('');
  return `<!doctype html>
<html lang="${w.lang}" dir="${w.dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <!-- Written by tools/build.cjs from content/. Change the words there, not here. PREVIEW: hidden from search engines until the launch. -->
  <meta name="robots" content="noindex, nofollow">
  <title>${plain(t, w)}</title>
  <meta name="description" content="${plain(d, w)}">
  <meta name="theme-color" content="#1D1411">${at === null ? '' : `
  <link rel="canonical" href="${pair(w.lang)}">
  <link rel="alternate" hreflang="en" href="${pair('en')}">
  <link rel="alternate" hreflang="ar" href="${pair('ar')}">
  <link rel="alternate" hreflang="x-default" href="${pair('en')}">`}
  <link rel="icon" href="${w.up}assets/img/s/icon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="${w.up}assets/img/s/icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="${w.up}assets/img/s/icon-180.png">
  ${(w.lang === 'ar' ? ['aref-ruqaa-words-700.woff2', 'plex-arabic-arabic-400.woff2', 'markazi-arabic-var.woff2'] : ['alegreya-latin-var.woff2', 'plex-arabic-latin-400.woff2', 'markazi-latin-var.woff2']).concat(page === 'contact' && w.lang === 'ar' ? 'alegreya-latin-var.woff2' : []).map(font).join('\n  ')}${o.head || ''}
  <link rel="stylesheet" href="${w.up}${stamp('assets/css/site.css')}">
  <script src="${w.up}${stamp('assets/js/site.js')}" defer></script>${(o.scripts || []).map((s) => `\n  <script src="${w.up}${stamp(s)}" defer></script>`).join('')}${o.ld ? `\n  <script type="application/ld+json">\n${JSON.stringify(o.ld, null, 1)}\n  </script>` : ''}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Al Mankal Chicken Tikka">
  <meta property="og:title" content="${plain(t, w)}">
  <meta property="og:description" content="${plain(d, w)}">
  <meta property="og:locale" content="${w.locale}">
  <meta property="og:locale:alternate" content="${w.lang === 'ar' ? 'en_JO' : 'ar_JO'}">${at === null ? '' : `
  <meta property="og:url" content="${pair(w.lang)}">`}
  <meta property="og:image" content="${SITE}/assets/img/h/link-${w.lang}-1200x630.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:alt" content="${e(w.link_alt)}">
  <meta name="twitter:card" content="summary_large_image">
</head>
<body class="p-${page}">
  <a class="skip" href="#main">${e(w.skip)}</a>
  <header class="top" id="top">
    <a class="mark" href="${go('home')}" aria-label="${e(w.home_a)}"><img src="${w.up}assets/img/h/mark-144.webp" srcset="${w.up}assets/img/h/mark-144.webp 2x, ${w.up}assets/img/h/mark-216.webp 3x" width="61" height="72" alt=""></a>
    <nav class="nav" aria-label="${e(w.nav_a)}">${nav().join('')}</nav>
    <div class="top-end">
      <button class="song-mini" type="button" hidden data-song-mini data-play="${e(w.song_play)}" data-pause="${e(w.song_pause)}">${icon('play', 'a')}${icon('pause', 'b')}<span>${e(w.song)}</span></button>
      <a class="top-call" href="${tel}" aria-label="${plain(w.call_a, w)}">${icon('call')}<span>${number}</span></a>
      <a class="lang" href="${other}" lang="${w.other.lang}" hreflang="${w.other.lang}" data-lang="${w.other.lang}" title="${e(w.lang_a)}">${e(w.other.name)}</a>
      <a class="burger" href="#pages" aria-label="${e(w.pages_open)}" data-drawer>${icon('menu')}</a>
    </div>
  </header>
  <main id="main" tabindex="-1">
${main}
  </main>
  <footer class="foot ink">
    <div class="foot-in">
      <div class="foot-brand">
        <img src="${w.up}assets/img/h/mark-216.webp" srcset="${w.up}assets/img/h/mark-216.webp 1x, ${w.up}assets/img/h/mark-560.webp 2x" width="122" height="144" alt="" loading="lazy">
        <p class="foot-line">${e(O.foot_line)}</p>
      </div>
      <nav class="foot-nav" id="pages" aria-label="${e(w.pages)}" tabindex="-1">${nav().join('')}</nav>
      <div class="foot-end">
        <a class="foot-call" href="${tel}" aria-label="${plain(w.call_a, w)}">${number}</a>
        <p class="foot-social">${social}</p>
        <p class="foot-small">${e(O.foot_since)}</p>
        <p class="foot-small">${e(O.foot_c)}</p>
      </div>
    </div>
  </footer>
  <nav class="bar${page === 'home' ? ' off' : ''}" aria-label="${e(w.bar_a)}">
    <a href="${go('menu')}"${page === 'menu' ? ' aria-current="page"' : ''}>${icon('dishes')}<span>${e(w.bar.menu)}</span></a>
    <a href="${go('locations')}"${page === 'locations' ? ' aria-current="page"' : ''}>${icon('pin')}<span>${e(w.bar.branch)}</span></a>
    <a class="bar-call" href="${tel}" aria-label="${plain(w.call_a, w)}">${icon('call')}<span>${e(w.bar.call)}</span></a>
  </nav>
  <noscript><style>.bar.off{transform:none!important;visibility:visible!important}.js-only{display:none!important}</style></noscript>
  <dialog class="drawer" id="drawer" aria-label="${e(w.pages)}">
    <div class="drawer-top"><img src="${w.up}assets/img/h/mark-144.webp" width="61" height="72" alt="" loading="lazy"><button type="button" class="x" data-close aria-label="${e(w.close)}">${icon('close')}</button></div>
    <nav aria-label="${e(w.nav_a)}">${nav().join('')}</nav>
    <div class="drawer-end"><a class="btn" href="${tel}">${icon('call')}<span>${number}</span></a><a class="lang" href="${other}" lang="${w.other.lang}" hreflang="${w.other.lang}" data-lang="${w.other.lang}">${e(w.other.name)}</a></div>
  </dialog>
</body>
</html>
`;
}

// ---------- the home page ----------
function home(w) {
  const O = w.own, U = w.up;
  const lock = w.lang === 'en' ? `<span>${e(O.lockup[0])}</span> <span>${e(O.lockup[1])}</span>` : `<span>${e(O.lockup[0])}</span> <span>${e(O.lockup[1]).replace(' ١', '&nbsp;١')}</span>`;
  const dish = (id) => { for (const s of MENU) for (const i of s.items) if (i.id === id) return i; throw new Error('no dish ' + id); };
  const main = `    <section class="open ink" aria-labelledby="first">
      <div class="open-film" data-film data-lg="${U}${stamp('assets/video/open-lg.mp4')}" data-sm="${U}${stamp('assets/video/open-sm.mp4')}">
        <picture>
          <source media="(max-width: 56.24em)" type="image/avif" srcset="${U}assets/img/h/open-sm-780.avif" width="780" height="520">
          <source media="(max-width: 56.24em)" type="image/webp" srcset="${U}assets/img/h/open-sm-780.webp" width="780" height="520">
          <source type="image/avif" srcset="${U}assets/img/h/open-lg-880.avif">
          <img src="${U}assets/img/h/open-lg-880.webp" width="880" height="990" alt="${e(w.open_alt)}" fetchpriority="high">
        </picture>
        <button type="button" class="film-btn" hidden data-play="${e(w.film_play)}" data-pause="${e(w.film_pause)}">${icon('play', 'a')}${icon('pause', 'b')}</button>
      </div>
      <div class="open-side">
        <div class="open-words">
          <h1 class="lock" id="first">${lock}</h1>
          <p class="open-line">${spoken(O.line, w)}</p>
          <p class="acts"><a class="btn" href="menu">${e(O.cta_menu)}</a><a class="go" href="locations">${e(O.cta_branch)}</a></p>
        </div>
        ${songStrip(w)}
      </div>
    </section>

    <section class="origin" id="story" aria-labelledby="t-story">
      <p class="hinge">${e(O.hinge)}</p>
      <div class="origin-say">
        ${title(w, 't-story', O.story_title, O.story_line)}
        <p class="read">${named(O.story[0], w)}</p>
        ${facts(w)}
        <p><a class="go" href="story">${e(w.story_more)}</a></p>
      </div>
      <figure class="origin-pic">${pic(w, 'serve', { sm: 'serve-sm', sizes: '58vw', alt: w.serve_alt })}</figure>
    </section>

    ${reel(w, 'film')}

    <section class="sig" id="charcoal" aria-labelledby="t-sig">
      <h2 class="title" id="t-sig">${e(O.sig_title)}</h2>
      <div class="sig-two">
        <figure class="sig-a">${pic(w, 'fire', { sizes: '(min-width: 56.25em) 38vw, 78vw', alt: w.sig_alt[0] })}</figure>
        <div class="sig-at"><h3>${e(O.sig[0])}</h3><p class="read">${e(w.sig_text[0])}</p></div>
        <figure class="sig-b">${pic(w, 'pull', { sizes: '(min-width: 56.25em) 52vw, 91vw', alt: w.sig_alt[1] })}</figure>
        <div class="sig-bt"><h3>${e(O.sig[1])}</h3><p class="read">${e(w.sig_text[1])}</p></div>
      </div>
      <div class="sig-3"><div><h3>${e(O.sig[2])}</h3><div><p class="read">${e(w.sig_text[2])}</p><p><a class="go" href="menu#d-${FOUR[0].id}">${e(w.sig_go)}</a></p></div></div><figure>${pic(w, 'table', { sm: 'table-sm', sizes: '100vw', alt: w.sig_alt[2] })}</figure></div>
    </section>

    <section class="places ink" id="branches" aria-labelledby="t-places">
      <div class="places-say">
        ${title(w, 't-places', O.loc_title, O.loc_line)}
        <p class="read">${e(O.loc_text)}</p>
        <p><a class="btn" href="locations">${e(O.cta_branch)}</a></p>
      </div>
      ${mapOfNames(w, 'locations')}
    </section>

    <section class="four" id="menu" aria-labelledby="t-menu">
      <figure class="four-pic">${pic(w, 'four', { sizes: '(min-width: 56.25em) 57vw, 100vw', alt: w.spread_alt })}${FOUR.map((f) => `<i style="--x:${f.spot[0] * 100}%;--y:${f.spot[1] * 100}%;--w:${f.spot[2] * 50}%;--h:${f.spot[3] * 50}%" aria-hidden="true"></i>`).join('')}</figure>
      <div class="four-say">
        ${title(w, 't-menu', O.menu_title, O.menu_line)}
        <p class="read">${e(O.menu_text)}</p>
        <ul class="rows">${FOUR.map((f, n) => `<li><a href="menu#d-${f.id}"><b>${e(O.four[n])}${dots}</b><span class="price">${money(dish(f.id).price)}</span><small>${e(w.four_sub[n])}</small></a></li>`).join('')}</ul>
        <p class="note">${e(w.prices)}</p>
        <p><a class="btn" href="menu">${e(O.cta_full)}</a></p>
      </div>
    </section>

    <section class="call" id="contact" aria-labelledby="t-call">
      <div class="call-say">
        ${title(w, 't-call', O.contact_title, O.contact_line)}
        <p class="call-for">${e(O.contact_for)}</p>
        <a class="call-num" href="${tel}">${number}</a>
        <p><a class="btn cream" href="${tel}">${icon('call')}<span>${e(O.call)}</span></a></p>
      </div>
      <figure>${pic(w, 'dial', { sm: 'dial-sm', sizes: '58vw', alt: w.dial_alt })}</figure>
    </section>

    <section class="fr" id="franchise" aria-labelledby="t-fr">
      <h2 class="fr-name" id="t-fr">${e(O.fr_title)}</h2>
      <p class="fr-line">${e(O.fr_line[0])} <span>${e(O.fr_line[1])}</span></p>
      <div class="fr-say">
        <p class="read">${e(O.fr_text[0])}</p>
        <p class="acts"><a class="btn" href="franchise#form">${e(O.cta_partner)}</a><a class="go" href="franchise">${e(w.fr_more)}</a></p>
      </div>
    </section>`;
  const still = (n, m) => `\n  <link rel="preload" as="image" type="image/avif" href="${U}assets/img/h/${n}.avif" media="${m}" fetchpriority="high">`;
  return frame(w, 'home', main, { head: still('open-sm-780', '(max-width: 56.24em)') + still('open-lg-880', '(min-width: 56.25em)') + (w.lang === 'en' ? `\n  <script src="${stamp('assets/js/first.js')}"></script>` : ''), ld: graph() });
}

// ---------- the facts for search engines: the same ones the page shows ----------
// Who Al Mankal is, and the two branches whose street and hours are recorded. The other seven are not here until Al Mankal has confirmed theirs. No rating, no review.
function graph() {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], abs = (p) => SITE + '/' + p;
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': abs('#almankal'), name: 'Al Mankal Chicken Tikka', alternateName: ['Al Mankal', 'المنقل تشكن تكا', 'المنقل'], url: abs(''), foundingDate: '1985', telephone: PHONE.tel, logo: abs('assets/img/s/icon-192.png'), sameAs: [SOCIAL.instagram, SOCIAL.facebook, SOCIAL.youtube] },
    ...BRANCHES.filter((b) => b.hours && b.street).map((b) => ({
      '@type': 'Restaurant', '@id': abs('locations#' + b.id), name: 'Al Mankal Chicken Tikka, ' + b.en, parentOrganization: { '@id': abs('#almankal') }, url: abs('locations#' + b.id), servesCuisine: ['Chicken tikka', 'Grill', 'Middle Eastern'], telephone: PHONE.tel, currenciesAccepted: 'JOD',
      address: { '@type': 'PostalAddress', streetAddress: b.street.en.replace(/ \(.*\)/, ''), addressLocality: b.city.en, addressCountry: 'JO' }, geo: { '@type': 'GeoCoordinates', latitude: b.at[0], longitude: b.at[1] }, hasMap: mapsAt(b),
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens: b.hours[0], closes: b.hours[1] }], hasMenu: abs('menu'), image: abs('assets/img/h/' + b.photo + '-720.webp') })) ] };
}

module.exports = { ROOT, SITE, e, words, spoken, plain, held, named, fill, money, pic, icon, tel, number, to, dots, hours, mapsAt, isolate, mapOfNames, reel, facts, title, frame, stamp, size, MENU, BRANCHES, PHOTOS, FOUR, PHONE, SOCIAL, INQUIRY, spot };

// ---------- writing ----------
if (require.main === module) {
  const more = fs.existsSync(path.join(__dirname, 'build-pages.cjs')) ? require('./build-pages.cjs') : {};
  const make = { home, ...more }, out = {};
  for (const src of [en, ar]) for (const [p, fn] of Object.entries(make)) {
    const w = { ...src, up: p === 'lost' ? '/' : src.lang === 'ar' ? '../' : '' };
    out[(src.lang === 'ar' ? 'ar/' : '') + (p === 'home' ? 'index' : p === 'lost' ? '404' : p) + '.html'] = fn(w);
  }
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${['en', 'ar'].flatMap((l) => PAGES.filter((p) => make[p]).map((p) => {
    const at = (x) => `${SITE}/${x === 'ar' ? 'ar/' : ''}${p === 'home' ? '' : p}`;
    return `  <url><loc>${at(l)}</loc>${['en', 'ar'].map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${at(x)}"/>`).join('')}</url>`; })).join('\n')}\n</urlset>\n`;
  const check = process.argv.includes('--check'); let odd = 0;
  for (const [f, made] of Object.entries(out)) {
    const s = made.replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n');   // what a dish or a branch does not have leaves no empty line behind
    const at = path.join(ROOT, f), was = fs.existsSync(at) ? fs.readFileSync(at, 'utf8') : null;
    if (/undefined|\[object|NaN/.test(s)) { console.log('A word is missing in ' + f + ': ' + s.match(/.{60}(undefined|\[object|NaN).{30}/s)[0]); odd++; continue; }
    if (was === s) continue;
    if (check) { console.log('not what the build writes: ' + f); odd++; continue; }
    fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, s); console.log('written ' + f + ' (' + (s.length / 1024).toFixed(0) + ' KB)');
  }
  if (odd) process.exit(1); if (check) console.log('every page is what the build writes');
}

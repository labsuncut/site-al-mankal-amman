// Writes the pages of the site, English and Arabic, from the words and facts in assets/js/content.js and the menu in assets/js/menu-data.js.
// Every page is a finished file in its own language: nothing is translated or drawn in the visitor's browser, so the first screen stands as soon as the page arrives.
//   node tools/write.cjs            writes the pages
//   node tools/write.cjs --check    says whether they are up to date, and writes nothing
// Never edit the pages by hand: change the words, or the parts below, and write them again.
const { readFileSync, writeFileSync, mkdirSync, existsSync } = require('fs');
const { join, dirname } = require('path');
const { runInNewContext } = require('vm');

const root = join(__dirname, '..'), read = (f) => readFileSync(join(root, f), 'utf8');
const box = {};
runInNewContext(read('assets/js/content.js') + '\n' + read('assets/js/menu-data.js') + '\n;Object.assign(this, { TEXT, BUSINESS, HOURS, REVIEWS, MEMORIES, DISH_PHOTOS, LAID, ENQUIRY, MENU });', box);
const { TEXT, BUSINESS, HOURS, REVIEWS, MEMORIES, DISH_PHOTOS, LAID, MENU } = box;
const SITE = 'https://al-mankal-amman.pages.dev';
const AT = { a: '/', b: '/b/' };                         // where the home page of each layout stands (the second layout: tools/b.cjs)
const V = { css: 6, js: 7, first: 6, fire: 2, carte: 6, cartejs: 6, b: 1, bjs: 1 };   // raised with every change of round.css, round.js, round-first.js, fire.js, carte.css, carte.js, b.css, b.js
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// What search engines and shared links are told. Titles come from content.js; the facts of the two branches with confirmed hours are in content/facts.jsonld.
// At launch: the site's final address in SITE, in content/facts.jsonld and in sitemap.xml.
const HEAD = {
  home: { at: { en: '/', ar: '/ar/' }, title: 'title_home',
    en: ['Al Mankal Chicken Tikka: chicken tikka, kebab and tawook over charcoal in Amman since 1985. See the menu with prices, and find the Gardens and Sweifieh branches.', 'Chicken tikka, kebab and tawook over charcoal in Amman since 1985. The menu with prices, and the Gardens and Sweifieh branches.'],
    ar: ['المنقل تشكن تكا: دجاج تكا وكباب وطاووق على الفحم في عمّان منذ عام 1985. قائمة الطعام بالأسعار، والفروع في الأردن.'] },
  menu: { at: { en: '/menu', ar: '/ar/menu' }, title: 'title_menu',
    en: ['The Al Mankal Chicken Tikka menu with prices: chicken tikka, kebab, tawook, sandwiches, meals, appetizers and dips. Gardens and Sweifieh, Amman.'],
    ar: ['قائمة طعام المنقل تشكن تكا بالأسعار: دجاج تكا، كباب، طاووق، ساندويشات، وجبات، مقبلات وصوصات.'] },
  lost: { title: 'title_lost', en: ['This page is not here.'], ar: ['هذه الصفحة غير موجودة.'] }
};
const SHARE = { en: 'The Al Mankal logo and the words "The original. Since 1985." beside skewers of chicken over charcoal.', ar: 'شعار المنقل وعبارة «الأصل من عام ١٩٨٥» إلى جانب أسياخ دجاج فوق الفحم.' };
const FACTS = read('content/facts.jsonld').trim();

// The two pictures of the streets (assets/img/r/sand, sand-aqaba): west, south, east and north of each, and its size in metres.
const TOWN = { amman: { w: 35.795, s: 31.852, e: 36.015, n: 32.065, mw: 20778, mh: 23611 }, aqaba: { w: 34.9637, s: 29.4909, e: 35.0437, n: 29.5709, mw: 7749, mh: 8868 } };
const town = (b) => (b.key === 'aqaba' ? 'aqaba' : 'amman'), metres = (b) => { const t = TOWN[town(b)]; return [(b.at[1] - t.w) / (t.e - t.w) * t.mw, (t.n - b.at[0]) / (t.n - t.s) * t.mh]; };
// The four dishes the house is known for: number on the menu, cut-out picture, the line of its name in content.js.
const FOUR = [[23359335, 'chicken-2pc', 1], [23359360, 'biryani-rice', 2], [34818923, 'chicken-curry', 3], [23359364, 'puri-bread', 4]];
const SHOT = { gardens: 'gardens', sweifieh: 'sweifieh' };                            // the branches with a photograph of their own front
const TOUR = { gardens: ['reel-8', 'DH008SJMapP'], sweifieh: ['reel-4', 'DH019FTsqHT'] };   // and with a film that walks through them: the file, and its address on Instagram
const WORDS = new Set();                                                             // every Arabic line that is set in the hand of the titles: tools/letters.py draws exactly these

function page(l, up, kind = 'home', look = 'a') {     // up: the way to the site's root from the page; kind: home, menu, lost (the page for an address that does not exist); look: the layout
  const T = TEXT[l], ar = l === 'ar', t = (k) => { if (T[k] === undefined) throw new Error(`no words for ${k} in ${l}`); return esc(T[k]).replace(/079 333 5500/g, '079\u00A0333\u00A05500').replace(/ (\S{1,3})$/, '\u00A0$1'); };   // the number never breaks over two lines, and a last short word never stands alone on a line
  const whole = (k) => t(k).replace(/[A-Za-z]+-[A-Za-z]+/g, '<span class="hy">$&</span>');     // a word with a hyphen stays on one line
  const say = (s) => { if (ar) WORDS.add(s); return esc(s); }, word = (k) => say(T[k]);     // a word written by hand, as on the walls of the first branch
  const line = (k) => { const s = t(k).replace('|', ' ').split(/(?<=[.!?]) /); return s.length > 1 ? s.map((x) => `<span>${x}</span>`).join(' ') : s[0]; };     // the small line under a word: it breaks between its sentences
  const a = `${up}assets/`, img = `${a}img/`;
  const icon = (d, w = 1.5) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" aria-hidden="true">${d}</svg>`;
  const ICON = {
    call: icon('<path d="M6.2 3.8h3l1.6 4.1-2 1.5a12 12 0 0 0 5.8 5.8l1.5-2 4.1 1.6v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.2 6a2 2 0 0 1 2-2.2z"/>'),
    list: icon('<path d="M3 9h18M3 15.5h18"/>'),
    chilli: '<svg class="i-chilli" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.6 6.2c3.3-.3 5.4 1.9 5.2 5-.3 4.9-6.7 9.3-15.6 9.2-.7 0-.8-.9-.1-1.1 5.3-1.4 7.3-4.3 7.8-8.3.3-2.7 1-4.6 2.7-4.8z"/><path d="M15.3 6.5c-.3-1.7.4-2.9 1.9-3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    close: icon('<path d="M5 5l14 14M19 5 5 19"/>'),
    back: icon(ar ? '<path d="M9 4.5 16.5 12 9 19.5"/>' : '<path d="M15 4.5 7.5 12l7.5 7.5"/>'),
    find: icon('<circle cx="10.6" cy="10.6" r="6.4"/><path d="m15.3 15.3 5.2 5.2"/>'),
    here: icon('<circle cx="12" cy="12" r="5.4"/><path d="M12 2.8v3.8M12 17.4v3.8M2.8 12h3.8M17.4 12h3.8"/>'),
    on: icon(ar ? '<path d="M15 4.5 7.5 12l7.5 7.5"/>' : '<path d="M9 4.5 16.5 12 9 19.5"/>'),
    pause: '<svg class="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.2 6h1.9v12H8.2zM13.9 6h1.9v12h-1.9z"/></svg>',
    play: '<svg class="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.6 5.6v12.8L18.6 12z"/></svg>'
  };
  const srcs = (dir, n, ws, e) => ws.map((w) => `${img}${dir}/${n}-${w}.${e} ${w}w`).join(', ');
  const pic = (dir, n, ws, sizes, w, h, alt = '', more = ' loading="lazy"') => `<picture><source type="image/avif" srcset="${srcs(dir, n, ws, 'avif')}" sizes="${sizes}"><img src="${img}${dir}/${n}-${ws[0]}.webp" srcset="${srcs(dir, n, ws, 'webp')}" sizes="${sizes}" alt="${alt}" width="${w}" height="${h}"${more}></picture>`;
  // the same place in two shapes: a tall picture for a phone, a wide one for a laptop
  const both = (tall, wide, alt, more = ' loading="lazy"', ask = '(max-width: 899.9px)') => `<picture><source media="${ask}" type="image/avif" srcset="${srcs('r', ...tall.slice(0, 2), 'avif')}" sizes="${tall[2]}" width="${tall[3]}" height="${tall[4]}"><source media="${ask}" srcset="${srcs('r', ...tall.slice(0, 2), 'webp')}" sizes="${tall[2]}" width="${tall[3]}" height="${tall[4]}"><source type="image/avif" srcset="${srcs('r', ...wide.slice(0, 2), 'avif')}" sizes="${wide[2]}"><img src="${img}r/${wide[0]}-${wide[1][0]}.webp" srcset="${srcs('r', ...wide.slice(0, 2), 'webp')}" sizes="${wide[2]}" alt="${alt}" width="${wide[3]}" height="${wide[4]}"${more}></picture>`;
  const fill = (k, v) => Object.entries(v).reduce((s, [a, b]) => s.replace('{' + a + '}', esc(b)), t(k));
  const clock = (m) => { m %= 1440; const h = Math.floor(m / 60), n = m % 60; return `${h % 12 || 12}${n ? ':' + String(n).padStart(2, '0') : ''}\u00A0${T[h < 12 ? 'am' : 'pm']}`; };
  const price = (n) => `<bdi>${n.toFixed(2)}</bdi> ${t('jd')}`;
  const hold = (on, off, c = '') => `<button type="button" class="hold${c}" aria-pressed="false" data-on="${t(on)}" data-off="${t(off)}" aria-label="${t(on)}" hidden>${ICON.pause}${ICON.play}</button>`;
  const lead = `<p class="lead">` + ['lead', 'lead_2'].map((k) => `<span>${t(k).split(ar ? /(?<=،) / : /(?<=\.) | (?=that )/).map((s) => `<span class="nb">${s}</span>`).join(' ')}</span>`).join(' ');     // the two sentences of the opening; each part stays together where the line has room for it
  const leaf = (id, words, c = 'more') => `<a class="${c}" href="#${id}" data-leaf>${words}</a>`;     // opens a sheet; without scripts the sheet stands at the end of the page, and this leads there

  // ---- the frame: the number, the six names round the logo, the language; on a phone the bar at the foot, and the names on a sheet of their own
  const home = kind === 'home' ? '' : kind === 'menu' ? './' : AT[look] + (ar ? 'ar/' : ''), menu = kind === 'lost' ? home + 'menu' : 'menu';
  const NAV = [['nav_home', '#cover'], ['nav_story', '#story'], ['nav_locations', '#branches'], ['nav_menu', '#menu'], ['nav_contact', '#contact'], ['nav_franchise', '#franchise']];
  const other = kind === 'lost' ? AT[look] + (ar ? '' : 'ar/') : (ar ? '../' : 'ar/') + (kind === 'menu' ? 'menu' : '');
  const names = (from, to, by = t) => NAV.slice(from, to).map(([k, h]) => `<a href="${kind === 'menu' && k === 'nav_menu' ? 'menu' : home + h}"${kind === 'menu' && k === 'nav_menu' ? ' aria-current="page"' : ''}>${by(k)}</a>`).join('');
  const lang = (c = '') => `<a class="lang${c}" href="${other}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}" data-lang>${t('lang_btn')}</a>`;
  const logo = (sizes, more = '', name = '') => `<img src="${img}s/logo-380.webp" srcset="${img}s/logo-380.webp 380w, ${img}s/logo-760.webp 760w" sizes="${sizes}" alt="${name}" width="760" height="760"${more}>`;
  const number = `<a class="num" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay}</bdi></a>`;
  const dial = `<a class="num" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}">${ICON.call}<bdi>${BUSINESS.phoneDisplay}</bdi></a>`;   // with its sign, which stands alone where the figures have no room
  const top = `<header class="top" id="top">
  ${dial}
  <nav class="side" aria-label="${t('chapters')}">${names(0, 3)}</nav>
  <a class="crest" href="${home}#cover" aria-label="${t('ig_name')}">${logo('(min-width: 1273px) 6.6vw, 92px')}</a>
  <nav class="side two" aria-label="${t('nav_rest')}">${names(3, 6)}</nav>
  ${lang()}
</header>`;
  const bar = `<nav class="bar${kind === 'menu' ? ' three' : ''}" id="bar" aria-label="${t('bar_aria')}">
  <a class="b-list" href="#foot" data-leaf="sheet" aria-label="${t('nav_open')}">${ICON.list}</a>
  ${kind === 'menu' ? `<a class="m" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}">${t('call')}</a>` : `<a class="m" href="${menu}" data-there="${t('whole_menu')}">${t('explore_menu')}</a>`}
  <a href="${home}#branches">${t('find_branch')}</a>${kind === 'menu' ? '' : `
  <a class="b-call" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}">${ICON.call}</a>`}
</nav>`;
  const sheet = `<dialog class="sheet" id="sheet" aria-label="${t('chapters')}">
  <nav class="t">${names(0, 6, word)}</nav>
  <p class="ends">${number}${lang(' in')}</p>
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
</dialog>`;

  const B = look === 'b' && require('./b.cjs')({ l, ar, kind, T, t, whole, say, word, line, img, a, ICON, icon, pic, both, fill, clock, price, hold, leaf, lead, names, lang, logo, number, home, menu, esc, BUSINESS, HOURS, REVIEWS, MENU, MEMORIES, FOUR, TOUR, V });

  if (kind !== 'home') return kind === 'menu' ? carte() : lost();

  const all = Object.fromEntries(MENU.flatMap((s) => s.items.map((i) => [i.id, i])));

  // ---- 1. the opening: the film of the grill, and the two words of the house
  const [first, second] = T.hero_lines.split('|'), year = ar ? '١٩٨٥' : '1985', since = second.replace(/\s*(1985\.|١٩٨٥)$/, '');
  const TALL = ['evening-tall', [540, 810, 1080], '120vw', 1080, 900], WIDE = ['evening', [1280, 1920], '100vw', 1920, 1080], UP = '(max-aspect-ratio: 1/1)';
  const cover = `<section class="open" id="cover" aria-labelledby="h-cover">
  <div class="film" aria-hidden="true">${both(TALL, WIDE, '', ' fetchpriority="high"', UP)}<video muted playsinline loop preload="none" width="1920" height="1080" data-tall="evening-tall-720" data-wide="evening-wide-720" data-large="evening-wide-1080"></video></div>
  <div class="say">
    <h1 class="t" id="h-cover"><span class="a">${say(first)}</span> <span class="b">${say(since)}</span> <span class="c">${say(year)}${ar ? '' : '<i>.</i>'}</span></h1>
    ${lead}</p>
  </div>
  <p class="two"><a class="btn y" href="${menu}">${t('explore_menu')}</a><a class="btn o" href="#branches">${t('find_branch')}</a></p>
  ${hold('move_pause', 'move_play', ' b-film')}
</section>`;

  // ---- 2. the story: one thin line, as thin as the frames on the walls of the first branch, comes in from the edge of the page, turns, and goes down along the years
  const more40 = T.fact_2.replace('+', '');     // the plus is drawn: two thin lines
  const tale = `<section class="story" id="story" aria-labelledby="h-story">
  <div class="hd"><h2 class="t" id="h-story">${word('story_title')}</h2><p class="line">${line('story_line')}</p></div>
  <div class="years">
    <i class="rule" aria-hidden="true"><i></i><i></i></i>
    <ol>
      <li class="one"><b class="t">${word('fact_1')}</b><div><p>${t('fact_1_k')}</p><p>${t('y1985_p')}</p>${leaf('tale', t('more_story'))}</div>
        <figure class="frame">${pic('r', 'frame', [280, 560], '(min-width: 900px) 22vh, 104px', 560, 1140, t('pic_frame'))}<figcaption>${t('st_gardens')}</figcaption></figure></li>
      <li><b class="t">${say(more40)}<i class="plus"><span class="hid">+</span></i></b><p>${t('fact_2_k')}</p>
        <a class="tape" href="https://www.youtube.com/watch?v=88X_bWXsLzg" target="_blank" rel="noopener" data-film="wal-shu-zaman" data-name="${t('song')}" data-link="${t('soc_youtube')}" data-poster="${img}h/film-1120.webp" data-say="${t('reel_text')}" aria-label="${t('reel_go')}: ${t('song')}">${pic('h', 'tape', [480, 720, 947], '(min-width: 900px) 30vw, 88vw', 947, 540)}<i class="play">${ICON.play}</i><span>${t('song')}</span></a>
        <p class="of">${t('reel_text')}</p><p class="hid">${t('reel_desc')}</p></li>
      <li><b class="t">${word('fact_3')}</b><p>${t('fact_3_k')}</p>
        <div class="front">${pic('r', 'front-low', [480, 720], '30vw', 720, 500, t('pic_sweifieh'))}</div></li>
    </ol>
  </div>
</section>`;

  // ---- 3. the signature: three photographs, one at a time, each with its name
  const SIGN = [pic('r', 'ember', [480, 720, 880], '(min-width: 900px) 58vw, 100vw', 880, 840, t('pic_fire')), pic('h', 'pull', [640, 960, 1280, 1920], '(min-width: 900px) 58vw, 130vw', 1920, 1455, t('pic_pull')), pic('r', 'plate', [720, 1080, 1440], '(min-width: 900px) 58vw, 100vw', 1440, 1440, t('pic_plate'))].map((p) => p.replace('<img ', '<img draggable="false" '));
  const pick = (of, k) => `<p class="pick"><span aria-hidden="true"><i></i><i></i></span>${of.map((n, i) => `<button type="button" data-n="${i}" aria-pressed="${!i}"><b>${k(n)}</b></button>`).join('')}</p>`;
  // between the story and the signature the whole family sits at one table; the deep red wall slides over it with the last words of the story, and carries the signature
  const table = `<div class="table"><div class="ph">${both(['table-tall', [720, 1080], '100vw', 1080, 1742], ['table-wide', [1280, 1920, 2560], '100vw', 2560, 1600], t('pic_table'))}</div></div>`;
  const last = `<p class="then">${t('story_3')}</p>
<p class="t last">${T.story_end.split('|').map((s) => `<span>${say(s)}</span>`).join(' ')}</p>`;
  const sig = `<section class="sig" id="charcoal" aria-labelledby="h-sig">
  <h2 class="t" id="h-sig">${word('sig_title')}</h2>
  <div class="deck" data-deck="auto turn" role="group" aria-labelledby="h-sig">
    <ul>${[1, 2, 3].map((n) => `<li${n > 1 ? '' : ' class="on"'}><span class="ph">${SIGN[n - 1]}</span><div class="tx"><h3>${t('sig_' + n)}</h3><p>${t(`sig_${n}_p`)}</p></div></li>`).join('')}</ul>
    ${pick([1, 2, 3], (n) => t('sig_' + n))}
  </div>
</section>`;

  // ---- 4. the nine branches: one list, the first branch at its head; a name opens to what one needs to get there. On a laptop the town lies beside it
  const share = (n) => (n * 100).toFixed(3) + '%';
  const pin = (b) => { const c = TOWN[town(b)], [x, y] = metres(b); return `<button type="button" class="pin" tabindex="-1" data-pin="${b.key}" style="left:${share(x / c.mw)};top:${share(y / c.mh)}"><i></i><b${x / c.mw > .62 ? ' class="l"' : ''}>${t('br_' + b.key)}</b></button>`; };
  const branch = (b) => {
    const name = t('br_' + b.key), h = HOURS[b.key] && HOURS[b.key][0], shot = SHOT[b.key], tour = TOUR[b.key];
    const times = h ? fill('open_daily', { a: clock(h[0]), b: clock(h[1]) }).split(' · ')[1] : t('hours_call');
    return `<li class="br" id="br-${b.key}" data-br="${b.key}" data-at="${b.at.join()}">
        <h3><a href="#br-${b.key}"><span>${name}</span>${b.first ? ` <small>${t('br_first')}</small>` : ''}<span class="far" hidden></span></a></h3>
        <div class="det"><div class="in">
          <p>${t('br_' + b.key + '_addr')}</p>
          <p class="hr"${h ? ` data-hours="${h.join()}" data-open="${t('open_daily').split(' · ')[0]}" data-shut="${t('closed_daily').split(' · ')[0]}"` : ''}>${times}</p>
          <p class="do"><a class="btn" href="${esc(b.dir)}" target="_blank" rel="noopener" aria-label="${t('br_dir')}: ${name}">${t('br_dir')}</a><a class="btn o" href="tel:${BUSINESS.phone}" aria-label="${t('br_call')}. ${fill('call_b', { name: T['br_' + b.key] })}">${t('br_call')}</a></p>
          <div class="views${shot ? '' : ' only'}">${shot ? `<a class="shot" href="https://www.instagram.com/reel/${tour[1]}/" target="_blank" rel="noopener" data-film="${tour[0]}" data-name="${t(`tour_${b.key}_a`)}" aria-label="${t('tour_play')}: ${t(`tour_${b.key}_a`)}">${pic('h', shot, [320, 480, 720], '(min-width: 900px) 36vw, 55vw', 720, 518, t('pic_' + shot))}<i class="play">${ICON.play}</i><span>${t('tour_chip')}</span></a>` : ''}<a class="spot" href="${esc(b.map)}" target="_blank" rel="noopener" aria-label="${fill('bp_open', { b: T['br_' + b.key] })}">${pic('r', 'at-' + b.key, [720], shot ? '34vw' : '88vw', 720, 440)}<i></i></a></div>
        </div></div>
      </li>`;
  };
  const near = `<div class="near" hidden ${[['busy'], ['done'], ['no'], ['rough'], ['far'], ['away'], ['back', 'reset']].map(([k, w]) => `data-${k}="${t('near_' + (w || k))}"`).join(' ')}><button type="button"><span>${t('near')}</span>${ICON.here}</button><p role="status"></p></div>`;
  const here = BUSINESS.branches.filter((b) => !b.land), away = BUSINESS.branches.filter((b) => b.land);      // a branch in another country carries "land" and stands in a list of its own, under a title of its own; there is none yet
  const amman = here.filter((b) => town(b) === 'amman'), aqaba = BUSINESS.branches.find((b) => town(b) === 'aqaba');
  const places = `<section class="places" id="branches" aria-labelledby="h-loc">
  <div class="finder">
    <div class="names">
      <h2 class="t" id="h-loc">${word('loc_title')}</h2>
      <p class="line">${line('loc_line')}</p>
      ${near}
      <ol class="list" aria-labelledby="h-loc">
      ${here.map(branch).join('\n      ')}
      </ol>${away.length ? `
      <h3 class="else">${t('loc_else')}</h3>
      <ol class="list">
      ${away.map(branch).join('\n      ')}
      </ol>` : ''}
      <p class="also">${t('loc_text')}</p>
    </div>
    <div class="map" aria-hidden="true">
      <div class="city" data-town="amman" style="--r:${(TOWN.amman.mh / TOWN.amman.mw).toFixed(4)}">${pic('r', 'sand', [2400, 3600], '1700px', 2400, 2727, '', ' loading="lazy" draggable="false"')}${amman.map(pin).join('')}<i class="me" hidden></i></div>
      <div class="city" data-town="aqaba" style="--r:${(TOWN.aqaba.mh / TOWN.aqaba.mw).toFixed(4)}">${pic('r', 'sand-aqaba', [1500], '900px', 1500, 1717, '', ' loading="lazy" draggable="false"')}${pin(aqaba)}</div>
    </div>
  </div>
</section>`;

  // ---- 5. the menu: the four dishes the house is known for, each as a line of the printed menu, and the way to all of it
  const four = FOUR.map(([id, cut, n]) => ({ id, cut, n, price: all[id].price }));
  const food = `<section class="food" id="menu" aria-labelledby="h-menu">
  <div class="hd"><h2 class="t" id="h-menu">${word('mn_title')}</h2><p class="line">${line('mn_line')}</p></div>
  <div class="deck" data-deck="auto" role="group" aria-label="${t('plates_title')}">
    <ul>${four.map((d, i) => `<li${i ? '' : ' class="on"'}><a href="${menu}#d-${d.id}" draggable="false"><span class="ph"><img src="${img}s/cut-${d.cut}.webp" alt="" width="920" height="700" loading="lazy" draggable="false"></span><span class="ro"><b>${t('four_' + d.n)}</b><i aria-hidden="true"></i><strong>${price(d.price)}</strong></span><span class="ds">${t(`four_${d.n}_p`).replace(/(\d+) /, '$1\u00A0')}</span></a></li>`).join('')}</ul>
    ${pick(four, (d) => t('four_' + d.n))}
  </div>
  <p class="do"><a class="btn" href="${menu}">${t('whole_menu')}</a></p>
</section>`;

  // ---- a guest, in the guest's own words; on a wide window the bread is torn beside them
  const v = REVIEWS[0];
  const guest = `<section class="guest" id="guests" aria-labelledby="h-says">
  <div class="tx"><h2 class="t says" id="h-says">${word('says_title')}</h2>
  <figure dir="ltr"><blockquote lang="${v.lang}"><p>“${esc(v.text)}${v.more ? '&nbsp;…' : ''}”</p></blockquote><figcaption><bdi>${esc(v.name)}</bdi> · <bdi>${esc(v.source)}</bdi> · ${t('br_' + v.branch)}</figcaption></figure></div>
  <div class="ph">${pic('h', 'tear', [480, 800, 1200, 1600], '41vw', 1600, 2026, t('pic_tear'))}</div>
</section>`;

  // ---- 6. contact: the dial telephone, and the one number
  const contact = `<section class="contact" id="contact" aria-labelledby="h-ct">
  <div class="ph">${both(['dial-tall', [720, 1080], '100vw', 1080, 1742], ['dial-wide', [1280, 1920, 2560], '60vw', 1920, 1281], t('pic_dial'))}</div>
  <div class="tx">
    <h2 class="t" id="h-ct">${word('ct_title')}</h2>
    <p class="line">${line('ct_line')}</p>
    <a class="no" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay}</bdi></a>
    <p class="also">${t('ct_for')}</p>
    <p class="do"><a class="btn" href="tel:${BUSINESS.phone}">${t('call')}</a><button class="more" type="button" data-copy="${BUSINESS.phoneDisplay}" data-done="${t('ct_copied')}" hidden>${t('ct_copy')}</button></p>
  </div>
</section>`;

  // ---- 7. the franchise: the square red door of the Sweifieh branch, and the yellow bag that goes out of it
  const door = `<section class="door" id="franchise" aria-labelledby="h-fr">
  <i class="red" aria-hidden="true"></i>
  <div class="tx">
    <h2 class="t" id="h-fr">${word('fr_title')}</h2>
    <p class="line">${line('fr_line')}</p>
    <p class="also">${whole('fr_3')}</p>
    <h3>${t('why_title')}</h3>
    <ul>${[1, 2, 3, 4, 5, 6].filter((n) => T['why_' + n]).map((n) => `<li>${t('why_' + n)}</li>`).join('')}</ul>
    <p class="do"><button class="btn y" type="button" data-form hidden>${t('fr_cta')}</button>${leaf('vision', t('fr_more'))}</p>
    <noscript><p>${t('fq_alt')}</p></noscript>
  </div>
  <div class="ph">${pic('h', 'bag', [480, 800, 1200, 1600], '38vw', 1600, 2111, t('pic_bag'))}</div>
</section>`;

  // ---- sheets that lie over the page: the whole story, the franchise in the words of the house, the inquiry, and the films with their sound
  const x = `<button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>`, ps = (...k) => k.map((n) => `<p>${whole(n)}</p>`).join('\n    ');
  const over = (id) => `<a class="lang" href="${other}#${id}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}" data-lang>${t('lang_btn')}</a>`;      // the same sheet in the other language
  const leaves = `<dialog class="leaf" id="tale" aria-labelledby="h-tale">
  ${x}${over('tale')}
  <div class="in">
    <h2 class="t" id="h-tale">${word('story_title')}</h2>
    <p class="line">${t('story_line')}</p>
    ${ps('story_1', 'story_2')}
  </div>
  <div class="ph">${pic('h', 'runner', [640, 960, 1280, 1920, 2560], '(min-width: 900px) 60vw, 130vw', 2560, 1708, t('pic_runner'))}</div>
  <div class="in">
    ${ps('story_3', 'story_4')}
    <p class="t end">${T.story_end.split('|').map((s) => `<span>${say(s)}</span>`).join(' ')}</p>
  </div>
</dialog>
<dialog class="leaf" id="vision" aria-labelledby="h-vision">
  ${x}${over('vision')}
  <div class="in">
    <h2 class="t" id="h-vision">${word('fr_more')}</h2>
    ${ps('fr_1', 'fr_2', 'fr_3', 'fr_4')}
    <p class="line">${t('fr_end')}</p>
    <p class="do"><button class="btn" type="button" data-form hidden>${t('fr_cta')}</button></p>
  </div>
</dialog>`;
  const show = `<dialog class="show" id="show" data-none="${t('film_none')}" data-insta="${t('reel_open')}" data-tube="${esc(BUSINESS.youtube)}">
  ${x}
  <video playsinline controls preload="none"></video>
  <p class="cap"><b></b> <a href="#" target="_blank" rel="noopener"></a> <span></span></p>
</dialog>`;
  const HALF = ['company', 'place', 'email', 'phone'];   // beside each other on a laptop
  const press = (s) => s.replace(/(079\u00A0333\u00A05500)([.،]?)/, (m, n, p) => `<span class="nw"><a href="tel:${BUSINESS.phone}"><bdi>${n}</bdi></a>${p}</span>`);      // the number in a sentence can be pressed, like every other number
  const field = (k, type, more = '', must = true, area = false) => `<p class="f${HALF.includes(k) ? ' h' : ''} f-${k}"><label for="q-${k}">${t('fq_' + k)}${must ? '' : ` <small>(${t('fq_opt')})</small>`}</label>${area ? `<textarea id="q-${k}" name="${k}" rows="3"${more}></textarea>` : `<input id="q-${k}" name="${k}" type="${type}" enterkeyhint="${k === 'budget' ? 'done' : 'next'}"${must ? ` required data-say="${t('fq_e_' + k)}"` : ''}${more}>`}${must ? `<span class="e" id="e-${k}" hidden></span>` : ''}</p>`;
  const form = `<form class="in" novalidate data-to="${esc(box.ENQUIRY.endpoint)}" data-check="${t('fq_check')}" data-sending="${t('fq_sending')}" data-off="${t('fq_off')}" data-fail="${t('fq_fail')}">
    <h2 class="t">${word('fq_form_t')}</h2>
    <div class="wrong" tabindex="-1" hidden></div>
    ${field('name', 'text', ' autocomplete="name"')}
    ${field('company', 'text', ' autocomplete="organization"', false)}
    ${field('place', 'text', ' autocomplete="off"')}
    ${field('email', 'email', ' autocomplete="email" inputmode="email" dir="ltr" autocapitalize="none" spellcheck="false"')}
    ${field('phone', 'tel', ' autocomplete="tel" inputmode="tel" dir="ltr"')}
    ${field('experience', '', '', false, true)}
    ${field('budget', 'text', ` aria-describedby="h-budget"`, false).replace('</p>', `<small id="h-budget">${t('fq_budget_h')}</small></p>`)}
    <p class="trap" aria-hidden="true"><label for="q-website">Website</label><input id="q-website" name="website" type="text" tabindex="-1" autocomplete="off"></p>
    <p class="do"><button class="btn" type="submit">${t('fr_cta')}</button></p>
    <p class="tell" role="status"></p>
    <p class="alt">${press(t('fq_alt'))}</p>
  </form>
  <div class="in done" tabindex="-1" hidden><p class="t">${word('fq_done_t')}</p><p class="alt">${press(t('fq_done_p'))}</p></div>`;
  const ask = `<dialog class="leaf ask" id="ask" aria-label="${t('fq_form_t')}">
  ${x}${over('ask')}
  ${form}
</dialog>`;

  const first1 = `
  <link rel="preload" as="image" type="image/avif" media="${UP}" imagesrcset="${srcs('r', TALL[0], TALL[1], 'avif')}" imagesizes="${TALL[2]}" fetchpriority="high">
  <link rel="preload" as="image" type="image/avif" media="(min-aspect-ratio: 1001/1000)" imagesrcset="${srcs('r', WIDE[0], WIDE[1], 'avif')}" imagesizes="${WIDE[2]}" fetchpriority="high">`;
  if (B) { const m = B.main({ leaves, show, form, near, srcs, UP }); return paper(m.parts, { rest: m.rest, skip: 'story', image: m.image }); }
  return paper(`${cover}
<div class="wall">
<i class="tint" aria-hidden="true"></i>
${tale}
<div class="hinge">
${table}
<div class="wine"><div class="deep">
${last}
${sig}
</div></div>
</div>
${places}
${food}
${guest}
${contact}
${door}
</div>`, { rest: `${leaves}
${ask}
${show}`, skip: 'story', image: first1 });

  // ---- the menu page, as the house prints it: the sections in a bar that stays, every dish on its dotted line, and its photograph walking along beside it (assets/js/carte.js)
  function carte() {
    const first = DISH_PHOTOS[MENU[0].items[0].id], size1 = '(min-width: 700px) 55vw, min(74vw, 36vh)', set1 = (k) => [480, 720, 960].map((w) => `${img}m/${first}-${w}.${k} ${w}w`).join(', ');
    // the photograph of the very first dish stands in the page itself, so that it is there with the first words; the script hangs up the others (assets/js/carte.js)
    const pane1 = `<div class="pane on"><div class="face"><picture><source type="image/avif" srcset="${set1('avif')}" sizes="${size1}"><img src="${img}m/${first}-480.webp" srcset="${set1('webp')}" sizes="${size1}" width="960" height="720" alt="" draggable="false" fetchpriority="high"></picture></div></div>`;
    const second = ar ? 'en' : 'ar', eye = (c, one) => `<div class="${c}" aria-hidden="true">${c === 'pics' ? `<div class="frame"><div class="belt">${one || ''}</div></div>` : ''}</div>`;
    // one dish: its name and its price on one dotted line, and under them what is in it. In a section of one dish the title of the section is the dish.
    const item = (s, i, one) => {
      const photo = DISH_PHOTOS[i.id], laid = LAID[i.id], more = [i.label ? i.label[l] : '', i['d' + l] || ''].filter(Boolean).join(' · '), find = `${i[second]} ${s.en} ${s.ar}|${[i.label ? i.label[second] : '', i['d' + second] || ''].filter(Boolean).join(' ')}`;      // for the search: the names before the stroke, everything else behind it
      const w = i[l].split(' '), last = w.pop(), h = one ? 'h2' : 'h3', name = one ? say(i[l]) : `${esc(w.join(' '))}${w.length ? ' ' : ''}<span class="nb">${esc(last)}${i.spicy ? ICON.chilli + `<span class="hid"> ${t('mn_spicy')}</span>` : ''}</span>`;
      if (one && i.spicy) throw new Error(`${i.id}: a dish that is its own section has no place for the sign of the hot ones yet`);
      return `<li class="it" id="d-${i.id}"${photo ? ` data-pic="${photo}"` : laid ? ` data-laid="${laid}"` : ''} data-k="${esc(find)}">
        <div class="ro"><${h} class="nm${one ? ' t' : ''}"${one ? ` id="s-${s.key}"` : ''}>${photo ? `<a class="see" href="${img}m/${photo}-960.webp">${name}</a>` : name}</${h}><b>${one ? `<bdi>${i.price.toFixed(2)}</bdi><span class="jd"> ${t('jd')}</span>` : `${i.price.toFixed(2)}<span class="hid"> ${t('jd')}</span>`}</b></div>${one ? eye('pic') : ''}${more ? `
        <p class="ds">${esc(more)}</p>` : ''}
      </li>`;
    };
    // three kinds of section: the photographs walk along beside the list; a section of one dish; and the drinks, which have no photographs
    const sec = (s, n) => {
      const one = s.items.length === 1, kind = one ? 'solo' : s.items.some((i) => DISH_PHOTOS[i.id] || LAID[i.id]) ? 'walk' : 'bare';
      if (one && s.items[0][l] !== s[l]) throw new Error(`${s.key}: a section of one dish carries the name of its dish`);
      return `<section class="sec ${kind}" id="${s.key}" aria-labelledby="s-${s.key}">${one ? '' : `
      <h2 class="t" id="s-${s.key}" data-jd="${t('jd')}">${say(s[l])}</h2>`}${kind === 'walk' ? `
      ${eye('pics', n ? '' : pane1)}` : ''}
      <ul>
      ${s.items.map((i) => item(s, i, one)).join('\n      ')}
      </ul>
    </section>`;
    };
    return paper(`<header class="mhead" id="cover">
  <h1 class="t">${word('mn_title')}</h1>
  <p class="also">${whole('mn_text')}</p>
  <p class="note"><span class="cur">${t('mn_note')}</span> <span>${ICON.chilli}${t('mn_legend')}</span></p>
</header>
<div class="tabbar" id="tabbar">
  ${B ? B.note : `<a class="home" href="./" aria-label="${t('ig_name')}">${logo('48px')}</a>`}
  <nav class="cats" aria-label="${t('rail_aria')}"><ul>${MENU.map((s) => `<li><a href="#${s.key}">${esc(s[l])}</a></li>`).join('')}</ul></nav>
  ${B ? '' : dial + '\n  ' + lang() + '\n  '}<button class="b-find" type="button" aria-label="${t('mn_search')}" aria-controls="find" hidden>${ICON.find}</button>
  <form class="find" id="find" role="search" hidden>
    <input type="search" id="q" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="${t('mn_search')}" aria-label="${t('mn_search')}">
    <p role="status" data-n="${t('mn_found')}" data-few="${t('mn_found_few')}" data-two="${t('mn_found_2')}" data-one="${t('mn_found_1')}"></p>
    <button class="b-clear" type="button" aria-label="${t('mn_clear')}">${ICON.close}</button>
  </form>
</div>
<div class="secs" id="secs">
    <p class="none" hidden>${t('mn_empty')}</p>
    ${MENU.map(sec).join('\n    ')}
    <div class="coda"><p>${whole('mn_text')}</p><p class="note"><span>${t('mn_note')}</span> <span>${ICON.chilli}${t('mn_legend')}</span></p></div>
</div>`, { image: `
  <link rel="preload" as="image" type="image/avif" imagesrcset="${set1('avif')}" imagesizes="${size1}" fetchpriority="high">`, rest: `<dialog class="look" id="look" aria-labelledby="look-n">
  <div class="sheet1">
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
  <p class="of"></p>
  <div class="lane" role="group" aria-label="${t('dish_photos')}"></div>
  <div class="tx"><div class="ro"><h2 class="nm" id="look-n"></h2><b></b></div><p class="ds"></p></div>
  <p class="turns"><button type="button" data-by="-1" aria-label="${t('prev')}">${ICON.back}</button><button type="button" data-by="1" aria-label="${t('next')}">${ICON.on}</button></p>
  </div>
</dialog>`, skip: 'meals', css: `
  <link rel="stylesheet" href="${a}css/carte.css?v=${V.carte}">`, js: `
  <script src="${a}js/carte.js?v=${V.cartejs}" defer></script>` });
  }

  // ---- an address that does not exist
  function lost() {
    if (B) return paper(B.lost(), { skip: 'cover' });
    return paper(`<section class="lost" id="cover" aria-labelledby="h-lost">
  <h1 class="t" id="h-lost">${word('nf_title')}</h1>
  <p class="line">${t('nf_text')}</p>
  <p class="do"><a class="btn y" href="${home || './'}">${t('nf_home')}</a></p>
</section>`, { skip: 'cover' });
  }

  // ---- the sheet every page is written on
  function told() {     // the addresses of the page in both languages, the facts, and what a shared link shows
    const h = HEAD[kind], tag = (k, v) => `\n  <meta property="og:${k}" content="${esc(v)}">`; if (!h.at) return '';
    return `
  <link rel="canonical" href="${SITE}${h.at[l]}">
  <link rel="alternate" hreflang="en" href="${SITE}${h.at.en}">
  <link rel="alternate" hreflang="ar" href="${SITE}${h.at.ar}">
  <link rel="alternate" hreflang="x-default" href="${SITE}${h.at.en}">${kind === 'home' ? `
  <script type="application/ld+json">
${FACTS}
  </script>` : ''}${tag('type', 'website')}${tag('site_name', TEXT.en.ig_name)}${tag('title', T[h.title])}${tag('description', h[l][1] || h[l][0])}${tag('url', SITE + h.at[l])}${tag('locale', ar ? 'ar_JO' : 'en_JO')}${tag('locale:alternate', ar ? 'en_JO' : 'ar_JO')}${tag('image', `${SITE}/assets/img/h/share-${l}-1200x630.jpg`)}${tag('image:type', 'image/jpeg')}${tag('image:width', '1200')}${tag('image:height', '630')}${tag('image:alt', SHARE[l])}
  <meta name="twitter:card" content="summary_large_image">`;
  }
  function paper(parts, o) {
    return `<!doctype html>
<html lang="${l}" dir="${ar ? 'rtl' : 'ltr'}" data-page="${kind}"${B ? ' data-look="b"' : ''}${ar ? '' : ` data-ar="${kind === 'lost' ? '*' : other}"`}>
<head>
  <!-- Written by tools/write.cjs: change the words in assets/js/content.js or the parts in the tool, not this file. -->
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <style>@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>
  <!-- PREVIEW: hidden from search engines until the launch. -->
  <meta name="robots" content="noindex, nofollow">
  <title>${esc(T[HEAD[kind].title])}</title>
  <meta name="description" content="${esc(HEAD[kind][l][0])}">
  <meta name="theme-color" content="${B ? '#C8102E' : kind === 'menu' ? '#FAD409' : '#14100D'}">
  <link rel="icon" href="${img}s/icon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="${img}s/icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="${img}s/icon-180.png">
  <script src="${a}js/round-first.js?v=${V.first}"></script>
  <link rel="preload" href="${a}fonts/${ar ? 'gulzar-words-400.woff2?v=2' : 'aref-ruqaa-latin-700.woff2'}" as="font" type="font/woff2" crossorigin>${o.image || ''}
  <link rel="stylesheet" href="${a}css/round.css?v=${V.css}">${o.css || ''}${B ? B.css : ''}
  <script src="${a}js/round.js?v=${V.js}" defer></script>
  <script src="${a}js/fire.js?v=${V.fire}" defer></script>${o.js || ''}${B ? B.js : ''}${told()}
</head>
<body data-root="${up}">
<a class="skip" href="#${o.skip}">${t('skip_main')}</a>
${B ? B.top : top}
<main id="main">
${parts}
</main>
${B ? B.foot : foot()}
${B ? B.bar : bar}
${B ? B.sheet : sheet}${o.rest ? '\n' + o.rest : ''}
</body>
</html>
`;
  }

  // ---- the end of every page: the fire Al Mankal is named after
  function foot() {
    const social = ['instagram', 'facebook', 'youtube'].map((k) => `<a href="${esc(BUSINESS[k])}" target="_blank" rel="noopener">${t('soc_' + k)}</a>`).join('');
    return `<footer class="foot" id="foot">
  <div class="fin">
    <div class="mark">${logo('(min-width: 900px) 150px, 92px', ' loading="lazy"', t('ig_name'))}</div>
    <p class="since">${t('since')}</p>
    <p class="t born">${T.ft_line.split(/(?<=[.،]) /).map((s) => `<span>${say(s)}</span>`).join(' ')}</p>
    <p class="tel">${number}</p>
    <nav aria-label="${t('nav_foot')}">${names(0, 6)}</nav>
    <p class="social">${social}${lang(' in')}</p>
    <p class="fine"><span>${t('ft_since')}</span><span>${t('ft_c')}</span><span lang="en" dir="ltr">${t('ft_made')}</span>${kind === 'home' ? `<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" lang="en" dir="ltr">© OpenStreetMap contributors</a>` : ''}<span>${t('ft_preview')}</span></p>
    ${hold('fire_pause', 'fire_play', ' b-fire')}
  </div>
  <div class="mankal" id="mankal" aria-hidden="true"><picture><source media="(max-width: 699px) and (max-aspect-ratio: 11/10)" srcset="${img}coal/sm-mankal.webp" width="1400" height="520"><img src="${img}coal/mankal-1484.webp" srcset="${img}coal/mankal-1484.webp 1484w, ${img}coal/mankal.webp 2968w" sizes="(min-width: 900px) 100vw, 160vw" alt="" width="2968" height="520" loading="lazy"></picture><canvas width="1" height="1"></canvas></div>
</footer>`;
  }
}

const OUT = { 'index.html': page('en', ''), 'ar/index.html': page('ar', '../'), 'menu.html': page('en', '', 'menu'), 'ar/menu.html': page('ar', '../', 'menu'), '404.html': page('en', '/', 'lost'), 'ar/404.html': page('ar', '/', 'lost'),
  'b/index.html': page('en', '../', 'home', 'b'), 'b/ar/index.html': page('ar', '../../', 'home', 'b'), 'b/menu.html': page('en', '../', 'menu', 'b'), 'b/ar/menu.html': page('ar', '../../', 'menu', 'b'), 'b/404.html': page('en', '/', 'lost', 'b'), 'b/ar/404.html': page('ar', '/', 'lost', 'b') };
OUT['content/titles.json'] = JSON.stringify([...WORDS], null, 1) + '\n';     // the Arabic lines in the hand of the titles: when they change, run tools/letters.py

const check = process.argv.includes('--check'); let old = 0;
for (const [f, s] of Object.entries(OUT)) {
  const at = join(root, f), same = existsSync(at) && readFileSync(at, 'utf8') === s;
  if (check) { if (!same) { old++; console.log('not up to date: ' + f); } } else if (!same) { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, s); console.log('written: ' + f + ' ' + Math.round(Buffer.byteLength(s) / 1024) + ' KB'); }
}
if (check) { console.log(old ? old + ' to write: node tools/write.cjs' : 'all pages are up to date'); process.exit(old ? 1 : 0); }

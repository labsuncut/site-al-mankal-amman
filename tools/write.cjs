// Writes the pages of the site, English and Arabic, from the words and facts in assets/js/content.js and the menu in assets/js/menu-data.js.
// Every page is a finished file in its own language: nothing is translated or drawn in the visitor's browser, so the first screen stands as soon as the page arrives.
//   node tools/write.cjs            writes the pages, and content/titles.json, the lines whose words tools/letters.py makes into finished shapes
//   node tools/write.cjs --check    says whether they are up to date, and writes nothing
// Never edit the pages by hand: change the words, or the parts below, and write them again.
const { readFileSync, writeFileSync, mkdirSync, existsSync } = require('fs');
const { join, dirname } = require('path');
const { runInNewContext } = require('vm');

const root = join(__dirname, '..'), read = (f) => readFileSync(join(root, f), 'utf8');
const box = {};
runInNewContext(read('assets/js/content.js') + '\n' + read('assets/js/menu-data.js') + '\n;Object.assign(this, { TEXT, BUSINESS, HOURS, REVIEWS, RATED, DISH_PHOTOS, LAID, REELS, WATCH, ENQUIRY, MENU });', box);
const { TEXT, BUSINESS, HOURS, REVIEWS, RATED, DISH_PHOTOS, LAID, REELS, WATCH, MENU } = box;
const SITE = 'https://al-mankal-amman.pages.dev';
const AT = '/';                                          // where the home page stands
const V = { css: 3, js: 4, first: 4, carte: 3, cartejs: 3 };   // raised with every change of round.css, round.js, round-first.js, carte.css, carte.js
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

// Where the small round pictures stand in the sentences of the story: before the first of these words.
const ROUNDS = {
  story_2: { en: [['chicken tikka', 'tikka'], ['biryani', 'rice'], ['curry', 'curry'], ['poori', 'puri']], ar: [['دجاج التشكن', 'tikka'], ['البرياني', 'rice'], ['والكاري', 'curry'], ['خبز البوري', 'puri']] },
  story_3: { en: [['shared memories', 'table']], ar: [['ذكريات', 'table']] }
};

// The two pictures of the streets (assets/img/r/amman, aqaba): west, south, east and north of each, and its size in metres.
const TOWN = { amman: { w: 35.795, s: 31.852, e: 36.015, n: 32.065, mw: 20778, mh: 23611, x: 9650, y: 12150, all: 19050 }, aqaba: { w: 34.9637, s: 29.4909, e: 35.0437, n: 29.5709, mw: 7749, mh: 8868, x: 3874, y: 4434, all: 7400 } };
const town = (b) => (b.key === 'aqaba' ? 'aqaba' : 'amman'), metres = (b) => { const t = TOWN[town(b)]; return [(b.at[1] - t.w) / (t.e - t.w) * t.mw, (t.n - b.at[0]) / (t.n - t.s) * t.mh]; };
// The eight dishes on the round table: number on the menu, cut-out picture, and, for the four the house is known for, the line of its name in content.js.
const ROUND8 = [[23359335, 'chicken-2pc', 1], [23359360, 'biryani-rice', 2], [34818923, 'chicken-curry', 3], [23359364, 'puri-bread', 4], [34818919, 'shish-tawook'], [34818920, 'chicken-kebab'], [34818926, 'tikka-sandwich'], [23359396, 'garlic-dip']];
// The small round pictures between the names of the menu's sections. A section without a photograph of its own has none.
const PARTS = { meals: 's-meals', chicken: 's-chicken', sandwiches: 's-sandwich', 'diet-meal': 's-diet', 'hot-appetizers': 's-hot', 'cold-appetizers': 's-cold', sauces: 's-sauce' };
const TOUR = { gardens: 'reel-8', sweifieh: 'reel-4' };                              // the branches that have a film of their own

function page(l, up, kind = 'home') {     // up: the way to the site's root from the page; kind: home, menu, lost (the page for an address that does not exist)
  const T = TEXT[l], ar = l === 'ar', t = (k) => { if (T[k] === undefined) throw new Error(`no words for ${k} in ${l}`); return esc(T[k]).replace(/079 333 5500/g, '079\u00A0333\u00A05500'); };   // the number never breaks over two lines
  const a = `${up}assets/`, img = `${a}img/`;
  const icon = (d, box = 24) => `<svg viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    call: icon('<path d="M6.2 3.8h3l1.6 4.1-2 1.5a12 12 0 0 0 5.8 5.8l1.5-2 4.1 1.6v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.2 6a2 2 0 0 1 2-2.2z"/>'),
    list: icon('<path d="M4 8h16M4 16h16"/>'),
    close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
    back: icon(ar ? '<path d="M9.5 5.5 16 12l-6.5 6.5"/>' : '<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
    find: icon('<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.6 4.6"/>'),
    on: icon(ar ? '<path d="M14.5 5.5 8 12l6.5 6.5"/>' : '<path d="M9.5 5.5 16 12l-6.5 6.5"/>'),
    pause: '<svg class="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 6.5h2.6v11H8zM13.4 6.5H16v11h-2.6z"/></svg>',
    play: '<svg class="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.2 5.2v13.6L19 12z"/></svg>'
  };
  const pic = (name, sizes, w, h, more = '', dir = 'r') => {     // [widths], what it takes on the page, its shape
    const [n, ws] = name, set = (e) => ws.map((x) => `${img}${dir}/${n}-${x}.${e} ${x}w`).join(', ');
    return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="${img}${dir}/${n}-${ws[0]}.webp" srcset="${set('webp')}" sizes="${sizes}" alt="" width="${w}" height="${h}" decoding="async"${more}></picture>`;
  };
  const dot = (n) => { const f = `${img}r/${n === 'table' ? 'table-dot-240' : n + '-192'}`; return `<span class="o o-${n}" aria-hidden="true"><picture><source type="image/avif" srcset="${f}.avif"><img src="${f}.webp" alt="" width="192" height="192" loading="lazy" decoding="async"></picture></span>`; };
  const story = (k) => { let s = t(k); ((ROUNDS[k] || {})[l] || []).forEach(([w, n]) => { if (!s.includes(w)) throw new Error(`${k}: no "${w}"`); s = s.replace(w, () => `${dot(n)} ${w}`); }); return s; };
  const small = (n, c = 'o') => `<span class="${c}" aria-hidden="true"><picture><source type="image/avif" srcset="${img}r/${n}-192.avif"><img src="${img}r/${n}-192.webp" alt="" width="192" height="192" loading="lazy" decoding="async"></picture></span>`;
  const fill = (k, v) => Object.entries(v).reduce((s, [a, b]) => s.replace('{' + a + '}', esc(b)), t(k));
  const clock = (m) => { m %= 1440; const h = Math.floor(m / 60), n = m % 60; return `${h % 12 || 12}${n ? ':' + String(n).padStart(2, '0') : ''}\u00A0${T[h < 12 ? 'am' : 'pm']}`; };
  const price = (n) => `<bdi>${n.toFixed(2)}</bdi> ${t('jd')}`;
  const lines = (k) => t(k).split('|').map((s) => `<span class="ln">${s.trim()}</span>`).join(' ');

  // ---- the frame: the six names, the logo between them, the language, the bar at the foot of a phone
  const home = kind === 'home' ? '' : kind === 'menu' ? './' : AT + (ar ? 'ar/' : '');
  const NAV = [['nav_home', '#cover'], ['nav_story', '#story'], ['nav_locations', '#branches'], ['nav_menu', '#menu'], ['nav_contact', '#contact'], ['nav_franchise', '#franchise']];
  const other = kind === 'lost' ? AT + (ar ? '' : 'ar/') : (ar ? '../' : 'ar/') + (kind === 'menu' ? 'menu' : '');
  const names = (from, to) => NAV.slice(from, to).map(([k, h]) => (kind === 'menu' && k === 'nav_menu' ? `<a href="menu" aria-current="page">${t(k)}</a>` : `<a href="${home}${h}">${t(k)}</a>`)).join('');
  const lang = (c = '') => `<a class="lang${c}" href="${other}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}" data-lang>${t('lang_btn')}</a>`;
  const logo = (c = '') => `<a class="crest${c}" href="${home}#cover" aria-label="${t('ig_name')}"><img src="${img}s/logo-380.webp" srcset="${img}s/logo-124.webp 124w, ${img}s/logo-380.webp 380w" sizes="64px" alt="" width="380" height="380" decoding="async"></a>`;
  const top = `<header class="top" id="top">
  <nav class="names" aria-label="${t('chapters')}"><span class="side">${names(0, 3)}</span>${logo()}<span class="side">${names(3, 6)}</span></nav>
  <a class="num" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay}</bdi></a>
  ${lang()}
</header>`;
  const bar = `<nav class="bar${kind === 'menu' ? ' three' : ''}" id="bar" aria-label="${t('bar_aria')}">
  <button class="b-list" type="button" data-sheet aria-haspopup="dialog" aria-label="${t('nav_open')}">${ICON.list}</button>
  ${kind === 'menu' ? `<a class="b-menu" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}">${t('call')}</a>` : `<a class="b-menu" href="${home}#menu">${t('explore_menu')}</a>`}
  <a class="b-near" href="${home}#branches">${t('find_branch')}</a>${kind === 'menu' ? '' : `
  <a class="b-call" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}">${ICON.call}</a>`}
</nav>`;
  const sheet = `<dialog class="sheet" id="sheet" aria-label="${t('chapters')}">
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
  <nav>${names(0, 6)}</nav>
  <p><a class="num" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay}</bdi></a>${lang(' in')}</p>
</dialog>`;

  if (kind !== 'home') return kind === 'menu' ? carte() : lost();

  // ---- 1. the opening: the fire in a round window, which closes into the ring of the ٥ (into the 9, in English) and burns on there
  const [first, second] = T.hero_lines.split('|'), year = ar ? '١٩٨٥' : '1985';
  const say = ar
    ? `<span class="half h1"><span class="w1">${esc(first)}</span></span> <span class="half h2"><span class="w2">${esc(second.replace(year, '').trim())}</span> <span class="yr">${year}<i class="at"></i></span></span>`
    : `<span class="half h1"><span class="w1">${esc(first).replace(' ', '<br>')}</span></span> <span class="half h2"><span class="w2">${esc(second.split(' ')[0])}</span> <span class="yr">19<i class="at"></i>85.</span></span>`;
  const lead = ar ? T.lead.split('، ').map((s, i, x) => s + (i < x.length - 1 ? '،' : '')) : T.lead.match(/[^.]+\./g).map((s) => s.trim());
  const cover = `<section class="open" id="cover" aria-labelledby="h-cover">
  <div class="pin">
    <div class="lens" aria-hidden="true"><div class="film">${pic(['open', [480, 720, 1080]], '(min-width: 900px) 80vh, 104vw', 1080, 1080, ' fetchpriority="high"')}<video muted playsinline loop preload="none" width="1080" height="1080"></video></div><i class="rim"></i></div>
    <h1 class="say" id="h-cover">${say}</h1>
    <p class="lead">${lead.map((s) => `<span>${esc(s)}</span>`).join(' ')}</p>
    <p class="go"><a class="btn" href="#menu">${t('explore_menu')}</a><a class="btn line" href="#branches">${t('find_branch')}</a></p>
  </div>
</section>`;

  // ---- 2. the story: sentences that light up as they are read, with small round pictures in them
  const since = REVIEWS[0];
  const tale = `<section class="story" id="story" aria-labelledby="h-story">
  <h2 class="big" id="h-story">${t('story_line')}</h2>
  <p class="lit">${story('story_1')}</p>
  <p class="lit">${story('story_2')}</p>
  <button class="song" type="button" data-film="wal-shu-zaman" data-name="${t('song')}" data-tube="https://www.youtube.com/watch?v=88X_bWXsLzg" data-link="${t('soc_youtube')}" data-poster="${img}h/film-1120.webp" aria-label="${t('reel_go')}: ${t('song')}">
    <span class="disc" aria-hidden="true">${pic(['tape', [480, 720, 947]], '(min-width: 900px) 60vh, 84vw', 947, 540, ' loading="lazy"', 'h')}</span>
    <span class="big" aria-hidden="true">${t('song')}</span>
    <span class="what" aria-hidden="true">${t('reel_go')} · ${t('reel_time')}</span>
  </button>
  <p class="hid">${t('reel_desc')}</p>
  <figure class="says one">
    <blockquote lang="${since.lang}" dir="ltr"><p>${esc(since.text)}</p></blockquote>
    <figcaption><bdi><b>${esc(since.name)}</b></bdi> <bdi>${esc(since.source)}</bdi> · ${t('br_' + since.branch)}</figcaption>
  </figure>
</section>`;

  // ---- 3. the table: a round picture inside a sentence opens until it is the whole screen, and closes again around one plate
  const table = `<section class="table" id="charcoal" aria-labelledby="h-sig">
  <div class="pin">
    <p class="lit pinned">${story('story_3')}</p>
    <i class="red" aria-hidden="true"></i>
    <div class="iris" aria-hidden="true"><div class="in"><picture><source media="(max-aspect-ratio: 4/5)" type="image/avif" srcset="${img}r/table-tall-720.avif 720w, ${img}r/table-tall-1080.avif 1080w" sizes="100vw" width="1080" height="1742"><source media="(max-aspect-ratio: 4/5)" srcset="${img}r/table-tall-720.webp 720w, ${img}r/table-tall-1080.webp 1080w" sizes="100vw" width="1080" height="1742"><source type="image/avif" srcset="${img}r/table-wide-1280.avif 1280w, ${img}r/table-wide-1920.avif 1920w, ${img}r/table-wide-2560.avif 2560w" sizes="100vw"><img src="${img}r/table-wide-1280.webp" srcset="${img}r/table-wide-1280.webp 1280w, ${img}r/table-wide-1920.webp 1920w, ${img}r/table-wide-2560.webp 2560w" sizes="100vw" alt="" width="1920" height="1200" loading="lazy" decoding="async"></picture></div></div>
  </div>
  <div class="rise">
    <p class="now">${t('story_4')}</p>
    <p class="big end">${lines('story_end')}</p>
    <h2 class="big" id="h-sig">${t('sig_title')}</h2>
    ${[1, 2, 3].map((n) => `<div class="sig"><h3>${t('sig_' + n)}</h3><p>${t('sig_' + n + '_p')}</p></div>`).join('\n    ')}
  </div>
  <div class="over" aria-hidden="true"><div class="dish"><div class="hole"><div class="back"><div class="turn">${pic(['plate', [720, 1080, 1440]], '(min-width: 900px) 100vh, 134vw', 1080, 1080, ' loading="lazy"')}</div></div></div></div></div>
</section>`;

  // ---- 4. the branches: the plate closes into the ember on Gardens Street, where it all began; then the city glides from ember to ember as the names pass
  const share = (n) => (n * 100).toFixed(2) + '%';
  const city = (k) => { const c = TOWN[k]; return `style="--cw:${share(c.mw / c.all)};--ch:${share(c.mh / c.all)};--cx:${share(.5 - c.x / c.all)};--cy:${share(.5 - c.y / c.all)}"`; };
  const ember = (b) => { const c = TOWN[town(b)], [x, y] = metres(b); return `<i class="em" data-em="${b.key}" data-m="${Math.round(x)},${Math.round(y)}" style="--x:${share(.5 + (x - c.x) / c.all)};--y:${share(.5 + (y - c.y) / c.all)}"></i>`; };
  const branch = (b) => {
    const name = t('br_' + b.key), h = HOURS[b.key] && HOURS[b.key][0], film = TOUR[b.key];
    const times = h ? fill('open_daily', { a: clock(h[0]), b: clock(h[1]) }).split(' · ')[1] : t('hours_call');
    return `<li class="br" id="br-${b.key}" data-br="${b.key}" data-at="${b.at.join()}">
      <h3>${name}</h3>
      <p class="wh">${b.first ? `<b>${t('br_first')}</b> ` : ''}<span>${t('br_' + b.key + '_addr')}</span></p>
      <p class="hr"${h ? ` data-hours="${h.join()}" data-open="${t('open_daily').split(' · ')[0]}" data-shut="${t('closed_daily').split(' · ')[0]}"` : ''}>${times}</p>
      <p class="far" hidden></p>
      <p class="do">${film ? `<button class="tour" type="button" data-film="${film}" data-name="${t('tour_' + b.key + '_a')}" aria-label="${t('tour_chip')}: ${name}">${small('b-' + b.key, 'dot')}<span>${t('tour_chip')}</span></button>` : ''}<a href="${esc(b.dir)}" target="_blank" rel="noopener" aria-label="${t('br_dir')}: ${name}">${t('br_dir')}</a><a href="tel:${BUSINESS.phone}" aria-label="${t('br_call')}. ${fill('call_b', { name: T['br_' + b.key] })}">${t('br_call')}</a></p>
    </li>`;
  };
  const amman = BUSINESS.branches.filter((b) => town(b) === 'amman'), aqaba = BUSINESS.branches.find((b) => town(b) === 'aqaba');
  const places = `<section class="places" id="branches" aria-labelledby="h-loc">
  <div class="pin">
    <div class="win" aria-hidden="true"><div class="city" ${city('amman')}>${pic(['amman', [2400, 3600]], '(min-width: 900px) 1800px, 800px', 2400, 2727, ' loading="lazy"')}</div><i class="rim"></i></div>
    <div class="lights" aria-hidden="true">${amman.map(ember).join('')}<i class="me" hidden></i></div>
    <div class="win aq" aria-hidden="true"><div class="back"><div class="city" ${city('aqaba')}>${pic(['aqaba', [1500]], '100vw', 1500, 1717, ' loading="lazy"')}</div><i class="rim"></i>${ember(aqaba)}</div></div>
    <a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" lang="en" dir="ltr">© OpenStreetMap contributors</a>
  </div>
  <div class="rows">
    <div class="loc">
      <h2 class="big" id="h-loc">${t('loc_line')}</h2>
      <p>${t('loc_text')}</p>
      <div class="near" hidden data-busy="${t('near_busy')}" data-done="${t('near_done')}" data-no="${t('near_no')}" data-rough="${t('near_rough')}" data-far="${t('near_far')}" data-back="${t('near_reset')}"><button class="btn line" type="button">${t('near')}</button><p role="status"></p></div>
    </div>
    <ol class="list">
    ${BUSINESS.branches.map(branch).join('\n    ')}
    </ol>
  </div>
</section>`;

  // ---- 5. the menu: the last ember opens into a bright ground with a round table on it; the dishes go round with the finger
  const all = Object.fromEntries(MENU.flatMap((s) => s.items.map((i) => [i.id, i]))), menu = 'menu';
  const eight = ROUND8.map(([id, cut, four], n) => { const i = all[id], name = four ? T['four_' + four] : i[l], more = four ? T[`four_${four}_p`] : (i.label ? i.label[l] : i['d' + l].split('. ')[0]); return { id, cut, n, name, more, price: i.price }; });
  const food = `<section class="menu" id="menu" aria-labelledby="h-menu">
  <div class="shaft"><div class="leaf"><div class="hole"><div class="back"><div class="page">
    <h2 class="big" id="h-menu">${t('mn_line')}</h2>
    <div class="eight" role="group" aria-label="${t('plates_title')}">
      <i class="cloth" aria-hidden="true"></i>
      <ul>${eight.map((d) => `<li><a href="${menu}#d-${d.id}"><img src="${img}s/cut-${d.cut}.webp" alt="" width="920" height="700" loading="lazy" decoding="async" draggable="false"><span class="told"><b>${esc(d.name)}</b><span class="jd">${price(d.price)}</span><span>${esc(d.more)}</span></span></a></li>`).join('')}</ul>
      <p class="turns"><button type="button" data-by="-1" aria-label="${t('prev')}">${ICON.back}</button><button type="button" data-by="1" aria-label="${t('next')}">${ICON.on}</button></p>
    </div>
  </div></div></div></div></div>
  <div class="rest">
    <p class="lit">${t('mn_text')}</p>
    <p class="carte">${MENU.map((s) => `<span class="part">${PARTS[s.key] ? small(PARTS[s.key]) + ' ' : ''}<a href="${menu}#${s.key}">${esc(s[l])}</a></span>`).join(' ')}</p>
    <p class="mid"><a class="btn dark" href="${menu}">${t('whole_menu')}</a></p>
  </div>
</section>`;

  // ---- 6. the reels: the bright ground closes into one round film, and the others stand beside it
  const reels = WATCH.map((f) => REELS.find((x) => x.file === f)).concat(REELS.filter((x) => !WATCH.includes(x.file)));
  const watch = `<section class="reels" id="watch" aria-labelledby="h-watch">
  <div class="pin">
    <h2 class="big" id="h-watch">${t('reels_title')}</h2>
    <div class="shut" aria-hidden="true"><div class="back"><p class="big">${t('reels_title')}</p></div></div>
    <ul class="ring" aria-label="${t('watch_aria')}">${reels.map((x) => `<li><button type="button" data-film="${x.file}" data-code="${x.code}" data-name="${esc(x[l])}" aria-label="${t('watch_film').replace('{n}', esc(x[l]))}"><img src="${img}s/${x.file}.webp" alt="" width="540" height="960" loading="lazy" decoding="async" draggable="false"></button></li>`).join('')}</ul>
    <p class="cap" aria-hidden="true"></p>
    <p class="turns"><button type="button" data-by="-1" aria-label="${t('prev')}">${ICON.back}</button><button type="button" class="hold" aria-pressed="false" data-on="${t('watch_pause')}" data-off="${t('watch_play')}" aria-label="${t('watch_pause')}"><svg class="clock" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5"/><circle class="run" cx="24" cy="24" r="22.5" pathLength="1"/></svg>${ICON.pause}${ICON.play}</button><button type="button" data-by="1" aria-label="${t('next')}">${ICON.on}</button></p>
  </div>
</section>`;

  // ---- 7. what guests wrote: one voice at a time
  const digits = (n) => (ar ? n.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫').replace(',', '٬') : n);
  const voices = REVIEWS.slice(1);
  const guests = `<section class="guests" id="guests" aria-labelledby="h-says">
  <h2 id="h-says">${t('says_title')}</h2>
  <div class="voices" role="group" aria-label="${t('says_aria')}">${voices.map((v, n) => `<figure${n ? '' : ' class="on"'}><blockquote lang="${v.lang}" dir="ltr"><p>${esc(v.text)}</p></blockquote><figcaption><bdi><b>${esc(v.name)}</b></bdi> <bdi>${esc(v.source)}</bdi> · ${t('br_' + v.branch)}</figcaption></figure>`).join('')}</div>
  <p class="turns" hidden><button type="button" data-by="-1" aria-label="${t('prev')}">${ICON.back}</button><button type="button" class="hold" aria-pressed="false" data-on="${t('says_pause')}" data-off="${t('says_play')}" aria-label="${t('says_pause')}"><svg class="clock" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5"/><circle class="run" cx="24" cy="24" r="22.5" pathLength="1"/></svg>${ICON.pause}${ICON.play}</button><button type="button" data-by="1" aria-label="${t('next')}">${ICON.on}</button></p>
  <ul class="rated">${RATED.branches.map((r) => `<li><b>${t('br_' + r.key)}</b> <span>${fill('fq_rated_a', { v: digits(r.stars.toFixed(1)) })}</span> <small>${fill('says_rated', { n: digits(r.about.toLocaleString('en-US')) })}</small></li>`).join('')}</ul>
</section>`;

  // ---- 8. contact: the whole photograph closes into the dial of the old telephone, and the number lights up figure by figure
  const contact = `<section class="contact" id="contact" aria-labelledby="h-ct">
  <div class="pin">
    <div class="ct">
      <h2 class="big" id="h-ct">${t('ct_line')}</h2>
      <a class="no" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay.split(' ').map((g) => `<span class="g">${[...g].map((d) => `<i>${d}</i>`).join('')}</span>`).join(' ')}</bdi></a>
      <p class="for">${t('ct_for')}</p>
      <p><a class="btn" href="tel:${BUSINESS.phone}">${t('call')}</a></p>
    </div>
    <div class="phone"><div class="in"><picture><source media="(max-aspect-ratio: 4/5)" type="image/avif" srcset="${img}r/dial-tall-720.avif 720w, ${img}r/dial-tall-1080.avif 1080w" sizes="130vw" width="1080" height="1742"><source media="(max-aspect-ratio: 4/5)" srcset="${img}r/dial-tall-720.webp 720w, ${img}r/dial-tall-1080.webp 1080w" sizes="130vw" width="1080" height="1742"><source type="image/avif" srcset="${img}r/dial-wide-1280.avif 1280w, ${img}r/dial-wide-1920.avif 1920w, ${img}r/dial-wide-2560.avif 2560w" sizes="140vw"><img src="${img}r/dial-wide-1280.webp" srcset="${img}r/dial-wide-1280.webp 1280w, ${img}r/dial-wide-1920.webp 1920w, ${img}r/dial-wide-2560.webp 2560w" sizes="140vw" alt="${t('pic_dial')}" width="1920" height="1281" loading="lazy" decoding="async"></picture></div></div>
  </div>
</section>`;

  // ---- 9. the franchise: a deep red ground that rises with one round edge; the inquiry opens as a page of its own
  const HALF = ['company', 'place', 'email', 'phone'];   // beside each other on a laptop
  const field = (k, type, more = '', must = true, area = false) => `<p class="f${HALF.includes(k) ? ' h' : ''}"><label for="q-${k}">${t('fq_' + k)}${must ? '' : ` <small>(${t('fq_opt')})</small>`}</label>${area ? `<textarea id="q-${k}" name="${k}" rows="3"${more}></textarea>` : `<input id="q-${k}" name="${k}" type="${type}" enterkeyhint="${k === 'budget' ? 'done' : 'next'}"${must ? ` required data-say="${t('fq_e_' + k)}"` : ''}${more}>`}${must ? `<span class="e" id="e-${k}" hidden></span>` : ''}</p>`;
  const franchise = `<section class="franchise" id="franchise" aria-labelledby="h-fr">
  <i class="dome" aria-hidden="true"></i>
  <div class="fr">
    <h2 class="big" id="h-fr">${lines('fr_line')}</h2>
    <div class="letter">${[1, 2, 3, 4].map((n) => `<p>${t('fr_' + n)}</p>`).join('')}</div>
    <dl class="facts">${[1, 2, 3].map((n) => `<div><dt>${t(`fact_${n}_k`)}</dt><dd>${t('fact_' + n)}</dd></div>`).join('')}</dl>
    <div class="why"><h3>${t('why_title')}</h3><ul>${[1, 2, 3, 4, 5].map((n) => `<li>${t('why_' + n)}</li>`).join('')}</ul></div>
    <p class="big last">${t('fr_end')}</p>
    <p class="mid"><button class="btn" type="button" data-form hidden>${t('fr_cta')}</button></p>
    <noscript><p class="mid">${t('fq_alt')}</p></noscript>
  </div>
</section>`;

  // ---- films open in a round window of their own, with sound
  const show = `<dialog class="show" id="show" data-insta="${t('reel_open')}" data-tube="${esc(BUSINESS.youtube)}">
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
  <video playsinline controls preload="none"></video>
  <p class="cap"><b></b> <a href="#" target="_blank" rel="noopener"></a></p>
</dialog>`;
  const ask = `<dialog class="ask" id="ask" aria-labelledby="h-ask">
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
  <form novalidate data-to="${esc(box.ENQUIRY.endpoint)}" data-check="${t('fq_check')}" data-sending="${t('fq_sending')}" data-off="${t('fq_off')}" data-fail="${t('fq_fail')}">
    <h2 class="big" id="h-ask">${t('fq_form_t')}</h2>
    <div class="wrong" tabindex="-1" hidden></div>
    ${field('name', 'text', ' autocomplete="name"')}
    ${field('company', 'text', ' autocomplete="organization"', false)}
    ${field('place', 'text', ' autocomplete="off"')}
    ${field('email', 'email', ' autocomplete="email" inputmode="email" dir="ltr" autocapitalize="none" spellcheck="false"')}
    ${field('phone', 'tel', ' autocomplete="tel" inputmode="tel" dir="ltr"')}
    ${field('experience', '', '', false, true)}
    ${field('budget', 'text', ` aria-describedby="h-budget"`, false).replace('</p>', `<small id="h-budget">${t('fq_budget_h')}</small></p>`)}
    <p class="trap" aria-hidden="true"><label for="q-website">Website</label><input id="q-website" name="website" type="text" tabindex="-1" autocomplete="off"></p>
    <p class="mid"><button class="btn" type="submit">${t('fr_cta')}</button></p>
    <p class="tell" role="status"></p>
  </form>
  <div class="done" tabindex="-1" hidden><p class="big">${t('fq_done_t')}</p><p>${t('fq_done_p')}</p></div>
</dialog>`;

  return paper(`${cover}
${tale}
${table}
${places}
${food}
${watch}
${guests}
${contact}
${franchise}`, { rest: `${show}
${ask}`, skip: 'story', image: `
  <link rel="preload" as="image" type="image/avif" imagesrcset="${[480, 720, 1080].map((w) => `${img}r/open-${w}.avif ${w}w`).join(', ')}" imagesizes="(min-width: 900px) 80vh, 104vw" fetchpriority="high">` });

  // ---- the menu page: a printed menu, and one round table that stays beside it: on the table always stands the dish that is being read (assets/js/carte.js)
  function carte() {
    const second = ar ? 'en' : 'ar';
    const item = (s, i, alone) => {
      const photo = DISH_PHOTOS[i.id], laid = LAID[i.id], more = [i.label ? i.label[l] : '', i['d' + l] || ''].filter(Boolean).join(' · '), both = [i[second], i.label ? i.label[second] : '', i['d' + second] || '', s.en, s.ar].filter(Boolean).join(' ');
      return `<li class="it" id="d-${i.id}"${photo ? ` data-pic="${photo}"` : laid ? ` data-laid="${laid}"` : ''} data-k="${esc(both)}">
        <div class="ln"><h3${alone ? ' class="hid"' : ''}>${photo ? `<a class="see" href="${img}m/${photo}-960.webp">${esc(i[l])}</a>` : esc(i[l])}</h3><i aria-hidden="true"></i><p class="jd">${price(i.price)}</p></div>${more ? `
        <p class="ds">${esc(more)}</p>` : ''}${i.spicy ? `
        <p class="hot">${t('mn_spicy')}</p>` : ''}
      </li>`;
    };
    const sec = (s) => {
      const n = s.items.length, half = Math.ceil(n / 2), alone = n === 1 && s.items[0][l] === s[l], some = (a, b) => s.items.slice(a, b).map((i) => item(s, i, alone)).join('\n      ');
      return `<section class="sec${n === 1 ? ' one' : ''}" id="${s.key}" aria-labelledby="s-${s.key}">
      <h2 class="big" id="s-${s.key}">${esc(s[l])}</h2>
      <ul class="a">
      ${some(0, half)}
      </ul>${n > 1 ? `
      <ul class="b">
      ${some(half, n)}
      </ul>` : ''}
    </section>`;
    };
    // two sections of one dish each stand side by side on a laptop
    const all = []; MENU.forEach((s) => { const was = all[all.length - 1]; if (s.items.length === 1 && was && was.length === 1 && was[0].items.length === 1) was.push(s); else all.push([s]); });
    return paper(`<header class="head">
  <h1 class="big">${t('mn_title')}</h1>
</header>
<div class="hall">
  <div class="desk">
    <div class="secrow">
      ${logo(' home')}
      <button class="b-find" type="button" aria-expanded="false" aria-controls="find" aria-label="${t('mn_search')}" hidden>${ICON.find}</button>
      <nav aria-label="${t('rail_aria')}"><ul>${MENU.map((s) => `<li><a href="#${s.key}">${esc(s[l])}</a></li>`).join('')}</ul></nav>
      <a class="num" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay}</bdi></a>
      <form class="find" id="find" role="search" hidden>
        <input type="search" id="q" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="${t('mn_search')}" aria-label="${t('mn_search')}">
        <p role="status" data-n="${t('mn_found')}" data-few="${t('mn_found_few')}" data-two="${t('mn_found_2')}" data-one="${t('mn_found_1')}"></p>
        <button class="b-clear" type="button" aria-label="${t('mn_clear')}">${ICON.close}</button>
      </form>
    </div>
    <div class="round" aria-hidden="true"><p class="word big"></p><div class="plate"></div></div>
  </div>
  <div class="secs">
    <p class="none big" hidden>${t('mn_empty')}</p>
    ${all.map((x) => (x.length > 1 ? `<div class="pair">
    ${x.map(sec).join('\n    ')}
    </div>` : sec(x[0]))).join('\n    ')}
  </div>
</div>`, { rest: `<dialog class="look" id="look" aria-labelledby="look-n">
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
  <div class="strip" role="group" aria-label="${t('dish_photos')}"></div>
  <div class="tx"><h2 class="big" id="look-n"></h2><p class="jd"></p><p class="ds"></p><p class="hot"></p></div>
  <p class="turns"><button type="button" data-by="-1" aria-label="${t('prev')}">${ICON.back}</button><button type="button" data-by="1" aria-label="${t('next')}">${ICON.on}</button></p>
</dialog>`, skip: 'meals', theme: '#F5EAD7', css: `
  <link rel="stylesheet" href="${a}css/carte.css?v=${V.carte}">`, js: `
  <script src="${a}js/carte.js?v=${V.cartejs}" defer></script>` });
  }

  // ---- an address that does not exist: the 0 of 404 is the fire, or, between Arabic figures, the ember
  function lost() {
    return paper(`<section class="lost" id="cover" aria-labelledby="h-lost">
  <p class="n404" aria-hidden="true">${ar ? '٤<i class="em on"></i>٤' : `4<i class="fire">${pic(['open', [480, 720]], '40vw', 720, 720)}</i>4`}</p>
  <h1 class="big" id="h-lost">${t('nf_title')}</h1>
  <p>${t('nf_text')}</p>
  <p class="links"><a href="${home}menu">${t('nav_menu')}</a><a href="${home}#branches">${t('nav_locations')}</a><a href="${home}#contact">${t('nav_contact')}</a></p>
  <p><a class="btn" href="${home || './'}">${t('nf_home')}</a></p>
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
<html lang="${l}" dir="${ar ? 'rtl' : 'ltr'}" data-page="${kind}"${ar ? '' : ` data-ar="${kind === 'lost' ? '*' : other}"`}>
<head>
  <!-- Written by tools/write.cjs: change the words in assets/js/content.js or the parts in the tool, not this file. -->
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <style>@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>
  <!-- PREVIEW: hidden from search engines until the launch. -->
  <meta name="robots" content="noindex, nofollow">
  <title>${t(HEAD[kind].title)}</title>
  <meta name="description" content="${esc(HEAD[kind][l][0])}">
  <meta name="theme-color" content="${o.theme || '#140F0B'}">
  <link rel="icon" href="${img}s/icon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="${img}s/icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="${img}s/icon-180.png">
  <script src="${a}js/round-first.js?v=${V.first}"></script>
  <link rel="preload" href="${a}fonts/${ar ? 'gulzar' : 'gloock'}-titles-400.woff2" as="font" type="font/woff2" crossorigin>${o.image || ''}
  <link rel="stylesheet" href="${a}css/round.css?v=${V.css}">${o.css || ''}
  <script src="${a}js/round.js?v=${V.js}" defer></script>${o.js || ''}${told()}
</head>
<body data-root="${up}">
<a class="skip" href="#${o.skip}">${t('skip_main')}</a>
${top}
<main id="main">
${parts}
</main>
${foot()}
${bar}
${sheet}${o.rest ? '\n' + o.rest : ''}
</body>
</html>
`;
  }

  // ---- the end of every page: the ground closes into the round sign of the house
  function foot() {
    const social = ['instagram', 'facebook', 'youtube'].map((k) => `<a href="${esc(BUSINESS[k])}" target="_blank" rel="noopener">${t('soc_' + k)}</a>`).join('');
    return `<footer class="foot" id="foot">
  <div class="pin">
    <div class="shut" aria-hidden="true"></div>
    <p class="sign"><img src="${img}s/logo-380.webp" srcset="${img}s/logo-380.webp 380w, ${img}s/logo-760.webp 760w" sizes="(min-width: 900px) 34vh, 46vw" alt="${t('ig_name')}" width="760" height="760" loading="lazy" decoding="async"></p>
    <div class="fin">
      <p class="big">${t('ft_line')}</p>
      <p class="since">${t('ft_since')}</p>
      <p class="links">${social}</p>
      <p class="fine"><span>${t('ft_c')}</span> <span lang="en" dir="ltr">${t('ft_made')}</span> <span>${t('ft_preview')}</span></p>
    </div>
  </div>
</footer>`;
  }
}

const OUT = { 'index.html': page('en', ''), 'ar/index.html': page('ar', '../'), 'menu.html': page('en', '', 'menu'), 'ar/menu.html': page('ar', '../', 'menu'), '404.html': page('en', '/', 'lost'), 'ar/404.html': page('ar', '/', 'lost') };
// Every line that is set in Gulzar on an Arabic page: tools/letters.py makes its words into finished shapes.
const TITLES = ['hero_lines', 'story_title', 'story_line', 'story_end', 'song', 'sig_title', 'sig_1', 'sig_2', 'sig_3', 'loc_title', 'loc_line', 'mn_title', 'mn_line', 'mn_empty', 'plates_title', 'reels_title', 'says_title', 'ct_title', 'ct_line', 'fr_title', 'fr_line', 'fr_end', 'why_1', 'why_2', 'why_3', 'why_4', 'why_5', 'fact_1', 'fact_2', 'fact_3', 'ft_line', 'nf_title', 'lead', 'fq_form_t', 'fq_done_t', 'four_1', 'four_2', 'four_3', 'four_4', 'whole_menu', 'brand', 'nav_home', 'nav_story', 'nav_locations', 'nav_menu', 'nav_contact', 'nav_franchise'];
const said = new Set(TITLES.flatMap((k) => TEXT.ar[k].split('|').map((s) => s.trim())).concat(BUSINESS.branches.map((b) => TEXT.ar['br_' + b.key]), REELS.map((r) => r.ar), box.MENU.flatMap((s) => [s.ar, ...s.items.map((i) => i.ar)])));
OUT['content/titles.json'] = JSON.stringify([...said], null, 1) + '\n';

const check = process.argv.includes('--check'); let old = 0;
for (const [f, s] of Object.entries(OUT)) {
  const at = join(root, f), same = existsSync(at) && readFileSync(at, 'utf8') === s;
  if (check) { if (!same) { old++; console.log('not up to date: ' + f); } } else if (!same) { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, s); console.log('written: ' + f + ' ' + Math.round(Buffer.byteLength(s) / 1024) + ' KB'); }
}
if (check) { console.log(old ? old + ' to write: node tools/write.cjs' : 'all pages are up to date'); process.exit(old ? 1 : 0); }

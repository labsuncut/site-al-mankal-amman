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
runInNewContext(read('assets/js/content.js') + '\n' + read('assets/js/menu-data.js') + '\n;Object.assign(this, { TEXT, BUSINESS, HOURS, REVIEWS, RATED, DISH_PHOTOS, LAID, REELS, WATCH, ENQUIRY, MENU });', box);
const { TEXT, BUSINESS, HOURS, REVIEWS, RATED, DISH_PHOTOS, LAID, REELS, WATCH, MENU } = box;
const SITE = 'https://al-mankal-amman.pages.dev';
const AT = '/';                                          // where the home page stands
const V = { css: 5, js: 6, first: 5, fire: 1, carte: 5, cartejs: 5 };   // raised with every change of round.css, round.js, round-first.js, fire.js, carte.css, carte.js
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

// The sentences of the house are not set as paragraphs: small words lead to the large ones. s: small, b: large, l: a line of a list, d: the name of a dish.
// Together the pieces are the sentence in content.js, word for word; the tool stops when they are not.
const SET = {
  story_1: { en: [['s', 'In 1985, in the heart of Amman, Jordan,'], ['b', 'Rasem Khuffash'], ['s', 'founded Al Mankal on Gardens Street with a simple vision:'], ['l', 'to serve authentic food,'], ['l', 'maintain consistent quality,'], ['l', 'and create an experience worth coming back for.']],
    ar: [['s', 'في عام ١٩٨٥، ومن قلب العاصمة الأردنية عمّان، وتحديداً في شارع الجاردنز، أسّس'], ['b', 'راسم الخفش'], ['s', 'مطعم المنقل، انطلاقاً من فكرة بسيطة:'], ['l', 'تقديم طعام بطعم أصيل،'], ['l', 'وجودة ثابتة،'], ['l', 'وتجربة تستحق العودة إليها.']] },
  story_2: { en: [['s', 'The journey began with our'], ['b', 'signature skinless chicken tikka,'], ['s', 'grilled over charcoal and prepared with our distinctive marinade, alongside timeless favourites such as'], ['d', 'biryani,', 'biryani-rice'], ['d', 'curry,', 'chicken-curry'], ['d', 'and poori bread.', 'puri-bread']],
    ar: [['s', 'بدأت الحكاية مع'], ['b', 'دجاج التشكن تكا'], ['s', 'المشوي على الفحم، بتتبيلته المميزة وطريقة تحضيره الخاصة، إلى جانب مجموعة من الأطباق التي أصبحت جزءاً من هوية المنقل،'], ['d', 'من البرياني', 'biryani-rice'], ['d', 'والكاري', 'chicken-curry'], ['d', 'إلى خبز البوري.', 'puri-bread']] },
  story_3: { en: [['s', 'Over the years, Al Mankal became more than a dining destination. It became part of'], ['b', 'family traditions, shared memories, and a taste passed down from one generation to the next.']],
    ar: [['s', 'ومع مرور السنوات، لم يعد المنقل مجرد مكان لتناول الطعام،'], ['b', 'بل أصبح جزءاً من ذكريات العائلات الأردنية، ووجهة يتناقلها جيل بعد جيل.']] },
  story_4: { en: [['s', 'Today, more than four decades later,'], ['b', 'we carry forward the identity, flavours, and values that started it all.']],
    ar: [['s', 'اليوم، وبعد أكثر من أربعة عقود،'], ['b', 'نواصل رحلتنا محافظين على هويتنا، ونكهتنا، والمبادئ التي بدأت معها الحكاية.']] },
  mn_text: { en: [['s', 'Discover the signature dishes that have defined Al Mankal for generations. From our'], ['l', 'charcoal-grilled chicken tikka'], ['l', 'to aromatic biryani,'], ['l', 'rich curries'], ['l', 'and freshly prepared sides.']],
    ar: [['s', 'اكتشفوا الأطباق التي صنعت هوية المنقل عبر الأجيال،'], ['l', 'من دجاج التشكن تكا المشوي على الفحم'], ['l', 'إلى البرياني الغني بالنكهات،'], ['l', 'وأطباق الكاري'], ['l', 'والمقبلات.']] },
  fr_1: { en: [['s', 'Since 1985, Al Mankal has built its reputation on'], ['l', 'authentic flavours,'], ['l', 'operational experience,'], ['l', 'and a strong connection with its customers.']],
    ar: [['s', 'منذ عام ١٩٨٥، استطاع المنقل بناء مكانته من خلال'], ['l', 'نكهته الأصيلة،'], ['l', 'وخبرته التشغيلية الممتدة لعقود،'], ['l', 'وعلاقته الراسخة مع زبائنه.']] },
  fr_2: { en: [['s', 'Today, we are looking'], ['b', 'beyond borders,'], ['s', 'bringing our distinctive dining concept to new communities and markets through strategic franchise partnerships.']],
    ar: [['s', 'واليوم، نتطلع إلى'], ['b', 'ما وراء الحدود،'], ['s', 'لننقل تجربتنا المميزة إلى مجتمعات وأسواق جديدة من خلال شراكات استراتيجية في مجال الامتياز التجاري.']] },
  fr_3: { en: [['s', 'We are seeking'], ['b', 'ambitious partners'], ['s', 'who share our commitment to quality, consistency, and long-term growth.']],
    ar: [['s', 'نسعى للتعاون مع'], ['b', 'شركاء طموحين'], ['s', 'يشاركوننا التزامنا بالجودة، وثبات المعايير، والرؤية طويلة الأمد للنمو.']] },
  fr_4: { en: [['s', 'Our franchise vision is built around'], ['l', 'a distinctive product,'], ['l', 'an established brand identity,'], ['l', 'decades of restaurant experience,'], ['l', 'and a commitment to supporting sustainable expansion.']],
    ar: [['s', 'تستند رؤيتنا للتوسع إلى'], ['l', 'منتج مميز،'], ['l', 'وهوية تجارية راسخة،'], ['l', 'وخبرة متراكمة في قطاع المطاعم،'], ['l', 'والتزام بالنمو المستدام.']] }
};

// The two pictures of the streets (assets/img/r/amman, aqaba): west, south, east and north of each, and its size in metres.
const TOWN = { amman: { w: 35.795, s: 31.852, e: 36.015, n: 32.065, mw: 20778, mh: 23611, x: 9650, y: 12150, all: 19050 }, aqaba: { w: 34.9637, s: 29.4909, e: 35.0437, n: 29.5709, mw: 7749, mh: 8868, x: 3874, y: 4434, all: 7400 } };
const town = (b) => (b.key === 'aqaba' ? 'aqaba' : 'amman'), metres = (b) => { const t = TOWN[town(b)]; return [(b.at[1] - t.w) / (t.e - t.w) * t.mw, (t.n - b.at[0]) / (t.n - t.s) * t.mh]; };
// The four dishes the house is known for: number on the menu, cut-out picture, the line of its name in content.js.
const FOUR = [[23359335, 'chicken-2pc', 1], [23359360, 'biryani-rice', 2], [34818923, 'chicken-curry', 3], [23359364, 'puri-bread', 4]];
const CUT = Object.fromEntries(FOUR.map(([id, cut]) => [cut, id]));
// The printed card: four pages, the dish in the red head of each, and its two columns; a number after a section: only so many of its dishes.
const CARD = [{ plate: ['whole-chicken', 559], cols: [[['meals', 0, 9]], [['meals', 9], ['diet-meal'], ['jm3at-offer']]] }, { plate: ['butter-chicken', 579], cols: [[['chicken']], [['sandwiches']]], heads: 1 }, { plate: ['fattoush', 597], cols: [[['cold-appetizers']], [['hot-appetizers']]], heads: 1 }, { plate: ['smoked-garlic', 630], cols: [[['drinks']], [['sauces']]], heads: 1 }];
const SHOT = { gardens: 'gardens', sweifieh: 'sweifieh' };                            // the branches with a photograph of their own front
const TOUR = { gardens: 'reel-8', sweifieh: 'reel-4' };                              // the branches that have a film of their own

function page(l, up, kind = 'home') {     // up: the way to the site's root from the page; kind: home, menu, lost (the page for an address that does not exist)
  const T = TEXT[l], ar = l === 'ar', t = (k) => { if (T[k] === undefined) throw new Error(`no words for ${k} in ${l}`); return esc(T[k]).replace(/079 333 5500/g, '079\u00A0333\u00A05500'); };   // the number never breaks over two lines
  const a = `${up}assets/`, img = `${a}img/`;
  const icon = (d, box = 24) => `<svg viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    call: icon('<path d="M6.2 3.8h3l1.6 4.1-2 1.5a12 12 0 0 0 5.8 5.8l1.5-2 4.1 1.6v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.2 6a2 2 0 0 1 2-2.2z"/>'),
    list: icon('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    home: icon('<path d="M4 11.2 12 4.5l8 6.7M6.2 9.8v9.4h11.6V9.8"/>'),
    dish: icon('<path d="M3.6 15.4a8.4 8.4 0 0 1 16.8 0zM2.6 18.6h18.8M12 7V5.2"/>'),
    pin: icon('<path d="M12 20.8s-6.8-6-6.8-11.1a6.8 6.8 0 0 1 13.6 0c0 5.1-6.8 11.1-6.8 11.1z"/><circle cx="12" cy="9.8" r="2.3"/>'),
    chilli: '<svg class="i-chilli" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.6 6.2c3.3-.3 5.4 1.9 5.2 5-.3 4.9-6.7 9.3-15.6 9.2-.7 0-.8-.9-.1-1.1 5.3-1.4 7.3-4.3 7.8-8.3.3-2.7 1-4.6 2.7-4.8z"/><path d="M15.3 6.5c-.3-1.7.4-2.9 1.9-3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
    back: icon(ar ? '<path d="M9.5 5.5 16 12l-6.5 6.5"/>' : '<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
    find: icon('<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.6 4.6"/>'),
    on: icon(ar ? '<path d="M14.5 5.5 8 12l6.5 6.5"/>' : '<path d="M9.5 5.5 16 12l-6.5 6.5"/>'),
    pause: '<svg class="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 6.5h2.6v11H8zM13.4 6.5H16v11h-2.6z"/></svg>',
    play: '<svg class="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.2 5.2v13.6L19 12z"/></svg>'
  };
  const pic = (name, sizes, w, h, more = '', dir = 'r') => {     // [widths], what it takes on the page, its shape
    const [n, ws] = name, set = (e) => ws.map((x) => `${img}${dir}/${n}-${x}.${e} ${x}w`).join(', ');
    return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="${img}${dir}/${n}-${ws[0]}.webp" srcset="${set('webp')}" sizes="${sizes}" alt="" width="${w}" height="${h}"${more}></picture>`;
  };
  const set = (k, more = {}) => {     // a sentence in lines of its own
    const p = SET[k][l], flat = TEXT[l][k]; if (p.map((x) => x[1]).join(' ') !== flat) throw new Error(`${k} (${l}): the pieces are not the sentence`);
    return p.map(([c, s, d]) => (c === 'b' ? `<b class="t">${esc(s)}</b>` : c === 'd' ? more.dish(s, d) : `<span${c === 'l' ? ' class="li"' : ''}>${esc(s)}</span>`)).join(' ');
  };
  const plate = (cut, rim = 36, c = '') => `<span class="plate${c}"><img class="rim" src="${img}r/rim-${rim}.svg" alt="" width="500" height="500" loading="lazy" draggable="false"><img class="food" src="${img}s/cut-${cut}.webp" alt="" width="920" height="700" loading="lazy" draggable="false"></span>`;
  const fill = (k, v) => Object.entries(v).reduce((s, [a, b]) => s.replace('{' + a + '}', esc(b)), t(k));
  const clock = (m) => { m %= 1440; const h = Math.floor(m / 60), n = m % 60; return `${h % 12 || 12}${n ? ':' + String(n).padStart(2, '0') : ''}\u00A0${T[h < 12 ? 'am' : 'pm']}`; };
  const price = (n) => `<bdi>${n.toFixed(2)}</bdi> ${t('jd')}`;
  const lines = (k) => t(k).split(/\||(?<=\.)\s/).map((s) => `<span class="ln">${s.trim()}</span>`).join(' ');

  // ---- the frame: the sign over the shop with the six names, the logo that hangs in its middle, the number, the language; the bar at the foot of a phone
  const home = kind === 'home' ? '' : kind === 'menu' ? './' : AT + (ar ? 'ar/' : '');
  const NAV = [['nav_home', '#cover'], ['nav_story', '#story'], ['nav_locations', '#branches'], ['nav_menu', '#menu'], ['nav_contact', '#contact'], ['nav_franchise', '#franchise']];
  const other = kind === 'lost' ? AT + (ar ? '' : 'ar/') : (ar ? '../' : 'ar/') + (kind === 'menu' ? 'menu' : '');
  const names = (from, to, c = '') => NAV.slice(from, to).map(([k, h]) => `<a${c} href="${kind === 'menu' && k === 'nav_menu' ? 'menu' : home + h}"${kind === 'menu' && k === 'nav_menu' ? ' aria-current="page"' : ''}>${t(k)}</a>`).join('');
  const lang = (c = '') => `<a class="lang${c}" href="${other}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}" data-lang>${t('lang_btn')}</a>`;
  const coin = `<img src="${img}s/logo-380.webp" alt="" width="380" height="380">`;
  const number = (c = 'num') => `<a class="${c}" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}">${ICON.call}<bdi>${BUSINESS.phoneDisplay}</bdi></a>`;
  const top = `<header class="top" id="top">
  <div class="row">
    <button class="b-list" type="button" data-sheet aria-haspopup="dialog" aria-label="${t('nav_open')}">${ICON.list}</button>
    ${number()}
    <nav class="side" aria-label="${t('chapters')}">${names(0, 3)}</nav>
    <a class="crest" href="${home}#cover" aria-label="${t('ig_name')}"><span class="coin">${coin}${coin}</span></a>
    <nav class="side two" aria-label="${t('chapters')} 2">${names(3, 6)}</nav>
    ${lang()}
  </div>
  <span class="lamps" aria-hidden="true"><i></i><i></i><i></i></span>
</header>`;
  const bar = `<nav class="bar" id="bar" aria-label="${t('bar_aria')}">
  ${kind === 'menu' ? `<a href="${home}#cover">${ICON.home}<span>${t('nav_home')}</span></a>` : `<a href="${home}#menu">${ICON.dish}<span>${t('bar_menu')}</span></a>`}
  <a href="${home}#branches">${ICON.pin}<span>${t('bar_locations')}</span></a>
  <a class="b-call" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}">${ICON.call}<span>${t('bar_call')}</span></a>
</nav>`;
  const sheet = `<dialog class="sheet" id="sheet" aria-label="${t('chapters')}">
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
  <nav>${names(0, 6, ' class="t"')}</nav>
  <p class="more">${number()}${lang(' in')}</p>
  <i class="band" aria-hidden="true"></i>
</dialog>`;

  if (kind !== 'home') return kind === 'menu' ? carte() : lost();

  const all = Object.fromEntries(MENU.flatMap((s) => s.items.map((i) => [i.id, i]))), menu = 'menu';
  const art = (name, ws, sizes, w, h, alt, dir = 'h', more = ' loading="lazy"') => pic([name, ws], sizes, w, h, more, dir).replace('alt=""', `alt="${alt}"`);

  // ---- 1. the opening: the film of the grill as wide as the screen; with the page it closes into the 9 of 1985 (the ٥ of ١٩٨٥), which is one of Al Mankal's own plates
  const [first, second] = T.hero_lines.split('|'), year = ar ? '١٩٨٥' : '1985', hot = `${img}r/open-480.webp`;
  const nine = ar
    ? `<span class="nine">٥<svg viewBox="0 0 116 116" aria-hidden="true"><clipPath id="hole"><circle cx="58" cy="58" r="43"/></clipPath><image class="still" href="${hot}" x="12" y="12" width="92" height="92" clip-path="url(#hole)"/><g class="roll"><image class="wheel" href="${img}r/rim-20.svg" width="116" height="116"/></g></svg></span>`
    : `<span class="nine">9<svg viewBox="0 0 116 155" aria-hidden="true"><path d="M115 60C118 104 97 141 50 155L37 128C64 117 78 102 82 74z" fill="#F5C518"/><clipPath id="hole"><circle cx="58" cy="58" r="43"/></clipPath><image class="still" href="${hot}" x="12" y="12" width="92" height="92" clip-path="url(#hole)"/><g class="roll"><image class="wheel" href="${img}r/rim-20.svg" width="116" height="116"/></g></svg></span>`;
  const since2 = ar ? esc(second).replace(year, `<bdi class="yr" dir="ltr">١٩٨${nine}</bdi>`) : esc(second).replace('1985.', `<span class="yr">1${nine}85.</span>`);
  const tall = (n, e) => [540, 810, 1080].map((w) => `${img}r/${n}-${w}.${e} ${w}w`).join(', '), wides = (n, e) => [1280, 1920].map((w) => `${img}r/${n}-${w}.${e} ${w}w`).join(', ');
  const cover = `<section class="open" id="cover" aria-labelledby="h-cover">
  <div class="box"><div class="film" aria-hidden="true"><div class="lens"><div class="pic"><picture><source media="(max-aspect-ratio: 1/1)" type="image/avif" srcset="${tall('grill-tall', 'avif')}" sizes="130vw" width="1080" height="900"><source media="(max-aspect-ratio: 1/1)" srcset="${tall('grill-tall', 'webp')}" sizes="130vw" width="1080" height="900"><source type="image/avif" srcset="${wides('grill', 'avif')}" sizes="100vw"><img src="${img}r/grill-1280.webp" srcset="${wides('grill', 'webp')}" sizes="100vw" alt="" width="1920" height="1080" fetchpriority="high"></picture><video muted playsinline loop preload="none" width="1920" height="1080"></video></div></div></div></div>
  <i class="band" aria-hidden="true"></i>
  <div class="first">
    <button class="b-film hold" type="button" aria-pressed="false" data-on="${t('film_pause')}" data-off="${t('film_play')}" aria-label="${t('film_pause')}" hidden>${ICON.pause}${ICON.play}</button>
    <h1 class="t" id="h-cover"><span>${esc(first)}</span> <span>${since2}</span></h1>
    <p class="lead">${t('lead')}</p>
    <p class="two"><a class="btn" href="${menu}">${t('explore_menu')}</a><a class="btn line" href="#branches">${t('find_branch')}</a></p>
  </div>
</section>`;

  // ---- 2. the story: a long grill of coals runs down the page. A match lights it at 1985, and the fire comes along to today
  const since = REVIEWS[0];
  const dish = (s, cut) => `<a href="${menu}#d-${CUT[cut]}">${plate(cut, 20)}<b class="t">${esc(s)}</b></a>`;
  const st2 = set('story_2', { dish }), cutAt = st2.indexOf('<a '), view = (e) => [1280, 1920, 2560].map((w) => `${img}r/table-wide-${w}.${e} ${w}w`).join(', '), viewt = (e) => [720, 1080].map((w) => `${img}r/table-tall-${w}.${e} ${w}w`).join(', ');
  const tale = `<section class="story" id="story" aria-labelledby="h-story">
  <div class="intro">
    <p class="read">${t('lead_2')}</p>
    <h2 class="t big" id="h-story"><span class="ln n">${t('story_title')}</span> ${lines('story_line')}</h2>
  </div>
  <div class="years">
    <div class="grill" aria-hidden="true"><i class="cold"></i><i class="hot"><i class="in"><i></i><i class="glow"></i><i class="glow"></i></i></i><i class="front"><i class="in"><i></i><i class="glow"></i><i class="glow"></i></i></i></div>
    <canvas class="lick" aria-hidden="true" width="1" height="1"></canvas>
    <span class="match" aria-hidden="true"><img src="${img}coal/match.webp" alt="" width="1530" height="65"><canvas width="1" height="1"></canvas></span>

    <div class="st s85">
      <div class="one">
        <b class="year t" aria-hidden="true">${t('y1985')}</b>
        <p class="where">${t('st_where')}</p>
        <p class="said">${set('story_1')}</p>
      </div>
      <figure class="two">
        <span class="pic">${art('gardens', [320, 480, 720], '(min-width: 900px) 42vw, 76vw', 720, 518, t('pic_gardens'))}</span>
        <figcaption class="cap"><span>${t('st_gardens')}</span><a class="go" href="#br-gardens">${t('st_branch')}</a></figcaption>
      </figure>
    </div>

    <div class="st s-food">
      <div class="one">${plate('chicken-2pc', 36, ' food1')}</div>
      <div class="two">
        <p class="said">${st2.slice(0, cutAt).trim()} <span class="three">${st2.slice(cutAt)}</span></p>
      </div>
    </div>

    <div class="st s-guest">
      <figure class="one slip">
        <blockquote lang="${since.lang}" dir="ltr"><p>${esc(since.text)}</p></blockquote>
        <figcaption><bdi><b>${esc(since.name)}</b></bdi> <bdi>${esc(since.source)}</bdi> · ${t('br_' + since.branch)}</figcaption>
      </figure>
      <div class="two song1">
        <button class="tape" type="button" data-film="wal-shu-zaman" data-name="${t('song')}" data-tube="https://www.youtube.com/watch?v=88X_bWXsLzg" data-link="${t('soc_youtube')}" data-poster="${img}h/film-1120.webp" aria-label="${t('reel_go')}: ${t('song')}">
          <span class="pane" aria-hidden="true">${art('tape', [480, 720, 947], '(min-width: 900px) 42vw, 76vw', 947, 540, '')}<i class="play">${ICON.play}</i></span>
          <b class="t" aria-hidden="true">${t('song')}</b><span class="about" aria-hidden="true">${t('reel_text')}</span>
        </button>
        <p class="hid">${t('reel_desc')}</p>
      </div>
    </div>

    <div class="family">
      <i class="band" aria-hidden="true"></i>
      <div class="view"><picture><source media="(max-aspect-ratio: 4/5)" type="image/avif" srcset="${viewt('avif')}" sizes="100vw" width="1080" height="1742"><source media="(max-aspect-ratio: 4/5)" srcset="${viewt('webp')}" sizes="100vw" width="1080" height="1742"><source type="image/avif" srcset="${view('avif')}" sizes="100vw"><img src="${img}r/table-wide-1280.webp" srcset="${view('webp')}" sizes="100vw" alt="${t('pic_table')}" width="1920" height="1200" loading="lazy"></picture></div>
      <i class="band" aria-hidden="true"></i>
      <p class="said">${set('story_3')}</p>
    </div>

    <div class="st now">
      <p class="one said">${set('story_4')}</p>
      <div class="two">
        <dl class="facts">${[1, 2, 3].map((n) => `<div><dt>${t(`fact_${n}_k`)}</dt><dd class="t">${t('fact_' + n)}</dd></div>`).join('')}</dl>
      </div>
    </div>
    <div class="end"><div class="in"><p class="t">${lines('story_end')}</p><a class="go" href="#franchise">${t('nav_franchise')}</a></div></div>
  </div>
</section>`;

  // ---- 3. the signature: the whole plate from the edge of the screen, and the three points beside it
  const sig = `<section class="sig" id="charcoal" aria-labelledby="h-sig">
  <i class="band" aria-hidden="true"></i>
  <div class="dish1" aria-hidden="true"><div class="turn"><span class="photo">${pic(['plate', [720, 1080, 1440]], '(min-width: 900px) 50vw, 100vw', 1080, 1080, ' loading="lazy" draggable="false"')}</span><img class="rim" src="${img}r/rim-36.svg" alt="" width="500" height="500" loading="lazy" draggable="false"></div></div>
  <div class="pts">
    <h2 class="t big" id="h-sig">${t('sig_title')}</h2>
    <ul>${[1, 2, 3].map((n) => `<li><h3 class="t">${t('sig_' + n)}</h3><p>${t('sig_' + n + '_p')}</p></li>`).join('')}</ul>
    <p><a class="btn" href="${menu}#d-${FOUR[0][0]}">${t('four_1')}</a></p>
  </div>
</section>`;
  // the reels: a strip of films that goes along by itself; a press opens one with its sound
  const reels = WATCH.map((f) => REELS.find((x) => x.file === f)).concat(REELS.filter((x) => !WATCH.includes(x.file)));
  const hold = (on, off) => `<button type="button" class="hold" aria-pressed="false" data-on="${t(on)}" data-off="${t(off)}" aria-label="${t(on)}" hidden>${ICON.pause}${ICON.play}</button>`;
  const watch = `<section class="reels" id="watch" aria-labelledby="h-watch">
  <div class="hd"><h2 class="t" id="h-watch">${t('reels_title')}</h2>${hold('watch_pause', 'watch_play')}</div>
  <div class="strip" data-strip="reels"><ul aria-label="${t('watch_aria')}">${reels.map((x) => `<li><button type="button" data-film="${x.file}" data-code="${x.code}" data-name="${esc(x[l])}" aria-label="${t('watch_film').replace('{n}', esc(x[l]))}"><img src="${img}s/${x.file}.webp" alt="" width="540" height="960" loading="lazy" draggable="false"><span class="nm" aria-hidden="true">${esc(x[l])}</span></button></li>`).join('')}</ul></div>
</section>`;

  // ---- 4. the menu: the restaurant's printed card with its four tabs, and beside it the four dishes the house is known for, each on its plate
  const sec = (k) => MENU.find((s) => s.key === k);
  const rowOf = (i) => { const w = i[l].split(' '), last = w.pop(); return `<li><a class="ro" href="${menu}#d-${i.id}"><span class="nm">${esc(w.join(' '))}${w.length ? ' ' : ''}<span class="nb">${esc(last)}</span></span><b>${i.price.toFixed(2)}</b></a></li>`; };
  const card = `<div class="card" id="card">
      <div class="tabs" role="group" aria-label="${t('mn_pages')}"><i class="on" aria-hidden="true"></i>${CARD.map((p, n) => `<button type="button" data-n="${n}"${n ? '' : ' aria-current="true"'} aria-controls="pg-${n + 1}">${t('mn_tab_' + (n + 1))}</button>`).join('')}</div>
      <div class="pages">${CARD.map((p, n) => `<section class="pg${n ? '' : ' on'}" id="pg-${n + 1}" aria-labelledby="pt-${n + 1}">
        <header><h3 class="t" id="pt-${n + 1}">${p.heads ? t('mn_page_' + (n + 1)) : `<a href="${menu}#${p.cols[0][0][0]}">${t('mn_page_' + (n + 1))}</a>`}</h3><img src="${img}s/plate-${p.plate[0]}.webp" alt="" width="620" height="${p.plate[1]}" loading="lazy" draggable="false"></header>
        <div class="cols">${p.cols.map((c) => `<div>${p.heads ? `<h4 class="t"><a href="${menu}#${c[0][0]}">${esc(sec(c[0][0])[l])}</a></h4>` : ''}<ul>${c.flatMap(([k, a, b]) => sec(k).items.slice(a || 0, b)).map(rowOf).join('')}</ul></div>`).join('')}</div>
      </section>`).join('\n      ')}</div>
      <p class="ft">${t('mn_note')}</p>
    </div>`;
  const four = FOUR.map(([id, cut, n]) => ({ id, cut, n, price: all[id].price }));
  const food = `<section class="menu" id="menu" aria-labelledby="h-menu">
  <i class="teeth" aria-hidden="true"></i>
  <div class="mtop">
    <h2 class="t big" id="h-menu">${lines('mn_line')}</h2>
    <div class="by"><p class="said">${set('mn_text')}</p><p><a class="btn red" href="${menu}">${t('whole_menu')}</a></p></div>
  </div>
  <div class="mtwo">
    ${card}
    <div class="four" id="four" role="group" aria-label="${t('plates_title')}">
      <ul class="plates">${four.map((d, i) => `<li${i ? '' : ' class="on"'} data-n="${i}"><a href="${menu}#d-${d.id}" draggable="false">${plate(d.cut, 36)}<span class="tx"><b class="t">${t('four_' + d.n)}</b><span>${t(`four_${d.n}_p`)}</span><strong class="t">${price(d.price)}</strong></span></a></li>`).join('')}</ul>
      <p class="pick" aria-label="${t('plates_title')}">${four.map((d, i) => `<button type="button" data-n="${i}" aria-pressed="${!i}">${t('four_' + d.n)}</button>`).join('')}</p>
    </div>
  </div>
</section>`;

  // ---- 5. the branches: a map of the town by night, the nine names, and under (or beside) the chosen name everything one needs to get there
  const share = (n) => (n * 100).toFixed(3) + '%';
  const pin = (b) => { const c = TOWN[town(b)], [x, y] = metres(b); return `<button type="button" class="pin" tabindex="-1" data-pin="${b.key}" style="left:${share(x / c.mw)};top:${share(y / c.mh)}"><i></i></button>`; };
  const branch = (b) => {
    const name = t('br_' + b.key), h = HOURS[b.key] && HOURS[b.key][0], film = TOUR[b.key], shot = SHOT[b.key];
    const times = h ? fill('open_daily', { a: clock(h[0]), b: clock(h[1]) }).split(' · ')[1] : t('hours_call');
    return `<li class="br${b.first ? ' on' : ''}" id="br-${b.key}" data-br="${b.key}" data-at="${b.at.join()}">
      <h3><a class="t" href="#br-${b.key}">${name}</a><span class="far" hidden></span></h3>
      <div class="det"><div class="in">
        ${shot ? `<span class="shot">${art(shot, [320, 480, 720], '(min-width: 900px) 380px, 92vw', 720, 518, t('pic_' + shot))}</span>` : `<span class="board" aria-hidden="true"><b class="t">${name}</b><i class="lamps"><i></i><i></i><i></i></i></span>`}
        <div class="w">
        <p class="t at" aria-hidden="true">${name}</p>
        <p class="wh">${b.first ? `<b>${t('br_first')}</b>` : ''}<span>${t('br_' + b.key + '_addr')}</span></p>
        <p class="hr"${h ? ` data-hours="${h.join()}" data-open="${t('open_daily').split(' · ')[0]}" data-shut="${t('closed_daily').split(' · ')[0]}"` : ''}>${times}</p>
        <p class="do"><a class="btn" href="${esc(b.dir)}" target="_blank" rel="noopener" aria-label="${t('br_dir')}: ${name}">${t('br_dir')}</a><a class="btn red" href="tel:${BUSINESS.phone}" aria-label="${t('br_call')}. ${fill('call_b', { name: T['br_' + b.key] })}">${t('br_call')}</a>${film ? `<button class="go" type="button" data-film="${film}" data-name="${t('tour_' + b.key + '_a')}" aria-label="${t('tour_chip')}: ${name}">${t('tour_chip')}</button>` : ''}</p>
        </div>
      </div></div>
    </li>`;
  };
  const amman = BUSINESS.branches.filter((b) => town(b) === 'amman'), aqaba = BUSINESS.branches.find((b) => town(b) === 'aqaba');
  const places = `<section class="places" id="branches" aria-labelledby="h-loc">
  <div class="loc">
    <h2 class="t big" id="h-loc">${lines('loc_line')}</h2>
    <div class="by"><p class="read">${t('loc_text')}</p>
    <div class="near" hidden data-busy="${t('near_busy')}" data-done="${t('near_done')}" data-no="${t('near_no')}" data-rough="${t('near_rough')}" data-far="${t('near_far')}" data-back="${t('near_reset')}"><button class="btn line" type="button">${t('near')}</button><p role="status"></p></div></div>
  </div>
  <div class="finder">
    <div class="map" aria-hidden="true">
      <div class="city" data-town="amman" style="--r:${(TOWN.amman.mh / TOWN.amman.mw).toFixed(4)}">${pic(['amman', [2400, 3600]], '(min-width: 900px) 1500px, 900px', 2400, 2727, ' loading="lazy" draggable="false"')}${amman.map(pin).join('')}<i class="me" hidden></i></div>
      <div class="city" data-town="aqaba" style="--r:${(TOWN.aqaba.mh / TOWN.aqaba.mw).toFixed(4)}">${pic(['aqaba', [1500]], '(min-width: 900px) 900px, 700px', 1500, 1717, ' loading="lazy" draggable="false"')}${pin(aqaba)}</div>
    </div>
    <p class="l-name" id="l-br">${t('loc_title')}</p>
    <ol class="list" aria-labelledby="l-br">
    ${BUSINESS.branches.map(branch).join('\n    ')}
    </ol>
    <a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" lang="en" dir="ltr">© OpenStreetMap contributors</a>
  </div>
</section>`;

  // ---- what guests wrote, on slips from the till that go along by themselves
  const digits = (n) => (ar ? n.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫').replace(',', '٬') : n);
  const voices = REVIEWS.slice(1);
  const guests = `<section class="guests" id="guests" aria-labelledby="h-says">
  <figure class="pic">${art('games', [480, 800, 1200, 1600], '(min-width: 900px) 34vw, 100vw', 1600, 2158, t('pic_games'))}</figure>
  <div class="hd"><h2 class="t" id="h-says">${t('says_title')}</h2>${hold('says_pause', 'says_play')}</div>
  <div class="strip" data-strip="says" tabindex="0" role="group" aria-labelledby="h-says"><ul aria-label="${t('says_aria')}">${voices.map((v) => `<li><figure class="slip"><blockquote lang="${v.lang}" dir="ltr"><p>${esc(v.text)}</p></blockquote><figcaption><bdi><b>${esc(v.name)}</b></bdi> <bdi>${esc(v.source)}</bdi> · ${t('br_' + v.branch)}</figcaption></figure></li>`).join('')}</ul></div>
  <ul class="rated">${RATED.branches.map((r) => `<li><b class="t">${digits(r.stars.toFixed(1))}</b><span>${t('br_' + r.key)}<small>${fill('says_rated', { n: digits(r.about.toLocaleString('en-US')) })}</small></span></li>`).join('')}</ul>
</section>`;

  // ---- 6. contact: the old dial telephone on the table, and the number on the order slip beside it
  const ring = (n, e) => [1280, 1920, 2560].map((w) => `${img}r/${n}-${w}.${e} ${w}w`).join(', '), ringt = (e) => [720, 1080].map((w) => `${img}r/dial-tall-${w}.${e} ${w}w`).join(', ');
  const contact = `<section class="contact" id="contact" aria-labelledby="h-ct">
  <div class="phone"><picture><source media="(max-width: 899.9px)" type="image/avif" srcset="${ringt('avif')}" sizes="100vw" width="1080" height="1742"><source media="(max-width: 899.9px)" srcset="${ringt('webp')}" sizes="100vw" width="1080" height="1742"><source type="image/avif" srcset="${ring('dial-wide', 'avif')}" sizes="100vw"><img src="${img}r/dial-wide-1280.webp" srcset="${ring('dial-wide', 'webp')}" sizes="100vw" alt="${t('pic_dial')}" width="1920" height="1281" loading="lazy"></picture></div>
  <div class="order">
    <p class="what">${t('ct_title')}</p>
    <h2 class="t" id="h-ct">${t('ct_line')}</h2>
    <p class="for">${t('ct_for')}</p>
    <a class="no t" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay}</bdi></a>
    <p class="do"><a class="btn red" href="tel:${BUSINESS.phone}">${ICON.call}${t('call')}</a><button class="go copy" type="button" data-copy="${BUSINESS.phoneDisplay}" data-done="${t('ct_copied')}" hidden>${t('ct_copy')}</button></p>
  </div>
</section>`;

  // ---- 7. the franchise: an invitation, and the inquiry as a page of its own. A plate rolls along the gold border and on beyond the edge of the page; every reason is a coal that catches fire
  const HALF = ['company', 'place', 'email', 'phone'];   // beside each other on a laptop
  const field = (k, type, more = '', must = true, area = false) => `<p class="f${HALF.includes(k) ? ' h' : ''}"><label for="q-${k}">${t('fq_' + k)}${must ? '' : ` <small>(${t('fq_opt')})</small>`}</label>${area ? `<textarea id="q-${k}" name="${k}" rows="3"${more}></textarea>` : `<input id="q-${k}" name="${k}" type="${type}" enterkeyhint="${k === 'budget' ? 'done' : 'next'}"${must ? ` required data-say="${t('fq_e_' + k)}"` : ''}${more}>`}${must ? `<span class="e" id="e-${k}" hidden></span>` : ''}</p>`;
  const why = [1, 2, 3, 4, 5, 6].filter((n) => T['why_' + n]);     // every reason that has its words in content.js
  const round = ['dish', 'mark', 'grill', 'town'];     // what the vision is built around, each in a round picture: the dish, the mark on the bag, the grill, the branches by night
  const vision = set('fr_4') && SET.fr_4[l];
  const franchise = `<section class="franchise" id="franchise" aria-labelledby="h-fr">
  <i class="band" aria-hidden="true"></i>
  <div class="ftop"><h2 class="t big" id="h-fr">${lines('fr_line')}</h2></div>
  <div class="ftwo">
    <div class="tell1"><p class="said">${set('fr_1')}</p></div>
    <figure class="pic">${art('serve', [640, 960, 1280, 1920], '(min-width: 900px) 54vw, 100vw', 1920, 1281, t('pic_serve'))}</figure>
  </div>
  <div class="onward" aria-hidden="true">${plate('chicken-2pc', 20)}<i class="band"></i></div>
  <div class="fsay"><p class="said">${set('fr_2')}</p><p class="said">${set('fr_3')}</p></div>
  <div class="fvis"><p class="read">${esc(vision[0][1])}</p>
    <ul>${vision.slice(1).map(([, s], n) => `<li><span class="med">${pic(['f-' + round[n], [240, 480]], '(min-width: 900px) 17vw, 38vw', 480, 480, ' loading="lazy" draggable="false"')}<img class="rim" src="${img}r/rim-20.svg" alt="" width="500" height="500" loading="lazy" draggable="false"></span><span>${esc(s)}</span></li>`).join(' ')}</ul></div>
  <div class="why"><h3 class="t">${t('why_title')}</h3><ul>${why.map((n) => `<li class="t"><i class="lump" aria-hidden="true"></i><span>${t('why_' + n)}</span></li>`).join('')}</ul></div>
  <div class="last"><p class="t big">${t('fr_end')}</p>
    <p><button class="btn" type="button" data-form hidden>${t('fr_cta')}</button></p>
    <noscript><p>${t('fq_alt')}</p></noscript></div>
</section>`;

  // ---- films open in a round window of their own, with sound
  const show = `<dialog class="show" id="show" data-insta="${t('reel_open')}" data-tube="${esc(BUSINESS.youtube)}">
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
  <video playsinline controls preload="none"></video>
  <p class="cap"><b></b> <a href="#" target="_blank" rel="noopener"></a></p>
</dialog>`;
  const marked = `<span class="plate marked" aria-hidden="true"><img class="rim" src="${img}r/rim-20.svg" alt="" width="500" height="500" loading="lazy" draggable="false"><span class="coin">${coin}${coin}</span></span>`;     // the mark in the middle of one of the house's plates
  const ask = `<dialog class="ask" id="ask" aria-labelledby="h-ask">
  <div class="form-top"><i class="band" aria-hidden="true"></i><button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button></div>
  <form novalidate data-to="${esc(box.ENQUIRY.endpoint)}" data-check="${t('fq_check')}" data-sending="${t('fq_sending')}" data-off="${t('fq_off')}" data-fail="${t('fq_fail')}">
    <div class="form-head">${marked}<h2 class="t" id="h-ask">${t('fq_form_t')}</h2></div>
    <div class="form-paper">
    <div class="wrong" tabindex="-1" hidden></div>
    ${field('name', 'text', ' autocomplete="name"')}
    ${field('company', 'text', ' autocomplete="organization"', false)}
    ${field('place', 'text', ' autocomplete="off"')}
    ${field('email', 'email', ' autocomplete="email" inputmode="email" dir="ltr" autocapitalize="none" spellcheck="false"')}
    ${field('phone', 'tel', ' autocomplete="tel" inputmode="tel" dir="ltr"')}
    ${field('experience', '', '', false, true)}
    ${field('budget', 'text', ` aria-describedby="h-budget"`, false).replace('</p>', `<small id="h-budget">${t('fq_budget_h')}</small></p>`)}
    <p class="trap" aria-hidden="true"><label for="q-website">Website</label><input id="q-website" name="website" type="text" tabindex="-1" autocomplete="off"></p>
    <p><button class="btn red" type="submit">${t('fr_cta')}</button></p>
    <p class="tell" role="status"></p>
    </div>
  </form>
  <div class="done" tabindex="-1" hidden>${marked}<p class="t">${t('fq_done_t')}</p><p>${t('fq_done_p')}</p></div>
</dialog>`;

  return paper(`${cover}
${tale}
${sig}
${watch}
${food}
${places}
${guests}
${contact}
${franchise}`, { rest: `${show}
${ask}`, skip: 'story', image: `
  <link rel="preload" as="image" type="image/avif" media="(max-aspect-ratio: 1/1)" imagesrcset="${tall('grill-tall', 'avif')}" imagesizes="130vw" fetchpriority="high">
  <link rel="preload" as="image" type="image/avif" media="(min-aspect-ratio: 1001/1000)" imagesrcset="${wides('grill', 'avif')}" imagesizes="100vw" fetchpriority="high">` });

  // ---- the menu page, as the house prints it: the sections in a bar that stays, every dish on its dotted line, and its photograph walking along beside it (assets/js/carte.js)
  function carte() {
    const second = ar ? 'en' : 'ar', eye = (c) => `<div class="${c}" aria-hidden="true">${c === 'pics' ? '<div class="frame"><div class="belt"></div></div>' : ''}</div>`;
    // one dish: its name and its price on one dotted line, and under them what is in it. In a section of one dish the title of the section is the dish.
    const item = (s, i, one) => {
      const photo = DISH_PHOTOS[i.id], laid = LAID[i.id], more = [i.label ? i.label[l] : '', i['d' + l] || ''].filter(Boolean).join(' · '), both = [i[second], i.label ? i.label[second] : '', i['d' + second] || '', s.en, s.ar].filter(Boolean).join(' ');
      const w = i[l].split(' '), last = w.pop(), h = one ? 'h2' : 'h3', name = `${esc(w.join(' '))}${w.length ? ' ' : ''}<span class="nb">${esc(last)}${i.spicy ? ICON.chilli + `<span class="hid"> ${t('mn_spicy')}</span>` : ''}</span>`;
      return `<li class="it" id="d-${i.id}"${photo ? ` data-pic="${photo}"` : laid ? ` data-laid="${laid}"` : ''} data-k="${esc(both)}">
        <div class="ro"><${h} class="nm${one ? ' t' : ''}"${one ? ` id="s-${s.key}"` : ''}>${photo ? `<a class="see" href="${img}m/${photo}-960.webp">${name}</a>` : name}</${h}><b>${i.price.toFixed(2)}<span class="hid"> ${t('jd')}</span></b></div>${one ? eye('pic') : ''}${more ? `
        <p class="ds">${esc(more)}</p>` : ''}
      </li>`;
    };
    // three kinds of section: the photographs walk along beside the list; a section of one dish; and the drinks, which have no photographs
    const sec = (s) => {
      const one = s.items.length === 1, kind = one ? 'solo' : s.items.some((i) => DISH_PHOTOS[i.id] || LAID[i.id]) ? 'walk' : 'bare';
      if (one && s.items[0][l] !== s[l]) throw new Error(`${s.key}: a section of one dish carries the name of its dish`);
      return `<section class="sec ${kind}" id="${s.key}" aria-labelledby="s-${s.key}">${one ? '' : `
      <h2 class="t" id="s-${s.key}">${esc(s[l])}</h2>`}${kind === 'walk' ? `
      ${eye('pics')}` : ''}
      <ul>
      ${s.items.map((i) => item(s, i, one)).join('\n      ')}
      </ul>
    </section>`;
    };
    const first = DISH_PHOTOS[MENU[0].items[0].id];
    return paper(`<header class="mhead" id="cover">
  <h1 class="t">${t('mn_title')}</h1>
  <p><span>${t('mn_note')}</span> <span>${ICON.chilli}${t('mn_legend')}</span></p>
  <div class="tray" aria-hidden="true">${['chicken-2pc', 'biryani-rice', 'chicken-curry', 'puri-bread'].map((c) => plate(c, 20).replace(/ loading="lazy"/g, '')).join('')}</div>
</header>
<div class="tabbar" id="tabbar">
  <a class="home" href="${home}" aria-label="${t('nav_home')}"><img src="${img}s/logo-380.webp" alt="" width="380" height="380"></a>
  <form class="find" id="find" role="search" hidden>${ICON.find}
    <input type="search" id="q" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="${t('mn_search')}" aria-label="${t('mn_search')}">
    <p role="status" data-n="${t('mn_found')}" data-few="${t('mn_found_few')}" data-two="${t('mn_found_2')}" data-one="${t('mn_found_1')}"></p>
    <button class="b-clear" type="button" aria-label="${t('mn_clear')}" hidden>${ICON.close}</button>
  </form>
  <nav class="cats" aria-label="${t('rail_aria')}"><ul>${MENU.map((s) => `<li><a class="t" href="#${s.key}">${esc(s[l])}</a></li>`).join('')}</ul></nav>
  <button class="b-find" type="button" aria-label="${t('mn_search')}" hidden>${ICON.find}</button>
  ${number('b-ring')}
</div>
<div class="secs" id="secs">
    <p class="none t" hidden>${t('mn_empty')}</p>
    ${MENU.map(sec).join('\n    ')}
</div>`, { image: `
  <link rel="preload" as="image" type="image/avif" imagesrcset="${img}m/${first}-480.avif 480w, ${img}m/${first}-960.avif 960w" imagesizes="(min-width: 700px) 42vw, 70vw" fetchpriority="high">`, rest: `<dialog class="look" id="look" aria-labelledby="look-n">
  <div class="sheet1">
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
  <p class="of t"></p>
  <div class="lane" role="group" aria-label="${t('dish_photos')}"></div>
  <div class="tx"><div class="ro"><h2 class="nm" id="look-n"></h2><b></b></div><p class="ds"></p></div>
  <p class="turns"><button type="button" data-by="-1" aria-label="${t('prev')}">${ICON.back}</button><button type="button" data-by="1" aria-label="${t('next')}">${ICON.on}</button></p>
  </div>
</dialog>`, skip: 'meals', css: `
  <link rel="stylesheet" href="${a}css/carte.css?v=${V.carte}">`, js: `
  <script src="${a}js/carte.js?v=${V.cartejs}" defer></script>` });
  }

  // ---- an address that does not exist: the 0 of 404 is one of Al Mankal's own plates, and it is empty; the Arabic nought is a dot, and there it is an ember
  function lost() {
    return paper(`<section class="lost" id="cover" aria-labelledby="h-lost">
  <p class="n404 t" aria-hidden="true">${ar ? `٤<span class="dot"><img src="${img}coal/ember.webp" alt="" width="96" height="96"></span>٤` : `4<span class="plate"><img class="rim" src="${img}r/rim-20.svg" alt="" width="500" height="500"></span>4`}</p>
  <h1 class="t big" id="h-lost">${t('nf_title')}</h1>
  <p>${t('nf_text')}</p>
  <p class="links"><a class="go" href="${home}menu">${t('nav_menu')}</a><a class="go" href="${home}#branches">${t('nav_locations')}</a><a class="go" href="${home}#contact">${t('nav_contact')}</a></p>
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
  <meta name="theme-color" content="#F5C518">
  <link rel="icon" href="${img}s/icon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="${img}s/icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="${img}s/icon-180.png">
  <script src="${a}js/round-first.js?v=${V.first}"></script>
  <link rel="preload" href="${a}fonts/${ar ? 'rubik-arabic-var' : 'lilita-one-latin-400'}.woff2" as="font" type="font/woff2" crossorigin>${o.image || ''}
  <link rel="stylesheet" href="${a}css/round.css?v=${V.css}">${o.css || ''}
  <script src="${a}js/round.js?v=${V.js}" defer></script>
  <script src="${a}js/fire.js?v=${V.fire}" defer></script>${o.js || ''}${told()}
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

  // ---- the end of every page: the fire Al Mankal is named after
  function foot() {
    const social = ['instagram', 'facebook', 'youtube'].map((k) => `<a href="${esc(BUSINESS[k])}" target="_blank" rel="noopener">${t('soc_' + k)}</a>`).join('');
    return `<footer class="foot" id="foot">
  <div class="fin">
    <div class="mark"><img src="${img}s/logo-380.webp" srcset="${img}s/logo-380.webp 380w, ${img}s/logo-760.webp 760w" sizes="(min-width: 900px) 220px, 150px" alt="" width="760" height="760" loading="lazy"></div>
    <div class="nm"><p class="t name">${t('brand')}</p><p class="t yr">${t('since')}</p></div>
    <p class="read">${t('ft_line')}</p>
    <nav aria-label="${t('chapters')} 3">${names(0, 6)}</nav>
    <div class="ends"><p class="call">${number()}</p><p class="social">${social}</p></div>
    <p class="fine"><span>${t('ft_since')}</span><span>${t('ft_c')}</span><span lang="en" dir="ltr">${t('ft_made')}</span><span>${t('ft_preview')}</span></p>
  </div>
  <div class="mankal" id="mankal" aria-hidden="true"><img src="${img}coal/mankal-1484.webp" srcset="${img}coal/mankal-1484.webp 1484w, ${img}coal/mankal.webp 2968w" sizes="(min-width: 900px) 100vw, 220vw" alt="" width="2968" height="520" loading="lazy"><canvas width="1" height="1"></canvas></div>
</footer>`;
  }
}

const OUT = { 'index.html': page('en', ''), 'ar/index.html': page('ar', '../'), 'menu.html': page('en', '', 'menu'), 'ar/menu.html': page('ar', '../', 'menu'), '404.html': page('en', '/', 'lost'), 'ar/404.html': page('ar', '/', 'lost') };

const check = process.argv.includes('--check'); let old = 0;
for (const [f, s] of Object.entries(OUT)) {
  const at = join(root, f), same = existsSync(at) && readFileSync(at, 'utf8') === s;
  if (check) { if (!same) { old++; console.log('not up to date: ' + f); } } else if (!same) { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, s); console.log('written: ' + f + ' ' + Math.round(Buffer.byteLength(s) / 1024) + ' KB'); }
}
if (check) { console.log(old ? old + ' to write: node tools/write.cjs' : 'all pages are up to date'); process.exit(old ? 1 : 0); }

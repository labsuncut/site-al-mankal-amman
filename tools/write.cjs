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
runInNewContext(read('assets/js/content.js') + '\n' + read('assets/js/menu-data.js') + '\n;Object.assign(this, { TEXT, BUSINESS, HOURS, REVIEWS, RATED, DISH_PHOTOS, REELS, WATCH, MENU });', box);
const { TEXT, BUSINESS, REVIEWS } = box;
const SITE = 'https://al-mankal-amman.pages.dev';
const V = { css: 1, js: 1, first: 1 };            // raised with every change of assets/css/round.css, assets/js/round.js, assets/js/round-first.js
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Where the small round pictures stand in the sentences of the story: before the first of these words.
const ROUNDS = {
  story_2: { en: [['chicken tikka', 'tikka'], ['biryani', 'rice'], ['curry', 'curry'], ['poori', 'puri']], ar: [['دجاج التشكن', 'tikka'], ['البرياني', 'rice'], ['والكاري', 'curry'], ['خبز البوري', 'puri']] },
  story_3: { en: [['shared memories', 'table']], ar: [['ذكريات', 'table']] }
};

function page(l, up) {
  const T = TEXT[l], ar = l === 'ar', t = (k) => { if (T[k] === undefined) throw new Error(`no words for ${k} in ${l}`); return esc(T[k]); };
  const a = `${up}assets/`, img = `${a}img/`;
  const icon = (d, box = 24) => `<svg viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    call: icon('<path d="M6.2 3.8h3l1.6 4.1-2 1.5a12 12 0 0 0 5.8 5.8l1.5-2 4.1 1.6v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.2 6a2 2 0 0 1 2-2.2z"/>'),
    list: icon('<path d="M4 8h16M4 16h16"/>'),
    close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.2 5.2v13.6L19 12z"/></svg>'
  };
  const pic = (name, sizes, w, h, more = '', dir = 'r') => {     // [widths], what it takes on the page, its shape
    const [n, ws] = name, set = (e) => ws.map((x) => `${img}${dir}/${n}-${x}.${e} ${x}w`).join(', ');
    return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="${img}${dir}/${n}-${ws[0]}.webp" srcset="${set('webp')}" sizes="${sizes}" alt="" width="${w}" height="${h}" decoding="async"${more}></picture>`;
  };
  const dot = (n) => { const f = `${img}r/${n === 'table' ? 'table-dot-240' : n + '-192'}`; return `<span class="o o-${n}" aria-hidden="true"><picture><source type="image/avif" srcset="${f}.avif"><img src="${f}.webp" alt="" width="192" height="192" loading="lazy" decoding="async"></picture></span>`; };
  const story = (k) => { let s = t(k); ((ROUNDS[k] || {})[l] || []).forEach(([w, n]) => { if (!s.includes(w)) throw new Error(`${k}: no "${w}"`); s = s.replace(w, () => `${dot(n)} ${w}`); }); return s; };
  const lines = (k) => t(k).split('|').map((s) => `<span class="ln">${s.trim()}</span>`).join(' ');

  // ---- the frame: the six names, the logo between them, the language, the bar at the foot of a phone
  const home = up === '' ? './' : './';
  const NAV = [['nav_home', '#cover'], ['nav_story', '#story'], ['nav_locations', '#branches'], ['nav_menu', '#menu'], ['nav_contact', '#contact'], ['nav_franchise', '#franchise']];
  const other = ar ? '../' : 'ar/';
  const names = (from, to) => NAV.slice(from, to).map(([k, h]) => `<a href="${h}">${t(k)}</a>`).join('');
  const lang = (c = '') => `<a class="lang${c}" href="${other}" hreflang="${ar ? 'en' : 'ar'}" lang="${ar ? 'en' : 'ar'}" data-lang>${t('lang_btn')}</a>`;
  const logo = (c = '') => `<a class="crest${c}" href="${home}#cover" aria-label="${t('ig_name')}"><img src="${img}s/logo-380.webp" srcset="${img}s/logo-124.webp 124w, ${img}s/logo-380.webp 380w" sizes="64px" alt="" width="380" height="380" decoding="async"></a>`;
  const top = `<header class="top" id="top">
  <nav class="names" aria-label="${t('chapters')}"><span class="side">${names(0, 3)}</span>${logo()}<span class="side">${names(3, 6)}</span></nav>
  <a class="num" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay}</bdi></a>
  ${lang()}
</header>`;
  const bar = `<nav class="bar" id="bar" aria-label="${t('bar_aria')}">
  <button class="b-list" type="button" data-sheet aria-haspopup="dialog" aria-label="${t('nav_open')}">${ICON.list}</button>
  <a class="b-menu" href="#menu">${t('explore_menu')}</a>
  <a class="b-near" href="#branches">${t('find_branch')}</a>
  <a class="b-call" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}">${ICON.call}</a>
</nav>`;
  const sheet = `<dialog class="sheet" id="sheet" aria-label="${t('chapters')}">
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
  <nav>${NAV.map(([k, h]) => `<a href="${h}">${t(k)}</a>`).join('')}</nav>
  <p><a class="num" href="tel:${BUSINESS.phone}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay}</bdi></a>${lang(' in')}</p>
</dialog>`;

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

  const foot = `<footer class="ft"><p>${t('ft_c')}</p><p><small>${t('ft_preview')}</small></p></footer>`;

  const title = t('title_home');
  return `<!doctype html>
<html lang="${l}" dir="${ar ? 'rtl' : 'ltr'}">
<head>
  <!-- Written by tools/write.cjs: change the words in assets/js/content.js or the parts in the tool, not this file. -->
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <!-- PREVIEW: hidden from search engines until the launch. -->
  <meta name="robots" content="noindex, nofollow">
  <title>${title}</title>
  <meta name="theme-color" content="#140F0B">
  <link rel="icon" href="${img}s/icon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="${img}s/icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="${img}s/icon-180.png">
  <link rel="preload" href="${a}fonts/${ar ? 'gulzar' : 'gloock'}-titles-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" as="image" type="image/avif" imagesrcset="${[480, 720, 1080].map((w) => `${img}r/open-${w}.avif ${w}w`).join(', ')}" imagesizes="(min-width: 900px) 80vh, 104vw" fetchpriority="high">
  <link rel="stylesheet" href="${a}css/round.css?v=${V.css}">
  <script src="${a}js/round-first.js?v=${V.first}"></script>
  <script src="${a}js/round.js?v=${V.js}" defer></script>
</head>
<body data-root="${up}">
<a class="skip" href="#story">${t('skip_main')}</a>
${top}
<main id="main">
${cover}
${tale}
${table}
</main>
${foot}
${bar}
${sheet}
</body>
</html>
`;
}

// While the later chapters are not written yet, their names lead to the version of 30 December.
const early = (html, back) => html.replace(/href="#(branches|menu|contact|franchise)"/g, (m, id) => `href="${back}${id === 'menu' ? 'menu' : '#' + id}"`);
const OUT = { 'round/index.html': early(page('en', '../'), '../'), 'round/ar/index.html': early(page('ar', '../../'), '../../ar/') };
// Every line that is set in Gulzar on an Arabic page: tools/letters.py makes its words into finished shapes.
const TITLES = ['hero_lines', 'story_title', 'story_line', 'story_end', 'song', 'sig_title', 'sig_1', 'sig_2', 'sig_3', 'loc_title', 'loc_line', 'mn_title', 'mn_line', 'plates_title', 'reels_title', 'says_title', 'ct_title', 'ct_line', 'fr_title', 'fr_line', 'fr_end', 'why_title', 'fact_1', 'fact_2', 'fact_3', 'ft_line', 'nf_title', 'lead', 'fq_form_t', 'whole_menu', 'brand', 'nav_home', 'nav_story', 'nav_locations', 'nav_menu', 'nav_contact', 'nav_franchise'];
const said = new Set(TITLES.flatMap((k) => TEXT.ar[k].split('|').map((s) => s.trim())).concat(BUSINESS.branches.map((b) => TEXT.ar['br_' + b.key]), box.MENU.flatMap((s) => [s.ar, ...s.items.map((i) => i.ar)])));
OUT['content/titles.json'] = JSON.stringify([...said], null, 1) + '\n';

const check = process.argv.includes('--check'); let old = 0;
for (const [f, s] of Object.entries(OUT)) {
  const at = join(root, f), same = existsSync(at) && readFileSync(at, 'utf8') === s;
  if (check) { if (!same) { old++; console.log('not up to date: ' + f); } } else if (!same) { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, s); console.log('written: ' + f + ' ' + Math.round(Buffer.byteLength(s) / 1024) + ' KB'); }
}
if (check) { console.log(old ? old + ' to write: node tools/write.cjs' : 'all pages are up to date'); process.exit(old ? 1 : 0); }

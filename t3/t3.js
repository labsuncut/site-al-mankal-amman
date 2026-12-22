// AL MANKAL, "The chapters": the design Al Mankal chose on 21 December 2026 (template 3 of the three that were shown).
// The chapters, in order: 1 the introduction (the words, the two ways on, and the picture; the mankal under it is drawn by assets/js/hearth.js), 2 the menu as a
// contents page with the signature counter at its side and what guests say under it, 3 cooked over charcoal (four films on one dark panel, one playing at a time),
// 4 a short row of the restaurant's own films (played by a press), 5 the two branches, 6 the story, 7 franchising, then the foot.
// This script draws what each chapter needs from the same content.js and menu-data.js as the rest of the site (through tpl-core.js, window.MK), and the menu page:
// every dish with its full words, a search that forgives spelling, and the sections always within reach.
// Nothing here takes an order. No frameworks, no trackers.
(function () {
  'use strict';
  const M = window.MK, { $, $$, esc, t } = M;
  const body = document.body, html = document.documentElement;
  const wide = matchMedia('(min-width: 900px)');
  const JD = () => `<small>${esc(t('jd'))}</small>`;
  const price = (item) => `${M.num(item.price)} ${JD()}`;
  const desc = (item) => M.clean(M.lang === 'ar' ? item.dar : item.den);
  // The portion note the restaurant's own list carries for a few dishes ("Half chicken", "3 pieces").
  const note = (item) => (item.label && item.label[M.lang]) || '';
  // Only Al Mankal's own photos are shown (the set Saif sent on Google Drive). A dish without one is listed in words.
  const own = (item) => { const p = M.photoOf(item); return !!(p && p.own); };
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const SPEAKER = '<svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/></svg><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>';

  // The call sheet, and on the menu page the sheet that shows a dish's photo large.
  body.insertAdjacentHTML('beforeend', `<div class="sheet" id="call-sheet" role="dialog" aria-modal="true" aria-labelledby="call-title" hidden>${M.callSheetHtml()}</div>` + (M.page === 'menu' ? `
    <div class="sheet" id="dish-sheet" role="dialog" aria-modal="true" aria-labelledby="dish-title" hidden><div class="sheet-back" data-close></div>
      <div class="sheet-panel"><button class="sheet-x" type="button" data-close data-t-aria="close">${M.ICON.close}</button>
        <div class="big-ph" id="dish-ph"></div><h2 id="dish-title"></h2><p class="lb" id="dish-lb"></p><p class="pr price" id="dish-pr"></p><p class="ds" id="dish-ds"></p></div></div>` : ''));

  // ---------- which chapter is being read, and a side list that reads on every ground ----------
  let parts = [], links = [], barLinks = [], railItems = [], spyTick = false, tabOn = null, probe = 0;
  // The side list has no ground of its own, so each name takes the colour that reads on what is behind it. It crosses two dark grounds: the mankal between the
  // introduction and the menu, and the foot of the page. (The dark panel of the grill films and the yellow panel of the story end before the list.)
  // The mankal: under the side list its drawing has thinned out (hearth.js) and the band's own plain gradient shows: the yellow heats down to the dark bed, then cools
  // to a pale yellow. Where dark words stop reading and where light words start, at 4.5 to 1, measured from the gradient of .embers in t3.css: on the way down as a
  // share of the heat over the bed, on the way out as a share of the cooling under it. Change those colours and these numbers change with them. Between the two,
  // and where a name lies across the foot's edge, the name wears a small light ground of its own for that moment (.dip), so it is never lost.
  // The band in which it wears that ground is as tall as the name's own words and a little more (never under 10 px either side): Arabic words stand taller than
  // English ones, and a band of one fixed height left their top and bottom rows on a ground too close to their own colour.
  const HEARTH_IN = [.83, .93], HEARTH_OUT = [.43, .49], HALF = 10;
  let hearth = null, hearthBed = null, foot = null;
  function measure() {
    parts = M.page === 'home' ? $$('.ch') : $$('.msec').filter((x) => !x.hidden);
    links = $$('#rail li a[href^="#"], #tabs a');
    barLinks = M.page === 'home' ? $$('.bar a[href^="#"]') : [];
    hearth = $('#embers'); hearthBed = hearth && $('.bed', hearth); foot = $('.ft');
    railItems = wide.matches ? $$('#rail li a, #rail .rail-brand, #rail .rail-soc a').filter((el) => el.offsetParent !== null).map((el) => { const b = $('b', el) || el, r = b.getBoundingClientRect(); let half = HALF; if (b.firstChild && b.firstChild.nodeType === 3) { const g = document.createRange(); g.selectNodeContents(b); half = Math.max(HALF, g.getBoundingClientRect().height / 2 + 3); } return { el, y: r.top + r.height / 2, half }; }) : [];
    // The line a chapter has to cross to count as the one being read: a third of the way down the window; on the menu page, just under the pinned bar.
    probe = innerHeight * .33;
    if (M.page === 'menu' && parts[0]) probe = (parseFloat(getComputedStyle(parts[0]).scrollMarginTop) || 60) + 44;
  }
  function spy() {
    if (spyTick) return; spyTick = true;
    requestAnimationFrame(() => {
      spyTick = false;
      let cur = parts[0] || null;
      for (let i = 0; i < parts.length; i++) if (parts[i].getBoundingClientRect().top <= probe) cur = parts[i];
      const at = cur ? '#' + cur.id : '';
      links.concat(barLinks).forEach((a) => { if (at && a.getAttribute('href') === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      // Phones, the menu page: the row of names slides so the name of the section being read sits in its middle.
      const tab = $('#tabs a[aria-current]');
      if (tab && tab !== tabOn) { tabOn = tab; const row = $('#tabs'); row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: M.reduce ? 'auto' : 'smooth' }); }
      if (!railItems.length) return;
      const hr = hearthBed ? hearth.getBoundingClientRect() : null, br = hr && hearthBed.getBoundingClientRect(), fr = foot ? foot.getBoundingClientRect() : null;
      railItems.forEach((it) => {
        let light = false, dip = false;
        if (hr && it.y >= hr.top && it.y <= hr.bottom) {
          // Light words from the middle of the way in to the middle of the way out; the name's own ground through the whole of each band, also where a band
          // reaches over the edge of the bed (a name whose middle has just crossed that edge still has rows on the other side of it).
          const hi1 = br.top - hr.top, inLo = hr.top + hi1 * HEARTH_IN[0] - it.half, inHi = hr.top + hi1 * HEARTH_IN[1] + it.half;
          const ho1 = hr.bottom - br.bottom, outLo = br.bottom + ho1 * HEARTH_OUT[0] - it.half, outHi = br.bottom + ho1 * HEARTH_OUT[1] + it.half;
          light = it.y > (inLo + inHi) / 2 && it.y < (outLo + outHi) / 2;
          dip = (it.y > inLo && it.y < inHi) || (it.y > outLo && it.y < outHi);
        }
        if (fr) { if (it.y >= fr.top) light = true; if (Math.abs(it.y - fr.top) < it.half + 6) dip = true; }
        it.el.classList.toggle('on-dark', light); it.el.classList.toggle('dip', dip);
      });
    });
  }
  addEventListener('scroll', spy, { passive: true });

  // A row that slides sideways on a phone can be reached and moved by the keyboard, and only while it slides.
  const keys = (el) => { if (!el) return; if (el.scrollWidth > el.clientWidth + 2) el.tabIndex = 0; else el.removeAttribute('tabindex'); };

  // ---------- chapter 2: the signature counter: one plate, large, with its name, its price and what is in it, chosen by six small plates ----------
  let sigI = 0;
  const sigWords = (item) => { const lb = note(item); return `<h3 class="d sig-n">${esc(item[M.lang])}${M.chilli(item)}</h3><p class="price d sig-p">${price(item)}</p><p class="sig-d">${esc([lb, desc(item)].filter(Boolean).join('. '))}</p>`; };
  function drawSig() {
    const item = M.SIG[sigI]; if (!item) return;
    $('#sig-ph').innerHTML = M.media(item, '(min-width: 900px) 34vw, 92vw');
    $('#sig-now').innerHTML = `<div class="sig-now">${sigWords(item)}</div>`;
    $$('#thumbs .thumb').forEach((b, i) => b.setAttribute('aria-pressed', String(i === sigI)));
    M.guard($('#sig-ph'));
  }
  function drawThumbs() {
    $('#thumbs').innerHTML = M.SIG.map((it, i) => `<button class="thumb" type="button" data-i="${i}" aria-pressed="${i === sigI}" aria-label="${esc(it[M.lang])}">${M.media(it, '96px')}</button>`).join('');
    M.guard($('#thumbs'));
  }
  // The words under the plate keep the room the longest of the six needs, so nothing under the counter moves when another plate is chosen.
  function sigRoom() {
    const now = $('#sig-now'); if (!now || !now.clientWidth) return;
    const p = document.createElement('div'); p.className = 'sig-now probe'; p.style.width = now.clientWidth + 'px'; p.setAttribute('aria-hidden', 'true');
    now.parentNode.appendChild(p);
    let h = 0; M.SIG.forEach((item) => { p.innerHTML = sigWords(item); h = Math.max(h, p.offsetHeight); });
    p.remove(); now.style.minHeight = h ? h + 'px' : '';
  }
  function sigEvents() {
    const pick = (b) => { if (!b || +b.dataset.i === sigI) return; sigI = +b.dataset.i; drawSig(); };
    $('#thumbs').addEventListener('click', (e) => pick(e.target.closest('.thumb')));
    // Under a mouse the large plate follows the pointer over the small ones.
    $('#thumbs').addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') pick(e.target.closest('.thumb')); });
  }

  // ---------- chapter 2: the menu as a contents page: each section's name, how many dishes it holds, and one line on what it is; a press opens that part of the menu ----------
  function drawWall() {
    const hints = typeof MENU_HINT !== 'undefined' ? MENU_HINT : {};
    $('#wall').innerHTML = MENU.map((c) => { const h = hints[c.key] && hints[c.key][M.lang]; return `<a href="menu.html#${esc(c.key)}"><span>${esc(c[M.lang])}</span><i aria-hidden="true"></i><small>${esc(M.count(c.items.length))}</small>${h ? `<em>${esc(h)}</em>` : ''}</a>`; }).join('');
  }

  // ---------- chapter 2: what guests say: the slips stand still; a visitor moves the row by hand, or one slip at a time with the two arrows ----------
  let saysEdge = () => {};
  function saysUp() {
    const el = $('#reviews'); if (!el || !window.Strip || !window.Strip.says || !window.Strip.says(el, t)) return;
    el.closest('[data-strip-box]').hidden = false;
    const go = $('#says-go'), btns = $$('[data-says]', go);
    saysEdge = () => {
      const max = el.scrollWidth - el.clientWidth, x = Math.abs(el.scrollLeft);
      go.hidden = max < 8;
      btns.forEach((b) => b.setAttribute('aria-disabled', String(+b.dataset.says < 0 ? x < 4 : x > max - 4)));
      keys(el);
    };
    go.addEventListener('click', (e) => {
      const b = e.target.closest('[data-says]'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
      const first = $('.say', el), gap = parseFloat(getComputedStyle($('.strip-row', el)).columnGap) || 0;
      el.scrollBy({ left: +b.dataset.says * (html.dir === 'rtl' ? -1 : 1) * (first.offsetWidth + gap), behavior: M.reduce ? 'auto' : 'smooth' });
    });
    el.addEventListener('scroll', saysEdge, { passive: true });
    saysEdge();
  }

  // ---------- chapter 3: the four grill films: one plays at a time, without sound, so four films never compete ----------
  // On a laptop they play in turn: when one ends the next begins. On a phone the one in the middle of the row plays. A press on a film picks it; a press on the
  // one that is playing stops it. Nothing plays while the films are off the screen or the tab is behind another. With Reduce Motion on a film plays only when pressed.
  function filmsUp() {
    const box = $('#films'); if (!box) return;
    const figs = $$('.film', box), vids = figs.map((f) => $('video', f)); if (!vids.length || vids.some((v) => !v)) return;
    let cur = 0, seen = false, held = false, auto = 0;
    const mark = () => figs.forEach((f, k) => f.classList.toggle('on', k === cur));
    const stop = () => vids.forEach((v) => { if (!v.paused) v.pause(); });
    const want = () => seen && !held && !document.hidden;
    function play() {
      mark();
      const i = cur, v = vids[i];
      vids.forEach((o, k) => { if (k !== i && !o.paused) o.pause(); });
      if (!v.src) v.src = M.film(v.dataset.film);
      if (!v.paused) return;
      const p = v.play(); if (p && p.catch) p.catch(() => M.again(v, () => { if (cur === i && want()) play(); }));
    }
    const sync = () => { if (want()) play(); else stop(); };
    vids.forEach((v, i) => {
      v.addEventListener('ended', () => { if (i !== cur) return; if (wide.matches) cur = (cur + 1) % vids.length; if (want()) play(); else mark(); });
      // The phone stopped it by itself: it starts again, four times at most by itself, after that at the next touch.
      v.addEventListener('pause', () => setTimeout(() => { if (i !== cur || !want() || !v.paused || v.ended) return; if (auto++ < 4) play(); else M.again(v, () => { if (cur === i && want()) play(); }); }, 350));
    });
    box.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const f = e.target.closest('.film'); if (!f) return;
      const i = figs.indexOf(f);
      if (i === cur && !vids[i].paused) { held = true; vids[i].pause(); return; }
      cur = i; held = false; play();
    });
    mark();
    // Phones: the film nearest the middle of the row is the one that plays.
    let tick = false;
    box.addEventListener('scroll', () => {
      if (tick || wide.matches) return; tick = true;
      requestAnimationFrame(() => {
        tick = false;
        const mid = box.getBoundingClientRect().left + box.clientWidth / 2; let best = cur, far = Infinity;
        figs.forEach((f, k) => { const r = f.getBoundingClientRect(), dist = Math.abs(r.left + r.width / 2 - mid); if (dist < far) { far = dist; best = k; } });
        if (best === cur) return;
        cur = best; held = false; if (want()) play(); else { stop(); mark(); }
      });
    }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else sync(); });
    if (M.reduce || !('IntersectionObserver' in window)) return;
    box.classList.add('seq');
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: .35 }).observe(box);
    addEventListener('pageshow', sync);
  }

  // ---------- chapter 4: "See it before you taste it": a short row of the restaurant's own films. Nothing plays by itself: a press plays one, the speaker turns its
  // sound on, starting another stops the first, and a film stops when it leaves the screen. ----------
  function watchUp() {
    const row = $('#watch-row'); if (!row || typeof WATCH === 'undefined' || !window.Strip) return;
    const list = WATCH.map((f) => REELS.find((r) => r.file === f)).filter(Boolean);
    row.innerHTML = list.map((r) => {
      const img = `${M.ROOT}assets/img/s/${r.file}.webp`;
      return `<div class="wt" data-reel="${esc(r.file)}"><figure class="tile reel" style="background-image:url('${img}')"><video playsinline muted preload="none" poster="${img}" data-src="${M.ROOT}assets/video/${r.file}.mp4" width="540" height="960"></video>`
        + `<button class="reel-play" type="button">${PLAY}</button><button class="reel-sound" type="button" aria-pressed="false">${SPEAKER}</button></figure><p class="wt-n d"></p></div>`;
    }).join('');
    row.style.setProperty('--n', String(list.length));   // a laptop lays the films out in one row, as many columns as there are films
    window.Strip.reels(row);
    const figs = $$('.tile.reel', row);
    const quiet = (f) => { if (!f.classList.contains('sound')) return; f.classList.remove('sound'); $('video', f).muted = true; $('.reel-sound', f).setAttribute('aria-pressed', 'false'); };
    const rest = (f) => { const v = $('video', f); if (!v.paused) v.pause(); quiet(f); };
    row.addEventListener('play', (e) => figs.forEach((f) => { if ($('video', f) !== e.target) rest(f); }), true);
    row.addEventListener('ended', (e) => { const f = e.target.closest && e.target.closest('.tile.reel'); if (f) f.classList.remove('playing'); }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) figs.forEach(rest); });
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.intersectionRatio < .2) rest(e.target); }), { threshold: [0, .2] }); figs.forEach((f) => io.observe(f)); }
  }
  // Each film's name, under it and on its buttons, in the page's language.
  function nameWatch() {
    $$('#watch-row .wt').forEach((w) => {
      const r = REELS.find((x) => x.file === w.dataset.reel); if (!r) return;
      const name = r[M.lang] || r.en;
      $('.wt-n', w).textContent = name;
      $('video', w).setAttribute('aria-label', t('watch_film', { n: name }));
      $('.reel-play', w).setAttribute('aria-label', `${t('reels_play')}: ${name}`);
      $('.reel-sound', w).setAttribute('aria-label', `${t('reels_sound')}: ${name}`);
    });
  }

  // ---------- chapter 6: the story so far, as dated lines. The middle line is a guest's own memory: the first sentence of a real review (REVIEWS in content.js), word for
  // word and in the language it was written in; its year is the year the guest names. With no such review the line stays hidden. Nothing here is made up. ----------
  function drawStory() {
    const big = $('.story-tx .year'), then = $('#yr-then');
    if (big) big.textContent = M.digits(1985); if (then) then.textContent = M.digits(1985);
    const li = $('#yr-guest'); if (!li) return;
    const r = (typeof REVIEWS !== 'undefined' && Array.isArray(REVIEWS) ? REVIEWS : []).find((x) => x && x.name && (x.branch === 'gardens' || x.branch === 'sweifieh') && /^Since (19|20)\d\d\b/.test(x.text || ''));
    if (!r) { li.hidden = true; return; }
    const first = (r.text.match(/^.*?[.!?](?=\s|$)/) || [r.text])[0];
    $('.yr', li).textContent = M.digits(r.text.match(/(19|20)\d\d/)[0]);
    // The three dots are ours: the guest wrote more than this sentence.
    $('blockquote p', li).textContent = first + (first.length < r.text.length || r.more ? '\u00A0\u2026' : '');
    $('.by', li).textContent = t('st_guest', { name: r.name, b: t('br_' + r.branch) });
    li.hidden = false;
  }

  // ---------- the menu page ----------
  let q = '';
  // A dish: its name (and the portion note where the list has one), what is in it in full, its price. With one of Al Mankal's own photos the row is a button that
  // opens the photo large. Without one it is plain words: in a section that has photos the row keeps its shape with the logo; a section with no photos at all is
  // set like a printed menu.
  function dishRow(item, plain) {
    const lb = note(item), d = desc(item);
    // the name and its price share one line, like a printed menu; the description runs under both, at full width
    const tx = `<span class="tx"><span class="hd"><span class="nm"><b class="n">${esc(item[M.lang])}${M.chilli(item)}</b>${lb ? ` <span class="lb">${esc(lb)}</span>` : ''}</span><span class="price d">${price(item)}</span></span>${d ? `<span class="s">${esc(d)}</span>` : ''}</span>`;
    if (own(item)) return `<button class="dish" type="button" data-id="${item.id}">${M.media(item, '92px')}${tx}</button>`;
    return plain ? `<div class="dish plain" data-id="${item.id}">${tx}</div>` : `<div class="dish nop" data-id="${item.id}">${M.logoTile()}${tx}</div>`;
  }
  function drawMenu() {
    $('#msecs').innerHTML = MENU.map((c) => {
      const plain = !c.items.some(own), k = esc(c.key);
      return `<section class="msec" id="${k}" aria-labelledby="h-${k}"><h2 class="d" id="h-${k}">${esc(c[M.lang])} <small>${esc(M.count(c.items.length))}</small></h2><div class="dishes">${c.items.map((i) => dishRow(i, plain)).join('')}</div></section>`;
    }).join('');
    const names = MENU.map((c) => `<a href="#${esc(c.key)}">${esc(c[M.lang])}</a>`);
    $('#tabs').innerHTML = names.join('');
    $('#rail-list').innerHTML = `<li><a href="index.html">${esc(t('nav_home'))}</a></li>` + names.map((a) => `<li>${a}</li>`).join('');
    $('#legend-ch').innerHTML = M.chilli({ spicy: true }) + ' ';
    M.guard($('#msecs')); tabOn = null; filter();
  }
  function openDish(item) {
    const box = $('#dish-ph');
    box.innerHTML = M.media(item, '(min-width: 700px) 600px, 92vw', true); M.guard(box);
    $('#dish-title').innerHTML = esc(item[M.lang]) + M.chilli(item); $('#dish-pr').innerHTML = price(item);
    const lb = note(item), d = desc(item);
    $('#dish-lb').textContent = lb; $('#dish-lb').hidden = !lb;
    $('#dish-ds').textContent = d; $('#dish-ds').hidden = !d;
    M.openSheet($('#dish-sheet'), '.sheet-x');
  }

  // The search forgives how a word is written. Every dish is known by the words of its two names, its two descriptions, its portion note and its section. What is
  // typed is brought to the same plain form (small letters, no accents or Arabic vowel marks, one form of alef, ya and ta marbuta, western digits), and a typed word
  // finds a dish when it is one of the dish's words, begins one, sits inside one (three letters and more), or is one slip away from one (five letters and more; two
  // slips from eight). The usual other spellings of the menu's own words, in both languages, count as the same word. Every typed word has to find the dish.
  const AR09 = '٠١٢٣٤٥٦٧٨٩';
  const norm = (s) => String(s || '').toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u0660-\u0669]/g, (c) => String(AR09.indexOf(c)))
    .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
    .replace(/[^a-z0-9\u0621-\u064A]+/g, ' ').trim();
  const SAME = [
    'tikka tika tekka teka tikah تكا تكه تيكا', 'tawook tawouk tawuk taouk tawooq tawouq tawok طاووق طاوق طاووك', 'shish sheesh shesh شيش',
    'kebab kabab kabob kebob kebap kabeb كباب', 'puri poori pouri bouri bori boori boury pury بوري', 'hummus humus hommos hommus houmous homos حمص',
    'mutabbal mutabal moutabal moutabbal mtabbal متبل', 'kibbeh kibbe kibe kebe kubba kubbe kubbeh kebbeh kebbe كبه', 'sambousek sambosa samosa sambusa sambousak sambosek sambusek سمبوسك سمبوسه',
    'fattoush fatoush fattouch fatouch فتوش', 'tabbouleh tabouleh taboule tabouli tabbouli tabule تبوله', 'biryani biriani briyani breyani برياني',
    'yoghurt yogurt yogourt laban لبن', 'garlic toum toom thoum mtawmeh ثوم توم مثومه ثوميه', 'sumac sumak summac sumakye sumakiyeh سماق سماقيه',
    'fries chips potato potatoes batata بطاطا بطاطس فرايز', 'chicken chiken dajaj djaj دجاج دجاجه جاج تشكن تشيكن', 'cola kola كولا',
    'sandwich sandwiches sandwish sandwitch ساندويش سندويش ساندويشات ساندويتش سندويتش', 'meal meals وجبه وجبات', 'salad salads salata سلطه سلطات',
    'sauce sauces dip dips صوص صوصات', 'spicy spice chili chilli حار حاره', 'water مياه ماء مي ميه', 'coleslaw colslaw slaw ملفوف كولسلو',
    'curry cury kari كاري', 'butter بتر زبده', 'rice riz roz رز ارز', 'rocca roca rocket arugula جرجير', 'parsley baqdounsieh baqdounieh بقدونس بقدونسيه',
    'beetroot beet شمندر شوندر', 'cucumber khiar خيار', 'cheese jibneh جبنه', 'orange اورنج برتقال', 'lemon ليمون', 'diet دايت', 'shaneeneh shanina shenineh شنينه',
    'pickles pickle مخلل', 'offer offers عرض عروض', 'thigh thighs فخذ افخاذ', 'breast صدر', 'drinks drink مشروبات مشروب', 'appetizers appetizer starters مقبلات'
  ].map((g) => g.split(' ').map(norm));
  // What a typed word may also be: itself, the other spellings of its word, and (from four letters) those of a word it begins.
  function alts(w) {
    const out = new Set([w]);
    const add = (x) => SAME.forEach((g) => { if (g.indexOf(x) >= 0 || (x.length >= 4 && g.some((m) => m.indexOf(x) === 0))) g.forEach((m) => out.add(m)); });
    add(w);
    if (w.length >= 5 && w.indexOf('\u0627\u0644') === 0) { out.add(w.slice(2)); add(w.slice(2)); }   // "the" joined to an Arabic word
    return Array.from(out);
  }
  // Are two words at most max slips apart (a letter wrong, missing, extra, or two neighbours swapped)?
  function near(a, b, max) {
    const n = a.length, m = b.length; if (Math.abs(n - m) > max) return false;
    let p2 = null, p1 = [], row;
    for (let j = 0; j <= m; j++) p1[j] = j;
    for (let i = 1; i <= n; i++) {
      row = [i]; let best = i;
      for (let j = 1; j <= m; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(p1[j] + 1, row[j - 1] + 1, p1[j - 1] + c);
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        row[j] = v; if (v < best) best = v;
      }
      if (best > max) return false;
      p2 = p1; p1 = row;
    }
    return p1[m] <= max;
  }
  // typed: the word as the visitor wrote it (it may still be growing, so even one letter finds the words it begins). Another spelling of it that is
  // shorter than three letters has to be the whole word, or it would find half the menu.
  function meets(a, tok, typed) {
    if (tok === a) return true;
    if ((typed || a.length >= 3) && tok.indexOf(a) === 0) return true;
    if (a.length >= 3 && tok.indexOf(a) > 0) return true;
    if (a.length < 5) return false;
    const max = a.length >= 8 ? 2 : 1;
    return near(a, tok, max) || (tok.length > a.length && (near(a, tok.slice(0, a.length), max) || near(a, tok.slice(0, a.length + 1), max)));
  }
  let known = null;
  function learn() {
    known = {};
    MENU.forEach((c) => c.items.forEach((i) => {
      const lb = i.label || {};
      const words = norm([i.en, i.ar, i.den, i.dar, lb.en, lb.ar, c.en, c.ar, i.spicy ? 'spicy \u062D\u0627\u0631' : ''].join(' ')).split(' ').filter(Boolean);
      known[i.id] = Array.from(new Set(words));
    }));
  }
  function filter() {
    if (!known) learn();
    const asked = norm(q).split(' ').filter(Boolean).map(alts); let total = 0;
    $$('.msec').forEach((sec) => {
      let n = 0;
      $$('.dish', sec).forEach((d) => {
        const toks = known[d.dataset.id] || [];
        const ok = asked.every((list) => list.some((a, k) => toks.some((tok) => meets(a, tok, k === 0))));
        d.hidden = !ok; if (ok) n++;
      });
      sec.hidden = !n; total += n;
      // A section with nothing found leaves the row of names and the side list too.
      $$(`#tabs a[href="#${sec.id}"]`).forEach((a) => { a.hidden = !n; });
      $$(`#rail-list a[href="#${sec.id}"]`).forEach((a) => { a.parentNode.hidden = !n; });
    });
    $('#empty').hidden = total > 0;
    const f = $('#found'); f.textContent = asked.length && total ? t('mn_found', { n: M.digits(total) }) : ''; f.hidden = !f.textContent;
    $('#q-x').hidden = !q;
    tabOn = null; measure(); spy(); tuck(0);
  }

  // Phones: the pinned bar holds the search over the row of sections. While the menu is read downward the search steps up out of the way (the row of sections
  // stays); it comes back on the way up. It never leaves while it is being typed in or holds a word. A jump to a section counts as reading downward.
  const bar = $('#tabbar'), mhead = $('.mhead'), qEl = $('#q');
  let lastY = 0, jumping = false, jumpT = 0;
  function tuck(way) {
    if (!bar) return;
    const busy = document.activeElement === qEl || !!q;
    let on = bar.classList.contains('tuck');
    if (wide.matches || busy || !mhead || mhead.getBoundingClientRect().bottom > 0) on = false;
    else if (jumping || way > 0) on = true;
    else if (way < 0) on = false;
    bar.classList.toggle('tuck', on);
    const tabs = $('#tabs');
    // How far the bar steps up, and where a section stops under what is left of the bar.
    if (tabs && tabs.offsetTop) { bar.style.setProperty('--sh', tabs.offsetTop + 'px'); $('#msecs').style.setProperty('--smt', (busy ? bar.offsetHeight + 4 : bar.offsetHeight - tabs.offsetTop + 2) + 'px'); }
  }
  const jump = () => { jumping = true; clearTimeout(jumpT); jumpT = setTimeout(() => { jumping = false; }, 1000); tuck(0); };

  // ---------- the introduction's title: two lines, the word "coals" lit from below (each letter its own ember; the Arabic word stays one piece, because its
  // letters join), sized so the longer line fills its column ----------
  function litTitle() {
    const h = $('#h-cover'); if (!h) return;
    const lines = t(h.dataset.lit).split('|'), word = M.lang === 'ar' ? 'الفحم' : 'coals';
    h.innerHTML = lines.map((ln) => {
      const i = ln.toLowerCase().indexOf(word);
      if (i < 0) return `<span class="ln">${esc(ln)}</span>`;
      const w = ln.slice(i, i + word.length);
      const letters = M.lang === 'ar' ? `<i data-ch="${esc(w)}" style="--i:0">${esc(w)}</i>` : [...w].map((ch, k) => `<i data-ch="${esc(ch)}" style="--i:${k}">${esc(ch)}</i>`).join('');
      return `<span class="ln">${esc(ln.slice(0, i))}<span class="lit">${letters}</span>${esc(ln.slice(i + word.length))}</span>`;
    }).join(' ');
    h.setAttribute('aria-label', lines.join(' '));
    fitTitle();
  }
  // The title's size is its column's width divided by --fit: the width of its longer line measured in ems. Measured again when the fonts arrive.
  function fitTitle() {
    const h = $('#h-cover'); if (!h) return;
    const fs = parseFloat(getComputedStyle(h).fontSize); let w = 0;
    $$('.ln', h).forEach((l) => { w = Math.max(w, l.getBoundingClientRect().width); });
    if (fs > 0 && w > 0) h.style.setProperty('--fit', (w / fs + .03).toFixed(3));
  }

  // ---------- drawing, and drawing again when the language changes ----------
  const settle = () => { fitTitle(); sigRoom(); saysEdge(); keys($('#films')); keys($('#watch-row')); if (M.page === 'menu') tuck(0); measure(); spy(); };
  M.onLang(() => {
    if (M.page === 'home') {
      litTitle(); drawThumbs(); drawSig(); drawWall(); nameWatch(); drawStory();
      // Under a grill film: the way to that part of the menu, by the section's own name.
      $$('.film-go').forEach((a) => { const c = MENU.find((x) => x.key === a.dataset.sec); a.hidden = !c; if (c) a.textContent = t('film_on_menu', { s: c[M.lang] }); });
      // Franchising: two plain figures, written in the language's own digits. They do not count up.
      $$('[data-still]').forEach((el) => { el.textContent = M.digits(el.dataset.still === 'years' ? M.YEARS : el.dataset.still); });
    }
    if (M.page === 'menu') drawMenu();
    requestAnimationFrame(settle);
  });
  addEventListener('resize', settle);

  if (M.page === 'home') {
    saysUp(); watchUp();
    M.applyLang();
    sigEvents(); filmsUp();
    // The introduction's film plays, silent, while it is on screen; with Reduce Motion on it rests on Al Mankal's photo of the chicken tikka.
    const hero = $('.intro-film video'); if (hero) M.playSeen(hero, M.film(hero.dataset.film), .3);
    // The two branch tours play one at a time: the one that starts stops the other.
    const places = $('.places');
    if (places) places.addEventListener('play', (e) => $$('.place-tour video', places).forEach((v) => { if (v !== e.target && !v.paused) v.pause(); }), true);
  }
  if (M.page === 'menu') {
    M.applyLang();
    // A search shortens the page. What was found always starts right under the pinned bar: a visitor who was far down the menu is brought back to the top of
    // the list (without a glide), never left looking at the foot of the page.
    const toList = () => {
      const wrap = $('.mwrap'); if (!wrap) return;
      const top = Math.round(wrap.getBoundingClientRect().top + scrollY);
      if (scrollY > top) { try { scrollTo({ top, behavior: 'instant' }); } catch (e) { scrollTo(0, top); } lastY = scrollY; }
    };
    qEl.addEventListener('input', () => { q = qEl.value; filter(); toList(); });
    qEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') qEl.blur(); });
    qEl.addEventListener('focus', () => tuck(0)); qEl.addEventListener('blur', () => tuck(0));
    $('#q-x').addEventListener('click', () => { q = qEl.value = ''; filter(); toList(); qEl.focus(); });
    $('#msecs').addEventListener('click', (e) => { const d = e.target.closest('button.dish'); if (d) openDish(M.byId[d.dataset.id]); });
    document.addEventListener('click', (e) => { if (e.target.closest('#tabs a, #rail-list a[href^="#"]')) jump(); });
    addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) < 6) return; tuck(y > lastY ? 1 : -1); lastY = y; }, { passive: true });
    // A section opened from the home page ("menu.html#sandwiches"): go straight to it, without a glide, once the dishes are drawn; and again when the fonts and the
    // pictures have settled the page's height, unless the visitor has already moved.
    let moved = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) => addEventListener(type, () => { moved = true; }, { passive: true, once: true }));
    const land = () => {
      if (moved || location.hash.length < 2) return;
      let sec = null; try { sec = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { sec = null; }
      if (!sec || !sec.classList.contains('msec') || sec.hidden) return;
      jump();
      try { sec.scrollIntoView({ behavior: 'instant', block: 'start' }); } catch (e) { sec.scrollIntoView(); }
    };
    land(); addEventListener('load', land);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(land);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
  settle();
  // The Call buttons ring when they come into view.
  M.ringCalls();
  requestAnimationFrame(() => { body.classList.add('lit'); });
})();

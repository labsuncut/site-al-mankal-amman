// AL MANKAL, the chapters: what stands on each page and how a visitor moves through it.
// The home page is one walk under one fire: 1 the opening (the restaurant's film, the title with the word ORIGINAL in burning char, the mankal at its foot: assets/js/mankal.js), 2 the story,
// with one coal for every year since 1985 that a match lights and the fire runs through, 3 the signature (three films in one dark scene) and the reels from Instagram, 4 the nine
// branches, each on a slip that is swiped, and what guests say, 5 the menu printed on a card of four pages that is swiped like photos on a phone, with the signature dishes beside it,
// 6 the telephone, 7 the franchise, and the mankal once more before the foot.
// This script draws what each chapter needs from content.js and menu-data.js (through core.js, window.MK), moves the visitor calmly from one chapter to another, and draws the menu page:
// every dish with its photo and its full words, a search that forgives spelling, the sections always within reach, and a dish's photo large, swiped to the next. The man in the logo nods
// at every new chapter. Nothing here takes an order. No frameworks, no trackers.
(function () {
  'use strict';
  const M = window.MK, { $, $$, esc, t } = M;
  const body = document.body, html = document.documentElement;
  const wide = matchMedia('(min-width: 900px)');
  const hasIO = 'IntersectionObserver' in window;
  const JD = () => `<small>${esc(t('jd'))}</small>`;
  const price = (item) => `${M.num(item.price)} ${JD()}`;
  // What is in a dish. A number stays on the line of what it counts ("500 g", "4 colas").
  const desc = (item) => String(M.clean(M.lang === 'ar' ? item.dar : item.den) || '').replace(/([\d\u0660-\u0669]) (?=\S)/g, '$1\u00A0');
  // The portion note the restaurant's own list carries for a few dishes ("Half chicken", "3 pieces").
  const note = (item) => (item.label && item.label[M.lang]) || '';
  // A dish's photo (DISH_PHOTOS in content.js: 4:3, two sizes). A dish without one is set in words: never a borrowed picture, never the logo in a photo's place.
  const shot = (item) => (typeof DISH_PHOTOS !== 'undefined' && DISH_PHOTOS[item.id]) || '';
  const photo = (item, sizes, now) => { const b = `${M.ROOT}assets/img/m/${shot(item)}`; return `<picture><source type="image/avif" srcset="${b}-480.avif 480w, ${b}-960.avif 960w" sizes="${sizes}"><source type="image/webp" srcset="${b}-480.webp 480w, ${b}-960.webp 960w" sizes="${sizes}"><img src="${b}-480.webp" alt="" width="480" height="360"${now ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" draggable="false"></picture>`; };
  // A dish's name with its mark (the pepper): the mark, and on the printed card the dots, stay on the line of the name's last word.
  const named = (item) => { const name = item[M.lang], at = name.lastIndexOf(' ') + 1; return `${esc(name.slice(0, at))}<span class="nb">${esc(name.slice(at))}${M.chilli(item)}</span>`; };
  // The name, the dots and the price of a dish on one line; the currency is written small beside the price where no note about it is in sight (jd).
  const cost = (item, jd) => `<b class="price d">${jd ? price(item) : `${M.num(item.price)}<span class="sr"> ${esc(t('jd'))}</span>`}</b>`;
  // The name runs over the whole width; its last word, its mark and the room for the price stay together on the line of dots (.gap, main.css).
  const title = (item, jd) => { const n = item[M.lang], at = n.lastIndexOf(' ') + 1; return `<span class="hd"><span class="nm">${esc(n.slice(0, at))}<span class="nb">${esc(n.slice(at))}${M.chilli(item)}<i class="gap" aria-hidden="true"></i></span></span>${cost(item, jd)}</span>`; };
  // What is in a dish, in full, after its portion note.
  const inside = (item) => [note(item), desc(item)].filter(Boolean).join('. ');
  // The sheet that shows the dishes' photos large, and the veil that carries a far jump.
  body.insertAdjacentHTML('beforeend', `<div class="sheet" id="dish-sheet" role="dialog" aria-modal="true" hidden><div class="sheet-back" data-close></div>
      <div class="sheet-panel"><div class="album-top"><p class="d" id="album-sec"></p><button class="sheet-x" type="button" data-close data-t-aria="close">${M.ICON.close}</button></div>
        <div class="swipe album" id="album" tabindex="0" role="group" data-t-aria="dish_photos"></div>
        <button class="x turn prev" type="button" data-t-aria="prev">${M.ICON.arrow}</button><button class="x turn next" type="button" data-t-aria="next">${M.ICON.arrow}</button></div></div>
    <div class="veil" id="veil" aria-hidden="true"></div>`);

  // ---------- the man in the logo ----------
  // Al Mankal's own logo in two layers on its yellow disc: his head, and the words in front of it. He nods when the page opens and at every new chapter, and dances for as
  // long as a mouse is on him. A dance always ends upright: it stops at the end of its round.
  const men = $$('.man');
  function nod() { if (!M.reduce) men.forEach((m) => { if (m.offsetParent && !m.classList.contains('dance')) m.classList.add('nod'); }); }
  men.forEach((m) => {
    let over = false; const a = m.closest('a');
    a.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || M.reduce) return; over = true; m.classList.remove('nod'); m.classList.add('dance'); });
    a.addEventListener('pointerleave', () => { over = false; });
    m.addEventListener('animationiteration', () => { if (!over) m.classList.remove('dance'); });
    m.addEventListener('animationend', () => m.classList.remove('nod'));
  });

  // ---------- which chapter is being read ----------
  let parts = [], links = [], barLinks = [], spyTick = false, tabOn = null, bound = null, boundT = 0, rests = null, readOn = null;
  function measure() {
    parts = (M.page === 'home' ? $$('.ch') : $$('.msec').filter((x) => !x.hidden)).map((el) => ({ el, m: 0 }));
    // Two sections side by side (laptops, the menu page: the two of one dish each): the second is being read from half way down the pair.
    parts.forEach((p, i) => { const b = parts[i - 1]; if (b && Math.abs(p.el.offsetTop - b.el.offsetTop) < 2) p.m = p.el.offsetHeight / 2; });
    links = $$('#rail li a[href^="#"], #tabs a');
    barLinks = M.page === 'home' ? $$('.bar a') : [];   // the phone's bar opens the full menu, and marks that name while the menu's own chapter is being read
  }
  function spy() {
    if (spyTick) return; spyTick = true;
    requestAnimationFrame(() => {
      spyTick = false;
      // The part that has crossed the line two fifths of the way down the window; at the very end of the page, the last one.
      const line = innerHeight * .4; let cur = parts[0] || null;
      for (let i = 0; i < parts.length; i++) if (parts[i].el.getBoundingClientRect().top + parts[i].m <= line) cur = parts[i];
      if (parts.length && scrollY + innerHeight >= html.scrollHeight - 2) cur = parts[parts.length - 1];
      // On the way to a chapter the list marks that chapter at once, and not every one that goes by; it stays marked until the visitor reads on from where the jump ended.
      if (bound && rests !== null && Math.abs(scrollY - rests) > 48) free();
      const at = bound || (cur ? '#' + cur.el.id : '');
      if (at !== readOn) { if (readOn !== null && M.page === 'home') nod(); readOn = at; }
      links.concat(barLinks).forEach((a) => { const is = !!at && (a.dataset.at || a.getAttribute('href')).split(' ').includes(at); if (is !== a.hasAttribute('aria-current')) { if (is) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); } });
      // The menu page: where the row of names is longer than the window it slides, so the name of the section being read sits in its middle.
      const tab = $('#tabs a[aria-current]');
      if (tab && tab !== tabOn) { tabOn = tab; const row = $('#tabs'); row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: M.reduce ? 'auto' : 'smooth' }); }
    });
  }
  addEventListener('scroll', spy, { passive: true });

  // ---------- going to a chapter ----------
  // A chapter that is close is reached by one short glide, and one that is far comes over the open one as one sheet, from below or, on the way back up, from above (the movement is in
  // polish.css). A browser that cannot do that opens it through the chapter's own colour. The wheel, the trackpad and the finger are never touched: the page scrolls as the browser scrolls it.
  const veil = $('#veil');
  const jumpTo = (top, how) => { try { scrollTo({ top, behavior: how }); } catch (e) { scrollTo(0, top); } };
  const GROUND = { cover: '#1A1410', charcoal: '#1A1410', branches: '#7B0D1D', contact: '#D6B593', franchise: '#7B0D1D' };
  const groundOf = (el) => { const sec = el.closest('.ch, .msec') || el; return GROUND[sec.id] || (sec.matches('.mhead') ? '#1A1410' : '#F6EAD3'); };
  function free() { bound = rests = null; clearTimeout(boundT); }
  let trip = 0, sheet = 0;
  function goTo(el, mark) {
    const r = el.getBoundingClientRect(), top = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, Math.round(r.top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0))));
    const far = Math.abs(top - scrollY) > innerHeight * 1.3, me = ++trip;
    free(); bound = mark; spy();
    const land = () => { clearTimeout(boundT); boundT = setTimeout(() => { if (me === trip) { rests = scrollY; spy(); } }, 900); };
    if (M.reduce || !veil) { jumpTo(top, 'instant'); land(); return; }
    if (!far) { jumpTo(top, 'smooth'); land(); return; }
    if (document.startViewTransition) {
      const cl = html.classList, mine = ++sheet, off = () => { if (mine === sheet) cl.remove('going', 'chap', 'down', 'up'); };   // the last sheet clears up, whatever was pressed after it
      cl.remove('down', 'up'); cl.add('going', 'chap', top > scrollY ? 'down' : 'up'); M.busy = performance.now() + 620;   // the fires hold still while the sheet travels (mankal.js)
      const go = document.startViewTransition(() => { if (me === trip) { jumpTo(top, 'instant'); land(); spy(); } });
      go.ready.catch(() => {}); go.finished.then(off, off); if (window.mankalMove) window.mankalMove(go); return;
    }
    veil.style.backgroundColor = groundOf(el); veil.classList.add('on');
    setTimeout(() => {
      if (me !== trip) return;
      jumpTo(top, 'instant'); land();
      requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.remove('on')));
    }, 180);
  }
  ['wheel', 'touchstart', 'pointerdown'].forEach((type) => addEventListener(type, () => { if (bound && rests === null) free(); }, { passive: true }));
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (!M.here(url)) return;
    const id = decodeURIComponent(url.hash.slice(1)), el = id ? document.getElementById(id) : $('.ch, .mhead'); if (!el || a.classList.contains('skip')) return;
    e.preventDefault();
    goTo(el, el.matches('.ch, .msec') ? '#' + el.id : null);
    if (url.hash && url.hash !== location.hash) history.pushState(null, '', url.hash);
    // The keyboard goes on from the chapter that was chosen.
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  });

  // ---------- swiping, the way photos are swiped on a phone ----------
  // The menu's pages, the signature dishes and the dish photos opened large all move with this. The row is the browser's own sideways scrolling with a stop at every page, and
  // every movement in it is the browser's own too: the finger, the trackpad, a press on a tab, the arrow keys and the clock. The browser carries the row beside this script and
  // at the screen's own speed, so nothing in a row is moved by the script while it travels: what is printed on a page travels with its page. turn(i) names the page: the one that was asked for, at once, and under a
  // finger the one that is now the nearer one. A mouse can take hold of a page and throw it. With loop on, the pages stand there three times over and the row slips back to
  // the middle set whenever it rests, so it has no end. It works the same from right to left: a page's place and scrollLeft are both negative there.
  const glides = 'scrollBehavior' in html.style;   // a phone too old for it (before iOS 15.4) changes the page without the glide
  function swipe(el, opt) {
    const s = { i: 0, el }, sets = opt.loop ? 3 : 1;
    let tick = false, stillT = 0, finger = false, hold = null, threw = false, now = -1, aim = null;   // aim: the page on its way in
    const kids = el.children, count = () => kids.length / sets, x = (k) => kids[k].offsetLeft - kids[0].offsetLeft;
    const step = () => (kids.length > 1 && Math.abs(x(kids.length - 1)) / (kids.length - 1)) || el.clientWidth || 1;   // over the whole row: places are whole pixels, a page's width need not be
    const at = () => { const p = Math.abs(el.scrollLeft) / step(), k = Math.round(p); return Math.abs(p - k) < .006 ? k : p; };
    const clamp = (k) => Math.max(0, Math.min(kids.length - 1, k)), nth = (k) => { const n = count(); return ((k % n) + n) % n; };
    const loose = (yes) => el.classList.toggle('loose', yes);   // no stops while a page is held or thrown by a mouse
    const name = (i) => { if (i !== now) { now = s.i = i; if (opt.turn) opt.turn(i); } };
    function tell() { tick = false; M.busy = performance.now() + 180; if (aim === null && kids.length && el.clientWidth) name(nth(Math.round(at()))); }   // busy: the fires wait (mankal.js)
    function rest() {
      if (finger || hold || !kids.length) return; aim = null; loose(false);
      if (opt.loop) { const n = count(), k = Math.round(at()); if (k < n || k >= 2 * n) el.scrollLeft = x(k < n ? k + n : k - n); }
      if (!tick) tell();
    }
    const later = (ms) => { clearTimeout(stillT); stillT = setTimeout(rest, ms); };
    function set(k) { aim = null; loose(false); el.scrollLeft = x(clamp(k)); tell(); }
    // k: the place in the row.
    function carry(k) {
      k = clamp(k); const to = x(k); if (M.reduce || !glides || Math.abs(to - el.scrollLeft) < 1.5) { set(k); return; }
      aim = k; name(nth(k)); el.scrollTo({ left: to, behavior: 'smooth' }); later(900);
    }
    const here = () => (aim === null ? Math.round(at()) : aim);
    // The page asked for, by its own number; in a row without an end, the nearest of its three.
    s.go = (i, still) => {
      const n = count(); if (!n) return; let k = i;
      if (opt.loop) { const p = here(); k = [i, i + n, i + 2 * n].reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a)); if (still) k = i + n; }
      if (still) set(k); else carry(k);
    };
    s.by = (d) => { if (finger || hold) return false; carry(here() + d); return true; };
    s.redraw = () => { now = -1; s.go(Math.min(s.i, Math.max(0, count() - 1)), true); };
    el.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(tell); } later(120); }, { passive: true });
    el.addEventListener('touchstart', () => { finger = true; aim = null; loose(false); if (opt.hand) opt.hand(); }, { passive: true });
    ['touchend', 'touchcancel'].forEach((type) => el.addEventListener(type, (e) => { finger = e.touches.length > 0; later(160); }, { passive: true }));
    // The mouse takes hold after six pixels; let go of with speed, the page goes on to the next one.
    el.addEventListener('pointerdown', (e) => { threw = false; if (e.pointerType !== 'mouse' || e.button) return; hold = { id: e.pointerId, x: e.clientX, left: el.scrollLeft, k: here(), lx: e.clientX, lt: e.timeStamp, v: 0, on: false }; });
    el.addEventListener('pointermove', (e) => {
      if (!hold || e.pointerId !== hold.id) return; const d = e.clientX - hold.x;
      if (!hold.on) { if (Math.abs(d) < 6) return; hold.on = threw = true; aim = null; loose(true); hold.left = el.scrollLeft; el.scrollLeft = hold.left; hold.x = e.clientX; el.classList.add('held'); try { el.setPointerCapture(e.pointerId); } catch (err) {} if (opt.hand) opt.hand(); return; }
      const ms = Math.max(1, e.timeStamp - hold.lt); hold.v = hold.v * .5 + ((e.clientX - hold.lx) / ms) * .5; hold.lx = e.clientX; hold.lt = e.timeStamp;
      el.scrollLeft = hold.left - d;
    });
    const drop = (e) => {
      if (!hold) return; const h = hold; hold = null; if (!h.on) return; el.classList.remove('held');
      const p = at(), v = e.type === 'pointerup' && e.timeStamp - h.lt < 90 ? h.v * (html.dir === 'rtl' ? 1 : -1) : 0;   // above zero: on toward the next page
      let k = Math.round(p); if (v > .25) k = Math.ceil(p); else if (v < -.25) k = Math.floor(p);
      carry(Math.max(h.k - 1, Math.min(h.k + 1, k)));
    };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    el.addEventListener('click', (e) => { if (threw) { threw = false; e.preventDefault(); e.stopPropagation(); } }, true);   // a throw is not a press
    ['dragstart', 'selectstart'].forEach((type) => el.addEventListener(type, (e) => { if (type === 'dragstart' || (hold && hold.on)) e.preventDefault(); }));
    el.addEventListener('keydown', (e) => {
      if (e.target !== el || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault(); if (opt.hand) opt.hand(); s.by((e.key === 'ArrowRight') === (html.dir !== 'rtl') ? 1 : -1);
    });
    let wide0 = 0; if ('ResizeObserver' in window) new ResizeObserver(() => { const w = el.clientWidth; if (!w || w === wide0) return; const first = !wide0; wide0 = w; if (!first || opt.loop) s.go(Math.max(0, s.i), true); }).observe(el);
    return s;
  }
  // The pictures of a row are fetched and unpacked when the row comes near the window, so the first turn does not wait for one.
  const ready = (row) => { if (hasIO) new IntersectionObserver((es, io) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); $$('img', row).forEach((im) => { im.loading = 'eager'; if (im.decode) im.decode().catch(() => {}); }); }, { rootMargin: '70% 0px' }).observe(row); };

  // ---------- chapter 5: the menu, a printed card of four pages ----------
  // Each page carries its red head with the dish itself, cut out of Al Mankal's own photo, and under it every dish on a dotted line with its price. The pages follow the
  // restaurant's own sections (menu-data.js): no dish and no price is written here. A dish that has a photo opens it.
  const PAGES = [
    { plate: 'whole-chicken', h: 559, cols: [['meals', 9], ['meals', 'diet-meal', 'jm3at-offer']] },
    { plate: 'butter-chicken', h: 579, cols: [['chicken'], ['sandwiches']], heads: true },
    { plate: 'fattoush', h: 597, cols: [['cold-appetizers'], ['hot-appetizers']], heads: true },
    { plate: 'smoked-garlic', h: 630, cols: [['drinks'], ['sauces']], heads: true }
  ];
  const sec = (key) => MENU.find((c) => c.key === key);
  const line = (item) => {
    const tx = `<span class="nm">${named(item)}</span><b class="price">${M.num(item.price)}</b>`;
    return `<li>${shot(item) ? `<button class="ln" type="button" data-id="${item.id}">${tx}</button>` : `<span class="ln">${tx}</span>`}</li>`;
  };
  let card = null;
  function drawCard() {
    const box = $('#mpages'); if (!box) return;
    box.innerHTML = PAGES.map((p, i) => {
      const cut9 = p.cols[0][1], first = typeof cut9 === 'number';
      const cols = first
        ? [{ items: sec('meals').items.slice(0, cut9) }, { items: sec('meals').items.slice(cut9).concat(sec('diet-meal').items, sec('jm3at-offer').items) }]
        : p.cols.map((keys) => ({ head: sec(keys[0])[M.lang], items: sec(keys[0]).items }));
      const rows = Math.max(cols[0].items.length + (cols[0].head ? 1 : 0), 2 + cols[1].items.length + (cols[1].head ? 1 : 0)), all = cols.reduce((n, c) => n + c.items.length + (c.head ? 1 : 0), 0);
      return `<section class="mpage" aria-labelledby="mp-${i + 1}" style="--n:${rows};--m:${all}"><div class="mhd"><h3 class="d" id="mp-${i + 1}">${esc(t('mn_page_' + (i + 1)))}</h3><img src="${M.ROOT}assets/img/s/plate-${p.plate}.webp" alt="" width="620" height="${p.h}" loading="lazy" decoding="async" draggable="false"></div>`
        + `<div class="mcols">${cols.map((c) => `<div class="mcol">${c.head ? `<h4 class="d">${esc(c.head)}</h4>` : ''}<ul>${c.items.map(line).join('')}</ul></div>`).join('')}</div></section>`;
    }).join('');
    $('#mtabs').innerHTML = `<i class="mtab-on" aria-hidden="true"></i>` + PAGES.map((p, i) => `<button type="button" data-i="${i}">${esc(t('mn_tab_' + (i + 1)))}</button>`).join('');
    ready(box); if (card) card.redraw();
  }
  function cardEvents() {
    const box = $('#mpages'), tabs = $('#mtabs'); if (!box) return;
    card = swipe(box, { turn(i) {
      $('.mtab-on', tabs).style.transform = `translateX(${i * (html.dir === 'rtl' ? -100 : 100)}%)`;
      $$('button', tabs).forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    } });
    tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) card.go(+b.dataset.i); });
    box.addEventListener('click', (e) => { const d = e.target.closest('button.ln'); if (d) openDish(M.byId[d.dataset.id]); });
    card.redraw();
  }

  // ---------- chapter 5: the signature dishes, swiped the same way, and moving on by themselves ----------
  // The line under the chosen plate fills (CSS, main.css); when it is full the next dish comes. It waits while a mouse is over the dishes, while the keyboard is in them,
  // while they are off the screen or the tab is behind another, and when the button says stop. A dish chosen by hand stays twice as long. With Reduce Motion on nothing
  // moves by itself: the dishes are swiped or chosen by hand.
  const CUT = { 23359335: 'chicken-2pc', 23359360: 'biryani-rice', 34818923: 'chicken-curry', 23359364: 'puri-bread' };
  const cut = (item, small) => `${M.ROOT}assets/img/s/cut-${CUT[item.id]}${small ? '-sm' : ''}.webp`;
  let sigs = null, dishes = null;
  // Each stands under its own name (four_1 to four_4 in content.js), with the price of the dish on the menu it shows.
  const sigWords = (item) => { const n = M.SIG.indexOf(item) + 1; return `<h4 class="d sig-n">${esc(t('four_' + n))}${M.chilli(item)}</h4><p class="price d sig-p">${price(item)}</p><p class="sig-d">${esc(t(`four_${n}_p`))}</p>`; };
  function drawSigs() {
    const row = $('#sig-row'); if (!row) return;
    const one = (item, copy) => `<div class="sig"${copy ? ' aria-hidden="true"' : ''}><div class="sig-ph"><img src="${cut(item)}" alt="" width="920" height="666" loading="lazy" decoding="async" draggable="false"></div><div class="sig-tx">${sigWords(item)}</div></div>`;
    row.innerHTML = [true, false, true].map((copy) => M.SIG.map((item) => one(item, copy)).join('')).join('');
    $('#plates').innerHTML = M.SIG.map((it, i) => `<button class="plate" type="button" data-i="${i}" aria-pressed="false" aria-label="${esc(t(`four_${i + 1}`))}"><img src="${cut(it, true)}" alt="" width="232" height="168" loading="lazy" decoding="async"><i aria-hidden="true"><b></b></i></button>`).join('');
    ready(row); if (dishes) dishes.redraw();
  }
  function sigEvents() {
    sigs = $('#sigs'); const row = $('#sig-row'), thumbs = $('#plates'), btn = $('#sig-stop'); if (!row) return;
    const hand = () => sigs.style.setProperty('--sig-ms', '10s');
    dishes = swipe(row, {
      loop: true, hand,
      // The dish that is looked at is the largest; the others stand a step back (all three copies of a dish alike).
      turn(i) { $$('.plate', thumbs).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); Array.from(row.children).forEach((d, k) => d.classList.toggle('on', k % M.SIG.length === i)); }
    });
    thumbs.addEventListener('click', (e) => { const b = e.target.closest('.plate'); if (b) { hand(); dishes.go(+b.dataset.i); } });
    dishes.redraw();
    if (M.reduce || !hasIO) return;
    let hover = false, keys = false;
    const hold = () => sigs.classList.toggle('hold', hover || keys || document.hidden);
    sigs.classList.add('run'); btn.hidden = false;
    thumbs.addEventListener('animationend', (e) => { if (e.animationName === 'sig-run') { sigs.style.setProperty('--sig-ms', '5s'); if (!dishes.by(1)) { sigs.classList.remove('run'); void sigs.offsetWidth; sigs.classList.add('run'); } } });
    btn.addEventListener('click', () => {
      const run = sigs.classList.toggle('run'); btn.setAttribute('aria-pressed', String(!run));
      btn.dataset.tAria = run ? 'sig_pause' : 'sig_play'; btn.setAttribute('aria-label', t(btn.dataset.tAria));
    });
    sigs.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; hold(); } });
    sigs.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; hold(); } });
    sigs.addEventListener('focusin', (e) => { let ring = true; try { ring = e.target.matches(':focus-visible'); } catch (err) { ring = true; } keys = ring; hold(); });
    sigs.addEventListener('focusout', () => { keys = false; hold(); });
    document.addEventListener('visibilitychange', hold);
    new IntersectionObserver((es) => sigs.classList.toggle('seen', es[es.length - 1].isIntersecting), { threshold: .4 }).observe(row);
  }

  // ---------- chapter 3: the signature: one scene, three films. Each plays through once and hands over to the next; a press on a word picks its film ----------
  // Sends the fire of a long mankal (.longm) to a place along it, 0 to 1, in so many milliseconds: assets/js/mankal.js draws it; where it cannot, the style sheet uncovers the picture
  // of the burning coals up to there.
  M.reach = (box, to, ms, even) => { box.reach = { to, ms: M.reduce ? 0 : ms || 0, even: !!even }; box.style.setProperty('--ms', box.reach.ms + 'ms'); box.style.setProperty('--at', (to * 100).toFixed(2) + '%'); };
  if (M.reduce) $$('.longm').forEach((b) => b.classList.add('plain'));
  let fireMark = () => {};
  function fireUp() {
    const sec = $('#charcoal'), film = $('#fire-film'); if (!sec || !film) return;
    const vids = $$('video', film), words = $$('.word', sec), says = $$('#beat-tx > p', sec), coal = $('.coal', sec), bed = $('.longm', coal);
    let beat = 0, seen = false, auto = 0, swapT = 0, turnT = 0;
    const want = () => seen && !document.hidden && !M.reduce;
    const load = (v) => { if (!v.src) v.src = M.film(v.dataset.film); };
    function play() {
      const i = beat, v = vids[i]; load(v); if (!v.paused) return;
      const p = v.play(); if (p && p.catch) p.catch(() => M.again(v, () => { if (beat === i && want()) play(); }));
    }
    function mark() {
      const c = coal.getBoundingClientRect(), r = words[beat].getBoundingClientRect(); if (!c.width || !r.width) return;
      const up = c.height > c.width, len = up ? c.height : c.width, x = up ? r.top + r.height / 2 - c.top : html.dir === 'rtl' ? c.right - r.left - r.width / 2 : r.left + r.width / 2 - c.left;
      coal.style.setProperty('--len', len.toFixed(1) + 'px');
      // The fire passes the middle of the word a little; back at the first word, the coals behind it go out slowly.
      const far = Math.min(1.04, x / len + .035), was = bed.reach ? bed.reach.to : 0; if (Math.abs(far - was) > .002) M.reach(bed, far, far > was ? 900 : 1500);
    }
    fireMark = mark;
    function set(i) {
      if (i === beat) { if (want()) play(); return; }
      clearTimeout(turnT); turnT = 0;
      const prev = vids[beat]; beat = i;
      vids.forEach((v, k) => { v.classList.toggle('on', k === i); v.classList.toggle('was', v === prev); });
      words.forEach((b, k) => { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      says.forEach((b, k) => b.classList.toggle('on', k === i));
      try { if (vids[i].currentTime) vids[i].currentTime = 0; } catch (e) {}
      if (want()) play();
      clearTimeout(swapT); swapT = setTimeout(() => vids.forEach((v, k) => { v.classList.remove('was'); if (k !== beat && !v.paused) v.pause(); }), 660);
      if (want()) { const next = vids[(i + 1) % vids.length]; next.preload = 'auto'; load(next); }   // the next film is ready before its turn
      mark();
    }
    words.forEach((b, k) => b.addEventListener('click', () => set(k)));
    vids.forEach((v, k) => {
      // It hands over while it is still moving: the change takes .62 s, so it begins that long before the film's last picture.
      const on = () => { if (k === beat && want()) set((k + 1) % vids.length); };
      v.addEventListener('timeupdate', () => { if (v.duration && v.duration - v.currentTime < .8 && !turnT) turnT = setTimeout(() => { turnT = 0; on(); }, Math.max(0, (v.duration - v.currentTime - .64) * 1000)); });
      v.addEventListener('ended', on);
      // The phone stopped it by itself: it starts again, four times at most by itself, after that at the next touch.
      v.addEventListener('pause', () => setTimeout(() => { if (k !== beat || !want() || !v.paused || v.ended) return; if (auto++ < 4) play(); else M.again(v, () => { if (beat === k && want()) play(); }); }, 350));
    });
    const sync = () => { if (want()) play(); else vids.forEach((v) => { if (!v.paused) v.pause(); }); };
    mark();
    if (M.reduce || !hasIO) return;
    document.addEventListener('visibilitychange', sync); addEventListener('pageshow', sync);
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; sync(); if (seen) mark(); }, { threshold: .2 }).observe(film);
  }

  // ---------- chapter 3: the reels from Instagram: each one's name, under it and on its buttons, in the page's language (the strip itself: assets/js/strip.js) ----------
  function nameReels() {
    $$('#reels .rl').forEach((w) => {
      const r = REELS.find((x) => x.file === w.dataset.reel); if (!r) return;
      const name = r[M.lang] || r.en;
      const p = $('p', w); p.textContent = name; p.dir = M.lang === 'ar' ? 'rtl' : 'ltr';
      $('video', w).setAttribute('aria-label', t('watch_film', { n: name }));
      const a = $('.reel-open', w); if (a) a.setAttribute('aria-label', `${t('reel_open')}: ${name}`);
      $('.reel-play', w).setAttribute('aria-label', `${t('reels_play')}: ${name}`);
      $('.reel-sound', w).setAttribute('aria-label', `${t('reels_sound')}: ${name}`);
    });
  }

  // ---------- chapter 4: the nine branches ----------
  // The names stand beside the slips (core.js draws those). A press on a name swipes that branch's slip in, sideways: the page itself never moves. Swiped by hand, the names follow. On
  // laptops one live coal glides to the chosen name. The usual order is the restaurant's own; it changes only when a visitor asks for it (near), and then the page says how it was reckoned:
  // in a straight line, from the place their device gives. That place stays in the page. Without it every branch is still there to be chosen.
  let slips = null, coalTo = () => {};
  const km = (a, b) => { const r = Math.PI / 180, x = Math.sin((b[0] - a[0]) * r / 2), y = Math.sin((b[1] - a[1]) * r / 2); return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a[0] * r) * Math.cos(b[0] * r) * y * y)); };
  function placesUp() {
    const row = $('#places'), names = $('#br-names'), near = $('#near'), say = $('#near-say'); if (!row || !names) return;
    const usual = BUSINESS.branches.map((b) => b.key), coal = $('.br-coal', names), slip = (k) => $('#br-' + k), name = (k) => $(`[data-b="${k}"]`, names);
    usual.forEach((k) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'br-name d'; b.dataset.b = k; b.dataset.t = 'br_' + k;
      b.setAttribute('aria-controls', 'br-' + k); b.setAttribute('aria-pressed', 'false'); names.appendChild(b);
    });
    let far = null, said = null, busy = false, close = false, mapT = 0;
    coalTo = () => { const on = $('.br-name[aria-pressed="true"]', names); if (coal && on) coal.style.transform = `translateY(${(on.offsetTop + on.offsetHeight / 2).toFixed(1)}px)`; };
    // The map of the slip in front, and of the one after it, once the row has come to rest and the chapter is near the window.
    const maps = () => { clearTimeout(mapT); if (close) mapT = setTimeout(() => [0, 1].forEach((d) => M.showMap(row.children[slips.i + d])), 280); };
    slips = swipe(row, { turn(i) { $$('.br-name', names).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); coalTo(); maps(); } });
    names.addEventListener('click', (e) => { const b = e.target.closest('.br-name'); if (b) slips.go($$('.br-name', names).indexOf(b)); });
    if (hasIO) new IntersectionObserver((es, io) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); close = true; maps(); }, { rootMargin: '1200px 0px' }).observe(row); else close = true;

    const tell = (k, n) => { said = k && [k, n]; say.textContent = k ? t(k, n === undefined ? null : { n: M.digits(n) }) : ''; };
    const dist = (n) => (n < 10 ? n.toFixed(1) : String(Math.round(n))).replace('.', M.lang === 'ar' ? '\u066B' : '.');
    const words = () => {
      usual.forEach((k) => { const p = $('.far', slip(k)); p.hidden = !far; p.textContent = far ? t('near_far', { n: M.digits(dist(far[k])) }) : ''; });
      const w = $('span', near); w.dataset.t = far ? 'near_reset' : 'near'; w.textContent = t(w.dataset.t); w.dataset.other = t(far ? 'near' : 'near_reset'); if (said) tell(said[0], said[1]);
    };
    const sort = (at) => {
      far = null; const order = usual.slice();
      if (at) { far = {}; BUSINESS.branches.forEach((b) => { far[b.key] = km(at, b.at); }); order.sort((a, b) => far[a] - far[b]); }
      order.forEach((k) => { row.appendChild(slip(k)); names.appendChild(name(k)); }); words(); slips.i = 0; slips.redraw();
    };
    near.addEventListener('click', () => {
      if (busy) return; if (far) { sort(null); tell(null); return; }
      if (!navigator.geolocation) { tell('near_no'); return; }
      busy = true; near.setAttribute('aria-disabled', 'true'); tell('near_busy');
      const done = () => { busy = false; near.removeAttribute('aria-disabled'); };
      navigator.geolocation.getCurrentPosition((p) => {
        done(); const rough = p.coords.accuracy / 1000; sort([p.coords.latitude, p.coords.longitude]);
        if (rough > 2) tell('near_rough', Math.round(rough)); else tell('near_done');
      }, () => { done(); tell('near_no'); }, { timeout: 12000, maximumAge: 120000 });
    });
    M.onLang(() => { words(); requestAnimationFrame(() => slips.redraw()); });
  }
  // The two tours play one at a time: the first to start, or the one of the slip under the mouse.
  function toursUp() {
    const box = $('.places'); if (!box) return;
    box.addEventListener('play', (e) => $$('.place-tour video', box).forEach((v) => { if (v !== e.target && !v.paused) v.pause(); }), true);
    $$('.place', box).forEach((pl) => pl.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || M.reduce) return;
      const v = $('.place-tour video', pl); if (!v || !v.paused || $('.place-tour.sound', box)) return;
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      const p = v.play(); if (p && p.catch) p.catch(() => {});
    }));
  }

  // ---------- chapter 2: the story, along one long mankal: a coal for every year since 1985 ----------
  // The coals lie there unlit (assets/img/coal/row-cold). A burning match lights the first one, 1985, and its fire goes through the years to today's (storyUp), where one flame stays on.
  // The picture is LONG years long and begins half a year before 1985. The four parts of the story (index.html) each wait for the fire to come to their own coal.
  const LONG = 50.4, OPENED = 1985, THIS = Math.max(2026, new Date().getFullYear()), LAST = THIS - OPENED;
  const upright = matchMedia('(max-width: 699px)');
  let burnt = -1, relay = () => {};   // the year the fire has reached; and, when the story is drawn again in the other language, the fire measures its row anew
  function drawStory() {
    const big = $('#year'), ol = $('#dates'); if (!ol) return;
    big.innerHTML = [...M.digits(OPENED)].map((d, i) => `<span><i style="--i:${i}">${d}</i></span>`).join('');
    // The last part ends at today's coal, wherever this year has brought it.
    const last = $('li[data-k="now"], li.now', ol); if (last) { last.className = 'now'; last.dataset.k = LAST; last.style.setProperty('--k', LAST - 11); }
    const tens = []; for (let y = Math.ceil((OPENED + 1) / 10) * 10; y < THIS - 2; y += 10) tens.push(y);
    $('#tens').innerHTML = tens.map((y) => `<span data-k="${y - OPENED}" style="--k:${y - OPENED}">${M.digits(y)}</span>`).join('');
    $('#years').style.setProperty('--n', LAST + 1);
    sizeStory(); to(burnt); relay();
  }
  // A phone: the row stands beside the words, and a year takes as much room as they need, so today's coal lies beside the word "Today".
  function sizeStory() {
    const box = $('#years'); if (!box) return; if (!upright.matches) { box.style.removeProperty('--p'); return; }
    const y = $('#dates li:last-child .yr'); if (!y) return; const p = (y.getBoundingClientRect().top + y.offsetHeight / 2 - box.getBoundingClientRect().top) / (LAST + .5);
    box.style.setProperty('--p', Math.max(14, Math.min(19, p)).toFixed(2) + 'px');
  }
  function to(k, ms, even) { burnt = k; M.reach($('#coals'), k < 0 ? 0 : (k + 2.05) / LONG, ms, even); mark(k); }
  // What the fire has reached: the dated lines come up at their own coals, and behind it the tens. (keep: lines that were read already stay.)
  function mark(k, keep) {
    burnt = k;
    if (!keep) $$('#dates li').forEach((li) => li.classList.toggle('yet', +li.dataset.k > k));
    $$('#tens span').forEach((x) => x.classList.toggle('on', +x.dataset.k + 2 <= k));
  }
  function storyUp() {
    const box = $('#coals'), all = $('#years'), at = $('#yr-at'), el = $('#year'), air = $('#blaze'); if (!box) return;
    if (M.reduce || !hasIO) { to(LAST); return; }
    // The four digits of the year rise into their places the first time they are seen.
    el.classList.add('wait');
    const up = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; up.disconnect(); el.classList.add('up'); el.classList.remove('wait'); }, { threshold: .55 }); up.observe(el);
    all.classList.add('cold');

    // THE FIRE. cold: nothing burns yet. match: a burning match comes in from the edge of the window and lights 1985. burn: the fire goes on from there: along a row that lies down it
    // runs from dated line to dated line; down an upright one (a phone) it goes ahead of the reader, never further than they can see. lit: it has come to today, one flame stays on, and
    // a mouse calls it back to any year. Everything here is reckoned in years: `place` is the year the fire stands on, 0 for 1985.
    const COLD = -2.05, IN = 680, HOLD = 560, OUT = 460, cv = $('canvas', air), stick = $('.match', air), foot = $('.bar'), CALM = .78;
    let fl = null, tried = false, g = null, state = 'cold', place = COLD, hot = 0, pow = 0, speed = 0, lean = 0, t0 = 0, leg = 0, legs = [], call = null, from = 0, since = 0, last = 0, clock = 0, on = false, seen = false, came = 0, noted = -9, turn = 1, stays = [];
    const cut = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (z) => z * z * (3 - 2 * z), away = (z) => 1 - Math.pow(1 - z, 3);
    // Out of sight, the year that rides beside the fire goes back to the beginning: left where it was, it would make a narrower window too wide.
    const home = () => { if (state !== 'burn' && call === null) at.style.transform = ''; };
    at.addEventListener('transitionend', (e) => { if (e.propertyName === 'opacity') home(); });
    // Where everything lies, in points from the upper left corner of the air over the row; measured anew when the window or the language changes.
    function measure() {
      home(); const c = air.getBoundingClientRect(), r = box.getBoundingClientRect(), upr = upright.matches, rtl = html.dir === 'rtl', p = (upr ? r.height : r.width) / LONG; if (!p || !c.width) return false;
      const x = r.left - c.left, y = r.top - c.top, H = p * (upr ? 4.1 : 4.4);
      const spot = (k) => (upr ? [x + r.width / 2, y + (k + 1.25) * p] : [rtl ? x + r.width - (k + 1) * p : x + (k + 1) * p, y + r.height * .66]);
      // The match is held from the reader's side, its head up: `a` is where its wood points to, seen from its head. On a phone it reaches in from the far side of the window, on a laptop
      // from below, across the paper where the dated lines are not written yet; `path` is how far along that way its head starts, out of sight. Its size (u) follows from that.
      const a = upr ? 27 : 52, s0 = spot(0), dir = [Math.cos(a * Math.PI / 180) * (rtl ? -1 : 1), Math.sin(a * Math.PI / 180)], head = upr ? [s0[0] + dir[0] * p * .3, s0[1] - p * .3] : [s0[0] + dir[0] * p * .3, s0[1] - r.height * .16];
      const reach = upr ? (rtl ? head[0] : c.width - head[0]) / Math.abs(dir[0]) : (c.height - head[1]) / dir[1], path = reach + (upr ? 40 : H + 20), u = cut(reach / 16, 24, 46); stick.style.setProperty('--u', u.toFixed(2) + 'px');
      const rows = $$('#dates li').map((li) => { const q = li.getBoundingClientRect(); return [(q.top - r.top) / p - 2.2, (q.bottom - r.top) / p + .2]; });
      // The part of the air in which flames can stand: over the row, with room for the one that comes in with the match, which leans and stands higher than the others.
      const rise = H * (upr ? 1 : .92), l = upr ? Math.max(0, x - p * 3) : 0, over = [l, Math.max(0, y - rise), upr ? Math.min(c.width, x + r.width + p * 3) - l : c.width, r.height + Math.min(y, rise)];
      g = { p, H, upr, rtl, spot, a, dir, head, path, u, rows, bed: upr ? [x + r.width * .1, y, x + r.width * .9, y + r.height] : [x, y + r.height * .08, x + r.width, y + r.height * .94] };
      if (fl) fl.place(...over); return true;
    }
    relay = () => { if (fl || g) requestAnimationFrame(measure); };
    let rT = 0; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(measure, 170); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (g) measure(); });

    const told = () => all.classList.contains('lit');   // every line has come up once
    const glow = () => { box.reach = { to: cut((place + 2.05) / LONG, 0, 1), ms: 0, hot }; if (box.classList.contains('plain')) M.reach(box, box.reach.to, 0); };
    function lit() {
      if (state === 'lit') return; state = 'lit'; place = from = LAST; since = performance.now(); call = null; hot = 0; all.classList.remove('going', 'near', 'struck'); all.classList.add('lit'); mark(LAST); glow();
    }
    // (The air keeps what was drawn last: it is wiped, or the flame of a match that was still on its way would stay standing on the words.)
    function cold() { state = 'cold'; place = COLD; pow = hot = speed = lean = 0; came = 0; noted = -9; stays = []; all.classList.remove('going', 'near', 'struck', 'at'); $$('#tens span').forEach((x) => x.classList.remove('on')); glow(); if (fl && g) { fl.carry(0, 0); fl.draw([], g.bed); } }
    function strike(now) {
      state = 'match'; t0 = now; pow = .74; clock = Math.random() * 40; stays = []; all.classList.add('struck');
    }
    // The dated lines are the stops of a row that lies down.
    function burn(now) {
      state = 'burn'; place = Math.max(0, place); const ks = $$('#dates li').map((li) => +li.dataset.k).filter((k, i, l) => k > 0 && l.indexOf(k) === i); legs = []; let a = 0;
      ks.concat(ks.indexOf(LAST) < 0 ? LAST : []).forEach((k) => { legs.push({ a, b: k, ms: 420 + (k - a) * 68 }); a = k; }); leg = 0; since = now;
      all.classList.add('going');
    }
    const below = () => box.getBoundingClientRect().top;
    function step(now, dt) {
      const was = place;
      if (state === 'cold') {
        if (!seen || !came || now < (M.busy || 0) + 260) return;
        // First the four digits, then the match; and it waits a little for the row to come up the window, so that it can be seen coming.
        const wait = now - came, bare = box.classList.contains('plain') || (tried && !fl), set = bare || (box.classList.contains('live') && fl && fl.ready && stick.naturalWidth > 0), y = below() + g.p; if (!set && wait < 2600) return;
        if (!box.classList.contains('live')) box.classList.add('plain');   // the living coals have not come: the still ones are lit
        if (g.upr) { if (y > innerHeight * (wait > 1800 ? .8 : .62)) return; if (bare || !set || y < innerHeight * .08) { place = 0; burn(now); return; } }
        else { if (wait < 650 || y > (innerHeight - (foot ? foot.offsetHeight : 0)) * (wait > 1800 ? .8 : .72)) return; if (bare || !set) { place = 0; burn(now); return; } }   // (a phone on its side: above its bar)
        strike(now); return;
      }
      if (state === 'match') {
        const t = now - t0 - IN; if (t > 0) { const z = Math.min(1, t / HOLD); place = COLD - COLD * soft(z); hot = z; }
        if (g.upr && below() + g.p < 0) { all.classList.remove('struck'); t0 = 0; burn(now); return; }   // the reader has gone on: so does the fire
        if (t >= HOLD) burn(now);
      } else if (state === 'burn') {
        if (g.upr) {
          const far = cut(Math.floor((innerHeight * .78 - below()) / g.p - 1), 0, LAST), gap = Math.max(0, far - place), want = Math.min(gap * 3.4, 13 + Math.max(0, gap - 16) * 3.4);
          speed += (want - speed) * Math.min(1, dt * (want > speed ? 5 : 11)); place = Math.min(Math.max(place, far), place + speed * dt);
        } else {
          let q = legs[leg]; while (q && now - since >= q.ms) { place = q.b; since += q.ms; q = legs[++leg]; }
          if (q) { const z = (now - since) / q.ms; place = q.a + (q.b - q.a) * soft(z); }
        }
        hot += ((place - was > .02 ? 1 : .35) - hot) * Math.min(1, dt * 5);
        if (place > LAST - .04) { lit(); return; }
      } else {
        const aim = call === null ? LAST : call, z = Math.min(1, (now - since) / (call === null ? 620 : 240)); place = from + (aim - from) * away(z); hot *= Math.max(0, 1 - dt * 3);
      }
      const v = dt ? (place - was) / dt : 0; lean += (v - lean) * Math.min(1, dt * 9);   // in years a second
      // Each coal the fire goes through keeps a flame of its own for a while.
      if (state === 'burn' || state === 'match') for (let k = Math.max(0, Math.floor(was) + 1); k <= Math.floor(place) && k < LAST; k++) stays.push({ k: k + (Math.random() - .5) * .5, t: now, life: 900 + Math.random() * 900, big: .38 + Math.random() * .42, pic: Math.random() * 48, turn: (turn = -turn), off: Math.random() - .5 });
      const k = Math.floor(place + .3); if (state === 'burn' && k !== burnt && now - t0 > IN + HOLD + (g.upr ? 390 : 230)) mark(Math.max(0, k), told());   // the first line is written when the match has left its place
      glow();
    }
    function paint(now, dt) {
      clock += dt * 24; const moving = state === 'burn' && Math.abs(lean) > 1.2, list = [], s = g.spot(Math.max(0, place)); let x = s[0], y = s[1], tip = 0, d = 0, sx = 0, sy = 0;
      let want = state === 'match' ? (now - t0 < IN ? .74 : g.upr ? 1 : 1.3) : state === 'burn' ? (moving || !g.upr ? 1 : .7) : call !== null ? .84 : CALM;
      pow += (want - pow) * Math.min(1, dt * (want > pow ? 8 : 3));
      if (all.classList.contains('struck')) {
        // The match comes in along its own wood and carries its flame along (sx, sy: how far both still have to go), rests on the coal, and goes back without it.
        const t = now - t0; d = t < IN ? 1 - away(t / IN) : t < IN + HOLD ? 0 : Math.pow((t - IN - HOLD) / OUT, 2);
        const px = g.head[0] + g.dir[0] * g.path * d, py = g.head[1] + g.dir[1] * g.path * d + (t > IN && t < IN + HOLD ? Math.sin((t - IN) / HOLD * Math.PI) * g.p * .12 : 0);
        stick.style.transform = `translate(${(px - g.u * 16.16).toFixed(1)}px, ${(py - g.u * .3611).toFixed(1)}px) rotate(${g.rtl ? -g.a : 180 + g.a}deg)${g.rtl ? '' : ' scaleY(-1)'}`;
        if (d >= 1 && t > IN) all.classList.remove('struck');
        if (state === 'match') { const z = soft(cut((t - IN) / (HOLD * .8), 0, 1)); x = px + (x - px) * z; y = py + (y - py) * z; if (t < IN) { tip = g.dir[0] * g.H * .5 * Math.pow(1 - t / IN, 2); sx = px - g.head[0]; sy = py - g.head[1]; } }
      }
      box.lamp = [(Math.max(0, place) + 1) / LONG, Math.min(1.2, pow) * (state === 'match' ? Math.pow(1 - Math.min(1, d), 2) : 1)];
      const back = g.upr ? 0 : cut(-lean * g.p * (g.rtl ? -1 : 1) * .11, -g.H * .62, g.H * .62), tall = g.upr ? 1 + cut(lean * .012, 0, .22) : 1 - cut(Math.abs(lean) * .008, 0, .14);
      list.push({ x, y, h: g.H * pow * tall, lean: tip + back, pic: clock, s: 1, w: 1 + .12 * (1 - Math.min(1, pow)), turn: 1 });
      // While it moves the fire is a body of three flames, not one.
      if (state === 'burn') [[.95, .8, 17], [1.8, .62, 31]].forEach((q, i) => { const m = cut((place - q[0]) * 1.4, 0, 1) * cut((pow - .55) * 2.6, 0, 1); if (m < .05) return; const c = g.spot(place - q[0]); list.push({ x: c[0] + (g.upr ? (i ? -.5 : .55) * g.p : 0), y: c[1] + (g.upr ? 0 : (i ? .3 : -.35) * g.p), h: g.H * pow * q[1] * tall * (.5 + .5 * m), lean: back * .8, pic: clock + q[2], s: m, w: 1.1, turn: i ? 1 : -1 }); });
      stays = stays.filter((q) => now - q.t < q.life); while (fl && stays.length > fl.room - 3) stays.shift();
      stays.forEach((q) => {
        const z = (now - q.t) / q.life, h = Math.min(1, z * 6) * (1 - soft(z)), c = g.spot(q.k); if (h < .06) return;
        list.push({ x: c[0] + (g.upr ? q.off * g.p * 1.1 : 0), y: c[1] + (g.upr ? 0 : q.off * g.p * .9), h: g.H * q.big * (.45 + .55 * h), lean: back * .35 * (1 - z), pic: q.pic + clock, s: Math.min(1, h * 1.5), w: 1.05, turn: q.turn });
      });
      if (fl) { fl.carry(sx, sy); fl.draw(list, g.bed); }
      // The year beside the fire.
      if (state === 'burn') {
        const k = Math.max(0, Math.floor(place + .3)); if (k !== noted) { noted = k; at.textContent = M.digits(OPENED + k); }
        if (g.upr) { at.style.transform = `translateY(${((place + .75) * g.p).toFixed(1)}px) translateY(-50%)`; all.classList.toggle('near', g.rows.some((q) => place > q[0] && place < q[1])); }
        else at.style.transform = `translateX(${((place + .5 + 1.15) * g.p * (g.rtl ? -1 : 1)).toFixed(1)}px)`;
      }
    }
    function frame(now) {
      if (!on) return; if (!seen || document.hidden) { on = false; return; }
      requestAnimationFrame(frame);
      const calm = state === 'lit' && !stays.length && now - since > 900; if (now < (M.busy || 0) || now - last < (calm ? 31 : 13)) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now; if (!g && !measure()) return;
      step(now, dt); if (state !== 'cold') paint(now, dt);
    }
    function go() { if (on || !seen || document.hidden) return; on = true; last = performance.now(); requestAnimationFrame(frame); }
    document.addEventListener('visibilitychange', go);
    // Near: the flames are fetched. Most of the row on the screen (a phone: its beginning): the match comes. Off the screen: whatever still waited to be lit is, so no line stays hidden;
    // and the next time the reader comes to the chapter, the fire is lit before their eyes again.
    const flames = () => { tried = true; fl = M.flames ? M.flames(cv) : null; measure(); };
    const far = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; far.disconnect(); if (M.flames || document.readyState === 'complete') flames(); else addEventListener('load', flames, { once: true }); }, { rootMargin: '900px 0px' }); far.observe(box);
    // (A phone's row is longer than its window: whoever scrolls back up into it finds it lit, and only its beginning, reached by a press on a name, is lit anew.)
    const anew = (e) => { if (state === 'lit' && upright.matches && e.isIntersecting && e.boundingClientRect.top > innerHeight * .25) cold(); };
    new IntersectionObserver((es) => {
      const e = es[es.length - 1], was = seen; seen = e.isIntersecting;
      if (!seen) { if (all.classList.contains('lit') || state !== 'cold') { lit(); if (!upright.matches || e.boundingClientRect.top > 0) cold(); } return; }
      if (!was) anew(e);
      if (!came && (upright.matches || e.intersectionRatio >= .7)) { came = performance.now(); measure(); } go();
    }, { threshold: [0, .02, .7] }).observe(box);
    new IntersectionObserver((es) => { if (!seen) anew(es[es.length - 1]); }, { rootMargin: '0px 0px 99999px 0px' }).observe(box);   // from past the row to above it in one leap
    // A mouse on the row: the fire goes back to the year under it, and the year rides above its coal.
    box.addEventListener('pointermove', (e) => {
      if (state !== 'lit' || !g || g.upr || e.pointerType === 'touch') return;
      const r = box.getBoundingClientRect(), x = (g.rtl ? r.right - e.clientX : e.clientX - r.left) - g.p * .5, k = cut(Math.floor(x / g.p), 0, LAST);
      if (k === call) return;
      const first = call === null; from = place; since = performance.now(); call = k; at.textContent = M.digits(OPENED + k);
      if (first) at.style.transition = 'none';   // it comes up at its coal, and glides only from there
      at.style.transform = `translateX(${((k + .5) * g.p * (g.rtl ? -1 : 1)).toFixed(1)}px) translateX(${g.rtl ? 50 : -50}%)`;
      if (first) { void at.offsetWidth; at.style.transition = ''; } all.classList.add('at'); mark(k);
    });
    box.addEventListener('pointerleave', () => { if (state !== 'lit' || call === null) return; all.classList.remove('at'); from = place; since = performance.now(); call = null; mark(LAST); });
  }

  // ---------- the menu page ----------
  // Every section of the menu, drawn from menu-data.js: a printed list (the name and the price on one dotted line, as on the card of the home page, and what is in the dish, in
  // full), and beside it, or over it on a phone, the dishes' photos in one row that walks along (walkUp, below). A press on a dish or on its photo opens the photo large. A dish
  // without a photo stands at the end of its section, what is in it printed on a slip like a receipt; a section without any photo (the drinks) is the list alone. In a section
  // of one dish the title is the dish: it carries the price itself.
  let q = '';
  const SIZES = { walk: '(min-width: 700px) 42vw, 70vw', solo: '(min-width: 1200px) 25vw, (min-width: 700px) 42vw, 92vw' };
  // The photo the menu page opens with, fetched before the page is asked for (polish.js): the page then comes in with its first picture already on it.
  M.firstPhoto = () => { const i = MENU[0].items.find(shot); if (i) document.createElement('div').innerHTML = photo(i, SIZES.walk, true); };
  // On the slip every part of the meal has its own line, its number in front.
  const slip = (item) => {
    const lines = desc(item).split(/[,\u060C]\s*/).map((x) => x.match(/^(?:([\d\u0660-\u0669]+)\s+)?(.*)$/)), nums = lines.some((m) => m[1]);
    return `<span class="paper${nums ? ' nums' : ''}">${lines.map((m) => `<span class="pl">${nums ? `<b>${m[1] || ''}</b> ` : ''}<span>${esc(m[2])}</span></span>`).join('')}</span>`;
  };
  const face = (item, sizes, now) => (shot(item) ? `<span class="ph">${photo(item, sizes, now)}</span>` : desc(item) ? slip(item) : '');
  function dish(item, solo) {
    const tx = inside(item), box = solo ? face(item, SIZES.solo) : '';
    const words = `<span class="tx">${solo ? `<span class="sr">${esc(item[M.lang])}</span>` : title(item)}${tx ? `<span class="s">${esc(tx)}</span>` : ''}</span>`;
    return shot(item) ? `<button class="dish" type="button" data-id="${item.id}">${box}${words}</button>` : `<div class="dish${box ? ' onslip' : ' plain'}" data-id="${item.id}">${box}${words}</div>`;
  }
  function drawMenu() {
    $('#msecs').innerHTML = MENU.map((c) => {
      const k = esc(c.key), one = c.items.length === 1 && c.items[0], list = c.items.filter(shot).concat(c.items.filter((i) => !shot(i))), kind = one ? 'solo' : c.items.some(shot) ? 'walk' : 'list';
      const head = one ? `<h2 class="d" id="h-${k}">${title(one)}</h2>` : `<h2 class="d" id="h-${k}">${esc(c[M.lang])}</h2>`;
      const show = kind === 'walk' ? `<div class="show" aria-hidden="true"><div class="frame"><div class="belt">${list.map((i, n) => `<div class="leaf" data-id="${i.id}">${face(i, SIZES.walk, c === MENU[0] && !n)}</div>`).join('')}</div></div></div>` : '';
      return `<section class="msec ${kind}" id="${k}" aria-labelledby="h-${k}">${head}${show}<div class="dishes">${list.map((i) => dish(i, !!one)).join('')}</div></section>`;
    }).join('');
    const names = MENU.map((c) => `<a href="#${esc(c.key)}">${esc(c[M.lang])}</a>`);
    $('#tabs').innerHTML = names.join('');
    $$('.lg-ch').forEach((x) => { x.innerHTML = M.chilli({ spicy: true }); });
    walkUp(); tabOn = null; filter();
  }

  // ---------- the menu page: the photos walk along ----------
  // The photos of a section stand in one row, and the row stays in the window while the list goes by. It turns, one photo after the other like the photos on a phone, to the
  // dish that is being read: on a phone, where the row stands over the list with the last and the next photo at its sides, the dish right under it; on wider windows, where
  // one large photo stands beside the list, the dish at the height of the photo. A finger or the mouse on the photo turns it by hand and the list follows; a mouse or the
  // keyboard on a dish calls its photo. The marked dish is the one in the photo. The row is there for the eye alone: everything it does, the list does too.
  const over = matchMedia('(max-width: 699px)');   // the photos stand over the list
  let walks = [], walkTick = false;
  function walkUp() {
    walks = $$('.msec.walk').map((el) => {
      const show = $('.show', el), belt = $('.belt', el), list = $('.dishes', el), w = { el, show, belt, list, pics: Array.from(belt.children), rows: Array.from(list.children), i: -1, lead: -1, on: false, y0: 0 };
      const call = (row, on) => { w.on = on; w.y0 = scrollY; if (row) { w.lead = w.rows.indexOf(row); turnTo(w, w.lead); } };
      list.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') { const d = e.target.closest('.dish'); if (d) call(d, true); } });
      list.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') call(null, false); });
      list.addEventListener('focusin', (e) => { let ring = true; try { ring = e.target.matches(':focus-visible'); } catch (err) { ring = true; } if (ring) call(e.target.closest('.dish'), true); });
      list.addEventListener('focusout', () => call(null, false));
      hands(w); return w;
    });
  }
  // Places are measured once, and again when the window, the fonts or the search change them; while the page scrolls only the section's own place is read.
  function sizeWalks() {
    if (!walks.length) return;
    const low = $('.bar'), step = $('#tabbar .tabs'), under = $('#tabbar').offsetHeight - (step && !wide.matches ? step.offsetTop : 0), foot = low && low.offsetParent !== null || (low && getComputedStyle(low).display !== 'none') ? low.offsetHeight : 0, H = innerHeight - foot;
    let tall = 0; walks.forEach((w) => { tall = tall || w.show.offsetHeight; });
    if (!over.matches && tall) $('#msecs').style.setProperty('--st', Math.round(Math.max(under + 18, (under + H - tall) / 2)) + 'px');
    walks.forEach((w) => {
      w.pics.forEach((p, k) => { p.hidden = w.rows[k].hidden; }); w.live = w.rows.map((r, k) => k).filter((k) => !w.rows[k].hidden); if (!w.live.length) return;
      const top = w.el.getBoundingClientRect().top, wide1 = w.show.clientWidth;
      w.at = w.rows.map((r) => { const b = r.getBoundingClientRect(); return [b.top - top, b.height]; }); w.x = w.pics.map((p) => (wide1 - p.offsetWidth) / 2 - p.offsetLeft - (p.offsetParent === w.belt ? w.belt.offsetLeft : 0));
      const cs = getComputedStyle(w.el); w.pad = parseFloat(cs.paddingTop) || 0; w.all = w.el.offsetHeight; w.tall = w.show.offsetHeight;
      const first = w.at[w.live[0]], last = w.at[w.live[w.live.length - 1]]; w.from = first[0]; w.long = last[0] + last[1] - first[0];
      // Beside the list: from the moment the whole photo can be seen until it leaves, the line of reading goes from the first dish to the last.
      // (A section that stands at the top of the page begins with its first dish, and one at its foot ends with its last.)
      const pin = parseFloat(getComputedStyle(w.show).top) || 0, spare = Math.max(0, H - under - w.tall - 30) * .45, still = top + scrollY + w.pad, end = html.scrollHeight - innerHeight;
      w.a = Math.min(pin + spare, still); w.b = Math.min(w.a - 1, Math.max(pin - Math.max(0, w.all - w.pad - (parseFloat(cs.paddingBottom) || 0) - w.tall) - spare, still - end));
      const k = w.i >= 0 && !w.rows[w.i].hidden ? w.i : w.live[0]; w.i = -1; turnTo(w, k);
    });
    walkOn();
  }
  function reading(w, top) {
    const line = over.matches ? w.show.getBoundingClientRect().bottom - top : w.from + w.long * Math.max(0, Math.min(1, (w.a - top - w.pad) / Math.max(1, w.a - w.b)));
    for (let n = 0; n < w.live.length; n++) { const r = w.at[w.live[n]]; if (r[0] + (over.matches ? 24 : r[1]) > line) return w.live[n]; }   // under the photos: while its name can be read
    return w.live[w.live.length - 1];
  }
  function walkOn() {
    walkTick = false;
    walks.forEach((w) => {
      if (!w.live || !w.live.length || w.held) return; const top = w.el.getBoundingClientRect().top; if (top > innerHeight || top + w.all < 0) return;
      // A photo turned by hand stays until the visitor reads on.
      if (w.lead >= 0 && (w.on || Math.abs(scrollY - w.y0) < 60)) return;
      w.lead = -1; turnTo(w, reading(w, top));
    });
  }
  const lay = (w, by) => { w.belt.style.transform = `translate3d(${(w.x[w.i] + (by || 0)).toFixed(1)}px, 0, 0)`; };
  function turnTo(w, k) {
    if (k === w.i || !w.x) return; w.i = k; lay(w);
    w.pics.forEach((p, n) => { p.classList.toggle('on', n === k); w.rows[n].classList.toggle('on', n === k); if (Math.abs(n - k) < 4) { const im = $('img', p); if (im) im.loading = 'eager'; } });
  }
  // The photo in the hand: it follows the finger, turns to the next one when it is let go of with speed or past a quarter of its width, and gives way a little at both ends.
  function hands(w) {
    let g = null, held = false;
    const next = (d) => { const n = w.live.indexOf(w.i) + d; return n < 0 || n >= w.live.length ? -1 : w.live[n]; }, way = () => (html.dir === 'rtl' ? 1 : -1);
    w.show.addEventListener('pointerdown', (e) => { held = false; if (e.button || !w.live) return; g = { id: e.pointerId, x: e.clientX, lx: e.clientX, lt: e.timeStamp, v: 0, on: false }; });
    w.show.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return; let d = e.clientX - g.x;
      if (!g.on) { if (Math.abs(d) < 7) return; g.on = held = w.held = true; g.x = e.clientX; w.belt.classList.add('held'); try { w.show.setPointerCapture(e.pointerId); } catch (err) {} return; }
      const ms = Math.max(1, e.timeStamp - g.lt); g.v = g.v * .5 + ((e.clientX - g.lx) / ms) * .5; g.lx = e.clientX; g.lt = e.timeStamp; g.d = d;
      if (next(d * way() > 0 ? 1 : -1) < 0) d *= .3; lay(w, d);
    });
    const drop = (e) => {
      if (!g) return; const h = g; g = null; if (!h.on) return; w.held = false; w.belt.classList.remove('held');
      const d = (h.d || 0) * way(), v = e.type === 'pointerup' && e.timeStamp - h.lt < 90 ? h.v * way() : 0, go = v > .25 || d > w.pics[w.i].offsetWidth * .25 ? 1 : v < -.25 || d < -w.pics[w.i].offsetWidth * .25 ? -1 : 0, k = go ? next(go) : -1;
      if (k < 0) { lay(w); return; }
      w.lead = k; w.on = false; w.y0 = scrollY; turnTo(w, k);
      // The dish has to be in sight: the page follows when it is not.
      const r = w.rows[k].getBoundingClientRect(), hi = over.matches ? w.show.getBoundingClientRect().bottom : $('#tabbar').offsetHeight + 16, lo = innerHeight - (wide.matches ? 12 : $('.bar').offsetHeight + 8), by = r.top < hi ? r.top - hi - 2 : r.bottom > lo ? r.bottom - lo : 0;
      if (by) { w.y0 = scrollY + by; w.on = true; jumpTo(scrollY + by, M.reduce ? 'instant' : 'smooth'); setTimeout(() => { w.on = false; }, 700); }
    };
    w.show.addEventListener('pointerup', drop); w.show.addEventListener('pointercancel', drop);
    w.show.addEventListener('dragstart', (e) => e.preventDefault());
    w.show.addEventListener('click', (e) => { if (held) { held = false; return; } const p = e.target.closest('.leaf'); if (!p) return; const k = w.pics.indexOf(p); if (k !== w.i) { w.lead = k; w.on = false; w.y0 = scrollY; turnTo(w, k); } else if (shot(M.byId[p.dataset.id])) openDish(M.byId[p.dataset.id]); });
  }
  // ---------- a dish's photo, large: every dish that has one, in the menu's order, swiped from one to the next like the photos on a phone ----------
  let album = null, inAlbum = [];
  const frame = (item) => `<div class="shot" role="group" aria-label="${esc(item[M.lang])}"><span class="ph">${photo(item, '(min-width: 700px) 760px, 88vw')}</span><h2 class="d">${title(item, true)}</h2>${inside(item) ? `<p>${esc(inside(item))}</p>` : ''}</div>`;
  function openDish(item) {
    const sheet = $('#dish-sheet'), row = $('#album'), found = M.page === 'menu' && q ? new Set($$('.dish[data-id]').filter((d) => !d.hidden && !d.closest('[hidden]')).map((d) => d.dataset.id)) : null;
    inAlbum = MENU.reduce((all, c) => all.concat(c.items.filter((i) => shot(i) && (!found || found.has(String(i.id))))), []);
    const at = Math.max(0, inAlbum.indexOf(item));
    row.innerHTML = inAlbum.map(frame).join('');
    if (!album) {
      album = swipe(row, { turn(i) {
        Array.from(row.children).forEach((f, k) => { if (k === i) f.removeAttribute('aria-hidden'); else f.setAttribute('aria-hidden', 'true'); if (Math.abs(k - i) < 2) $('img', f).loading = 'eager'; });
        if (inAlbum[i]) { sheet.setAttribute('aria-label', inAlbum[i][M.lang]); $('#album-sec').textContent = MENU.find((c) => c.items.includes(inAlbum[i]))[M.lang]; } $('.prev', sheet).disabled = i === 0; $('.next', sheet).disabled = i === inAlbum.length - 1;
      } });
      $('.prev', sheet).addEventListener('click', () => album.by(-1)); $('.next', sheet).addEventListener('click', () => album.by(1));
      sheet.addEventListener('keydown', (e) => { if (e.target === row || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; e.preventDefault(); album.by((e.key === 'ArrowRight') === (html.dir !== 'rtl') ? 1 : -1); });
    }
    M.openSheet(sheet, '.sheet-x'); album.i = at; album.redraw();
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
    'yoghurt yogurt yogourt laban لبن', 'garlic toum toom thoum thum thom toumeh mtawmeh ثوم توم مثومه ثوميه', 'sumac sumak summac sumakye sumakiyeh سماق سماقيه',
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
  // shorter than three letters has to be the whole word, and one of three letters has to begin it, or "water" would find every creamy dish in Arabic.
  function meets(a, tok, typed) {
    if (tok === a) return true;
    if ((typed || a.length >= 3) && tok.indexOf(a) === 0) return true;
    if (a.length >= (typed ? 3 : 4) && tok.indexOf(a) > 0) return true;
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
      // A section with nothing found leaves the row of names too.
      $$(`#tabs a[href="#${sec.id}"]`).forEach((a) => { a.hidden = !n; });
    });
    $('#empty').hidden = total > 0;
    const f = $('#found'); f.textContent = asked.length && total ? t('mn_found' + (total === 1 ? '_1' : total === 2 ? '_2' : total < 11 ? '_few' : ''), { n: total }) : ''; f.hidden = !f.textContent;
    $('#q-x').hidden = !q;
    tabOn = null; measure(); spy(); tuck(0); sizeWalks();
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
    if (wide.matches) $('#msecs').style.setProperty('--smt', (bar.offsetHeight - 2) + 'px');
    else if (tabs && tabs.offsetTop) { bar.style.setProperty('--sh', tabs.offsetTop + 'px'); $('#msecs').style.setProperty('--smt', (bar.offsetHeight - (busy ? 0 : tabs.offsetTop) - 2) + 'px'); $('#msecs').style.setProperty('--bt', (bar.offsetHeight - (on ? tabs.offsetTop : 0)) + 'px'); }
  }
  const jump = () => { jumping = true; clearTimeout(jumpT); jumpT = setTimeout(() => { jumping = false; }, 1000); tuck(0); };

  // ---------- the opening's title: one block of lines of one width: "The", the word ORIGINAL as burning char, "Since 1985."; in Arabic the word and the year. The word stays in the text
  // (for reading, for search); its picture stands exactly on its letters, and assets/js/mankal.js brings the fire in it to life. ----------
  function litTitle() {
    const h = $('#h-cover'); if (!h) return;
    const ar = M.lang === 'ar', lines = t(h.dataset.lit).split('|'), dir = `${M.ROOT}assets/img/coal/`, name = `original-${M.lang}.webp`;
    const at = ar ? 0 : lines[0].toLowerCase().indexOf('original'), first = lines[0].slice(0, at).trim(), w = lines[0].slice(at).replace(/[.\u06D4]$/, '');
    const pic = `<picture><source media="(max-width: 699px)" srcset="${dir}sm-${name}" width="${ar ? 960 : 1100}" height="${ar ? 545 : 340}"><img src="${dir}${name}" alt="" width="${ar ? 1264 : 1774}" height="${ar ? 717 : 548}" decoding="async"></picture>`;
    h.innerHTML = `${first ? `<span class="ln l1">${esc(first)}</span> ` : ''}<span class="ln l2"><span class="char"><i class="ov" aria-hidden="true">${pic}</i>${esc(ar ? w : w.toUpperCase())}</span></span> <span class="ln l3">${esc(lines[1] || '')}</span>`;
    h.setAttribute('aria-label', lines.join(' '));
    // The letters under the picture step back once the picture is there.
    const box = $('.char', h), im = $('img', box), there = () => { if (im.naturalWidth) box.classList.add('pic'); };
    if (im.complete) there(); im.addEventListener('load', there);
    fitTitle(); if (M.charWord) M.charWord();
  }
  // Each line's size is the block's width divided by the line's own width in ems: measured here, and again when the fonts arrive.
  function fitTitle() {
    const h = $('#h-cover'); if (!h) return;
    [['.l1', '--e1', M.lang === 'ar' ? .29 : .34], ['.l3', '--e3', 1]].forEach((x) => {
      const l = $(x[0], h); if (!l) return; const r = document.createRange(); r.selectNodeContents(l);
      const fs = parseFloat(getComputedStyle(l).fontSize), wide = r.getBoundingClientRect().width; if (fs > 0 && wide > 0) h.style.setProperty(x[1], (wide / fs / x[2]).toFixed(3));
    });
  }

  // ---------- drawing, and drawing again when the language changes ----------
  const settle = () => { fitTitle(); fireMark(); coalTo(); sizeStory(); if (M.page === 'menu') { tuck(0); sizeWalks(); } measure(); spy(); };
  M.onLang(() => {
    if (M.page === 'home') {
      litTitle(); drawCard(); drawSigs(); nameReels(); drawStory();
    }
    if (M.page === 'menu') drawMenu();
    requestAnimationFrame(settle);
  });
  addEventListener('resize', settle);

  // A page opened at one of its parts ("index.html#branches", "menu.html#sandwiches"): go straight to it, without a glide, once everything is drawn; and again when the
  // fonts and the pictures have settled the page's height, unless the visitor has already moved.
  let moved = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) => addEventListener(type, () => { moved = true; }, { passive: true, once: true }));
  const landOn = () => {
    if (moved || location.hash.length < 2) return;
    let el = null; try { el = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { el = null; }
    if (!el || el.hidden) return;
    if (M.page === 'menu') jump();
    try { el.scrollIntoView({ behavior: 'instant', block: 'start' }); } catch (e) { el.scrollIntoView(); }
  };

  if (M.page === 'home') {
    // The opening's film plays, silent, while it is on screen; with Reduce Motion on it rests on its first picture.
    const hero = $('.cover-film video');
    M.stripUp($('#memories'), 'memories', 24); M.stripUp($('#reviews'), 'says', 26); M.stripUp($('#reels'), 'films', 30);
    const watch = $('#watch'); if (watch) watch.hidden = false;   // with Reduce Motion on the reels are a plain row that is moved by hand
    const guests = $('#guests'); if (guests && $('#reviews .say')) guests.hidden = false;
    placesUp(); M.applyLang();
    cardEvents(); sigEvents(); fireUp(); toursUp(); storyUp();
    if (hero) M.playSeen(hero, M.film(hero.dataset.film), .12);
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
    document.addEventListener('click', (e) => { if (e.target.closest('#tabs a')) jump(); }, true);
    addEventListener('scroll', () => { if (!walkTick) { walkTick = true; requestAnimationFrame(walkOn); } const y = scrollY; if (Math.abs(y - lastY) < 6) return; tuck(y > lastY ? 1 : -1); lastY = y; }, { passive: true });
  }
  if (M.page === 'lost') M.applyLang();   // the page for a lost address (404.html): only its words are drawn
  landOn(); addEventListener('load', landOn); document.addEventListener('aimed', landOn);   // (aimed: the moment before such a page is shown, pages.js)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { settle(); landOn(); });
  settle();
  // The Call buttons ring when they come into view.
  M.ringCalls();
  requestAnimationFrame(() => { body.classList.add('lit'); setTimeout(nod, 700); });
})();

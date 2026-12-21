// AL MANKAL, template 3 of 3 ("The chapters"): one full screen per chapter, and the list of chapters down the side on laptops.
// The chapters, in order: 1 the introduction (the words and Al Mankal's reel; the mankal under it is drawn by assets/js/hearth.js), 2 the menu as a contents page with the small signature counter at its side,
// 3 cooked over charcoal (four films on the dark ground), 4 Instagram (a row that moves by itself), 5 the branches with their map, 6 the story, 7 franchising, then the foot.
// This script draws what each chapter needs from the same content.js and menu-data.js as the main site (through tpl-core.js, window.MK), and the menu page.
// Nothing here takes an order.
(function () {
  'use strict';
  const M = window.MK, { $, $$, esc, t } = M;
  const body = document.body;
  const wide = matchMedia('(min-width: 900px)');
  const JD = () => `<small>${esc(t('jd'))}</small>`;
  const price = (item) => `${M.num(item.price)} ${JD()}`;
  const desc = (item) => M.clean(M.lang === 'ar' ? item.dar : item.den);
  // A section's picture: the first of its dishes that has one of the restaurant's own photos.
  const lead = (c) => c.items.find((i) => { const p = M.photoOf(i); return p && p.own; }) || c.items[0];

  // The call sheet, and on the menu page the sheet that shows a dish large.
  body.insertAdjacentHTML('beforeend', `<div class="sheet" id="call-sheet" role="dialog" aria-modal="true" aria-labelledby="call-title" hidden>${M.callSheetHtml()}</div>` + (M.page === 'menu' ? `
    <div class="sheet" id="dish-sheet" role="dialog" aria-modal="true" aria-labelledby="dish-title" hidden><div class="sheet-back" data-close></div>
      <div class="sheet-panel"><button class="sheet-x" type="button" data-close data-t-aria="close">${M.ICON.close}</button>
        <div class="big-ph" id="dish-ph"></div><h2 id="dish-title"></h2><p class="pr price" id="dish-pr"></p><p class="ds" id="dish-ds"></p></div></div>` : ''));

  // ---------- the list down the side: which chapter is being read, and a colour that reads on the ground behind each name ----------
  let parts = [], links = [], railItems = [], zones = [], spyTick = false, tabOn = null;
  // The dark grounds the side list crosses: the charcoal chapter (a fire band before and after it) and the foot of the page (a band before it).
  // For each band: where it stops carrying dark words and starts carrying light ones, as a share of the band's height, measured at 4.5 to 1 from the
  // gradients in t3.css (.melt.c-k, .melt.k-c, .melt.y-k): change those colours and these numbers change with them.
  const BAND_IN = [.55, .615], BAND_OUT = [.385, .45], BAND_FOOT = [.43, .53], HALF = 10;
  // The mankal between the introduction and the menu: under the side list its drawing has thinned out (hearth.js) and the band's own plain gradient shows: the yellow
  // heats down to the dark bed, then cools to a pale yellow. The same measure at 4.5 to 1, from the gradient of .embers in t3.css: on the way down as a share of the
  // heat over the bed, on the way out as a share of the cooling under it.
  const HEARTH_IN = [.83, .93], HEARTH_OUT = [.43, .49];
  let hearth = null, hearthBed = null;
  function measure() {
    parts = M.page === 'home' ? $$('.ch') : $$('.msec').filter((x) => !x.hidden);
    links = $$('#rail li a[href^="#"], #tabs a');
    const melt = (el) => (el && el.classList.contains('melt') ? el : null);
    zones = $$('.ch[data-ground="dark"], .ft').map((el) => { const a = melt(el.previousElementSibling); return { el, a, b: melt(el.nextElementSibling), ain: a && a.classList.contains('y-k') ? BAND_FOOT : BAND_IN }; });
    hearth = $('#embers'); hearthBed = hearth && $('.bed', hearth);
    railItems = wide.matches ? $$('#rail li a, #rail .rail-brand, #rail .rail-soc a').map((el) => { const r = ($('b', el) || el).getBoundingClientRect(); return { el, y: r.top + r.height / 2 }; }) : [];
  }
  function spy() {
    if (spyTick) return; spyTick = true;
    requestAnimationFrame(() => {
      spyTick = false; if (!parts.length) return;
      const y = innerHeight * .42; let cur = parts[0];
      for (let i = 0; i < parts.length; i++) if (parts[i].getBoundingClientRect().top <= y) cur = parts[i];
      links.forEach((a) => { if (a.getAttribute('href') === '#' + cur.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      // Phones, the menu page: the row of names slides so the name of the section being read sits in its middle.
      const tab = $('#tabs a[aria-current]');
      if (tab && tab !== tabOn) { tabOn = tab; const row = $('#tabs'); row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: M.reduce ? 'auto' : 'smooth' }); }
      // Each name in the side list takes the colour that reads on the ground behind it. Where a fire band is neither light nor dark
      // enough for words, the name crossing it steps out for that instant and comes back in its other colour (never more than one name).
      if (zones.length && railItems.length) {
        const zr = zones.map((z) => ({ z, d: z.el.getBoundingClientRect(), a: z.a && z.a.getBoundingClientRect(), b: z.b && z.b.getBoundingClientRect() }));
        const hr = hearthBed ? hearth.getBoundingClientRect() : null, br = hr && hearthBed.getBoundingClientRect();
        railItems.forEach((it) => {
          let light = false, dip = false;
          if (hr && it.y >= hr.top && it.y <= hr.bottom) {
            if (it.y < br.top) { const h = br.top - hr.top, lo = hr.top + h * HEARTH_IN[0] - HALF, hi = hr.top + h * HEARTH_IN[1] + HALF; if (it.y > (lo + hi) / 2) light = true; if (it.y > lo && it.y < hi) dip = true; }
            else if (it.y <= br.bottom) light = true;
            else { const h = hr.bottom - br.bottom, lo = br.bottom + h * HEARTH_OUT[0] - HALF, hi = br.bottom + h * HEARTH_OUT[1] + HALF; if (it.y < (lo + hi) / 2) light = true; if (it.y > lo && it.y < hi) dip = true; }
          }
          zr.forEach(({ z, d, a, b }) => {
            if (it.y >= d.top && it.y <= d.bottom) light = true;
            else if (a && it.y >= a.top && it.y < d.top) { const lo = a.top + a.height * z.ain[0] - HALF, hi = a.top + a.height * z.ain[1] + HALF; if (it.y > (lo + hi) / 2) light = true; if (it.y > lo && it.y < hi) dip = true; }
            else if (b && it.y > d.bottom && it.y <= b.bottom) { const lo = b.top + b.height * BAND_OUT[0] - HALF, hi = b.top + b.height * BAND_OUT[1] + HALF; if (it.y < (lo + hi) / 2) light = true; if (it.y > lo && it.y < hi) dip = true; }
          });
          it.el.classList.toggle('on-dark', light); it.el.classList.toggle('dip', dip);
        });
      }
    });
  }
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', () => { measure(); spy(); });

  // ---------- chapter 2: the signature counter at the side of the menu: one plate with its name and price, chosen by six small plates ----------
  let sigI = 0;
  function drawSig() {
    const item = M.SIG[sigI]; if (!item) return;
    $('#sig-ph').innerHTML = M.media(item, '(min-width: 900px) 30vw, 120px');
    $('#sig-now').innerHTML = `<div class="sig-now"><h3 class="d sig-n">${esc(item[M.lang])}${M.chilli(item)}</h3><p class="price d sig-p">${price(item)}</p><p class="sig-d">${esc(desc(item))}</p></div>`;
    $$('#thumbs .thumb').forEach((b, i) => b.setAttribute('aria-pressed', String(i === sigI)));
    M.guard($('#sig-ph'));
  }
  function drawThumbs() {
    $('#thumbs').innerHTML = M.SIG.map((it, i) => `<button class="thumb" type="button" data-i="${i}" aria-pressed="${i === sigI}" aria-label="${esc(it[M.lang])}">${M.media(it, '96px')}</button>`).join('');
    M.guard($('#thumbs'));
  }
  function sigEvents() {
    const pick = (b) => { if (!b || +b.dataset.i === sigI) return; sigI = +b.dataset.i; drawSig(); };
    $('#thumbs').addEventListener('click', (e) => pick(e.target.closest('.thumb')));
    // Under a mouse the large plate follows the pointer over the small ones.
    $('#thumbs').addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') pick(e.target.closest('.thumb')); });
  }

  // ---------- chapter 2: the menu as a contents page: the nine names; each opens that part of the menu page ----------
  function drawWall() {
    // Each name, a dotted leader, and how many dishes the section holds: the contents page of a printed menu.
    $('#wall').innerHTML = MENU.map((c) => `<a href="menu.html#${esc(c.key)}"><span>${esc(c[M.lang])}</span><i aria-hidden="true"></i><small>${esc(M.count(c.items.length))}</small></a>`).join('');
  }

  // Chapter 5, the two branches: each row's film and map are drawn by tpl-core.js; nothing is chosen here.

  // ---------- the menu page ----------
  let q = '';
  const dishBtn = (item) => `<button class="dish" type="button" data-id="${item.id}">${M.media(item, '92px')}<span class="tx"><b class="n">${esc(item[M.lang])}${M.chilli(item)}</b><span class="s">${esc(desc(item))}</span></span><span class="price d">${price(item)}</span></button>`;
  function drawMenu() {
    $('#msecs').innerHTML = MENU.map((c) => `<section class="msec" id="${esc(c.key)}" aria-labelledby="h-${esc(c.key)}"><h2 class="d" id="h-${esc(c.key)}">${esc(c[M.lang])} <small>${esc(M.count(c.items.length))}</small></h2><div class="dishes">${c.items.map(dishBtn).join('')}</div></section>`).join('');
    const names = MENU.map((c) => `<a href="#${esc(c.key)}">${esc(c[M.lang])}</a>`);
    $('#tabs').innerHTML = names.join('');
    $('#rail-list').innerHTML = `<li><a href="index.html">${esc(t('nav_home'))}</a></li>` + names.map((a) => `<li>${a}</li>`).join('');
    $('#legend-ch').innerHTML = M.chilli({ spicy: true }) + ' ';
    M.guard($('#msecs')); tabOn = null; filter();
  }
  function filter() {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean); let any = false;
    $$('.msec').forEach((sec) => {
      let n = 0;
      $$('.dish', sec).forEach((d) => {
        const item = M.byId[d.dataset.id];
        const hay = `${item.en} ${item.ar} ${item.den || ''} ${item.dar || ''}`.toLowerCase();
        const ok = words.every((w) => hay.includes(w)); d.hidden = !ok; if (ok) n++;
      });
      sec.hidden = !n; if (n) any = true;
    });
    $('#empty').hidden = any; $('#tabbar').hidden = !!words.length;
    measure(); spy();
  }
  function openDish(item) {
    const p = M.photoOf(item), box = $('#dish-ph');
    box.style.setProperty('--r', p && p.own ? '1.081' : '1');
    box.innerHTML = M.media(item, '(min-width: 700px) 600px, 92vw', true); M.guard(box);
    $('#dish-title').innerHTML = esc(item[M.lang]) + M.chilli(item); $('#dish-pr').innerHTML = price(item);
    const d = desc(item); $('#dish-ds').textContent = d; $('#dish-ds').hidden = !d;
    M.openSheet($('#dish-sheet'), '.sheet-x');
  }

  // ---------- the introduction's title, as on template 1: two lines, the word "coals" lit from below (each letter its own ember; the Arabic word stays one piece,
  // because its letters join), sized so the longer line fills its column ----------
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
  M.onLang(() => {
    if (M.page === 'home') {
      litTitle(); drawThumbs(); drawSig(); drawWall();
    }
    if (M.page === 'menu') drawMenu();
    requestAnimationFrame(() => { measure(); spy(); });
  });

  if (M.page === 'home') {
    // Al Mankal's Instagram: the row that moves by itself.
    M.stripUp($('#feed'), 'feed', 32);
    M.stripUp($('#reviews'), 'says', 24);   // what guests say: slower, so a review can be read as it passes
    M.stripUp($('#inside'), 'inside', 24);  // the story chapter: the restaurant's photos as one joined ribbon
    M.applyLang();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitTitle(); measure(); spy(); });
    sigEvents();
    // The introduction's reel and the four grill films play, silent, while they are on screen; with Reduce Motion on they rest on their pictures.
    $$('video[data-film]').forEach((v) => M.playSeen(v, M.film(v.dataset.film), .3));
    // On phones the four films sit in a row that slides sideways: the keyboard can reach that row, and only while it slides.
    const films = $('#films'), filmKeys = () => { if (films.scrollWidth > films.clientWidth + 2) films.tabIndex = 0; else films.removeAttribute('tabindex'); };
    filmKeys(); addEventListener('resize', filmKeys);
  }
  if (M.page === 'menu') {
    M.applyLang();
    $('#q').addEventListener('input', (e) => { q = e.target.value; filter(); });
    $('#msecs').addEventListener('click', (e) => { const d = e.target.closest('.dish'); if (d) openDish(M.byId[d.dataset.id]); });
    // A section opened from the home page: go to it once the dishes are drawn.
    if (location.hash) { const sec = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (sec) requestAnimationFrame(() => sec.scrollIntoView({ behavior: 'auto' })); }
  }
  measure(); spy();
  // The Call buttons ring when they come into view.
  M.ringCalls();
  requestAnimationFrame(() => { body.classList.add('lit'); });
})();

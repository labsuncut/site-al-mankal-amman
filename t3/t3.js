// AL MANKAL, template 3 of 3 ("The chapters"): one full screen per chapter, and the list of chapters down the side on laptops.
// This script draws what each chapter needs from the same content.js and menu-data.js as the main site (through tpl-core.js, window.MK):
// the signature plates (one large plate chosen by six small ones), the menu as a contents page, the reels, the branch map, and the menu page.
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

  // A title written on two lines: the words carry a "|" where the line breaks.
  const lines = () => $$('[data-lines]').forEach((el) => { el.innerHTML = t(el.dataset.lines).split('|').map((s) => `<span>${esc(s)}</span>`).join(' '); });

  // ---------- the list down the side: which chapter is being read, and a colour that reads on the ground behind each name ----------
  let parts = [], links = [], railItems = [], darkEl = null, meltIn = null, meltOut = null, spyTick = false, tabOn = null;
  // Where the two fire bands around the dark chapter stop carrying dark words and start carrying light ones, as a share of the band's height.
  // Measured from the gradients in t3.css (.melt.c-k and .melt.k-c) at 4.5 to 1: change those colours and these numbers change with them.
  const BAND_IN = [.55, .615], BAND_OUT = [.385, .45], HALF = 10;
  function measure() {
    parts = M.page === 'home' ? $$('.ch') : $$('.msec').filter((s) => !s.hidden);
    links = $$('#rail li a[href^="#"], #tabs a');
    darkEl = $('.ch[data-ground="dark"]');
    const isMelt = (el) => (el && el.classList.contains('melt') ? el : null);
    meltIn = darkEl ? isMelt(darkEl.previousElementSibling) : null; meltOut = darkEl ? isMelt(darkEl.nextElementSibling) : null;
    railItems = wide.matches ? $$('#rail li a, #rail .rail-brand').map((el) => { const r = ($('b', el) || el).getBoundingClientRect(); return { el, y: r.top + r.height / 2 }; }) : [];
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
      if (darkEl && railItems.length) {
        const d = darkEl.getBoundingClientRect(), a = meltIn && meltIn.getBoundingClientRect(), b = meltOut && meltOut.getBoundingClientRect();
        railItems.forEach((it) => {
          let light = it.y >= d.top && it.y <= d.bottom, dip = false;
          if (a && it.y >= a.top && it.y < d.top) { const lo = a.top + a.height * BAND_IN[0] - HALF, hi = a.top + a.height * BAND_IN[1] + HALF; light = it.y > (lo + hi) / 2; dip = it.y > lo && it.y < hi; }
          else if (b && it.y > d.bottom && it.y <= b.bottom) { const lo = b.top + b.height * BAND_OUT[0] - HALF, hi = b.top + b.height * BAND_OUT[1] + HALF; light = it.y < (lo + hi) / 2; dip = it.y > lo && it.y < hi; }
          it.el.classList.toggle('on-dark', light); it.el.classList.toggle('dip', dip);
        });
      }
    });
  }
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', () => { measure(); spy(); });

  // ---------- chapter 2: the signature plates ----------
  let sigI = 0;
  function drawSig() {
    const item = M.SIG[sigI]; if (!item) return;
    $('#sig-ph').innerHTML = M.media(item, '(min-width: 900px) 42vw, 92vw', sigI === 0);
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

  // ---------- chapter 3: the menu as a contents page ----------
  let wallI = 0;
  function showWall(i) {
    wallI = i; const c = MENU[i], it = lead(c);
    $$('#wall a').forEach((a, k) => a.classList.toggle('on', k === i));
    $('#wall-ph').innerHTML = M.media(it, '34vw'); M.guard($('#wall-ph'));
    $('#wall-cap').innerHTML = `<b>${esc(c[M.lang])}</b><span>${esc(M.count(c.items.length))}</span>`;
  }
  function drawWall() {
    $('#wall').innerHTML = MENU.map((c, i) => `<a href="menu.html#${esc(c.key)}" data-i="${i}">${esc(c[M.lang])}</a>`).join('');
    showWall(wallI);
  }
  function wallEvents() {
    const over = (a) => { if (a && +a.dataset.i !== wallI) showWall(+a.dataset.i); };
    $('#wall').addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') over(e.target.closest('a')); });
    $('#wall').addEventListener('focusin', (e) => over(e.target.closest('a')));
  }

  // ---------- chapter 4: the reels. One plays at a time. A press plays a reel with its sound, a second press stops it;
  // under a mouse a reel also plays, silent, while the pointer is on it. All of them rest when the chapter leaves the screen. ----------
  let reelOn = null;
  const reelLabel = (r) => `${t('reels_play')}: ${r[M.lang]}`;
  function drawReels() {
    $('#reel-row').innerHTML = REELS.map((r, i) => `<button class="reel" type="button" data-i="${i}" aria-pressed="false" aria-label="${esc(reelLabel(r))}"><img src="${M.ROOT}assets/img/s/${esc(r.file)}.webp" alt="" width="540" height="960" loading="lazy" decoding="async"><video playsinline loop muted preload="none" tabindex="-1" aria-hidden="true"></video><span class="ic" aria-hidden="true"><i class="i-play">${M.ICON.play}</i><i class="i-mute">${M.ICON.mute}</i><i class="i-sound">${M.ICON.sound}</i></span></button>`).join('');
  }
  function reelStop(b) {
    if (!b) return; const v = $('video', b); v.pause(); v.muted = true;
    b.classList.remove('playing', 'loud'); b.setAttribute('aria-pressed', 'false'); if (reelOn === b) reelOn = null;
  }
  function reelPlay(b, loud) {
    if (reelOn && reelOn !== b) reelStop(reelOn);
    const v = $('video', b), r = REELS[+b.dataset.i];
    if (!v.src) v.src = `${M.ROOT}assets/video/${r.file}.mp4`;
    v.muted = !loud; b.classList.add('playing'); b.classList.toggle('loud', !!loud); b.setAttribute('aria-pressed', String(!!loud)); reelOn = b;
    const p = v.play();
    // If the browser refuses sound, the reel still plays, silent.
    if (p && p.catch) p.catch(() => { if (!loud) return; v.muted = true; b.classList.remove('loud'); b.setAttribute('aria-pressed', 'false'); const q = v.play(); if (q && q.catch) q.catch(() => {}); });
  }
  function reelEvents() {
    const row = $('#reel-row');
    row.addEventListener('click', (e) => { const b = e.target.closest('.reel'); if (!b) return; if (b.classList.contains('loud')) reelStop(b); else reelPlay(b, true); });
    if (M.fine && !M.reduce) {
      row.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.reel'); if (b && !b.classList.contains('playing') && !(reelOn && reelOn.classList.contains('loud'))) reelPlay(b, false); });
      row.addEventListener('pointerout', (e) => { const b = e.target.closest ? e.target.closest('.reel') : null; if (b && !b.contains(e.relatedTarget) && b.classList.contains('playing') && !b.classList.contains('loud')) reelStop(b); });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting && reelOn) reelStop(reelOn); }), { threshold: .05 }).observe($('#reels'));
    document.addEventListener('visibilitychange', () => { if (document.hidden && reelOn) reelStop(reelOn); });
  }

  // ---------- chapter 5: the two branches. The chosen branch's map shows beside it. ----------
  let brKey = 'gardens';
  function showBranch(key) {
    const b = BUSINESS.branches.find((x) => x.key === key); if (!b) return;
    brKey = key;
    $$('.pickb').forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.br === key)));
    $('#map-link').href = b.map;
    $('#map').innerHTML = `<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(b.embed)}" data-map-title="${esc(b.key)}" title="${esc(t('bp_map_title', { b: t('br_' + b.key) }))}"></iframe>`;
  }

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

  // ---------- drawing, and drawing again when the language changes ----------
  M.onLang(() => {
    lines();
    if (M.page === 'home') {
      drawThumbs(); drawSig(); drawWall();
      $$('#reel-row .reel').forEach((b) => b.setAttribute('aria-label', reelLabel(REELS[+b.dataset.i])));
    }
    if (M.page === 'menu') drawMenu();
    requestAnimationFrame(() => { measure(); spy(); });
  });

  if (M.page === 'home') {
    drawReels(); showBranch(brKey);
    M.applyLang();
    sigEvents(); wallEvents(); reelEvents();
    $$('.pickb').forEach((p) => p.addEventListener('click', () => showBranch(p.dataset.br)));
    // The cover's four films play, silent, while they are on screen; with Reduce Motion on they rest on their pictures.
    $$('.film video').forEach((v) => M.playSeen(v, M.film(v.dataset.film), .3));
    // On phones the four films sit in a row that slides sideways: the keyboard can reach that row, and only while it slides.
    const strip = $('#strip'), stripKeys = () => { if (strip.scrollWidth > strip.clientWidth + 2) strip.tabIndex = 0; else strip.removeAttribute('tabindex'); };
    stripKeys(); addEventListener('resize', stripKeys);
    // "Follow Al Mankal" shows only when the restaurant has confirmed at least one account.
    $$('[data-follow]').forEach((f) => { f.hidden = !$('[data-socials]:not([hidden])', f); });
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

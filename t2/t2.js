// AL MANKAL, template 2 of 3 ("The counter"): the stage and the page beside it.
// The page has a fixed order: the introduction, the menu, the grill, Instagram, the branches, the story, franchising. The stage shows ONE thing for each part:
// Al Mankal's reel for the introduction; for the menu the signature counter (one signature plate with its price, chosen by six small plates); the grill film being read;
// a photo; the map of the branch being read. Under a mouse it follows the pointer; while scrolling it follows what sits at reading height; the last of the two wins.
// On a phone the page stacks: the stage opens the page, the signature plates are a small row to swipe, and a tap opens a plate or a film large in a sheet.
// Words, facts, menu and photos come from content.js and menu-data.js through tpl-core.js (window.MK). Nothing here takes an order.
(function () {
  'use strict';
  const M = window.MK, { $, $$, esc, t } = M;
  const body = document.body, col = $('#col');
  const screen = $('#screen'), capK = $('#cap-k'), capN = $('#cap-n'), capP = $('#cap-p'), capS = $('#cap-s'), snd = $('#snd'), counter = $('#counter');
  const wide = matchMedia('(min-width: 900px)');
  const JD = () => `<small>${esc(t('jd'))}</small>`;
  const price = (item) => `${M.num(item.price)} ${JD()}`;
  const desc = (item) => M.clean(M.lang === 'ar' ? item.dar : item.den);

  // The call sheet and the sheet that shows a dish or a film large on a phone.
  body.insertAdjacentHTML('beforeend', `<div class="sheet" id="call-sheet" role="dialog" aria-modal="true" aria-labelledby="call-title" hidden>${M.callSheetHtml()}</div>
    <div class="sheet" id="shot-sheet" role="dialog" aria-modal="true" aria-labelledby="shot-title" hidden><div class="sheet-back" data-close></div>
      <div class="sheet-panel"><button class="sheet-x" type="button" data-close data-t-aria="close">${M.ICON.close}</button>
        <div class="shot-box" id="shot-box"></div><h2 id="shot-title"></h2><p class="pr price" id="shot-pr"></p><p class="ds" id="shot-ds"></p></div></div>`);

  // ---------- what a part of the page shows: "dish:<id>", "img:<file>:<width over height>", "film:<file>:<ratio>[:sound]", "map:<branch>:<ratio>",
  // or "sig": the signature counter, which is the signature plate chosen at this moment (sigI) ----------
  let sigI = 0;
  function parse(el) {
    if (el.dataset.shot === 'sig') { const it = M.SIG[sigI]; return { k: 'dish', a: it.id, r: 0, sound: false, el, sig: true, key: 'dish:' + it.id }; }
    const p = el.dataset.shot.split(':'); return { k: p[0], a: p[1], r: +p[2] || 0, sound: p[3] === 'sound', el, key: el.dataset.shot };
  }
  function build(sp, eager) {
    const d = document.createElement('div'); d.className = 'shot'; let r = sp.r || 1, inner = '';
    if (sp.k === 'dish') {
      const item = M.byId[sp.a], p = item && M.photoOf(item);
      if (p && p.own) { r = 480 / 444; inner = `<span class="ph">${M.pic(p.own, '(min-width: 900px) 42vw, 92vw', eager)}</span>`; }
      else if (p && p.store) { r = 1; inner = `<span class="ph"><img class="store" src="${esc(p.store)}" alt="" width="640" height="640" decoding="async"></span>`; }
      else { r = 1; inner = M.logoTile(); }
    } else if (sp.k === 'img') {
      inner = `<span class="ph"><img src="${M.ROOT}assets/img/s/${esc(sp.a)}.webp" alt="" decoding="async"></span>`;
    } else if (sp.k === 'film') {
      d.classList.add('film');
      // the film's picture also sits behind it, so the stage is never empty while a film loads or where a film cannot play
      inner = `<span class="ph" style="background: url(${M.ROOT}assets/img/s/${esc(sp.a)}.webp) center / cover"><video muted loop playsinline preload="none" poster="${M.ROOT}assets/img/s/${esc(sp.a)}.webp" data-file="${esc(sp.a)}"></video></span>`;
    } else if (sp.k === 'map') {
      const b = BUSINESS.branches.find((x) => x.key === sp.a);
      inner = b ? `<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(b.embed)}" title="${esc(t('bp_map_title', { b: t('br_' + b.key) }))}"></iframe>` : '';
    }
    d.style.setProperty('--r', String(r)); d.dataset.r = String(r); d.innerHTML = inner;
    M.guard(d);
    return d;
  }
  // The reels exist as .mp4 only; the short grill films have a .webm beside them.
  const filmSrc = (name) => (/^reel-/.test(name) ? `${M.ROOT}assets/video/${name}.mp4` : M.film(name));
  function play(shot) {
    const v = $('video', shot); if (!v || M.reduce) return;
    if (!v.src) v.src = filmSrc(v.dataset.file);
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  }
  function rest(shot) { const v = shot && $('video', shot); if (v) { v.pause(); v.muted = true; } }
  function words(sp) {
    if (sp.k === 'dish') { const item = M.byId[sp.a]; return item ? { k: sp.sig ? t('sig') : '', n: item[M.lang], p: price(item), s: desc(item), spicy: M.chilli(item) } : { n: '', p: '', s: '' }; }
    if (sp.k === 'map') return { n: t('br_' + sp.a), p: '', s: t('br_' + sp.a + '_addr') };
    // A block may name its own caption (data-cap, data-cap-s: keys of the words); otherwise the caption is the block's own name and line.
    if (sp.el.dataset.cap) return { n: t(sp.el.dataset.cap), p: '', s: sp.el.dataset.capS ? t(sp.el.dataset.capS) : '' };
    const n = $('.n', sp.el), s = $('.s', sp.el);
    return { n: n ? n.textContent : '', p: '', s: s ? s.textContent : '' };
  }

  // ---------- the stage ----------
  const shots = new Map(); let curKey = '', curEl = null;
  function show(el, force) {
    if (!el || !el.dataset.shot) return;
    const sp = parse(el), key = sp.key, w = words(sp);
    if (curEl && curEl !== el) curEl.classList.remove('is-shown');
    el.classList.add('is-shown'); curEl = el;
    $('#cap').classList.toggle('plain', !w.p);
    capK.textContent = w.k || ''; capN.innerHTML = esc(w.n) + (w.spicy || ''); capP.innerHTML = w.p; capS.textContent = w.s;
    // The six small plates stand in the stage's foot only while the menu is being read.
    if (counter) { counter.hidden = !sp.sig; if (sp.sig) $$('.thumb', counter).forEach((b, i) => b.setAttribute('aria-pressed', String(i === sigI))); }
    // The branch whose map is on the stage is the dark row.
    if (sp.k === 'map') markPlace(sp.a);
    if (key === curKey && !force) return;
    const old = shots.get(curKey);
    let shot = shots.get(key);
    if (!shot) {
      shot = build(sp, !shots.size); shots.set(key, shot); screen.appendChild(shot);
      void shot.offsetWidth;
      // The stage keeps the last dozen pictures; older ones leave the page.
      if (shots.size > 12) { const first = shots.keys().next().value; if (first !== curKey && first !== key) { shots.get(first).remove(); shots.delete(first); } }
    }
    if (old && old !== shot) { old.classList.remove('on'); rest(old); }
    shot.classList.add('on'); curKey = key;
    if (sp.k === 'film') play(shot);
    snd.hidden = !(sp.k === 'film' && sp.sound) || M.reduce;
    snd.setAttribute('aria-pressed', 'false'); snd.setAttribute('aria-label', t('reels_sound_on'));
  }
  snd.addEventListener('click', () => {
    const v = $('video', shots.get(curKey)); if (!v) return;
    v.muted = !v.muted; snd.setAttribute('aria-pressed', String(!v.muted)); snd.setAttribute('aria-label', t(v.muted ? 'reels_sound_on' : 'reels_sound_off'));
  });

  // Reading height: while the page scrolls, the stage shows the row that sits a little above the middle of the screen.
  let els = [], spyEl = null, tick = false;
  const collect = () => { els = $$('[data-shot]', col).filter((e) => e.offsetParent !== null); };
  function spy() {
    if (tick || !wide.matches) return; tick = true;
    requestAnimationFrame(() => {
      tick = false;
      const y = innerHeight * .42; let best = null, bd = 1e9;
      for (let i = 0; i < els.length; i++) {
        const r = els[i].getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight) continue;
        const d = r.top <= y && r.bottom >= y ? 0 : Math.min(Math.abs(r.top - y), Math.abs(r.bottom - y));
        if (d < bd) { bd = d; best = els[i]; }
      }
      if (best && best !== spyEl) { spyEl = best; show(best); }
    });
  }
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', () => { collect(); spy(); });
  col.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || !wide.matches) return; const el = e.target.closest('[data-shot]'); if (el) show(el); });
  col.addEventListener('focusin', (e) => { if (!wide.matches) return; const el = e.target.closest('[data-shot]'); if (el && e.target.matches(':focus-visible')) show(el); });

  // A press on a row: on a laptop the stage shows it; on a phone it opens large in the sheet.
  function openLarge(el) {
    const sp = parse(el), w = words(sp), box = $('#shot-box');
    const shot = build(sp, true); box.innerHTML = ''; box.style.setProperty('--r', shot.dataset.r); box.appendChild(shot);
    $('#shot-title').innerHTML = esc(w.n) + (w.spicy || ''); $('#shot-pr').innerHTML = w.p; $('#shot-pr').hidden = !w.p; $('#shot-ds').textContent = w.s; $('#shot-ds').hidden = !w.s;
    M.openSheet($('#shot-sheet'), '.sheet-x');
    // A reel in the sheet carries the phone's own controls, so its sound can be turned on.
    if (sp.k === 'film') { if (sp.sound && !M.reduce) $('video', shot).controls = true; play(shot); }
  }
  const closeLarge = () => { const v = $('#shot-box video'); if (v) v.pause(); };
  document.addEventListener('click', (e) => {
    if (e.target.closest('#shot-sheet [data-close]')) { closeLarge(); return; }
    const el = e.target.closest('button[data-shot]');
    if (el) { if (wide.matches) show(el); else openLarge(el); return; }
    // A press on a branch (not on its Directions) puts that branch on the map.
    const pl = e.target.closest('.place'); if (pl && !e.target.closest('a')) pickPlace(pl.dataset.place);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLarge(); });

  // ---------- the branches: the chosen one is the dark row; its map is on the stage (laptops) or in the box under the two rows (phones) ----------
  let placeKey = 'gardens';
  function markPlace(key) {
    placeKey = key;
    $$('.place').forEach((pl) => { const on = pl.dataset.place === key; pl.classList.toggle('on', on); const b = $('.place-pick', pl); if (b) b.setAttribute('aria-pressed', String(on)); });
  }
  function phoneMap(key) {
    const box = $('#pmap'), b = BUSINESS.branches.find((x) => x.key === key); if (!box || !b || box.dataset.key === key) return;
    box.dataset.key = key;
    box.innerHTML = `<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(b.embed)}" data-map-title="${esc(b.key)}" title="${esc(t('bp_map_title', { b: t('br_' + b.key) }))}"></iframe>`;
  }
  function pickPlace(key) {
    const el = $(`.place[data-place="${key}"]`); if (!el) return;
    markPlace(key);
    if (wide.matches) show(el); else phoneMap(key);
  }

  // ---------- the signature counter: six small plates in the stage's foot; the one chosen is the plate on the stage ----------
  function drawCounter() {
    if (!counter) return;
    counter.innerHTML = M.SIG.map((it, i) => `<button class="thumb" type="button" data-i="${i}" aria-pressed="${i === sigI}" aria-label="${esc(it[M.lang])}">${M.media(it, '64px')}</button>`).join('');
    M.guard(counter);
  }
  if (counter) {
    const choose = (b) => { if (!b || +b.dataset.i === sigI) return; sigI = +b.dataset.i; const menu = $('[data-shot="sig"]', col); if (menu) show(menu); };
    counter.addEventListener('click', (e) => choose(e.target.closest('.thumb')));
    counter.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') choose(e.target.closest('.thumb')); });
  }

  // ---------- rows ----------
  const dishRow = (item, i) => `<button class="row" type="button" data-shot="dish:${item.id}" style="--i:${i}"><span class="th">${M.media(item, '64px')}</span><span class="tx"><b class="n">${esc(item[M.lang])}${M.chilli(item)}</b><span class="s">${esc(desc(item))}</span></span><span class="price d">${price(item)}</span></button>`;
  // A section's picture: the first of its dishes that has one of the restaurant's own photos.
  const lead = (c) => c.items.find((i) => { const p = M.photoOf(i); return p && p.own; }) || c.items[0];

  function drawHome() {
    // The sections of the menu: one row each, with its own small picture. (The stage beside them is the signature counter, so the rows do not change it.)
    $('#index').innerHTML = MENU.map((c) => { const it = lead(c); return `<a class="row sec" href="menu.html#${esc(c.key)}"><span class="th">${M.media(it, '64px')}</span><span class="tx"><b class="n">${esc(c[M.lang])}</b><span class="s">${esc(M.count(c.items.length))}</span></span><span class="go">${M.ICON.arrow}</span></a>`; }).join('');
    // Phones: the six signature plates as a small row to swipe; a tap opens a plate large.
    $('#sigrow').innerHTML = M.SIG.map((it) => `<button class="sigc" type="button" data-shot="dish:${it.id}"><span class="th">${M.media(it, '132px')}</span><b class="n">${esc(it[M.lang])}${M.chilli(it)}</b><span class="price d">${price(it)}</span></button>`).join('');
    drawCounter();
    M.guard(col);
  }

  // ---------- the menu page ----------
  let q = '', chipOn = null;
  function drawMenu() {
    $('#chips').innerHTML = MENU.map((c) => `<a class="chip" href="#${esc(c.key)}">${esc(c[M.lang])}</a>`).join('');
    $('#sections').innerHTML = MENU.map((c) => `<section class="msec" id="${esc(c.key)}" aria-labelledby="h-${esc(c.key)}"><h2 id="h-${esc(c.key)}">${esc(c[M.lang])} <small>${esc(M.count(c.items.length))}</small></h2><div class="rows">${c.items.map(dishRow).join('')}</div></section>`).join('');
    $('#legend-ch').innerHTML = M.chilli({ spicy: true }) + ' ';
    M.guard(col); filter();
  }
  function filter() {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean); let any = false;
    $$('.msec').forEach((sec) => {
      let n = 0;
      $$('.row', sec).forEach((row) => {
        const item = M.byId[row.dataset.shot.split(':')[1]];
        const hay = `${item.en} ${item.ar} ${item.den || ''} ${item.dar || ''}`.toLowerCase();
        const ok = words.every((w) => hay.includes(w)); row.hidden = !ok; if (ok) n++;
      });
      sec.hidden = !n; if (n) any = true;
    });
    $('#empty').hidden = any; $('#chipbar').hidden = !!words.length;
    collect(); spyEl = null; spy();
  }
  function chipSpy() {
    const secs = $$('.msec').filter((s) => !s.hidden); let on = secs[0];
    secs.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * .45) on = s; });
    let chip = null;
    $$('.chip').forEach((c) => { const cur = on && c.getAttribute('href') === '#' + on.id; if (cur) { c.setAttribute('aria-current', 'true'); chip = c; } else c.removeAttribute('aria-current'); });
    // The row of tabs slides so the tab of the section being read sits in its middle.
    if (chip && chip !== chipOn) { chipOn = chip; const row = $('#chips'); row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: M.reduce ? 'auto' : 'smooth' }); }
  }
  // With a mouse: two arrows move the row of tabs; each rests when the row is at that end.
  function chipArrows() {
    const row = $('#chips'), prev = $('#chip-prev'), next = $('#chip-next'), rtl = () => document.documentElement.dir === 'rtl';
    const ends = () => { const x = Math.abs(row.scrollLeft), max = row.scrollWidth - row.clientWidth; prev.disabled = x < 4; next.disabled = x > max - 4; };
    const go = (d) => row.scrollBy({ left: d * (rtl() ? -1 : 1) * row.clientWidth * .7, behavior: M.reduce ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
    row.addEventListener('scroll', () => requestAnimationFrame(ends), { passive: true }); addEventListener('resize', ends);
    M.onLang(() => requestAnimationFrame(() => { chipOn = null; chipSpy(); ends(); }));
    ends();
  }

  // ---------- drawing, and drawing again when the language changes ----------
  function draw() {
    if (M.page === 'home') drawHome();
    if (M.page === 'menu') drawMenu();
    collect();
  }
  M.onLang(() => {
    draw();
    // The stage keeps its picture; its words change with the language.
    const keep = curEl && curEl.isConnected && curEl.offsetParent !== null ? curEl : (curKey ? $$('[data-shot]', col).find((e) => e.dataset.shot === curKey && e.offsetParent !== null) : null);
    requestAnimationFrame(() => { curEl = null; collect(); show(keep || els[0], false); });
  });
  // The strips that move by themselves: Al Mankal's Instagram on the home page, the restaurant's photos on the Branches page.
  if (M.page === 'home') M.stripUp($('#feed'), 'feed', 30);
  if (M.page === 'branches') M.stripUp($('#inside'), 'inside', 24);
  M.applyLang();
  // Phones: the map under the two branches shows the chosen one. A link to a branch (branches.html#sweifieh) chooses it.
  if ($('#pmap')) { const sync = () => { if (!wide.matches) phoneMap(placeKey); }; sync(); wide.addEventListener('change', sync); }
  // The Branches page on a laptop opens with the map of the first branch on the stage.
  if (M.page === 'branches' && wide.matches) requestAnimationFrame(() => requestAnimationFrame(() => show($('.place.on'))));
  if (M.page === 'branches' && location.hash) { const k = location.hash.slice(1); if (BUSINESS.branches.some((b) => b.key === k)) requestAnimationFrame(() => pickPlace(k)); }
  if (M.page === 'menu') {
    $('#q').addEventListener('input', (e) => { q = e.target.value; filter(); });
    addEventListener('scroll', () => requestAnimationFrame(chipSpy), { passive: true });
    chipSpy(); chipArrows();
    // A section opened from the home page: scroll to it once the rows are drawn.
    if (location.hash) { const sec = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (sec) requestAnimationFrame(() => sec.scrollIntoView()); }
  }
  // The Call buttons ring when they come into view.
  M.ringCalls();
  requestAnimationFrame(() => { body.classList.add('lit'); });
})();

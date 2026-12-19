// AL MANKAL "Sufra": a showcase of the restaurant. Language, the hero (the title on two lines with the word COALS lit, the coal bar, the restaurant's reel),
// the embers under the hero (a low fire over the restaurant's coals), the menu rail and cards, the menu page (search, scroll spy), the whole table (belts of plates that drift,
// drag and magnify), the branch sheet, opening hours, the mankal scene (four beats of the restaurant's film that follow the scroll, embers), the reels (a deck the scroll walks through),
// the social links, the magnet on buttons, the ringing Call and the scroll reveals.
// Nothing here takes an order: the site shows the restaurant and its menu, and Call opens the branch numbers. No frameworks, no trackers.
// Reads TEXT, BUSINESS, HOURS, PHOTOS, SAME_DISH, SIGNATURE, SUFRA and REELS from content.js and MENU from menu-data.js.
(function () {
  'use strict';
  const html = document.documentElement, body = document.body;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const page = body.dataset.page || '';
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const hasIO = 'IntersectionObserver' in window;
  // The pinned scenes are measured in svh; a browser without it gets the still versions.
  const canPin = !!(window.CSS && CSS.supports && CSS.supports('position', 'sticky') && CSS.supports('height', '1svh'));
  if (!hasIO) body.classList.add('no-io');

  // ---------- words ----------
  let lang = html.lang === 'ar' ? 'ar' : 'en';
  let T = TEXT[lang];
  function t(key, vars) {
    let s = T[key] != null ? T[key] : (TEXT.en[key] != null ? TEXT.en[key] : key);
    if (vars) Object.keys(vars).forEach((k) => { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => n.toFixed(2);
  // Whole numbers inside sentences are written in the language's own digits.
  const digits = (n) => (lang === 'ar' ? String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n));
  const YEARS = new Date().getFullYear() - 1985;

  // The store's descriptions, tidied for reading only (spaces after numbers and full stops, no doubled commas). The words stay the restaurant's own.
  function clean(s) {
    if (!s) return '';
    return String(s)
      .replace(/(\d)([A-Za-z؀-ۿ]{3,})/g, '$1 $2')
      .replace(/\s*,\s*(,\s*)+/g, ', ')
      .replace(/\s+([.,)])/g, '$1').replace(/\(\s+/g, '(').replace(/([A-Za-z])\(/g, '$1 (')
      .replace(/([.,])(?=[A-Za-z؀-ۿ])/g, '$1 ')
      .replace(/\s{2,}/g, ' ').trim()
      .replace(/^[a-z]/, (c) => c.toUpperCase());
  }

  // ---------- menu data and photos ----------
  const byId = {}; MENU.forEach((c) => c.items.forEach((i) => { byId[i.id] = i; }));
  const SIG = SIGNATURE.map((id) => byId[id]).filter(Boolean);
  const TABS = [{ key: 'sig', items: SIG }].concat(MENU.map((c) => ({ key: c.key, cat: c, items: c.items })));
  const DISHES = MENU.reduce((n, c) => n + c.items.length, 0);
  function photoOf(item) {
    const id = SAME_DISH[item.id] && byId[SAME_DISH[item.id]] ? SAME_DISH[item.id] : item.id;
    if (PHOTOS[id]) return { own: PHOTOS[id] };
    const src = byId[id].img || item.img;
    return src ? { store: src } : null;
  }
  function picture(name, sizes, eager, w, h) {
    const b = `assets/img/s/${name}`;
    return `<picture><source type="image/avif" srcset="${b}-480.avif 480w, ${b}-960.avif 960w" sizes="${sizes}"><source type="image/webp" srcset="${b}-480.webp 480w, ${b}-960.webp 960w" sizes="${sizes}"><img src="${b}-480.webp" alt="" width="${w || 480}" height="${h || 444}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
  }
  const noPhoto = () => `<div class="card-ph none"><img src="assets/img/s/logo-124.webp" alt="" width="124" height="124" loading="lazy"><span>${t('nophoto')}</span></div>`;
  function media(item, eager) {
    const p = photoOf(item);
    if (!p) return noPhoto();
    const chip = item.spicy ? `<span class="chip chip-hot" role="img" aria-label="${t('mn_spicy')}" title="${t('mn_spicy')}"><svg viewBox="0 0 24 24" ><path d="M12.2 5.9c.2-1.9 1.4-3.3 3.3-3.9.6-.2 1.1.5.7 1-1 1.1-1.5 2-1.7 3.1" fill="none" stroke="#3b8f3b" stroke-width="1.9" stroke-linecap="round"/><path d="M14.3 5.6c-2.5 3.6-3.4 8.5-7.4 11.2-1.8 1.2-3.9 1.6-5.7 1.3-.6-.1-.9.6-.4 1 2.6 2.1 6.4 2.6 9.8 1.2 4.3-1.8 7.3-6 7.6-10.7.1-1.8-.4-3.3-1.4-4.3-.8-.8-2-.6-2.5.3Z" fill="#d7262d"/><path d="M15.8 7.3c-.5 3.4-2.6 6.9-6 9.1" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.2" stroke-linecap="round"/></svg></span>` : '';
    if (p.own) return `<div class="card-ph">${picture(p.own, '(min-width: 1100px) 280px, (min-width: 700px) 31vw, 46vw', eager)}${chip}</div>`;
    return `<div class="card-ph"><img class="store" src="${esc(p.store)}" alt="" width="640" height="640" loading="lazy" decoding="async">${chip}</div>`;
  }
  function guard(root) {
    $$('img', root).forEach((img) => { const fail = () => { const ph = img.closest('.card-ph'); if (ph) ph.outerHTML = noPhoto(); }; if (img.complete && img.naturalWidth === 0 && img.currentSrc) fail(); else img.addEventListener('error', fail, { once: true }); });
  }

  const goMenu = () => { const m = $('#menu'); if (!m) { location.href = 'menu.html'; return; } m.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); const first = $('.tab[aria-selected="true"], .tab[aria-current="true"]'); if (first) setTimeout(() => first.focus({ preventScroll: true }), reduce ? 0 : 500); };
  // The bar's Menu: on a page that has the menu it scrolls there; elsewhere the link opens the menu page.
  const bm = $('#bar-menu'); if (bm) bm.addEventListener('click', (e) => { if (!$('#menu')) return; e.preventDefault(); goMenu(); });

  // ---------- home: the rail and the grid ----------
  let tab = 'sig';
  function cardHtml(item, n) {
    const d = clean(item['d' + lang]);
    return `<article class="card" style="--i:${Math.min(n, 11)}">
      ${media(item, n < 2)}
      <div class="card-b">
        <h3>${esc(item[lang])}</h3>
        ${item.label && item.label[lang] ? `<span class="lbl">${esc(item.label[lang])}</span>` : ''}
        ${d ? `<p class="d">${esc(d)}</p>` : ''}
        <div class="card-f"><span class="price">${num(item.price)}<small>${t('jd')}</small></span></div>
      </div>
    </article>`;
  }
  function renderRail() {
    const rail = $('#rail'); if (!rail || page !== 'home') return;
    rail.innerHTML = TABS.map((x) => `<button class="tab" type="button" role="tab" id="tab-${esc(x.key)}" aria-controls="grid" aria-selected="${x.key === tab}" tabindex="${x.key === tab ? 0 : -1}" data-tab="${esc(x.key)}">${esc(x.cat ? x.cat[lang] : t('sig'))}<small>${x.items.length}</small></button>`).join('');
    $('#grid').setAttribute('aria-labelledby', 'tab-' + tab);
  }
  function renderGrid(animate) {
    if (page !== 'home') return;
    const g = $('#grid'); if (!g) return;
    const cur = TABS.find((x) => x.key === tab) || TABS[0];
    g.innerHTML = cur.items.map(cardHtml).join('');
    g.classList.remove('swap'); if (animate && !reduce) { void g.offsetWidth; g.classList.add('swap'); }
    guard(g);
  }
  function selectTab(key, focus) {
    if (key === tab) return;
    tab = key; renderRail(); renderGrid(true);
    const b = $(`.tab[data-tab="${CSS.escape(key)}"]`);
    if (b) { if (focus) b.focus(); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
    const top = $('#grid').getBoundingClientRect().top, rb = $('.rail-wrap').getBoundingClientRect().bottom;
    if (top < rb) scrollBy({ top: top - rb - 8, behavior: reduce ? 'auto' : 'smooth' });
  }
  const rail = $('#rail');
  if (rail && page === 'home') {
    rail.addEventListener('click', (e) => { const b = e.target.closest('.tab'); if (b) selectTab(b.dataset.tab, false); });
    rail.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const i = TABS.findIndex((x) => x.key === tab), rtl = html.dir === 'rtl';
      let j = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : i + ((e.key === 'ArrowRight') !== rtl ? 1 : -1);
      selectTab(TABS[(j + TABS.length) % TABS.length].key, true);
    });
  }

  // ---------- menu page: every category, a search box and a scroll spy on the rail ----------
  const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[̀-ͯ]/g, '');
  let query = '';
  const hit = (i, q) => !q || norm(i.en + ' ' + i.ar + ' ' + i.den + ' ' + i.dar).includes(q);
  function renderMenuPage(animate) {
    if (page !== 'menu') return;
    const cats = $('#cats'); if (!cats) return;
    const q = norm(query.trim());
    let shown = 0, n = 0;
    cats.innerHTML = TABS.map((x) => {
      const items = x.items.filter((i) => hit(i, q));
      if (!items.length) return '';
      shown += items.length;
      return `<section class="cat" id="cat-${esc(x.key)}" aria-labelledby="h-${esc(x.key)}">
        <div class="cat-head"><h2 class="display" id="h-${esc(x.key)}">${esc(x.cat ? x.cat[lang] : t('sig'))}</h2><span class="count">${t('mn_count', { n: items.length })}</span></div>
        <div class="grid${animate && !reduce ? ' swap' : ''}">${items.map((item) => cardHtml(item, n++)).join('')}</div>
      </section>`;
    }).join('');
    $('#empty').hidden = shown > 0;
    const r = $('#rail');
    r.innerHTML = TABS.filter((x) => x.items.some((i) => hit(i, q))).map((x, k) => `<button class="tab" type="button" data-cat="${esc(x.key)}" aria-current="${k === 0 ? 'true' : 'false'}">${esc(x.cat ? x.cat[lang] : t('sig'))}<small>${x.items.filter((i) => hit(i, q)).length}</small></button>`).join('');
    guard(cats); spy();
  }
  if (page === 'menu') {
    $('#q').addEventListener('input', (e) => { query = e.target.value; renderMenuPage(true); });
    $('#rail').addEventListener('click', (e) => {
      const b = e.target.closest('.tab'); if (!b) return;
      const sec = $('#cat-' + CSS.escape(b.dataset.cat)); if (sec) sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
    const totop = $('#totop');
    addEventListener('scroll', () => { totop.classList.toggle('show', scrollY > 900); spy(); }, { passive: true });
    totop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  }
  let spyTick = false;
  function spy() {
    if (page !== 'menu' || spyTick) return; spyTick = true;
    requestAnimationFrame(() => {
      spyTick = false;
      const line = parseInt(getComputedStyle(html).getPropertyValue('--head')) + 64;
      let cur = null;
      $$('.cat').forEach((s) => { if (s.getBoundingClientRect().top <= line + 8) cur = s; });
      if (!cur) cur = $('.cat');
      $$('#rail .tab').forEach((b) => {
        const on = !!cur && b.dataset.cat === cur.id.slice(4);
        if (on !== (b.getAttribute('aria-current') === 'true')) b.setAttribute('aria-current', String(on));
        if (on) { const p = b.parentElement, r = b.getBoundingClientRect(), pr = p.getBoundingClientRect(); if (r.left < pr.left || r.right > pr.right) p.scrollTo({ left: b.offsetLeft - pr.width / 2 + r.width / 2, behavior: reduce ? 'auto' : 'smooth' }); }
      });
    });
  }

  // ---------- Call: a sheet with both branches' numbers; focus stays inside while it is open ----------
  function trap(e, root) {
    if (e.key !== 'Tab') return;
    const f = $$('a[href], button:not([disabled]), input', root).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
  const sheet = $('#sheet'); let sheetFocus = null;
  function openSheet() { sheetFocus = document.activeElement; sheet.hidden = false; body.classList.add('modal-open'); requestAnimationFrame(() => { sheet.classList.add('open'); $('.sheet-call', sheet).focus(); }); }
  function closeSheet() { if (sheet.hidden) return; sheet.classList.remove('open'); body.classList.remove('modal-open'); setTimeout(() => { sheet.hidden = true; }, reduce ? 0 : 300); if (sheetFocus && sheetFocus.focus) sheetFocus.focus(); }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-call]')) openSheet(); else if (e.target.closest('[data-close-sheet]')) closeSheet(); });
  sheet.addEventListener('keydown', (e) => trap(e, sheet));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  // ---------- opening hours: an open-now line once Al Mankal confirms them (Amman time) ----------
  function ammanNow() {
    try {
      const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Amman', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      const get = (k) => (p.find((x) => x.type === k) || {}).value;
      return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')), min: (+get('hour') % 24) * 60 + +get('minute') };
    } catch (e) { const d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }
  const hhmm = (m) => { m %= 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  function renderHours() {
    $$('[data-hours]').forEach((el) => {
      const week = HOURS[el.dataset.hours], span = $('span', el);
      if (!week) { el.className = 'hours tbc'; span.textContent = t('hours_tbc'); return; }
      const now = ammanNow(), today = week[now.day], yest = week[(now.day + 6) % 7];
      let open = false, until = 0;
      if (today && now.min >= today[0] && now.min < today[1]) { open = true; until = today[1]; }
      else if (yest && yest[1] > 1440 && now.min < yest[1] - 1440) { open = true; until = yest[1]; }
      el.className = 'hours ' + (open ? 'open' : 'closed');
      span.textContent = open ? t('open_now', { t: hhmm(until) }) : t('closed_now', { t: today ? hhmm(today[0]) : '—' });
    });
  }

  // ---------- reels: a deck. One reel is on top and plays while the deck is on screen; the others wait behind it. Where the page can pin and motion is welcome (.scene),
  // the stage sticks under the header and the scroll walks through the reels: the page stops on a reel while it plays, then a line about Al Mankal comes in beside it.
  // The arrows and a sideways swipe turn the deck everywhere. ----------
  const reelRow = $('#reels'), reelSec = $('.reels-sec'), reelSays = $('#reel-says');
  let reelAt = 0, reelsSeen = false, reelT = 0, saysT = 0, saysReady = true, reelScene = false;
  let reelWhere = () => {}, reelGo = () => {};
  const reelFigs = () => $$('.reel', reelRow);
  const playReel = (v) => { if (!v.src) v.src = v.dataset.src; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  function reelWords(i) {
    if (!reelSays) return;
    $('b', reelSays).textContent = t('reel_say_' + (i + 1), { n: digits(DISHES) });
    $('span', reelSays).textContent = t('reel_note_' + (i + 1), { n: digits(DISHES) });
  }
  // Puts reel i on top. now: set the words at once (first paint, a change of language).
  function focusReel(i, now) {
    const changed = i !== reelAt; reelAt = i;
    reelFigs().forEach((f, k) => {
      const v = $('video', f), on = k === i;
      f.classList.toggle('on', on); f.classList.toggle('gone', k < i);
      f.style.setProperty('--d', String(Math.min(3, Math.max(0, k - i))));   // deeper than the fourth card: under it, so the fan stays inside its room
      f.setAttribute('aria-hidden', String(!on));
      $$('button', f).forEach((b) => { b.tabIndex = on ? 0 : -1; });
      if (on) return;
      v.pause();
      if (f.classList.contains('sound')) { f.classList.remove('sound'); v.muted = true; const sb = $('.reel-sound', f); sb.setAttribute('aria-pressed', 'false'); sb.setAttribute('aria-label', t('reels_sound_off')); }
    });
    const nowEl = $('#reel-now'); if (nowEl) { $('b', nowEl).textContent = REELS[i][lang]; $('span', nowEl).textContent = `${i + 1} / ${REELS.length}`; }
    const pv = $('#reel-prev'), nx = $('#reel-next');
    if (pv) pv.setAttribute('aria-disabled', String(i === 0)); if (nx) nx.setAttribute('aria-disabled', String(i === REELS.length - 1));
    // The film starts once the deck has settled on this reel, so a fast scroll does not load every reel it passes.
    clearTimeout(reelT);
    reelT = setTimeout(() => { const f = reelFigs()[reelAt]; if (f && reelsSeen && !reduce) playReel($('video', f)); }, 260);
    // The words: the old line leaves and the new one is set while it is out of sight. In the pinned scene it comes back once the scroll is a little way into the reel's stop;
    // without the scene it comes back a beat after the reel.
    if (!reelSays) return;
    clearTimeout(saysT);
    if (now || !changed) { reelWords(i); saysReady = true; if (!reelScene) reelSays.classList.add('told'); return; }
    reelSays.classList.remove('told'); saysReady = false;
    saysT = setTimeout(() => { reelWords(reelAt); saysReady = true; if (reelScene) reelWhere(); else reelSays.classList.add('told'); }, 240);
  }
  function renderReels() {
    if (!reelRow) return;
    reelRow.innerHTML = REELS.map((r, i) => `<figure class="reel" data-i="${i}" style="background-image:url('assets/img/s/${r.file}.webp')">
        <video playsinline muted loop preload="none" poster="assets/img/s/${r.file}.webp" data-src="assets/video/${r.file}.mp4" aria-label="${esc(r[lang])}"></video>
        <button class="reel-play" type="button" aria-label="${esc(t('reels_play'))}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>
        <button class="reel-sound" type="button" aria-label="${esc(t('reels_sound_off'))}" aria-pressed="false"><svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/></svg><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg></button>
      </figure>`).join('');
    reelFigs().forEach((fig) => {
      const v = $('video', fig);
      v.addEventListener('playing', () => fig.classList.add('playing'));
      v.addEventListener('pause', () => fig.classList.remove('playing'));
    });
    focusReel(reelAt, true);
    reelWhere();
  }
  if (reelRow && reelSec) {
    const track = $('.reels-track', reelSec), stage = $('.reels-stage', reelSec);
    reelScene = !reduce && hasIO && canPin;
    if (reelScene) { reelSec.classList.add('scene'); track.style.setProperty('--n', String(REELS.length)); }
    let near = false, tick = false, headH = 72, swiped = false, down = null;
    const measure = () => { headH = parseInt(getComputedStyle(html).getPropertyValue('--head'), 10) || 72; };
    // Where the pinned scene is in its scroll: one equal stop per reel. The line about the business shows once the stop is a third of the way through.
    reelWhere = () => {
      if (!reelScene || !near || tick) return; tick = true;
      requestAnimationFrame(() => {
        tick = false;
        const r = track.getBoundingClientRect(), span = r.height - stage.offsetHeight; if (span <= 0) return;
        const p = Math.min(.9999, Math.max(0, (headH - r.top) / span)) * REELS.length, i = Math.floor(p);
        if (i !== reelAt) { focusReel(i); return; }
        if (saysReady && reelSays) reelSays.classList.toggle('told', p - i > .3);
      });
    };
    reelGo = (i) => {
      i = Math.max(0, Math.min(REELS.length - 1, i));
      if (!reelScene) { focusReel(i); return; }
      const r = track.getBoundingClientRect(), span = r.height - stage.offsetHeight;
      scrollTo({ top: scrollY + r.top - headH + span * (i + .6) / REELS.length, behavior: 'smooth' });
    };
    reelRow.addEventListener('click', (e) => {
      if (swiped) { swiped = false; return; }
      const fig = e.target.closest('.reel'); if (!fig) return;
      const i = +fig.dataset.i, v = $('video', fig);
      if (i !== reelAt) { reelGo(i); return; }
      const sb = e.target.closest('.reel-sound');
      if (sb) {
        const on = !fig.classList.contains('sound');
        fig.classList.toggle('sound', on); v.muted = !on; sb.setAttribute('aria-pressed', String(on)); sb.setAttribute('aria-label', t(on ? 'reels_sound_on' : 'reels_sound_off'));
        if (on && v.paused) playReel(v);
        return;
      }
      if (e.target.closest('.reel-play')) { if (v.paused) playReel(v); else v.pause(); }
    });
    // A sideways swipe turns the deck: toward the side the top reel flies off to is "next".
    reelRow.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; swiped = false; });
    reelRow.addEventListener('pointerup', (e) => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      swiped = true; setTimeout(() => { swiped = false; }, 350);
      reelGo(reelAt + ((dx < 0) !== (html.dir === 'rtl') ? 1 : -1));
    });
    reelRow.addEventListener('pointercancel', () => { down = null; });
    $('#reel-prev').addEventListener('click', () => reelGo(reelAt - 1));
    $('#reel-next').addEventListener('click', () => reelGo(reelAt + 1));
    if (hasIO) {
      new IntersectionObserver((es) => es.forEach((e) => {
        reelsSeen = e.isIntersecting;
        const f = reelFigs()[reelAt]; if (!f) return;
        if (reelsSeen && !reduce) playReel($('video', f)); else $('video', f).pause();
      }), { threshold: .4 }).observe(reelRow);
      if (reelScene) {
        new IntersectionObserver((es) => es.forEach((e) => { near = e.isIntersecting; if (near) { measure(); reelWhere(); } }), { rootMargin: '160px 0px' }).observe(reelSec);
        addEventListener('scroll', reelWhere, { passive: true });
        addEventListener('resize', () => { measure(); reelWhere(); });
      }
    }
  }

  // ---------- social links: only the accounts set in BUSINESS (content.js) are drawn: named links beside "Follow", round icons in the footer ----------
  const SOCIAL = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.9"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.6-1.5h1.5V4.3c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.2v3h2.6V21h2.8Z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3h-3v12.2a2.5 2.5 0 1 1-2.5-2.5c.3 0 .5 0 .8.1V9.7a5.6 5.6 0 1 0 4.7 5.5V9.3a6.7 6.7 0 0 0 3.9 1.2v-3a3.9 3.9 0 0 1-3.9-3.9V3Z"/></svg>',
    snapchat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 3.3c2.5 0 4.2 1.9 4.2 4.4v2.3l1.7.7-1.5 1c.5 1.4 1.6 2.5 3.1 3-.6.7-1.5.9-2.4 1l-.4 1.1c-.9-.2-1.7-.2-2.5.3-.7.5-1.3 1.1-2.2 1.1s-1.5-.6-2.2-1.1c-.8-.5-1.6-.5-2.5-.3l-.4-1.1c-.9-.1-1.8-.3-2.4-1 1.5-.5 2.6-1.6 3.1-3l-1.5-1 1.7-.7V7.7c0-2.5 1.7-4.4 4.2-4.4Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.6a2.6 2.6 0 0 0-1.8-1.8C18.2 5.4 12 5.4 12 5.4s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8C2 9.2 2 12 2 12s0 2.8.4 4.4a2.6 2.6 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.4.4-4.4s0-2.8-.4-4.4ZM10 15.2V8.8l5.4 3.2-5.4 3.2Z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 3.3a8.6 8.6 0 0 0-7.4 13l-1.2 4.4 4.5-1.2A8.6 8.6 0 1 0 12 3.3Z"/><path d="M9 8.5c-.7.7-.8 1.7-.3 2.7a8 8 0 0 0 4.1 4.1c1 .5 2 .4 2.7-.3l.3-.6-1.9-1.1-.8.7c-1.2-.5-2.2-1.5-2.7-2.7l.7-.8L10 8.6l-1-.1Z" fill="currentColor" stroke="none"/></svg>'
  };
  function renderSocials() {
    const on = Object.keys(SOCIAL).filter((k) => /^https:\/\/\S+$/.test(BUSINESS[k] || ''));
    $$('[data-socials]').forEach((el) => {
      const named = el.dataset.socials === 'named';
      el.hidden = !on.length;
      el.innerHTML = on.map((k) => `<a class="soc" href="${esc(BUSINESS[k])}" target="_blank" rel="noopener"${named ? '' : ` aria-label="${esc(t('soc_' + k))}"`}>${SOCIAL[k]}${named ? `<span>${esc(t('soc_' + k))}</span>` : ''}</a>`).join('');
    });
  }

  // ---------- reveals: .ap rises once; the year counts up; words in a split heading rise in turn ----------
  const io = hasIO ? new IntersectionObserver((entries) => {
    const batch = entries.filter((en) => en.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    batch.forEach((en, i) => {
      const el = en.target;
      if (el.classList.contains('ap') && !el.classList.contains('d1') && !el.classList.contains('d2') && !el.classList.contains('d3') && !el.classList.contains('d4')) el.style.transitionDelay = Math.min(i, 5) * 70 + 'ms';
      el.classList.add('in');
      if (el.dataset.count) countUp(el);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  function watch(root) { $$('.ap, [data-count]', root).forEach((el) => { if (el.classList.contains('in')) return; if (io) io.observe(el); else { el.classList.add('in'); if (el.dataset.count) el.textContent = el.dataset.count; } }); }
  function countUp(el) {
    const end = +el.dataset.count, from = end - 60;
    if (reduce) { el.textContent = String(end); return; }
    const t0 = performance.now(), dur = 1500;
    const step = (now) => { const u = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - u, 3); el.textContent = String(Math.round(from + (end - from) * e)); if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  // A heading marked data-split gets each word in its own span, so they can rise one after another.
  function split(el) { el.innerHTML = el.textContent.split(' ').map((w, i) => `<span class="w ap" data-w="${esc(w)}" style="--i:${i}">${esc(w)}</span>`).join(' '); }

  // ---------- the hero's words: the title on two lines with the word COALS lit from below, sized so the longer line fills its column, and the years beside the coal bar ----------
  function litHero() {
    const h = $('#hero-title'); if (!h) return;
    const lines = t('hero_lines').split('|'), word = lang === 'ar' ? 'الفحم' : 'coals';
    h.innerHTML = lines.map((ln) => {
      const i = ln.toLowerCase().indexOf(word);
      if (i < 0) return `<span class="ln">${esc(ln)}</span>`;
      const w = ln.slice(i, i + word.length);
      const letters = lang === 'ar' ? `<i data-ch="${esc(w)}" style="--i:0">${esc(w)}</i>` : [...w].map((ch, k) => `<i data-ch="${esc(ch)}" style="--i:${k}">${esc(ch)}</i>`).join('');
      return `<span class="ln">${esc(ln.slice(0, i))}<span class="lit">${letters}</span>${esc(ln.slice(i + word.length))}</span>`;
    }).join(' ');
    h.setAttribute('aria-label', lines.join(' '));
    const so = $('#still-on'); if (so) so.textContent = t('years_on', { n: digits(YEARS) });
    fitHero();
  }
  // The title's size is the column's width divided by --fit: the width of its longer line measured in ems. Measured again when the fonts arrive.
  function fitHero() {
    const h = $('#hero-title'); if (!h) return;
    const fs = parseFloat(getComputedStyle(h).fontSize); let w = 0;
    $$('.ln', h).forEach((l) => { w = Math.max(w, l.getBoundingClientRect().width); });
    if (fs > 0 && w > 0) h.style.setProperty('--fit', (w / fs + .03).toFixed(3));
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHero);

  // ---------- language ----------
  function applyLang() {
    T = TEXT[lang];
    html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    store.set('mankal-lang', lang);
    $$('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    $$('[data-t-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.tAria)); });
    $$('[data-t-alt]').forEach((el) => { el.alt = t(el.dataset.tAlt); });
    $$('[data-t-ph]').forEach((el) => { el.placeholder = t(el.dataset.tPh); });
    $$('[data-map-title]').forEach((el) => { el.title = t('bp_map_title', { b: t(el.dataset.mapTitle === 'sweifieh' ? 'br_sweifieh' : 'br_gardens') }); });
    $$('[data-split]').forEach((el) => { split(el); watch(el); });
    const titles = { home: 'title_home', menu: 'title_menu', branches: 'title_branches', franchise: 'title_franchise' };
    if (titles[page]) document.title = t(titles[page]);
    litHero();
    renderRail(); renderGrid(false); renderMenuPage(false); renderHours(); renderReels(); renderSufra(); renderSocials(); fireMark();
    // Everything that was just drawn again is watched again, so nothing stays hidden after a change of language.
    watch(document);
  }
  $('#lang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); });

  // ---------- header line ----------
  const onScroll = () => body.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();


  // ---------- the whole table: three belts of round plates, each the dish's photo, name and price. Each belt drifts sideways by itself (one way, the next the other way),
  // a finger or a mouse can drag it and let it glide, and under a mouse it stops and the plates near the pointer grow like a lens. The button beside the title pauses all three.
  // With Reduce Motion on, a belt is a plain row that scrolls sideways. ----------
  const sufraSteps = $('#sufra-steps'), beltBtn = $('#belt-toggle');
  let belts = [], beltsOn = false, beltsSeen = !hasIO, beltsPaused = false, beltLast = 0, beltW = 0;
  function plateHtml(id, copy) {
    const it = byId[id]; if (!it) return '';
    const p = photoOf(it);
    const img = p && p.own ? `<img src="assets/img/s/${p.own}-480.webp" srcset="assets/img/s/${p.own}-480.webp 480w, assets/img/s/${p.own}-960.webp 960w" sizes="(min-width: 900px) 240px, 150px" alt="" width="480" height="444" loading="lazy" decoding="async" draggable="false">` : p && p.store ? `<img class="store" src="${esc(p.store)}" alt="" loading="lazy" draggable="false">` : '';
    return `<div class="plate"${copy ? ' aria-hidden="true"' : ' role="listitem"'}><span class="dish">${img}</span><b>${esc(it[lang])}</b><small>${it.price.toFixed(2)} <span>${t('jd')}</span></small></div>`;
  }
  function renderSufra() {
    if (!sufraSteps) return;
    const shown = !!$('.step.in', sufraSteps);
    sufraSteps.innerHTML = SUFRA.map((st) => `<div class="step ap${shown ? ' in' : ''}"><h3 class="step-name wrap">${esc(t('sufra_' + st.key))}</h3><div class="belt" tabindex="0" role="group" aria-label="${esc(t('sufra_' + st.key))}"><div class="plates" role="list">${st.ids.map((id) => plateHtml(id)).join('')}</div></div></div>`).join('');
    buildBelts();
    if (beltBtn) { beltBtn.hidden = !belts.length; beltBtn.setAttribute('aria-pressed', String(beltsPaused)); beltBtn.setAttribute('aria-label', t(beltsPaused ? 'belt_play' : 'belt_pause')); }
  }
  function buildBelts() {
    belts = []; beltW = innerWidth;
    if (reduce || !sufraSteps) return;
    $$('.belt', sufraSteps).forEach((el, k) => {
      const row = $('.plates', el), own = $$('.plate', row), st = SUFRA[k];
      if (own.length < 2) return;
      el.classList.add('on');
      const pitch = own[1].offsetLeft - own[0].offsetLeft, setW = pitch * own.length;
      if (!(pitch > 0)) { el.classList.remove('on'); return; }
      // Enough copies of the row that the belt never shows its end.
      const copies = Math.ceil(el.clientWidth / setW);
      let more = ''; for (let c = 0; c < copies; c++) more += st.ids.map((id) => plateHtml(id, true)).join('');
      row.insertAdjacentHTML('beforeend', more);
      const dishes = $$('.dish', row), base = (innerWidth < 900 ? 20 : 30) * (k % 2 ? -1 : 1);
      const b = { el, row, dishes, sc: dishes.map(() => 1), pitch, setW, half: dishes[0].offsetWidth / 2, x: k % 2 ? setW * .5 : 0, v: 0, auto: 0, base, hover: false, focus: false, px: null, down: null, drag: false, vel: 0, lx: 0, lt: 0 };
      belts.push(b);
      el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; b.down = { x: e.clientX, id: e.pointerId }; b.v = 0; b.vel = 0; });
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse') b.px = e.clientX - el.getBoundingClientRect().left;
        if (!b.down || e.pointerId !== b.down.id) return;
        if (!b.drag) {
          if (Math.abs(e.clientX - b.down.x) < 6) return;
          b.drag = true; el.classList.add('drag'); b.lx = e.clientX; b.lt = e.timeStamp;
          try { el.setPointerCapture(e.pointerId); } catch (err) {}
          return;
        }
        const step = e.clientX - b.lx, ms = Math.max(1, e.timeStamp - b.lt);
        b.x -= step; b.vel = b.vel * .55 + (-step / ms * 1000) * .45; b.lx = e.clientX; b.lt = e.timeStamp;
      });
      const up = (e) => {
        if (!b.down) return;
        if (b.drag) { b.v = e.type === 'pointerup' && e.timeStamp - b.lt < 90 ? Math.max(-2600, Math.min(2600, b.vel)) : 0; el.classList.remove('drag'); }
        b.down = null; b.drag = false;
      };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { b.hover = true; b.px = e.clientX - el.getBoundingClientRect().left; } });
      el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { b.hover = false; b.px = null; } });
      el.addEventListener('dragstart', (e) => e.preventDefault());
      // Keyboard: the belt stops while it has the focus ring, and the arrows move it by one plate.
      el.addEventListener('focus', () => { b.focus = el.matches(':focus-visible'); });
      el.addEventListener('blur', () => { b.focus = false; });
      el.addEventListener('keydown', (e) => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); b.focus = true; b.v += (e.key === 'ArrowRight' ? 1 : -1) * pitch * 3.2; });
    });
    beltsGo();
  }
  function beltFrame(now) {
    if (!beltsOn) return;
    if (!beltsSeen || document.hidden || !belts.length) { beltsOn = false; return; }
    const dt = Math.min(.05, (now - (beltLast || now)) / 1000); beltLast = now;
    for (let n = 0; n < belts.length; n++) {
      const b = belts[n];
      const want = beltsPaused || b.hover || b.focus || b.drag ? 0 : b.base;
      b.auto += (want - b.auto) * Math.min(1, dt * (want === 0 ? 9 : 4)); if (want === 0 && Math.abs(b.auto) < .6) b.auto = 0;   // it stops quickly and starts gently
      if (!b.drag) { b.x += (b.auto + b.v) * dt; b.v *= Math.exp(-dt * 3.2); if (Math.abs(b.v) < 3) b.v = 0; }
      b.x = ((b.x % b.setW) + b.setW) % b.setW;
      b.row.style.transform = `translate3d(${(-b.x).toFixed(2)}px,0,0)`;
      // The lens: each plate's size follows how near the pointer is to its centre, and eases toward it.
      if (!fine) continue;
      const reach = b.pitch * .82;
      for (let i = 0; i < b.dishes.length; i++) {
        let goal = 1;
        if (b.px != null && !b.drag) { const d = (i * b.pitch + b.half - b.x - b.px) / reach; goal = 1 + .3 * Math.exp(-d * d); }
        const cur = b.sc[i]; if (cur === goal) continue;
        let next = cur + (goal - cur) * Math.min(1, dt * 12); if (Math.abs(goal - next) < .003) next = goal;
        b.sc[i] = next; b.dishes[i].style.transform = next === 1 ? '' : `scale(${next.toFixed(4)})`;
      }
    }
    requestAnimationFrame(beltFrame);
  }
  function beltsGo() { if (beltsOn || reduce || !belts.length || !beltsSeen || document.hidden) return; beltsOn = true; beltLast = 0; requestAnimationFrame(beltFrame); }
  if (sufraSteps) {
    if (hasIO) new IntersectionObserver((es) => es.forEach((e) => { beltsSeen = e.isIntersecting; if (beltsSeen) beltsGo(); }), { rootMargin: '80px 0px' }).observe(sufraSteps);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) beltsGo(); });
    if (beltBtn) beltBtn.addEventListener('click', () => { beltsPaused = !beltsPaused; if (beltsPaused) belts.forEach((b) => { b.v = 0; }); beltBtn.setAttribute('aria-pressed', String(beltsPaused)); beltBtn.setAttribute('aria-label', t(beltsPaused ? 'belt_play' : 'belt_pause')); });
    // A new window width means new plate sizes: the belts are laid out again.
    let bT = 0; addEventListener('resize', () => { clearTimeout(bT); bT = setTimeout(() => { if (innerWidth !== beltW) { renderSufra(); watch(sufraSteps); } }, 220); });
  }

  // ---------- the embers under the hero: a low fire over the bed of coals. One small canvas, one shader: the flame is continuous noise that rises and thins (no drawn shapes).
  // It is drawn at half size, about thirty times a second, and only while the band is on screen and the tab is in front. With Reduce Motion on it is one still frame.
  // Without WebGL the coals and their glow stay as they are. ----------
  const embers = $('#embers');
  if (embers) {
    const cv = $('canvas', embers);
    let gl = null;
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
    const FS = `precision mediump float;
uniform vec2 r; uniform float t;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec2(17., 9.); a *= .5; } return s; }
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  float x = uv.x * r.x / r.y;                         // across the bed, measured in canvas heights
  float base = .42;                                   // where the coals' surface sits in the canvas (from its foot)
  float h = (uv.y - base) / (1. - base);              // height above the coals: 0 at their surface, 1 at the top of the canvas
  float sway = sin(t * .5 + uv.y * 5. + x * 1.3) * .06;
  float n = fbm(vec2(x * 2.6 + sway, uv.y * 1.3 - t * .8));
  float n2 = fbm(vec2(x * 5.2 - 7. - sway * 2., uv.y * 2.4 - t * 1.3));
  float amp = smoothstep(.28, .7, fbm(vec2(x * .7 + 3., t * .09)));   // where along the bed the fire is up now: tongues and gaps that wander
  float f = (n * .65 + n2 * .35) * (.55 + .75 * amp) - max(h, 0.) * .9 - .12;
  float a = smoothstep(0., .16, f);
  a *= smoothstep(-.72, .1, h) * smoothstep(1., .8, uv.y);            // rooted in the coals, nothing at the canvas edges
  vec3 col = mix(vec3(.86, .16, .06), vec3(1., .5, .08), smoothstep(0., .18, f));
  col = mix(col, vec3(1., .8, .32), smoothstep(.22, .5, f));
  a *= .8;
  // Low down the fire adds its light to the coals (they glow through it); higher up it covers the ground behind it.
  gl_FragColor = vec4(col * a, a * mix(.5, 1., smoothstep(-.1, .45, h)));
}`;
    let prog = null, uR = null, uT = null, seen = !hasIO, run = false, skip = false, t0 = 0;
    function init() {
      const mk = (type, src) => { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null; };
      const vs = mk(gl.VERTEX_SHADER, VS), fs = mk(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return false;
      prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uR = gl.getUniformLocation(prog, 'r'); uT = gl.getUniformLocation(prog, 't');
      gl.clearColor(0, 0, 0, 0);
      return true;
    }
    function size() {
      const w = Math.max(2, Math.round(cv.clientWidth / 2)), h = Math.max(2, Math.round(cv.clientHeight / 2));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
    }
    function draw(sec) { gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, sec); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function frame(now) {
      if (!run) return;
      if (!seen || document.hidden) { run = false; return; }
      skip = !skip; if (!skip) draw((now - t0) / 1000);
      requestAnimationFrame(frame);
    }
    const go = () => { if (run || reduce || !prog || !seen || document.hidden) return; run = true; requestAnimationFrame(frame); };
    if (gl && init()) {
      embers.classList.add('fx');
      t0 = performance.now() - 40000;
      size(); draw(40);
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); run = false; prog = null; embers.classList.remove('fx'); });
      if (hasIO) new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) { size(); go(); } }), { rootMargin: '60px 0px' }).observe(embers);
      else go();
      document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
      let eT = 0; addEventListener('resize', () => { clearTimeout(eT); eT = setTimeout(() => { if (!prog) return; size(); if (!run) draw(40); }, 200); });
    } else if (cv) cv.hidden = true;
  }

  // ---------- the magnet: under a mouse, a button or a link in the top bar leans toward the pointer and springs back when it leaves. One element at a time, eased every frame. ----------
  if (fine && !reduce) {
    const SEL = '.btn, .head-nav a, .lang, .soc, .x, .tab, .brand img';
    const live = new Set(); let on = false, cur = null, cx = 0, cy = 0, pull = .28, cap = 12;
    const tickM = () => {
      live.forEach((m) => {
        m.x += (m.tx - m.x) * .2; m.y += (m.ty - m.y) * .2;
        if (m.el !== cur && Math.abs(m.x) < .05 && Math.abs(m.y) < .05) { m.el.style.translate = ''; live.delete(m); m.el._mag = null; return; }
        m.el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`;
      });
      if (live.size) requestAnimationFrame(tickM); else on = false;
    };
    const wake = () => { if (!on) { on = true; requestAnimationFrame(tickM); } };
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const el = e.target.closest ? e.target.closest(SEL) : null;
      if (!el || el === cur) return;
      if (cur && cur._mag) { cur._mag.tx = 0; cur._mag.ty = 0; }
      cur = el;
      const m = el._mag || (el._mag = { el, x: 0, y: 0, tx: 0, ty: 0 });
      const r = el.getBoundingClientRect(); cx = r.left + r.width / 2 - m.x; cy = r.top + r.height / 2 - m.y;
      pull = el.classList.contains('tab') ? .16 : .28; cap = el.classList.contains('tab') ? 6 : 12;
      live.add(m); wake();
    });
    document.addEventListener('pointermove', (e) => {
      if (!cur || !cur._mag) return;
      const m = cur._mag;
      m.tx = Math.max(-cap, Math.min(cap, (e.clientX - cx) * pull)); m.ty = Math.max(-cap, Math.min(cap, (e.clientY - cy) * pull));
      wake();
    }, { passive: true });
    const let_go = (e) => { if (!cur) return; if (e.type === 'pointerout' && e.relatedTarget && cur.contains(e.relatedTarget)) return; if (cur._mag) { cur._mag.tx = 0; cur._mag.ty = 0; } cur = null; wake(); };
    document.addEventListener('pointerout', let_go);
    addEventListener('scroll', () => { if (cur) let_go({ type: 'scroll' }); }, { passive: true });
  }

  // ---------- Call rings: the handset shakes twice each time a Call button scrolls into view; on phones, when the hero's Call has scrolled away, the Call in the bottom bar takes it up.
  // (Under a mouse it also rings while the pointer is on it: that part is CSS.) ----------
  if (!reduce) {
    const ringIt = (b) => { if (!b || b.offsetParent === null) return; b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
    document.addEventListener('animationend', (e) => { if (e.animationName === 'ringing' && e.target.closest) { const b = e.target.closest('[data-call]'); if (b) b.classList.remove('ring'); } });
    if (hasIO) {
      const born = performance.now(), barCall = $('.bar [data-call]');
      const ro = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) setTimeout(() => ringIt(e.target), performance.now() - born < 1500 ? 1700 : 120);
        else if (e.boundingClientRect.top < 0 && performance.now() - born > 1500) ringIt(barCall);
      }), { threshold: .9 });
      $$('[data-call]').forEach((b) => { if (!b.closest('.bar') && !b.closest('.sheet')) ro.observe(b); });
    }
  }

  // ---------- the hero film: the restaurant's own reel, from start to end and then again from the start (no sound). It plays only while the panel is on screen,
  // the tab is in front and the page is lit. With Reduce Motion on it rests on its first picture. ----------
  const mk = $('#hero-mankal');
  let wakeMankal = () => {};
  if (mk) {
    const film = $('#mankal-film', mk);
    const h264 = film.canPlayType('video/mp4; codecs="avc1.4d401e"');
    const filmSrc = h264 ? (innerWidth < 700 ? 'assets/video/hero-reel-sm.mp4' : 'assets/video/hero-reel.mp4') : 'assets/video/hero-reel.webm';
    let on = false, seen = !hasIO, lit = false;
    const start = () => {
      if (on || !seen || !lit || reduce || document.hidden) return; on = true;
      if (!film.src) film.src = filmSrc;
      const p = film.play(); if (p && p.catch) p.catch(() => {});
    };
    const stop = () => { if (!on) return; on = false; film.pause(); };
    if (hasIO) new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) start(); else stop(); }), { threshold: .15 }).observe(mk);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    wakeMankal = () => { lit = true; start(); };
  }

  // ---------- the mankal: four beats cut from Al Mankal's own film (coals, chicken, puri, sides). A tap on a word picks its beat. Where the page can pin
  // and motion is welcome, the stage sticks under the header and the scroll walks through the beats; embers rise over the stage while it is on screen. ----------
  const fire = $('.fire');
  let fireMark = () => {};
  if (fire) {
    const stage = $('.fire-stage', fire), track = $('.fire-track', fire), film = $('.fire-film', fire), canvas = $('canvas', fire);
    const vids = $$('video', film), backs = $$('.fire-back i', fire), btns = $$('.truth', fire), coal = $('.coal', fire), tip = $('.tip', coal), litLine = $('.lit', coal);
    const mp4 = vids[0].canPlayType('video/mp4; codecs="avc1.4d401e"');
    const load = (v) => { if (!v.src) v.src = `assets/video/${v.dataset.film}.${mp4 ? 'mp4' : 'webm'}`; };
    const playV = (v) => { if (reduce || !v) return; load(v); const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    const pin = !reduce && hasIO && canPin && CSS.supports('overflow', 'clip');
    fire.classList.add('fx'); if (pin) fire.classList.add('scene');
    fire.dataset.beat = '0';
    let beat = 0, near = false, swapT = 0, fanT = 0, headH = 72, tick = false;
    const measure = () => { headH = parseInt(getComputedStyle(html).getPropertyValue('--head'), 10) || 72; };
    const flash = () => { if (reduce) return; film.classList.remove('flash'); void film.offsetWidth; film.classList.add('flash'); };
    // The ember rests on the word that is on the fire and the lit part of the coal line reaches it: one transform each, set when the beat changes.
    function mark() {
      const b = $('b', btns[beat]), c = coal.getBoundingClientRect(); if (!b || !c.width) return;
      const r = b.getBoundingClientRect();
      if (c.height > c.width) { const y = Math.max(0, Math.min(c.height - 14, r.top + r.height / 2 - c.top - 7)); tip.style.transform = `translateY(${y.toFixed(1)}px)`; litLine.style.transform = `scaleY(${((y + 7) / c.height).toFixed(4)})`; }
      else { const x = Math.max(0, Math.min(c.width - 14, r.left + r.width / 2 - c.left - 7)); tip.style.transform = `translateX(${x.toFixed(1)}px)`; litLine.style.transform = `scaleX(${((html.dir === 'rtl' ? c.width - x - 7 : x + 7) / c.width).toFixed(4)})`; }
    }
    fireMark = mark;
    function setBeat(i, quiet) {
      if (i === beat) return;
      const prev = vids[beat]; beat = i; fire.dataset.beat = String(i);
      vids.forEach((v, k) => { v.classList.toggle('on', k === i); v.classList.toggle('was', v === prev); });
      backs.forEach((b, k) => b.classList.toggle('on', k === i));
      btns.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', String(k === i)); });
      if (near) playV(vids[i]);
      clearTimeout(swapT); swapT = setTimeout(() => vids.forEach((v, k) => { v.classList.remove('was'); if (k !== beat) v.pause(); }), 700);
      if (!quiet) flash();
      mark();
      const next = vids[i + 1]; if (next && near && !reduce) { next.preload = 'auto'; load(next); } // warm the next shot so its crossfade never waits
    }
    // Where the band is in its scroll: lights the heading as it arrives and, in the pinned scene, picks the beat (four equal parts of the pin).
    function where() {
      if (!near || tick) return; tick = true;
      requestAnimationFrame(() => {
        tick = false;
        const r = track.getBoundingClientRect(), span = r.height - stage.offsetHeight;
        if (r.top - headH < innerHeight * .45) fire.classList.add('lit');
        if (pin && span > 0) setBeat(Math.min(3, Math.floor(Math.min(.999, Math.max(0, (headH - r.top) / span)) * 4)));
      });
    }
    btns.forEach((b, k) => b.addEventListener('click', () => {
      if (!pin) { setBeat(k); return; }
      const r = track.getBoundingClientRect(), span = r.height - stage.offsetHeight;
      scrollTo({ top: scrollY + r.top - headH + span * (k + .5) / 4, behavior: 'smooth' });
    }));
    // Embers: they are born in the glow at the foot of the stage, rise on a slow wind, flicker, and cool from white-gold to red as they fade.
    // A few heavier sparks tumble up more slowly. Everything is drawn on one canvas with additive light, so overlapping embers brighten.
    const ex = canvas.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5), phone = innerWidth < 900;
    let W = 0, H = 0, embers = [], running = false, last = 0, bellow = 0, wind = 0, windTarget = 0;
    const rnd = (a, b) => a + Math.random() * (b - a);
    function size() { const r = stage.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height)); canvas.width = W * dpr; canvas.height = H * dpr; ex.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function born() {
      const heavy = Math.random() < .12, cx = W * .5 + (Math.random() - .5) * (Math.random() - .5) * W * 1.6;
      return { x: Math.min(W - 4, Math.max(4, cx)), y: H + rnd(0, 14), vx: rnd(-.1, .1), vy: heavy ? -rnd(.22, .45) : -rnd(.45, 1.15), life: 0, max: heavy ? rnd(4500, 7500) : rnd(2400, 5200), s: heavy ? rnd(2.2, 3.4) : rnd(.9, 2.2), ph: rnd(0, 6.28), fl: rnd(.004, .012), sw: rnd(.5, 1.6), heavy };
    }
    function frame(time) {
      if (!running) return;
      const dt = Math.min(48, time - (last || time)); last = time;
      bellow *= Math.pow(.3, dt / 1000);
      if (Math.random() < dt / 2600) windTarget = rnd(-.35, .35);
      wind += (windTarget - wind) * dt / 1800;
      const rate = (phone ? 11 : 20) + bellow * 50, cap = phone ? 60 : 130;
      let n = rate * dt / 1000; while (n > 0 && embers.length < cap) { if (n >= 1 || Math.random() < n) embers.push(born()); n -= 1; }
      ex.clearRect(0, 0, W, H);
      ex.globalCompositeOperation = 'lighter';
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i]; e.life += dt;
        if (e.life > e.max || e.y < -12) { embers.splice(i, 1); continue; }
        const u = e.life / e.max, k = dt / 16;
        e.x += (e.vx + wind * (e.heavy ? .5 : 1) + Math.sin(time * .0011 * e.sw + e.ph) * (e.heavy ? .12 : .26)) * k;
        e.y += e.vy * (1 - u * .4) * k;
        const flick = .72 + .28 * Math.sin(time * e.fl * 6.28 + e.ph);
        const a = (u < .1 ? u / .1 : 1 - (u - .1) / .9) * flick, sz = e.s * (1 - u * .45);
        const r = 255, g = Math.round(225 - u * 150), b = Math.round(120 - u * 110);
        ex.fillStyle = `rgba(${r},${g},${b},${a})`;
        ex.beginPath(); ex.arc(e.x, e.y, sz, 0, 6.2832); ex.fill();
        if (sz > 1.3) {
          const halo = ex.createRadialGradient(e.x, e.y, 0, e.x, e.y, sz * (e.heavy ? 5 : 3.6));
          halo.addColorStop(0, `rgba(255,${Math.round(170 - u * 60)},40,${a * .32})`); halo.addColorStop(1, 'rgba(255,120,30,0)');
          ex.fillStyle = halo; ex.beginPath(); ex.arc(e.x, e.y, sz * (e.heavy ? 5 : 3.6), 0, 6.2832); ex.fill();
        }
      }
      ex.globalCompositeOperation = 'source-over';
      requestAnimationFrame(frame);
    }
    function start() { if (running || reduce || document.hidden) return; running = true; last = 0; bellow = .6; requestAnimationFrame(frame); }
    function stop() { running = false; }
    // A hand or a finger on the film fans the fire: the shot runs faster for a moment, the flare catches and the embers jump.
    const fan = () => { if (reduce || !near) return; bellow = 1; const v = vids[beat]; playV(v); v.playbackRate = 1.7; flash(); clearTimeout(fanT); fanT = setTimeout(() => { v.playbackRate = 1; }, 900); };
    film.addEventListener('pointerdown', fan); if (fine) film.addEventListener('pointerenter', fan);
    if (hasIO) {
      new IntersectionObserver((en) => en.forEach((x) => {
        near = x.isIntersecting;
        if (near) { measure(); size(); start(); playV(vids[beat]); mark(); where(); } else { stop(); vids.forEach((v) => v.pause()); }
      }), { rootMargin: '120px 0px' }).observe(fire);
      addEventListener('scroll', where, { passive: true });
      addEventListener('resize', () => { measure(); if (near) { size(); mark(); where(); } });
      document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); vids.forEach((v) => v.pause()); } else if (near) { start(); playV(vids[beat]); } });
    } else fire.classList.add('lit');
  }

  // The page lights once it is ready: the hero assembles, its film starts and the coal bar lights from end to end.
  requestAnimationFrame(() => { body.classList.add('lit'); wakeMankal(); });

  applyLang();
  watch(document);
})();

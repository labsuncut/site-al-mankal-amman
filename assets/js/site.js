// AL MANKAL "Sufra": a showcase of the restaurant. Language, the hero (the word COALS lit, the skewer film, the ember to Call), the menu rail and cards,
// the menu page (search, scroll spy), the sufra plates, the branch sheet, opening hours, the mankal scene (four beats of the restaurant's film that follow the scroll, embers),
// the reels (one in focus), the social links and the scroll reveals.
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
  const bm = $('#bar-menu'); if (bm) bm.addEventListener('click', goMenu);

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

  // ---------- reels: one in focus at a time. The row snaps a reel to the centre; that reel plays while the row is on screen, the others wait at the edges. ----------
  const reelRow = $('#reels');
  let reelAt = 0, reelsSeen = false, reelSpy = null, reelT = 0;
  const clock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const reelFigs = () => $$('.reel', reelRow);
  const playReel = (v) => { if (!v.src) v.src = v.dataset.src; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  function focusReel(i) {
    reelAt = i;
    reelFigs().forEach((f, k) => {
      const v = $('video', f), on = k === i;
      f.classList.toggle('on', on);
      $$('button', f).forEach((b) => { b.tabIndex = on ? 0 : -1; });
      if (on) return;
      v.pause();
      if (f.classList.contains('sound')) { f.classList.remove('sound'); v.muted = true; const sb = $('.reel-sound', f); sb.setAttribute('aria-pressed', 'false'); sb.setAttribute('aria-label', t('reels_sound_off')); }
    });
    $$('.reel-row').forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    const now = $('#reel-now'); if (now) { $('b', now).textContent = REELS[i][lang]; $('span', now).textContent = `${i + 1} / ${REELS.length}`; }
    const pv = $('#reel-prev'), nx = $('#reel-next');
    if (pv) pv.setAttribute('aria-disabled', String(i === 0)); if (nx) nx.setAttribute('aria-disabled', String(i === REELS.length - 1));
    // The film starts once the row has settled on this reel, so a long jump does not load every reel it passes.
    clearTimeout(reelT);
    reelT = setTimeout(() => { const f = reelFigs()[reelAt]; if (f && reelsSeen && !reduce) playReel($('video', f)); }, 260);
  }
  function goReel(i, smooth) {
    const f = reelFigs()[i]; if (!f) return;
    reelRow.scrollTo({ left: f.offsetLeft - (reelRow.clientWidth - f.offsetWidth) / 2, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    if (!hasIO) focusReel(i);
  }
  function renderReels() {
    if (!reelRow) return;
    reelRow.innerHTML = REELS.map((r, i) => `<figure class="reel" data-i="${i}">
        <video playsinline muted loop preload="none" poster="assets/img/s/${r.file}.webp" data-src="assets/video/${r.file}.mp4" aria-label="${esc(r[lang])}"></video>
        <button class="reel-play" type="button" aria-label="${esc(t('reels_play'))}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>
        <button class="reel-sound" type="button" aria-label="${esc(t('reels_sound_off'))}" aria-pressed="false"><svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/></svg><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg></button>
      </figure>`).join('');
    const list = $('#reel-list');
    if (list) list.innerHTML = REELS.map((r, i) => `<li><button class="reel-row" type="button" data-reel="${i}" aria-current="${i === reelAt}"><span class="n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><b>${esc(r[lang])}</b><span class="t" dir="ltr">${clock(r.sec)}</span></button></li>`).join('');
    reelFigs().forEach((fig) => {
      const v = $('video', fig);
      v.addEventListener('playing', () => fig.classList.add('playing'));
      v.addEventListener('pause', () => fig.classList.remove('playing'));
    });
    if (reelSpy) reelSpy.disconnect();
    if (hasIO) {
      // A reel is in focus when it crosses the centre line of the row.
      reelSpy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) focusReel(+e.target.dataset.i); }), { root: reelRow, rootMargin: '0px -50% 0px -50%' });
      reelFigs().forEach((f) => reelSpy.observe(f));
    }
    focusReel(reelAt); goReel(reelAt, false);
  }
  if (reelRow) {
    reelRow.addEventListener('click', (e) => {
      const fig = e.target.closest('.reel'); if (!fig) return;
      const i = +fig.dataset.i, v = $('video', fig);
      if (i !== reelAt) { goReel(i, true); return; }
      const sb = e.target.closest('.reel-sound');
      if (sb) {
        const on = !fig.classList.contains('sound');
        fig.classList.toggle('sound', on); v.muted = !on; sb.setAttribute('aria-pressed', String(on)); sb.setAttribute('aria-label', t(on ? 'reels_sound_on' : 'reels_sound_off'));
        if (on && v.paused) playReel(v);
        return;
      }
      if (e.target.closest('.reel-play')) { if (v.paused) playReel(v); else v.pause(); }
    });
    const step = (d) => goReel(Math.max(0, Math.min(REELS.length - 1, reelAt + d)), true);
    $('#reel-prev').addEventListener('click', () => step(-1));
    $('#reel-next').addEventListener('click', () => step(1));
    const list = $('#reel-list'); if (list) list.addEventListener('click', (e) => { const b = e.target.closest('.reel-row'); if (b) goReel(+b.dataset.reel, true); });
    if (hasIO) new IntersectionObserver((es) => es.forEach((e) => {
      reelsSeen = e.isIntersecting;
      const f = reelFigs()[reelAt]; if (!f) return;
      if (reelsSeen && !reduce) playReel($('video', f)); else $('video', f).pause();
    }), { threshold: .4 }).observe(reelRow);
    let rrT = 0; addEventListener('resize', () => { clearTimeout(rrT); rrT = setTimeout(() => goReel(reelAt, false), 200); });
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

  // ---------- the hero's fire: the word COALS lit from below, the fire line, the ember that lands on Call ----------
  function litHero() {
    const h = $('#hero-title'); if (!h) return;
    const txt = t('hero_title'), word = lang === 'ar' ? 'الفحم' : 'coals';
    const i = txt.toLowerCase().indexOf(word);
    if (i < 0) { h.textContent = txt; h.removeAttribute('aria-label'); return; }
    const w = txt.slice(i, i + word.length);
    const letters = lang === 'ar' ? `<i data-ch="${esc(w)}" style="--i:0">${esc(w)}</i>` : [...w].map((ch, k) => `<i data-ch="${esc(ch)}" style="--i:${k}">${esc(ch)}</i>`).join('');
    const sparks = ['14%|0s', '40%|.8s', '63%|1.4s', '86%|.4s'].map((s) => { const [x, d] = s.split('|'); return `<b class="sp" style="--x:${x};--d:${d}"></b>`; }).join('');
    h.innerHTML = `${esc(txt.slice(0, i))}<span class="lit">${letters}${sparks}</span>${esc(txt.slice(i + word.length))}`;
    h.setAttribute('aria-label', txt);
  }
  function sizeLine() {
    const line = $('.fireline'); if (!line) return;
    const w = Math.max(0, line.querySelector('.bed').offsetWidth - 14);
    line.style.setProperty('--w', (lang === 'ar' ? -w : w) + 'px');
  }
  addEventListener('resize', sizeLine);
  function emberToCall() {
    const line = $('.fireline'), fly = $('#ember-fly'), call = $('.hero-go [data-call]'), host = $('.hero-text');
    if (!line || !fly || !call || !host || reduce || !fly.animate) return;
    const hr = host.getBoundingClientRect(), tr = line.querySelector('.tip').getBoundingClientRect(), cr = call.getBoundingClientRect();
    if (cr.bottom < 0 || tr.top > innerHeight) return;
    const x0 = tr.left - hr.left + tr.width / 2 - 5, y0 = tr.top - hr.top + tr.height / 2 - 5;
    const x1 = cr.left - hr.left + cr.width / 2 - 5, y1 = cr.top - hr.top + cr.height / 2 - 5;
    const bend = lang === 'ar' ? -36 : 36;
    const a = fly.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1)`, opacity: 1 },
      { transform: `translate(${(x0 + x1) / 2 + bend}px, ${(y0 + y1) / 2 - 10}px) scale(1.4)`, opacity: 1, offset: .55 },
      { transform: `translate(${x1}px, ${y1}px) scale(.3)`, opacity: 0 },
    ], { duration: 950, easing: 'cubic-bezier(.45, 0, .55, 1)' });
    a.onfinish = () => { call.classList.add('ring'); setTimeout(() => call.classList.remove('ring'), 1400); };
  }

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
    litHero(); sizeLine();
    renderRail(); renderGrid(false); renderMenuPage(false); renderHours(); renderReels(); renderSufra(); renderSocials(); fireMark();
  }
  $('#lang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); });

  // ---------- header line ----------
  const onScroll = () => body.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();


  // ---------- the sufra: three steps of round plates, each the dish's photo, name and price ----------
  const sufraSteps = $('#sufra-steps');
  function plateHtml(id) {
    const it = byId[id]; if (!it) return '';
    const p = photoOf(it);
    const img = p && p.own ? `<img src="assets/img/s/${p.own}-480.webp" srcset="assets/img/s/${p.own}-480.webp 480w, assets/img/s/${p.own}-960.webp 960w" sizes="132px" alt="" width="480" height="444" loading="lazy" decoding="async">` : p && p.store ? `<img class="store" src="${esc(p.store)}" alt="" loading="lazy">` : '';
    return `<div class="plate" role="listitem"><span class="dish">${img}</span><b>${esc(it[lang])}</b><small>${it.price.toFixed(2)} <span>${t('jd')}</span></small></div>`;
  }
  function renderSufra() {
    if (!sufraSteps) return;
    sufraSteps.innerHTML = SUFRA.map((st, i) => `<div class="step ap"><div class="num"><b>${i + 1}</b><span>${t('sufra_' + st.key)}</span></div><div class="plates" role="list" tabindex="0" aria-label="${esc(t('sufra_' + st.key))}">${st.ids.map(plateHtml).join('')}</div></div>`).join('');
  }

  // ---------- the hero film: the skewer loop and the small fire run only while the panel is on screen and once the page is lit; a hand or a finger on it fans the coals ----------
  const mk = $('#hero-mankal');
  let wakeMankal = () => {};
  if (mk) {
    const film = $('#mankal-film', mk), vid = $('#mankal-flame', mk), sp = $('#mankal-sparks', mk);
    const h264 = vid.canPlayType('video/mp4; codecs="avc1.4d401e"');
    const filmSrc = h264 ? 'assets/video/skewer.mp4' : 'assets/video/skewer.webm';
    const src = h264 ? (innerWidth < 700 ? 'assets/video/flame-sm.mp4' : 'assets/video/flame.mp4') : 'assets/video/flame.webm';
    let sparks = null, on = false, seen = false, lit = false, fanT = 0;
    const play = (v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    const start = () => {
      if (on || !seen || !lit || reduce) return; on = true;
      if (!film.src) film.src = filmSrc;
      if (!vid.src) vid.src = src;
      play(film); play(vid);
      if (!sparks) { const r = mk.getBoundingClientRect(); sparks = flame(sp, r.width / 2, r.top + r.height * .9, r.top + r.height * .45, true); }
      sparks.start();
    };
    const stop = () => { if (!on) return; on = false; film.pause(); vid.pause(); if (sparks) sparks.stop(); };
    const fan = () => { if (!on) return; mk.classList.add('fan'); vid.playbackRate = 1.6; if (sparks && sparks.burst) sparks.burst(12); clearTimeout(fanT); fanT = setTimeout(() => { mk.classList.remove('fan'); vid.playbackRate = 1; }, 900); };
    new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; seen ? start() : stop(); }), { threshold: .15 }).observe(mk);
    wakeMankal = () => { lit = true; start(); setTimeout(fan, 1150); };
    mk.addEventListener('pointerenter', fan); mk.addEventListener('pointerdown', fan);
    let rT = 0; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (sparks) { sparks.stop(); sparks = null; } if (on) { on = false; start(); } }, 200); });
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
    const pin = !reduce && hasIO && !!(window.CSS && CSS.supports && CSS.supports('position', 'sticky') && CSS.supports('overflow', 'clip'));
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

  // ---------- sparks over the hero's coals: particles on one canvas with additive light. The hero calls it with sparksOnly, so only the tiny long-lived sparks are drawn;
  // without it, soft flame discs (white-yellow at birth, orange then red as they climb) and grey smoke are drawn too. ----------
  function flame(canvas, ox, oy, topY, sparksOnly) {
    const cx = canvas.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5), cb = canvas.getBoundingClientRect(), W = Math.round(cb.width), H = Math.round(cb.height);
    canvas.width = W * dpr; canvas.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); oy -= cb.top; topY -= cb.top; // the canvas covers only the lower part of the screen, so less to clear each frame
    const sprite = (inner, mid) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, inner); r.addColorStop(.42, mid); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; };
    const S = [sprite('rgba(255,250,225,1)', 'rgba(255,205,90,.55)'), sprite('rgba(255,175,60,1)', 'rgba(255,110,30,.45)'), sprite('rgba(255,90,30,.95)', 'rgba(190,30,20,.35)'), sprite('rgba(130,120,115,.5)', 'rgba(80,75,72,.12)'), sprite('rgba(255,235,190,1)', 'rgba(255,150,50,.6)')];
    const reach = Math.max(200, oy - topY + 120), phone = W < 700, spread = Math.min(W * .3, phone ? 210 : 270), base = Math.max(8, reach * (phone ? .038 : .05));
    const fire = [], smoke = [], sparks = [];
    let power = 0, target = 1, raf = 0, last = 0, on = false, carry = [0, 0, 0], gust = 1;
    const born = (kind) => {
      const t = (Math.random() - .5) * 2, edge = 1 - Math.abs(t) * .5;
      if (kind === 2) return { x: ox + t * spread, y: oy, vx: (Math.random() - .5) * 60, vy: -reach * (1.1 + Math.random() * .8), s: 1.2 + Math.random() * 1.4, life: 0, max: 900 + Math.random() * 900, sway: Math.random() * 6.3 };
      if (kind === 1) return { x: ox + t * spread * .9, y: oy - base, vx: (Math.random() - .5) * 24, vy: -reach * (.45 + Math.random() * .3) * edge, s: base * (1.4 + Math.random() * .8), life: 0, max: 1500 + Math.random() * 900, sway: Math.random() * 6.3 };
      const core = Math.abs(t) < .35; return { x: ox + t * spread, y: oy + base * .6 + (Math.random() - .5) * base * .6, vx: (Math.random() - .5) * 70, vy: -(reach / .52) * (.9 + Math.random() * .5) * edge * gust * (core ? 1.15 : 1), s: base * (phone ? .95 : .75) * (1 + Math.random() * 1.1) * (core ? 1.15 : 1), life: 0, max: 620 + Math.random() * 400, sway: Math.random() * 6.3, f: 120 + Math.random() * 120 };
    };
    const spawn = (list, kind, rate, dt, cap) => { carry[kind] += rate * power * dt / 1000; while (carry[kind] >= 1 && list.length < cap) { list.push(born(kind)); carry[kind] -= 1; } };
    const move = (list, dt, slow, pull) => { for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.life += dt; const u = p.life / p.max; if (u >= 1) { list.splice(i, 1); continue; } p.x += (p.vx + Math.sin(p.sway + p.life / (p.f || 150)) * 34 + (ox - p.x) * pull) * dt / 1000; p.y += p.vy * (1 - u * slow) * dt / 1000; p.u = u; } };
    const frame = (now) => {
      if (!on) return;
      const dt = Math.min(48, now - last || 16); last = now;
      power += (target - power) * Math.min(1, dt / 420);
      // Gusts: the fire breathes hard and unevenly, so it never looks like a steady fountain.
      gust = .7 + .45 * Math.abs(Math.sin(now / 95) * Math.sin(now / 260)) + (Math.random() < .03 ? .5 : 0);
      if (!sparksOnly) { spawn(fire, 0, (phone ? 300 : 600) * gust, dt, 820); spawn(smoke, 1, phone ? 6 : 9, dt, 40); } spawn(sparks, 2, sparksOnly ? 12 : 7, dt, 40);
      move(fire, dt, .5, 1.6); move(smoke, dt, .3, .4); move(sparks, dt, .2, 0);
      cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = 'source-over';
      for (const p of smoke) { const a = .13 * (1 - p.u) * Math.min(1, p.u * 4) * power, r = p.s * (.6 + p.u * 1.8); cx.globalAlpha = a; cx.drawImage(S[3], p.x - r, p.y - r, r * 2, r * 2); }
      cx.globalCompositeOperation = 'lighter';
      for (const p of fire) { const a = (p.u < .16 ? p.u / .16 : Math.pow(1 - p.u, .85)) * .6, r = p.s * (1.3 - p.u * .55); cx.globalAlpha = a; cx.drawImage(S[p.u < .2 ? 0 : p.u < .62 ? 1 : 2], p.x - r, p.y - r, r * 2, r * 2); }
      for (const p of sparks) { const a = 1 - p.u, r = p.s * 2.2; cx.globalAlpha = a; cx.drawImage(S[4], p.x - r, p.y - r, r * 2, r * 2); }
      cx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    return {
      start() { on = true; last = performance.now(); raf = requestAnimationFrame(frame); },
      settle(v) { target = v; },
      // A roar: one burst of fast particles, used when a hand fans the coals.
      burst(n) { for (let i = 0; i < n; i++) { const p = born(0); p.vy *= 1.25; fire.push(p); } },
      stop() { on = false; cancelAnimationFrame(raf); cx.clearRect(0, 0, W, H); }
    };
  }

  // The page lights once it is ready: the hero's fire wakes and, on the home page, an ember jumps from the coal line to Call.
  requestAnimationFrame(() => { body.classList.add('lit'); wakeMankal(); if (page === 'home') setTimeout(emberToCall, 3450); });

  applyLang();
  watch(document);
})();

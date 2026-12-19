// AL MANKAL "Sufra": a showcase of the restaurant. Language, the hero (the title on two lines with the word COALS lit, the years in plain type, the restaurant's reel),
// the hearth under the hero (the restaurant's coals with sparks rising), the menu rail and cards, the menu page (search, scroll spy), the whole table (belts of plates that drift,
// drag and magnify), the branch sheet, opening hours, the mankal scene (four beats of the restaurant's film that follow the scroll, embers), the moving strips (the Instagram feed
// and the photos on the Branches page, with strip.js), the Branches page (two branches, one map), the social links, the magnet on buttons, the ringing Call and the scroll reveals.
// Nothing here takes an order: the site shows the restaurant and its menu, and Call opens the branch numbers. No frameworks, no trackers.
// Reads TEXT, BUSINESS, HOURS, PHOTOS, SAME_DISH, SIGNATURE, SUFRA, REELS, FEED and INSIDE from content.js and MENU from menu-data.js; strip.js is loaded before this file.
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

  // ---------- films that the phone would not start ----------
  // A phone in Low Power Mode, or an app's own browser, may refuse to start a film by itself, and a phone may stop one. A film that was refused waits for "filmwake" and
  // asks again: polish.js sends it at the visitor's touch, click or key (inside it the phone allows a film to start), twice shortly after the page opens, and when the
  // page comes back to the front. One wait per film at a time.
  const waits = new WeakSet();
  const again = (v, fn) => { if (waits.has(v)) return; waits.add(v); document.addEventListener('filmwake', () => { waits.delete(v); fn(); }, { once: true }); };
  const mostlySeen = (el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.width > 0 && (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height >= .6; };
  // A branch's tour starts without sound. One that was refused asks again while most of it is still on screen and it has never played.
  const tourPlay = (fig, v) => {
    if (!v.src && v.dataset.src) v.src = v.dataset.src; v.muted = !fig.classList.contains('sound');
    const pr = v.play(); if (pr && pr.catch) pr.catch(() => again(v, () => { if (v.paused && !v.played.length && mostlySeen(fig)) tourPlay(fig, v); }));
  };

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
    return src ? { store: src, fill: typeof SHOP_FILL !== 'undefined' && SHOP_FILL.indexOf(+id) >= 0 } : null;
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
    return `<div class="card-ph"><img class="store${p.fill ? ' fill' : ''}" src="${esc(p.store)}" alt="" width="640" height="640" loading="lazy" decoding="async">${chip}</div>`;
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
  // A new choice only re-marks the tabs that are there (the rail is not drawn again), so the red pill can travel from the old tab to the new one (polish.js).
  function markRail() {
    $$('#rail .tab').forEach((b) => { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    $('#grid').setAttribute('aria-labelledby', 'tab-' + tab);
  }
  function selectTab(key, focus) {
    if (key === tab) return;
    tab = key; markRail(); renderGrid(true);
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
  // 11:30 PM, 11 AM: the way the branches' own listings write their times.
  const clock = (m) => { m %= 1440; const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${t(h < 12 ? 'am' : 'pm')}`; };
  const sameDaily = (week) => week.every((d) => d && d[0] === week[0][0] && d[1] === week[0][1]);
  function renderHours() {
    $$('[data-hours]').forEach((el) => {
      const week = HOURS[el.dataset.hours], span = $('span', el);
      if (!week) { el.className = 'hours tbc'; span.textContent = t('hours_tbc'); return; }
      const now = ammanNow(), today = week[now.day], yest = week[(now.day + 6) % 7];
      let open = false, until = 0;
      if (today && now.min >= today[0] && now.min < today[1]) { open = true; until = today[1]; }
      else if (yest && yest[1] > 1440 && now.min < yest[1] - 1440) { open = true; until = yest[1]; }
      el.className = 'hours ' + (open ? 'open' : 'closed');
      // The same times every day: say them, so a guest reads the hours and not only whether it is open this minute.
      if (sameDaily(week)) { span.textContent = t(open ? 'open_daily' : 'closed_daily', { a: clock(week[0][0]), b: clock(week[0][1]) }); return; }
      span.textContent = open ? t('open_now', { t: hhmm(until) }) : t('closed_now', { t: today ? hhmm(today[0]) : '—' });
    });
  }

  // ---------- the moving strips (strip.js): Al Mankal's Instagram feed on the home page and "Inside Al Mankal" on the Branches page. Each drifts sideways by itself, stops under a mouse
  // and under keyboard focus, and can be dragged or swiped. In the feed a photo opens its post on Instagram and a reel plays without sound while most of it is on screen.
  // The round button beside a strip's title stops and starts it. With Reduce Motion on, a strip is a plain row that scrolls sideways. ----------
  const strips = [];
  function stripUp(el, kind, speed) {
    if (!el || !window.Strip) return;
    // The reviews draw nothing while REVIEWS (content.js) is empty, and then their part stays hidden.
    if (kind === 'says') { if (!Strip.says || !Strip.says(el, t)) return; } else Strip.fill(el, kind, t);
    const box = el.closest('[data-strip-box]'); if (box) box.hidden = false;
    const s = Strip.mount(el, { speed, way: html.dir === 'rtl' ? -1 : 1 });
    const btn = $(`[data-strip="${el.id}"]`);
    if (!s) return;
    strips.push(s);
    if (!btn) return;
    btn.hidden = false;
    btn.addEventListener('click', () => {
      s.paused = !s.paused; if (s.paused) s.v = 0;
      btn.setAttribute('aria-pressed', String(s.paused));
      btn.dataset.tAria = (kind === 'says' ? 'says' : 'feed') + (s.paused ? '_play' : '_pause'); btn.setAttribute('aria-label', t(btn.dataset.tAria));
    });
  }
  stripUp($('#feed'), 'feed', 34);
  stripUp($('#inside'), 'inside', 26);
  stripUp($('#reviews'), 'says', 24);   // what guests say: slower, so a review can be read as it passes
  // The fire line along the edges of the band of photos: drawn once, when the band comes on screen (along the top, then back along the bottom).
  // Without this, or with Reduce Motion on, the two lines simply stand lit.
  const firelines = $$('.emberline');
  if (firelines.length && hasIO && !reduce) {
    firelines.forEach((l) => l.classList.add('wait'));
    new IntersectionObserver((es, o) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      o.disconnect(); firelines.forEach((l) => { l.classList.remove('wait'); l.classList.add('on'); });
    }), { threshold: .4 }).observe(firelines[0].parentElement);
  }

  // ---------- the tours (Branches page): each branch card's walk-through film. Each plays without sound while most of it is on screen and stops when it leaves;
  // the buttons are the reels' own (strip.js): a tap stops or plays, the speaker turns that film's sound on, one at a time. With Reduce Motion on, or Save-Data, a film waits for a tap. ----------
  const tour = $('.find-body');
  if (tour && window.Strip) {
    Strip.reels(tour);
    const calm = reduce || !!(navigator.connection && navigator.connection.saveData);
    if (!calm && hasIO) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        const fig = e.target, v = fig.querySelector('video');
        if (e.intersectionRatio >= .6) tourPlay(fig, v);
        else if (e.intersectionRatio < .15 && !v.paused) { v.pause(); if (fig.classList.contains('sound')) { fig.classList.remove('sound'); v.muted = true; const sb = fig.querySelector('.reel-sound'); if (sb) sb.setAttribute('aria-pressed', 'false'); } }
      }), { threshold: [0, .15, .6, 1] });
      $$('.place-tour', tour).forEach((f) => io.observe(f));
    }
  }

  // ---------- maps: every branch has its own map on the Branches page's two cards (the foot has none). A map that waits (data-src) is fetched when it comes near
  // the screen, so a page never loads a map nobody scrolls to. Without this script the first map on the Branches page still loads and every Directions button works. ----------
  const lazyMaps = $$('iframe[data-src]');
  if (lazyMaps.length) {
    const loadMap = (m) => { if (!m.getAttribute('src')) m.src = m.dataset.src; };
    if (hasIO) { const mio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { mio.unobserve(e.target); loadMap(e.target); } }), { rootMargin: '500px 0px' }); lazyMaps.forEach((m) => mio.observe(m)); }
    else lazyMaps.forEach(loadMap);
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

  // ---------- the hero's words: the title on two lines with the word COALS lit from below, sized so the longer line fills its column, and the years under it in plain type ----------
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
    renderRail(); renderGrid(false); renderMenuPage(false); renderHours(); renderSufra(); renderSocials(); fireMark();
    strips.forEach((st) => { st.way = html.dir === 'rtl' ? -1 : 1; });
    $$('[data-map-open]').forEach((a) => { a.setAttribute('aria-label', t('bp_open', { b: t(a.dataset.mapOpen === 'sweifieh' ? 'br_sweifieh' : 'br_gardens') })); });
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
    const img = p && p.own ? `<img src="assets/img/s/${p.own}-480.webp" srcset="assets/img/s/${p.own}-480.webp 480w, assets/img/s/${p.own}-960.webp 960w" sizes="(min-width: 900px) 240px, 150px" alt="" width="480" height="444" loading="lazy" decoding="async" draggable="false">` : p && p.store ? `<img class="store${p.fill ? ' fill' : ''}" src="${esc(p.store)}" alt="" loading="lazy" draggable="false">` : '';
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

  // ---------- the hearth under the hero: a bed of charcoal drawn here, not a photo (Basha, 19 December 2026: "looks very out of place, make your own animated coals").
  // Three rows of lumps, the back ones smaller and darker. Each lump is an angular piece of charcoal with a little white ash on its top and cracks that glow from inside;
  // every lump breathes at its own pace, the gaps between them glow and the heat wanders along the bed, and a few fine sparks rise and are gone before the yellow.
  // The lumps are drawn once (from a fixed seed, so the bed looks the same on every visit) and then only lit, about thirty times a second, only while the band is on screen
  // and the tab is in front. With Reduce Motion on the bed is drawn once and stays still. Without the script the band keeps its gradient. ----------
  const hearth = $('#embers');
  if (hearth) {
    const cv = $('canvas', hearth), bed = $('.bed', hearth), cx = cv && cv.getContext ? cv.getContext('2d') : null;
    if (cx && bed) {
      const dpr = Math.min(devicePixelRatio || 1, 1.5), TAU = 6.2832;
      const seeded = (n) => () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const rnd = (a, b) => a + Math.random() * (b - a);
      let W = 0, H = 0, top = 0, deep = 0, lumps = [], sparks = [], run = false, seen = !hasIO, last = 0, skip = false, wind = 0, windTo = 0, t0 = 0;
      // The bed is drawn once, pixel by pixel, as packed lumps (each pixel belongs to the nearest of a scatter of points: a cell is a lump, the seam between two cells
      // is the fire showing through). Lumps further back are smaller. Tops are grey with ash, undersides and seams take the heat. The heat is three pictures of the same bed,
      // each with its own idea of which lumps are hottest; they breathe out of step, so the heat wanders. Every point comes from a fixed seed: the bed is the same on each visit.
      let base = null, heats = [], gx = 0, gy = 0, gs = 1;
      const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
      const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        const a = hash(xi, yi), b2 = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b2 - a) * u + (c - a) * v + (a - b2 - c + d) * u * v; };
      let job = 0, floors = [], flares = [], spark = null, tongues = [], fires = [], flames = [], heatAir = [], tongues2 = [], fcv = null, fcx = null;
      // ---- The mankal itself: the coals lie in a straight steel trough. Its back wall stands behind them, its front wall hides the foot of the pile, with a row of air
      // vents that glow with the fire inside, and a grate of straight rods runs across the top for the skewers. All drawn once; only the vents' glow changes from frame to frame.
      let steel = null;
      function mankal(R) {
        const lay = () => { const c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); return [c, g]; };
        const backTop = top - deep * .2, backBot = top + deep * .3, wallTop = top + deep * .76, wallBot = Math.min(H, top + deep * 1.12), lip = Math.max(5, deep * .045);
        // The trough is straight: its rims and rods are ruled lines (a founder, 20 December 2026, on rims that had been bent: "looks like an optical illusion make it
        // straight"). What makes it a real one is its material: plate welded in even lengths, each a shade of its own, a rolled rim, rivets at the joints, soot over the
        // vents, and the fire showing through them.
        const seams = []; for (let x = deep * 1.5; x < W - deep * .8; x += deep * 3.1) seams.push(Math.round(x));
        // The back wall: dark steel, lit orange from the coals below it, with its rim along the top, soot in uneven patches and the welds between its lengths.
        const [bc, b] = lay();
        let gr = b.createLinearGradient(0, backTop, 0, backBot);
        gr.addColorStop(0, '#2E2926'); gr.addColorStop(.45, '#3A2A22'); gr.addColorStop(.8, '#7A3416'); gr.addColorStop(1, '#B0481A');
        b.fillStyle = gr; b.fillRect(0, backTop, W, backBot - backTop);
        b.save(); b.beginPath(); b.rect(0, backTop, W, backBot - backTop); b.clip();
        for (let x = -deep * R(); x < W + deep; x += deep * (.5 + R() * 1.2)) { const w = deep * (.45 + R() * .9); b.save(); b.translate(x, backTop + lip); b.scale(1, .42); const sg = b.createRadialGradient(0, 0, 0, 0, 0, w); sg.addColorStop(0, `rgba(8,6,5,${(.2 + R() * .3).toFixed(2)})`); sg.addColorStop(1, 'rgba(8,6,5,0)'); b.fillStyle = sg; b.fillRect(-w, -w, w * 2, w * 2); b.restore(); }
        b.restore();
        gr = b.createLinearGradient(0, backTop - lip * .6, 0, backTop + lip); gr.addColorStop(0, '#9A918A'); gr.addColorStop(.35, '#5A534E'); gr.addColorStop(1, '#2A2522');
        b.fillStyle = gr; b.fillRect(0, backTop - lip * .6, W, lip * 1.6);
        seams.forEach((x) => { const sx = x + deep * .2; b.fillStyle = 'rgba(0,0,0,.42)'; b.fillRect(sx, backTop - lip * .6, 1.5, backBot - backTop + lip * .6); b.fillStyle = 'rgba(255,255,255,.09)'; b.fillRect(sx + 1.5, backTop - lip * .6, 1, backBot - backTop + lip * .6); });
        // The grate: five straight rods along the trough, thin at the back and heavier at the front, dark on top and lit from the fire underneath, held by a cross bar
        // at every joint of the trough.
        const [gc, g] = lay();
        [.09, .21, .35, .51, .68].forEach((at) => {
          const y = Math.round(top + deep * at) + .5, th = Math.max(2, deep * (.012 + at * .02));
          const rod = (dy, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(0, y + dy); g.lineTo(W, y + dy); g.stroke(); };
          rod(th * .78, 'rgba(0,0,0,.28)', Math.max(1, th * .5)); rod(0, '#1B1715', th); rod(-th * .3, '#7A726C', Math.max(.8, th * .28)); rod(th * .36, '#C8581E', Math.max(.8, th * .24));
        });
        seams.map((x) => x - Math.round(deep * .12)).forEach((x) => { const yA = top + deep * .03, yB = top + deep * .745, wB = Math.max(2.5, deep * .024); g.fillStyle = '#181412'; g.beginPath(); g.moveTo(x - 1.2, yA); g.lineTo(x + 1.2, yA); g.lineTo(x + wB, yB); g.lineTo(x - wB, yB); g.closePath(); g.fill(); g.fillStyle = 'rgba(200,88,30,.45)'; g.fillRect(x + wB * .45, yA + (yB - yA) * .35, 1, (yB - yA) * .65); g.fillStyle = 'rgba(150,140,132,.4)'; g.fillRect(x - wB * .5, yA + (yB - yA) * .35, 1, (yB - yA) * .65); });
        // The front wall: steel plate with a rolled rim, hot along its top edge, darker toward the foot, and a row of vents.
        const [fc, f] = lay();
        gr = f.createLinearGradient(0, wallTop, 0, wallBot);
        gr.addColorStop(0, '#5B5550'); gr.addColorStop(.06, '#3B3531'); gr.addColorStop(.4, '#2A2522'); gr.addColorStop(1, '#171311');
        f.fillStyle = gr; f.fillRect(0, wallTop, W, wallBot - wallTop);
        // each welded length of plate is a shade of its own
        let from = 0; seams.concat([W]).forEach((x) => { f.fillStyle = R() < .5 ? `rgba(255,255,255,${(R() * .05).toFixed(3)})` : `rgba(0,0,0,${(R() * .17).toFixed(3)})`; f.fillRect(from, wallTop, x - from, wallBot - wallTop); from = x; });
        gr = f.createLinearGradient(0, wallTop - lip, 0, wallTop + lip * .8); gr.addColorStop(0, 'rgba(255,150,60,0)'); gr.addColorStop(.45, 'rgba(255,150,60,.55)'); gr.addColorStop(.6, '#A69C94'); gr.addColorStop(1, '#3F3934');
        f.fillStyle = gr; f.fillRect(0, wallTop - lip, W, lip * 1.8);
        // The rolled rim along the foot of the wall.
        gr = f.createLinearGradient(0, wallBot - lip * 1.4, 0, wallBot); gr.addColorStop(0, '#171311'); gr.addColorStop(.4, '#6E6660'); gr.addColorStop(.7, '#3A3430'); gr.addColorStop(1, '#120E0C');
        f.fillStyle = gr; f.fillRect(0, wallBot - lip * 1.4, W, lip * 1.4);
        // A faint brushed grain on the steel, a few scratches and shallow dents.
        for (let i = 0, m = Math.round(W / 3); i < m; i++) { f.fillStyle = `rgba(255,255,255,${(R() * .035).toFixed(3)})`; f.fillRect(R() * W, wallTop + lip + R() * (wallBot - wallTop - lip), 8 + R() * 40, .7); }
        for (let i = 0, m = Math.round(W / 80); i < m; i++) { const x = R() * W, y = wallTop + lip * 1.6 + R() * (wallBot - wallTop - lip * 3.4), l = 14 + R() * 64, a = (R() - .5) * .22; f.strokeStyle = `rgba(255,255,255,${(.035 + R() * .06).toFixed(3)})`; f.lineWidth = .8; f.beginPath(); f.moveTo(x, y); f.lineTo(x + l, y + l * a); f.stroke(); }
        for (let i = 0, m = Math.round(W / 240); i < m; i++) { const x = R() * W, y = wallTop + (wallBot - wallTop) * (.3 + R() * .5), r = deep * (.06 + R() * .1), dg = f.createRadialGradient(x - r * .25, y - r * .25, 0, x, y, r); dg.addColorStop(0, 'rgba(0,0,0,.18)'); dg.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = dg; f.beginPath(); f.arc(x, y, r, 0, TAU); f.fill(); }
        // The welds between the lengths: a dark joint with a bead of lighter metal beside it.
        seams.forEach((x) => { f.fillStyle = 'rgba(0,0,0,.5)'; f.fillRect(x, wallTop, 1.6, wallBot - wallTop); for (let y = wallTop + lip; y < wallBot - lip; y += 3 + R() * 4) { f.fillStyle = `rgba(190,180,172,${(.1 + R() * .22).toFixed(2)})`; f.fillRect(x + 1.6 + R(), y, 1.4 + R() * 1.6, 1.6 + R() * 2); } });
        // Two rivets at every joint: a small round head, lit from above.
        seams.forEach((x) => [wallTop + (wallBot - wallTop) * .2, wallTop + (wallBot - wallTop) * .8].forEach((y) => { const r = Math.max(2, deep * .014), rg = f.createRadialGradient(x - r * 1.9, y - r * .4, 0, x - r * 1.6, y, r); rg.addColorStop(0, '#8E867F'); rg.addColorStop(.6, '#4A443F'); rg.addColorStop(1, '#1C1816'); f.fillStyle = 'rgba(0,0,0,.4)'; f.beginPath(); f.arc(x - r * 1.6, y + 1, r, 0, TAU); f.fill(); f.fillStyle = rg; f.beginPath(); f.arc(x - r * 1.6, y, r, 0, TAU); f.fill(); }));
        // The vents: long slots into the fire, cut by machine: one size, on one line, evenly spaced along each length of plate. Only the fire behind them differs.
        const vents = [], vh = Math.round((wallBot - wallTop) * .26), vw = Math.round(Math.max(18, deep * .3)), vy = Math.round(wallTop + (wallBot - wallTop) * .42);
        [0].concat(seams, [W]).forEach((x0, i, all) => { if (i === all.length - 1) return; const x1 = all[i + 1], n = Math.max(1, Math.round((x1 - x0) / (vw * 2.5))), step = (x1 - x0) / n;
          for (let k2 = 0; k2 < n; k2++) { const x = Math.round(x0 + step * (k2 + .5) - vw / 2); if (x > 2 && x + vw < W - 2) vents.push({ x, y: vy, w: vw, h: vh, lv: Math.floor(R() * 3), k: .5 + R() * .5 }); } });
        const slot = (c2, v) => { const r = v.h / 2; c2.beginPath(); c2.moveTo(v.x + r, v.y); c2.lineTo(v.x + v.w - r, v.y); c2.arc(v.x + v.w - r, v.y + r, r, -Math.PI / 2, Math.PI / 2); c2.lineTo(v.x + r, v.y + v.h); c2.arc(v.x + r, v.y + r, r, Math.PI / 2, Math.PI * 1.5); c2.closePath(); };
        vents.forEach((v) => {
          // soot above the hole, where the smoke has licked the plate, and the brown stain of the heat round it
          const mx = v.x + v.w / 2 + (R() - .5) * v.w * .3, sw = v.w * (.55 + R() * .4), sh = (v.y - wallTop) * (.75 + R() * .5);
          f.save(); f.beginPath(); f.rect(0, wallTop + lip * .8, W, wallBot - wallTop); f.clip(); f.translate(mx, v.y + v.h * .2); f.scale(1, sh / sw); let sg = f.createRadialGradient(0, 0, 0, 0, 0, sw); sg.addColorStop(0, `rgba(6,4,3,${(.5 + R() * .25).toFixed(2)})`); sg.addColorStop(1, 'rgba(6,4,3,0)'); f.fillStyle = sg; f.fillRect(-sw, -sw, sw * 2, sw); f.restore();
          sg = f.createRadialGradient(v.x + v.w / 2, v.y + v.h / 2, v.h * .3, v.x + v.w / 2, v.y + v.h / 2, v.w * .8); sg.addColorStop(0, `rgba(150,62,22,${(.16 + v.k * .16).toFixed(2)})`); sg.addColorStop(1, 'rgba(150,62,22,0)'); f.fillStyle = sg; f.fillRect(v.x - v.w * .4, v.y - v.h * 1.4, v.w * 1.8, v.h * 3.8);
          slot(f, v); f.fillStyle = '#3A120A'; f.fill();
          // the hole's lower edge catches the light, its upper edge is in shadow
          f.save(); slot(f, v); f.clip(); f.fillStyle = 'rgba(0,0,0,.55)'; f.fillRect(v.x, v.y, v.w, v.h * .3); f.restore();
          f.strokeStyle = 'rgba(160,150,142,.35)'; f.lineWidth = 1; f.beginPath(); f.moveTo(v.x + v.h * .4, v.y + v.h + .8); f.lineTo(v.x + v.w - v.h * .4, v.y + v.h + .8); f.stroke();
        });
        // The vents' fire: drawn once on three sheets, then breathed in each frame, each sheet at its own pace, so neighbouring vents never pulse together.
        const sheets = [lay(), lay(), lay()];
        vents.forEach((v) => { const vg = sheets[v.lv][1]; vg.save(); slot(vg, v); vg.clip(); const vr = vg.createLinearGradient(0, v.y, 0, v.y + v.h); vr.addColorStop(0, `rgba(170,40,16,${(.5 * v.k).toFixed(2)})`); vr.addColorStop(.5, `rgba(255,140,44,${v.k.toFixed(2)})`); vr.addColorStop(1, `rgba(255,224,150,${v.k.toFixed(2)})`); vg.fillStyle = vr; vg.fillRect(v.x, v.y, v.w, v.h); vg.restore(); });
        return { back: bc, grate: gc, front: fc, vent: sheets.map((sh) => sh[0]), vents, wallTop };
      }
      // The flame's colours from its root to its tip: white-gold, gold, orange, red. Each is a soft round light, stretched upward when drawn.
      const flameSprites = () => [[255, 244, 200], [255, 196, 80], [255, 128, 34], [214, 58, 18]].map(([r, g, b]) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), rg = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        rg.addColorStop(0, `rgba(${r},${g},${b},1)`); rg.addColorStop(.4, `rgba(${r},${g},${b},.55)`); rg.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = rg; x.fillRect(0, 0, 64, 64); return c; });
      // A soft round glow, drawn once and reused for the flare-ups and the heat over the bed.
      const glowSprite = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        rg.addColorStop(0, 'rgba(255,214,130,.95)'); rg.addColorStop(.25, 'rgba(255,140,44,.6)'); rg.addColorStop(.6, 'rgba(220,70,24,.18)'); rg.addColorStop(1, 'rgba(200,60,20,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); return c; };
      function build(done) {
        const my = ++job;
        W = Math.max(1, cv.clientWidth); H = Math.max(1, cv.clientHeight);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        top = bed.offsetTop - cv.offsetTop; deep = bed.offsetHeight;
        const R = seeded(1985), sc = W > 900 ? 1 : Math.min(dpr, 1.25);
        // The points, back to front. depth d runs from 0 at the back of the bed to 1 at the front: lumps grow with it, and the back ones are seen flatter (squashed more).
        const y0 = top - deep * .2, y1 = Math.min(H, top + deep * 1.1), pts = [];
        const dAt = (y) => Math.max(0, Math.min(1, (y - top) / deep));
        // The top of the pile is not level: it rises in mounds and dips along the bed (a share of the bed's depth, by how far along the bed).
        const mound = (x) => (-.05 + .2 * vnoise(x * .0058 + 11, 3.7) + .07 * vnoise(x * .021, 9.1)) * deep;
        for (let y = y0; y < y1 + deep * .3;) {
          const d = dAt(y), sz = deep * (.115 + .35 * Math.pow(d, 1.25));
          for (let x = -sz * R(); x < W + sz;) { const big = .72 + .62 * vnoise(x * .011 + 5, y * .05), k = (.56 + R() * .95) * big, zone = vnoise(x * .0068 + 3, y * .016 + 9);
            pts.push({ id: pts.length, x: x + (R() - .5) * sz * .5, y: y + (R() - .5) * sz * .4, s: sz * k, d, sq: 1.75 - .6 * d, ash: .25 + R() * .75, crack: R(), sw: .5 + R() * 1.2, h: [R(), R(), R()], hot: Math.max(0, Math.min(1, R() * .62 + zone * .62 - .12)), front: y > top + deep * .1,
              nf: 4 + Math.floor(R() * 3), rot: R() * TAU, topK: .36 + R() * .3, tx: (R() - .5) * .7, ty: (R() - .5) * .5 });
            x += sz * big * (.66 + R() * .7); }
          y += sz * (.5 + .2 * d);
        }
        gs = deep * .2; gx = Math.ceil(W / gs) + 2; gy = Math.ceil((y1 - y0 + deep * .5) / gs) + 2;
        const grid = Array.from({ length: gx * gy }, () => []);
        pts.forEach((p) => { const i = Math.max(0, Math.min(gx - 1, Math.floor(p.x / gs) + 1)), j = Math.max(0, Math.min(gy - 1, Math.floor((p.y - y0) / gs) + 1)); grid[j * gx + i].push(p); });
        const bw = Math.ceil(W * sc), bh = Math.ceil((y1 - y0) * sc);
        const make = () => { const c = document.createElement('canvas'); c.width = bw; c.height = bh; return c; };
        const bc = make(), bd = bc.getContext('2d').createImageData(bw, bh), hc = [make(), make(), make()], hd = hc.map((c) => c.getContext('2d').createImageData(bw, bh));
        const fc = [make(), make()], fd = fc.map((c) => c.getContext('2d').createImageData(bw, bh));
        // The pixels are worked out a few rows at a time (about 8 ms of work per frame), so the page never stalls while the bed is drawn.
        let py = 0;
        const rows = () => {
        if (my !== job) return;
        const until = performance.now() + 8;
        for (; py < bh && performance.now() < until; py++) {
          const y = y0 + py / sc, j = Math.floor((y - y0) / gs) + 1, fadeOut = Math.max(0, Math.min(1, (y1 - y) / (deep * .14))), dd = dAt(y);
          for (let px = 0; px < bw; px++) {
            const x = px / sc, i = Math.floor(x / gs) + 1, o = (py * bw + px) * 4, mt = top + mound(x);
            // The floor of the bed: a glowing mass deep under the lumps, seen only through the hollows between them. Two versions of it, so it can smoulder.
            if (y > mt + deep * .03) {
              const fl = Math.min(1, Math.max(0, (y - mt - deep * .03) / (deep * .12))) * fadeOut;
              for (let v = 0; v < 2; v++) {
                const n = vnoise(x * .05 + v * 31, y * .09) * .55 + vnoise(x * .16 + v * 17, y * .26) * .3 + vnoise(x * .5, y * .7 + v * 9) * .15, I = Math.max(0, n * 1.7 - .52) * fl;
                const D = fd[v].data; D[o] = Math.min(255, 52 + 203 * Math.pow(I, .8)); D[o + 1] = Math.min(255, 12 + 150 * Math.pow(I, 1.9)); D[o + 2] = Math.min(255, 6 + 80 * Math.pow(I, 3.5)); D[o + 3] = 255 * (v ? Math.min(1, I) : Math.min(1, .8 + .2 * I) * fl);
              }
            }
            let d1 = 1e9, d2 = 1e9, c = null;
            for (let b2 = j - 2; b2 <= j + 2; b2++) { if (b2 < 0 || b2 >= gy) continue; for (let a2 = i - 2; a2 <= i + 2; a2++) { if (a2 < 0 || a2 >= gx) continue; const cell = grid[b2 * gx + a2];
              for (let k = 0; k < cell.length; k++) { const p = cell[k], dx = x - p.x, dy = (y - p.y) * p.sq, dist = dx * dx + dy * dy; if (dist < d1) { d2 = d1; d1 = dist; c = p; } else if (dist < d2) d2 = dist; } } }
            if (!c) continue;
            const f1 = Math.sqrt(d1), e = Math.sqrt(d2) - f1, s2 = c.s, rr = s2 * .68;
            // Each lump is a broken piece of charcoal, as in the restaurant's own film of its coals: blocky, a flat top with a few flat sides, not a pebble. Its outline
            // is that many-sided shape, a little ragged. Where two lumps meet the crevice between them stays open, tight or wide, and the glowing floor shows through.
            const ox = x - c.x, oy = (y - c.y) * c.sq, seg = TAU / c.nf, ang = ((Math.atan2(oy, ox) + c.rot) % TAU + TAU) % TAU, fi = Math.floor(ang / seg), am = ang - fi * seg;
            const pd = f1 * Math.cos(am - seg / 2), out = rr * (.94 + .24 * vnoise(x * .1 + c.x, y * .1 * c.sq + c.y)), topR = rr * c.topK, isTop = pd < topR;
            let alpha = fadeOut * Math.max(0, Math.min(1, (out - pd) / 1.3)) * Math.max(0, Math.min(1, (e - s2 * (.012 + .034 * c.sw)) / 1.3));
            if (c.y < top + mound(c.x)) alpha = 0;
            if (alpha <= 0) continue;
            const edgeK = Math.min(1, e / (s2 * .26)), hgt = isTop ? 1 : Math.max(0, Math.min(1, (out - pd) / Math.max(1, out - topR)));
            // The face this pixel lies on, turned to the light: the top leans a little; a side faces outward and half up.
            const fa = (fi + .5) * seg - c.rot, nx = isTop ? c.tx : Math.cos(fa), ny = isTop ? c.ty : Math.sin(fa), nz = isTop ? 1 : .55, nl = Math.hypot(nx, ny, nz);
            const sky = Math.max(0, (-ny * .7 + nz * .7 - nx * .18) / nl), fire = Math.max(0, (ny * .9 + nz * .12) / nl);
            const fv = hash(c.id * 7 + (isTop ? 31 : fi), 91), ao = (.3 + .7 * Math.pow(edgeK, .8)) * (.62 + .38 * hgt);
            // The skin: a fine grain, a net of cracks, and ash: white-grey dust that lies on the tops and gathers along every edge.
            const nn = vnoise(x * .2, y * .2 * c.sq) * .6 + vnoise(x * .6, y * .6 * c.sq) * .4, grain = vnoise(x * 1.7 + c.x, y * 1.7 + c.y);
            const scale = Math.abs(vnoise(x * .28 + c.x, y * .28 * c.sq + c.y) - .5), scaleLine = scale < .04 ? 1 - scale / .04 : 0;
            const ridge = Math.max(isTop ? 0 : 1 - f1 * Math.sin(Math.min(am, seg - am)) / 1.5, 1 - Math.abs(pd - topR) / 1.5, 0);
            const ash = Math.min(1, (isTop ? Math.max(0, nn - .3) * 2.4 : Math.max(0, nn - .5) * 1.5 * sky) * c.ash + ridge * (.2 + .45 * c.ash) * (.35 + .65 * sky));
            // Cold charcoal: near black, every face a shade of its own, grey-white where the ash lies.
            const v0 = Math.min(1, ((.035 + .2 * sky * (.55 + .6 * fv)) * (.8 + .4 * grain) + ash * .78) * (1 - scaleLine * .4));
            let r = (18 + 212 * v0) * ao, g = (15 + 206 * v0) * ao, bl = (13 + 200 * v0) * ao;
            // A lump that burns: its sides glow red to orange (the faces turned to the fire most), its top wears a crust of white ash that the glow shows through in
            // patches and cracks, and its edges are its hottest lines.
            let emit = 0;
            if (c.hot > .5) {
              const ht = Math.min(1, (c.hot - .5) / .4);
              emit = Math.max(0, Math.min(1, (isTop ? .3 + .34 * fv : .5 + .5 * fv) * (.62 + .5 * ht) * (.66 + .6 * nn) * (isTop ? 1 : .78 + .5 * Math.max(0, ny)) + ridge * .22));
              let er = 140 + 115 * Math.min(1, emit * 1.5), eg = 22 + 190 * Math.pow(emit, 2), eb = 6 + 84 * Math.pow(emit, 4.5);
              const veil = Math.min(.92, (isTop ? .3 + 1.7 * Math.max(0, nn - .36) : 1.3 * Math.max(0, nn - .52)) * (.4 + .6 * c.ash)) * (1 - scaleLine * .7);
              er = er * (1 - veil) + 222 * veil; eg = eg * (1 - veil) + 212 * veil; eb = eb * (1 - veil) + 204 * veil;
              const aoHot = .55 + .45 * ao;
              r = r * (1 - ht) + er * ht * aoHot; g = g * (1 - ht) + eg * ht * aoHot; bl = bl * (1 - ht) + eb * ht * aoHot;
              emit *= ht * (1 - veil * .8);
            }
            // The back of the bed is seen through the heat: darker, redder, softer.
            const haze = Math.pow(1 - c.d, 1.6) * .62;
            r = r * (1 - haze) + 96 * haze; g = g * (1 - haze) + 28 * haze; bl = bl * (1 - haze) + 14 * haze;
            bd.data[o] = r; bd.data[o + 1] = g; bd.data[o + 2] = bl; bd.data[o + 3] = 255 * alpha;
            // The heat on the lump, which breathes: the faces turned down to the fire, a soft light at its foot, a crack glowing where it is hottest, and its own burning.
            const foot = Math.exp(-Math.pow(e / (s2 * .12), 2)) * Math.max(0, Math.min(1, ny + .5)) * (isTop ? 0 : 1);
            const under = isTop ? 0 : fire * (1 - hgt * .5);
            const cr = c.crack > .5 && isTop ? Math.max(0, 1 - Math.abs(vnoise(x * .08 + c.x, y * .08 * c.sq + c.y) - .5) / .03) * (c.crack - .5) * 2 : 0;
            const glowBase = foot * .3 + under * .5 + cr * .6 + emit * .75;
            for (let v = 0; v < 3; v++) {
              const I = Math.min(1, glowBase * (.06 + 1.1 * c.h[v] * c.h[v]) * (1 - haze * .4)) * alpha;
              if (I < .01) continue;
              const D = hd[v].data;
              D[o] = Math.min(255, 196 + 59 * I); D[o + 1] = Math.min(255, 44 + 170 * Math.pow(I, 2)); D[o + 2] = Math.min(255, 12 + 110 * Math.pow(I, 4)); D[o + 3] = 255 * I;
            }
          }
        }
        if (py < bh) { requestAnimationFrame(rows); return; }
        bc.getContext('2d').putImageData(bd, 0, 0); hc.forEach((c, v) => c.getContext('2d').putImageData(hd[v], 0, 0)); fc.forEach((c, v) => c.getContext('2d').putImageData(fd[v], 0, 0));
        base = { c: bc, y: y0, h: y1 - y0 }; heats = hc.map((c, v) => ({ c, per: [5.3, 7.1, 6.2][v], ph: [0, 2.4, 4.1][v] })); floors = fc;
        lumps = pts.filter((p) => p.front); spark = spark || glowSprite(); tongues = tongues.length ? tongues : flameSprites();
        steel = mankal(R);
        // The fire: low and calm, spread over the whole bed (Basha, 19 December 2026: "make the fire spread, not like a candle, low calm nice animated fire").
        // Many small sources at every depth of the bed, close enough that their flames run together into one low sheet; smaller and dimmer toward the back.
        fires = [];
        for (let i = 0, m = Math.max(5, Math.round(W / (deep * .3))); i < m; i++) {
          const d = R(), y = top + deep * (.18 + d * .5), sz = .55 + d * .6;
          fires.push({ x: (i + R()) * W / m, y, d, w: deep * (.09 + R() * .06) * sz, h: deep * (.2 + R() * .14) * sz, per: 4 + R() * 5, ph: R() * TAU, per2: 9 + R() * 9, ph2: R() * TAU, acc: R() });
        }
        fires.sort((p, q) => p.y - q.y);
        flames = [];
        if (done) done();
        };
        rows();
      }
      // The front wall and its vents, drawn over the coals and the flames (the fire is inside the mankal). The vents breathe with the fire behind them.
      function front(t) {
        if (!steel) return;
        cx.drawImage(steel.front, 0, 0, W, H);
        cx.globalCompositeOperation = 'lighter';
        steel.vent.forEach((sheet, i) => { cx.globalAlpha = .5 + .42 * (.5 + .5 * Math.sin(t * TAU / [3.1, 4.6, 2.5][i] + i * 2.2)) * (.8 + .2 * Math.sin(t * 9.7 + i * 1.3)); cx.drawImage(sheet, 0, 0, W, H); });
        cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
      }
      function paint(t, under) {
        cx.clearRect(0, 0, W, H);
        if (!base) return;
        const by = base.y, bh2 = base.h;
        // The floor smoulders: its second, brighter version comes and goes.
        if (steel) cx.drawImage(steel.back, 0, 0, W, H);
        cx.drawImage(floors[0], 0, by, W, bh2);
        cx.globalCompositeOperation = 'lighter';
        cx.globalAlpha = .35 + .4 * (.5 + .5 * Math.sin(t * TAU / 4.3)) * (.7 + .3 * Math.sin(t * TAU / 1.9 + 1)); cx.drawImage(floors[1], 0, by, W, bh2);
        cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
        cx.drawImage(base.c, 0, by, W, bh2);
        cx.globalCompositeOperation = 'lighter';
        // The three heats breathe out of step (never all bright, never all dark), and a quick flicker runs over them.
        const fl = .9 + .1 * Math.sin(t * 11.3) * Math.sin(t * 7.1 + 2);
        heats.forEach((h) => { cx.globalAlpha = (.26 + .74 * (.5 + .5 * Math.sin(t * TAU / h.per + h.ph))) * fl; cx.drawImage(h.c, 0, by, W, bh2); });
        // The heat over the bed: a low glow that wanders along it.
        for (let i = 0, m = Math.ceil(W / (deep * 1.4)); i <= m; i++) {
          const x = (i + .5) * W / (m + 1) + Math.sin(t * .3 + i * 2.1) * deep * .3, a = .12 + .1 * Math.sin(t * .7 + i * 1.7);
          cx.globalAlpha = Math.max(0, a); cx.drawImage(spark, x - deep * 1.1, top - deep * .45, deep * 2.2, deep * .9);
        }
        // Flare-ups: now and then a patch of the bed blazes for a moment and throws sparks.
        for (let i = flares.length - 1; i >= 0; i--) {
          const f = flares[i], u = (t - f.t) / f.len;
          if (u >= 1) { flares.splice(i, 1); continue; }
          cx.globalAlpha = Math.sin(u * Math.PI) * f.a; cx.drawImage(spark, f.x - f.r, f.y - f.r * .6, f.r * 2, f.r * 1.2);
        }
        cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
        if (steel) cx.drawImage(steel.grate, 0, 0, W, H);
        if (!under) front(t);
      }
      const born = () => ({ x: rnd(0, W), y: top + deep * rnd(.1, .45), vx: rnd(-4, 4), vy: -rnd(12, 32), life: 0, max: rnd(1.6, 3.6), s: rnd(.6, 1.6), ph: rnd(0, TAU), sw: rnd(.5, 1.5) });
      const frame = (now) => {
        if (!run) return;
        if (!seen || document.hidden) { run = false; hearth.classList.add('rest'); return; }
        requestAnimationFrame(frame);
        skip = !skip; if (skip) return;
        const dt = Math.min(.08, (now - (last || now)) / 1000); last = now; t0 += dt;
        if (Math.random() < dt / 3.2) { const fx = rnd(0, W), fy = top + deep * rnd(.35, .8); flares.push({ t: t0, len: rnd(1.2, 2.2), x: fx, y: fy, r: deep * rnd(.4, .7), a: rnd(.35, .6) }); for (let k = 0, m = 4 + Math.floor(rnd(0, 6)); k < m; k++) { const sp = born(); sp.x = fx + rnd(-deep * .2, deep * .2); sp.y = fy - deep * .1; sp.vy *= 1.5; sparks.push(sp); } }
        paint(t0, true);
        if (Math.random() < dt / 2.6) windTo = rnd(-14, 14);
        wind += (windTo - wind) * dt / 1.8;
        // The small fires: tongues of light born in the coals that rise, lean with the air, narrow and cool from white-gold to red before they vanish.
        // Each fire breathes (two slow waves), so one dies down while another catches. Drawn as added light, so where they overlap they burn brighter.
        // The fire: low, calm, spread over the whole bed. Each flame is a ribbon of light born in the coals that rises, sways, curls at its tip and fades;
        // it is wide and gold at its root and thin and red at its tip, and see-through, so where flames cross they burn brighter. They come from every depth of the
        // bed and the grate's rods are drawn over them, as the flames come up through the grill.
        fires.forEach((f) => {
          f.acc += dt * (.7 + .45 * Math.sin(t0 * TAU / f.per + f.ph));
          while (f.acc >= 1) { f.acc -= 1; tongues2.push({ x: f.x + rnd(-f.w, f.w), y: f.y + rnd(0, deep * .04), w: f.w * rnd(.6, 1), h: f.h * rnd(1.2, 2), life: 0, max: rnd(1.6, 2.8), ph: rnd(0, TAU), lean: rnd(-.35, .35), d: f.d }); }
        });
        // The flames are drawn on a canvas a third the size and then laid over the bed at full size: the scaling softens their edges the way real flame is soft.
        if (!fcv) { fcv = document.createElement('canvas'); fcx = fcv.getContext('2d'); }
        const FS = 3, fw = Math.ceil(W / FS), fh = Math.ceil(H / FS);
        if (fcv.width !== fw || fcv.height !== fh) { fcv.width = fw; fcv.height = fh; }
        fcx.setTransform(1 / FS, 0, 0, 1 / FS, 0, 0); fcx.clearRect(0, 0, W, H); fcx.globalCompositeOperation = 'lighter';
        for (let i = tongues2.length - 1; i >= 0; i--) {
          const q = tongues2[i]; q.life += dt; const u = q.life / q.max; if (u >= 1) { tongues2.splice(i, 1); continue; }
          const grow = Math.sin(Math.min(1, u * 1.6) * Math.PI / 2), fade = u < .7 ? 1 : 1 - (u - .7) / .3, H2 = q.h * grow, N = 12, L = [], Rr = [];
          for (let k2 = 0; k2 <= N; k2++) {
            const sN = k2 / N, cxp = q.x + (Math.sin(sN * 2.6 + t0 * 1.4 + q.ph) * q.w * .55 * sN * sN + q.lean * H2 * sN + wind * sN * .4), cyp = q.y - H2 * sN;
            // A teardrop: round at the root, fullest a quarter of the way up, drawn to a point at the tip.
            const wd = q.w * Math.pow(Math.sin(Math.PI * Math.min(1, sN * .9 + .1)), .7) * Math.pow(1 - sN, .45);
            L.push([cxp - wd, cyp]); Rr.push([cxp + wd, cyp]);
          }
          fcx.beginPath(); fcx.moveTo(L[0][0], L[0][1]); for (let k2 = 1; k2 <= N; k2++) fcx.lineTo(L[k2][0], L[k2][1]); for (let k2 = N; k2 >= 0; k2--) fcx.lineTo(Rr[k2][0], Rr[k2][1]); fcx.closePath();
          const gr = fcx.createLinearGradient(0, q.y, 0, q.y - H2), al = .72 * fade * (.65 + .35 * q.d);
          gr.addColorStop(0, `rgba(255,206,96,${al})`); gr.addColorStop(.3, `rgba(255,150,40,${al})`); gr.addColorStop(.65, `rgba(238,84,22,${al * .7})`); gr.addColorStop(1, 'rgba(190,40,12,0)');
          fcx.fillStyle = gr; fcx.fill();
          fcx.globalAlpha = .25 * fade * grow; fcx.drawImage(spark, q.x - q.w * 2.4, q.y - H2 * .6 - q.w, q.w * 4.8, H2 * .6 + q.w * 2); fcx.globalAlpha = 1;   // its glow
        }
        cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1; cx.drawImage(fcv, 0, 0, W, H);
        if (steel) { cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.drawImage(steel.grate, 0, 0, W, H); cx.globalCompositeOperation = 'lighter'; }
        // The heat off the fires: warm air rising and spreading above each one, faint, the way the air shivers over a grill.
        fires.forEach((f) => { if (Math.random() < dt * .35 * f.k) heatAir.push({ x: f.x + rnd(-f.w, f.w), y: f.y - f.h * .5, r: f.w * rnd(1.4, 2.2), life: 0, max: rnd(1.6, 2.6), ph: rnd(0, TAU) }); });
        for (let i = heatAir.length - 1; i >= 0; i--) {
          const h = heatAir[i]; h.life += dt; const u = h.life / h.max; if (u >= 1) { heatAir.splice(i, 1); continue; }
          const r = h.r * (1 + u * .7), hy = h.y - u * deep * .3, over = Math.max(0, Math.min(1, (hy - (top - deep * .35)) / (deep * .35)));
          cx.globalAlpha = Math.sin(u * Math.PI) * .16 * over;   // it fades before it reaches the yellow, so it never stains it
          cx.drawImage(spark, h.x + Math.sin(now * .002 + h.ph) * r * .2 - r, hy - r * .45, r * 2, r * .9);
        }
        cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
        front(t0);
        let n = W / 190 * dt; while (n > 0) { if (n >= 1 || Math.random() < n) sparks.push(born()); n -= 1; }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const e = sparks[i]; e.life += dt;
          if (e.life > e.max || e.y < -4) { sparks.splice(i, 1); continue; }
          const u = e.life / e.max;
          e.x += (e.vx + wind + Math.sin(now * .0012 * e.sw + e.ph) * 9) * dt; e.y += e.vy * (1 - u * .35) * dt;
          // How far above the coals it is: 0 in the coals, 1 at the top of the canvas. Over the coals it is white-gold, in the heat orange, over the yellow a small red dot.
          const h = Math.max(0, Math.min(1, (top - e.y) / top));
          const r = Math.round(255 - h * 70), g = Math.round(214 - Math.min(1, h * 1.7) * 166), b = Math.round(120 - Math.min(1, h * 2.2) * 96);
          const a = (u < .12 ? u / .12 : 1 - (u - .12) / .88) * (.78 + .22 * Math.sin(now * .011 + e.ph)) * (1 - h) * (1 - h), sz = e.s * (1 - u * .4);
          cx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
          cx.beginPath(); cx.arc(e.x, e.y, sz, 0, TAU); cx.fill();
        }
      };
      const go = () => { if (reduce || !base || run || !seen || document.hidden) return; run = true; last = 0; hearth.classList.remove('rest'); requestAnimationFrame(frame); };
      const tb = performance.now();
      build(() => { paint(t0); hearth.classList.add('drawn'); hearth.dataset.coals = String(lumps.length); hearth.dataset.ms = String(Math.round(performance.now() - tb)); go(); });
      if (hasIO) new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) go(); }), { rootMargin: '80px 0px' }).observe(hearth);
      else go();
      document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
      let hT = 0, hw = innerWidth; addEventListener('resize', () => { clearTimeout(hT); hT = setTimeout(() => { if (innerWidth === hw && cv.clientHeight === H) return; hw = innerWidth; build(() => paint(t0)); }, 200); });
    }
  }

  // ---------- the magnet: under a mouse, a button or a link in the top bar leans toward the pointer and springs back when it leaves. One element at a time, eased every frame. ----------
  if (fine && !reduce) {
    const SEL = '.btn, .head-nav a, .lang, .soc, .x, .tab, .brand img';
    const live = new Set(); let on = false, cur = null, cx = 0, cy = 0, pull = .28, cap = 12;
    // The chosen tab stands still: its red pill is a shape of its own behind the row (polish.js), and a name that leaned would slide off it.
    const chosen = (el) => el.matches('.tab[aria-selected="true"], .tab[aria-current="true"]');
    const tickM = () => {
      live.forEach((m) => {
        if (m.el === cur && chosen(m.el)) { m.tx = 0; m.ty = 0; }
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
      if (chosen(cur)) { m.tx = 0; m.ty = 0; }
      else { m.tx = Math.max(-cap, Math.min(cap, (e.clientX - cx) * pull)); m.ty = Math.max(-cap, Math.min(cap, (e.clientY - cy) * pull)); }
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
      $$('[data-call]').forEach((b) => { if (!b.closest('.bar') && !b.closest('.sheet') && !b.closest('.head')) ro.observe(b); });
    }
  }

  // ---------- the hero film: the restaurant's own reel, from start to end and then again from the start (no sound). It plays only while the panel is on screen,
  // the tab is in front and the page is lit. With Reduce Motion on it rests on its first picture. It looks at the film itself, not at a note of its own, to know
  // whether it is playing; a film the phone refused, stopped or lost on a weak connection starts again. ----------
  const mk = $('#hero-mankal');
  let wakeMankal = () => {};
  if (mk) {
    const film = $('#mankal-film', mk);
    const h264 = film.canPlayType('video/mp4; codecs="avc1.4d401e"');
    const filmSrc = h264 ? (innerWidth < 700 ? 'assets/video/hero-reel-sm.mp4' : 'assets/video/hero-reel.mp4') : 'assets/video/hero-reel.webm';
    let seen = !hasIO, lit = false, asked = false, auto = 0, errs = 0;
    const start = () => {
      if (!seen || !lit || reduce || document.hidden) return;
      if (!film.src) film.src = filmSrc;
      asked = true; if (!film.paused) return;
      const p = film.play(); if (p && p.catch) p.catch(() => again(film, start));
    };
    const stop = () => { asked = false; if (!film.paused) film.pause(); };
    if (hasIO) new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) start(); else stop(); }), { threshold: .15 }).observe(mk);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    addEventListener('pageshow', start);
    // The phone stopped the film by itself (to save power, or while the page was behind another): it starts again, four times at most by itself, after that at the next touch.
    film.addEventListener('pause', () => setTimeout(() => { if (!asked || !film.paused) return; if (auto++ < 4) start(); else again(film, start); }, 350));
    // A film that broke off on a weak connection is fetched again, twice at most.
    film.addEventListener('error', () => { if (errs++ < 2) setTimeout(() => { film.src = filmSrc; film.load(); start(); }, 900); });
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
    const playV = (v) => { if (reduce || !v) return; load(v); const p = v.play(); if (p && p.catch) p.catch(() => again(v, () => { if (near && v === vids[beat]) playV(v); })); };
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

  // The page lights once it is ready: the hero assembles and its film starts.
  requestAnimationFrame(() => { body.classList.add('lit'); wakeMankal(); });

  applyLang();
  watch(document);
})();

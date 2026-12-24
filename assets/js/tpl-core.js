// AL MANKAL, templates 2 and 3: the shared core. The same words, facts, menu and photos as the main site (content.js, menu-data.js),
// and the same touches (the magnet on buttons, the ringing Call), so the three templates differ in FORMAT only.
// Each template adds its own script (t2/t2.js, t3/t3.js) and stylesheet.
// Nothing here takes an order. No frameworks, no trackers.
(function () {
  'use strict';
  const html = document.documentElement, body = document.body;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const ROOT = body.dataset.root || '../';
  const page = body.dataset.page || '';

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
  // The few words the templates need that the main site does not have.
  const EXTRA = {
    en: { nav_home: 'Home', tpl_of: 'Template {n} of 3', tpl_all: 'See all three', show_photo: 'Photo', sections: 'Sections', nav_open: 'Open the list of pages', prev: 'Previous', next: 'Next', stage_aria: 'A picture of what you are reading', chapters: 'Chapters', pages: 'Pages', ch_fire: 'Charcoal', ch_feed: 'Instagram', ig_handle: '@almankal' },
    ar: { nav_home: 'الرئيسية', tpl_of: 'القالب {n} من ٣', tpl_all: 'شوف الثلاثة', show_photo: 'الصورة', sections: 'الأقسام', nav_open: 'افتح قائمة الصفحات', prev: 'السابق', next: 'التالي', stage_aria: 'صورة للي عم تقرأ عنه', chapters: 'الفصول', pages: 'الصفحات', ch_fire: 'عالفحم', ch_feed: 'انستغرام', ig_handle: '@almankal' }
  };
  let lang = html.lang === 'ar' ? 'ar' : 'en';
  function t(key, vars) {
    const pick = (l) => (TEXT[l][key] != null ? TEXT[l][key] : EXTRA[l][key]);
    let s = pick(lang); if (s == null) s = pick('en'); if (s == null) s = key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => n.toFixed(2);
  const arDigits = (s) => String(s).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const count = (n) => t(dishCountKey(n, lang), { n: lang === 'ar' ? arDigits(n) : n });

  // The store's descriptions, tidied for reading only (spaces after numbers and full stops, no doubled commas). The words stay the restaurant's own.
  function clean(s) {
    if (!s) return '';
    return String(s)
      .replace(/(\d)([A-Za-z\u0600-\u06FF]{3,})/g, '$1 $2')
      .replace(/\s*,\s*(,\s*)+/g, ', ')
      .replace(/\s+([.,)])/g, '$1').replace(/\(\s+/g, '(').replace(/([A-Za-z])\(/g, '$1 (')
      .replace(/([.,])(?=[A-Za-z\u0600-\u06FF])/g, '$1 ')
      .replace(/\s{2,}/g, ' ').trim()
      .replace(/^[a-z]/, (c) => c.toUpperCase());
  }

  // ---------- menu data and photos ----------
  const byId = {}; MENU.forEach((c) => c.items.forEach((i) => { byId[i.id] = i; }));
  const SIG = SIGNATURE.map((id) => byId[id]).filter(Boolean);
  function photoOf(item) {
    const id = SAME_DISH[item.id] && byId[SAME_DISH[item.id]] ? SAME_DISH[item.id] : item.id;
    if (PHOTOS[id]) return { own: PHOTOS[id] };
    const src = byId[id].img || item.img;
    return src ? { store: src, fill: typeof SHOP_FILL !== 'undefined' && SHOP_FILL.indexOf(+id) >= 0 } : null;
  }
  function pic(name, sizes, eager) {
    const b = `${ROOT}assets/img/s/${name}`;
    return `<picture><source type="image/avif" srcset="${b}-480.avif 480w, ${b}-960.avif 960w" sizes="${sizes}"><source type="image/webp" srcset="${b}-480.webp 480w, ${b}-960.webp 960w" sizes="${sizes}"><img src="${b}-480.webp" alt="" width="480" height="444" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
  }
  const logoTile = () => `<span class="ph none"><img src="${ROOT}assets/img/s/logo-380.webp" alt="" width="380" height="380" loading="lazy" decoding="async"></span>`;
  // A dish's picture: the restaurant's own photo, else its store photo, else the logo on yellow.
  function media(item, sizes, eager) {
    const p = photoOf(item);
    if (!p) return logoTile();
    if (p.own) return `<span class="ph">${pic(p.own, sizes, eager)}</span>`;
    return `<span class="ph"><img class="store${p.fill ? ' fill' : ''}" src="${esc(p.store)}" alt="" width="640" height="640" loading="lazy" decoding="async"></span>`;
  }
  // A photo that fails to load (a store photo, mostly) gives way to the logo tile.
  function guard(root) {
    $$('img', root).forEach((img) => {
      const fail = () => { const ph = img.closest('.ph'); if (ph && !ph.classList.contains('none')) ph.outerHTML = logoTile(); };
      if (img.complete && img.naturalWidth === 0 && img.currentSrc) fail(); else img.addEventListener('error', fail, { once: true });
    });
  }
  const CHILLI = '<svg viewBox="0 0 24 24"><path d="M12.2 5.9c.2-1.9 1.4-3.3 3.3-3.9.6-.2 1.1.5.7 1-1 1.1-1.5 2-1.7 3.1" fill="none" stroke="#3b8f3b" stroke-width="1.9" stroke-linecap="round"/><path d="M14.3 5.6c-2.5 3.6-3.4 8.5-7.4 11.2-1.8 1.2-3.9 1.6-5.7 1.3-.6-.1-.9.6-.4 1 2.6 2.1 6.4 2.6 9.8 1.2 4.3-1.8 7.3-6 7.6-10.7.1-1.8-.4-3.3-1.4-4.3-.8-.8-2-.6-2.5.3Z" fill="#d7262d"/></svg>';
  const chilli = (item) => (item.spicy ? `<i class="chilli" role="img" aria-label="${esc(t('mn_spicy'))}" title="${esc(t('mn_spicy'))}">${CHILLI}</i>` : '');

  // ---------- icons ----------
  const ICON = {
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.5 12 4l8 7.5V20h-5.5v-5.5h-5V20H4Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.500v13l11-6.500Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/></svg>',
    turn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20v-6a5 5 0 0 1 5-5h9"/><path d="m14.5 4.5 4.5 4.5-4.5 4.5"/></svg>'
  };
  // Directions: the route to a branch in Google Maps (the branch's map address, asked as a destination).
  const dirUrl = (b) => b.dir;
  const SOCIAL = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.9"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.6-1.5h1.5V4.3c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.2v3h2.6V21h2.8Z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3h-3v12.2a2.5 2.5 0 1 1-2.5-2.5c.3 0 .5 0 .8.1V9.7a5.6 5.6 0 1 0 4.7 5.5V9.3a6.7 6.7 0 0 0 3.9 1.2v-3a3.9 3.9 0 0 1-3.9-3.9V3Z"/></svg>',
    snapchat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 3.3c2.5 0 4.2 1.9 4.2 4.4v2.3l1.7.7-1.5 1c.5 1.4 1.6 2.5 3.1 3-.6.7-1.5.9-2.4 1l-.4 1.1c-.9-.2-1.7-.2-2.5.3-.7.5-1.3 1.1-2.2 1.1s-1.5-.6-2.2-1.1c-.8-.5-1.6-.5-2.5-.3l-.4-1.1c-.9-.1-1.8-.3-2.4-1 1.5-.5 2.6-1.6 3.1-3l-1.5-1 1.7-.7V7.7c0-2.5 1.7-4.4 4.2-4.4Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.6a2.6 2.6 0 0 0-1.8-1.8C18.2 5.4 12 5.4 12 5.4s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8C2 9.2 2 12 2 12s0 2.8.4 4.4a2.6 2.6 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.4.4-4.4s0-2.8-.4-4.4ZM10 15.2V8.8l5.4 3.2-5.4 3.2Z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 3.3a8.6 8.6 0 0 0-7.4 13l-1.2 4.4 4.5-1.2A8.6 8.6 0 1 0 12 3.3Z"/><path d="M9 8.5c-.7.7-.8 1.7-.3 2.7a8 8 0 0 0 4.1 4.1c1 .5 2 .4 2.7-.3l.3-.6-1.9-1.1-.8.7c-1.2-.5-2.2-1.500-2.7-2.7l.7-.8L10 8.6l-1-.1Z" fill="currentColor" stroke="none"/></svg>'
  };
  // Only the accounts filled in BUSINESS with a full https address are drawn.
  function socials() {
    const on = Object.keys(SOCIAL).filter((k) => /^https:\/\/\S+$/.test(BUSINESS[k] || ''));
    $$('[data-socials]').forEach((el) => {
      el.hidden = !on.length;
      // data-socials="icons": round icons only (the top right of a page); otherwise the icon with the account's name.
      const ico = el.dataset.socials === 'icons';
      el.innerHTML = on.map((k) => (ico ? `<a class="soc ico" href="${esc(BUSINESS[k])}" target="_blank" rel="noopener" aria-label="${esc(t('soc_' + k))}">${SOCIAL[k]}</a>` : `<a class="soc" href="${esc(BUSINESS[k])}" target="_blank" rel="noopener">${SOCIAL[k]}<span>${esc(t('soc_' + k))}</span></a>`)).join('');
    });
  }

  // ---------- opening hours (Amman time). While HOURS has no times for a branch, the line says they are to be confirmed. ----------
  function ammanNow() {
    try {
      const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Amman', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      const get = (k) => (p.find((x) => x.type === k) || {}).value;
      return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')), min: (+get('hour') % 24) * 60 + +get('minute') };
    } catch (e) { const d = new Date(); return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
  }
  const hhmm = (m) => { m %= 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  // 11:30 PM, 11 AM: the way the branches' own listings write their times.
  const clock = (m) => { m %= 1440; const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''}\u00A0${t(h < 12 ? 'am' : 'pm')}`; };   // the hour and its AM or PM stay on one line
  const sameDaily = (week) => week.every((d) => d && d[0] === week[0][0] && d[1] === week[0][1]);
  // A line with data-two (the chosen site) stands as two parts, the state now and the times, so neither ever breaks in the middle.
  const sayHours = (el, s) => {
    const at = el.hasAttribute('data-two') ? s.indexOf(' \u00B7 ') : -1;
    if (at < 0) { el.textContent = s; return; }
    const parts = [s.slice(0, at), s.slice(at + 3)], own = Array.from(el.children);
    if (own.length === 2) { own.forEach((x, i) => { if (x.textContent !== parts[i]) x.textContent = parts[i]; }); return; }
    el.replaceChildren(...parts.map((x, i) => { const e = document.createElement(i ? 'span' : 'b'); e.className = i ? 'hr-when' : 'hr-now'; e.textContent = x; return e; }));
  };
  function hours() {
    $$('[data-hours]').forEach((el) => {
      const week = HOURS[el.dataset.hours];
      if (!week) { el.dataset.state = 'tbc'; sayHours(el, t('hours_tbc')); return; }
      const now = ammanNow(), today = week[now.day], yest = week[(now.day + 6) % 7];
      let open = false, until = 0;
      if (today && now.min >= today[0] && now.min < today[1]) { open = true; until = today[1]; }
      else if (yest && yest[1] > 1440 && now.min < yest[1] - 1440) { open = true; until = yest[1]; }
      el.dataset.state = open ? 'open' : 'closed';
      if (sameDaily(week)) { sayHours(el, t(open ? 'open_daily' : 'closed_daily', { a: clock(week[0][0]), b: clock(week[0][1]) })); return; }
      sayHours(el, open ? t('open_now', { t: hhmm(until) }) : t('closed_now', { t: today ? hhmm(today[0]) : '' }));
    });
  }
  // The line follows the clock while the page stays open: it is read again every minute, and when the visitor comes back to the tab.
  setInterval(hours, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) hours(); });

  // ---------- sheets (the call sheet, a dish's photo): open, close, Escape, focus back where it was ----------
  let sheetOpen = null, sheetFocus = null;
  function openSheet(el, focusSel) {
    if (sheetOpen) closeSheet();
    sheetFocus = document.activeElement; sheetOpen = el; el.hidden = false; body.classList.add('modal-open');
    requestAnimationFrame(() => { el.classList.add('open'); const f = focusSel ? $(focusSel, el) : $('button, a', el); if (f) f.focus({ preventScroll: true }); });
  }
  function closeSheet() {
    const el = sheetOpen; if (!el) return;
    sheetOpen = null; el.classList.remove('open'); body.classList.remove('modal-open');
    setTimeout(() => { el.hidden = true; }, reduce ? 0 : 260);
    if (sheetFocus && sheetFocus.focus) sheetFocus.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
    const c = e.target.closest('[data-call]'); if (c && $('#call-sheet')) { e.preventDefault(); openSheet($('#call-sheet'), '.sheet-tel'); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSheet();
    if (e.key === 'Tab' && sheetOpen) { // keep the focus inside the open sheet
      const f = $$('a[href], button:not([disabled])', sheetOpen).filter((x) => x.offsetParent !== null); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // The call sheet's inside: one number for both branches, with each branch's street and directions.
  const callSheetHtml = () => `<div class="sheet-back" data-close></div>
    <div class="sheet-panel">
      <h2 id="call-title" data-t="sheet_title"></h2>
      <p class="sheet-note" data-t="sheet_lead"></p>
      <a class="sheet-tel" dir="ltr" href="tel:${BUSINESS.phone}">${ICON.phone}<span>${BUSINESS.phoneDisplay}</span></a>
      <ul class="sheet-br">${BUSINESS.branches.map((b) => `<li><b data-t="br_${b.key}"></b><span data-t="br_${b.key}_addr"></span><a href="${esc(dirUrl(b))}" target="_blank" rel="noopener" data-t="br_dir"></a></li>`).join('')}</ul>
      <button class="sheet-x" type="button" data-close data-t-aria="close">${ICON.close}</button>
    </div>`;

  // ---------- films: a film plays only while it is on screen and the tab is in front; with Reduce Motion on it rests on its poster.
  // A film the phone refused, stopped by itself or lost on a weak connection starts again (see "films that the phone would not start" above). ----------
  function playSeen(video, src, threshold) {
    if (reduce || !('IntersectionObserver' in window)) return;
    let seen = false, asked = false, auto = 0, errs = 0;
    const go = () => {
      if (!seen || document.hidden) { asked = false; if (!video.paused) video.pause(); return; }
      if (!video.src) video.src = src;
      asked = true; if (!video.paused) return;
      const p = video.play(); if (p && p.catch) p.catch(() => again(video, go));
    };
    new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; go(); }), { threshold: threshold || .25 }).observe(video);
    document.addEventListener('visibilitychange', go);
    addEventListener('pageshow', go);
    // The phone stopped it by itself: it starts again, four times at most by itself, after that at the next touch. A film that broke off is fetched again, twice at most.
    video.addEventListener('pause', () => setTimeout(() => { if (!asked || !video.paused) return; if (auto++ < 4) go(); else again(video, go); }, 350));
    video.addEventListener('error', () => { if (errs++ < 2) setTimeout(() => { video.src = src; video.load(); go(); }, 900); });
  }
  // A film's file. The opening reel and the shop film have a lighter cut for phones, as on the main site.
  const SMALL = { 'hero-reel': 1, 'hero-plate': 1, 'hero-wide': 1, 'hero-tall': 1, 'char-coals': 1, 'char-chicken': 1, 'char-puri': 1, 'char-sides': 1, shop: 1 };
  const film = (name) => { const mp4 = document.createElement('video').canPlayType('video/mp4; codecs="avc1.4d401e"'); return `${ROOT}assets/video/${name}${mp4 && SMALL[name] && innerWidth < 700 ? '-sm' : ''}.${mp4 ? 'mp4' : 'webm'}`; };

  // ---------- a branch's own map: a small window. It loads when it comes near the screen. On a touch screen a press anywhere on it opens the branch in Google Maps
  // (a map that moves under the finger would catch the page's scroll); under a mouse the map itself can be moved. ----------
  const mapHtml = (b, cls) => `<div class="${cls}"><span class="map-wait" aria-hidden="true">${ICON.pin}<b data-t="br_${esc(b.key)}_addr"></b></span><iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" data-src="${esc(b.embed)}" data-map-title="${esc(b.key)}" title=""></iframe><a class="map-tap" href="${esc(b.map)}" target="_blank" rel="noopener" data-map-open="${esc(b.key)}"><span class="map-chip" aria-hidden="true">${ICON.pin}<span data-t="map_open"></span></span></a></div>`;
  // Every branch row carries its walk-through film at its start (Al Mankal's own film of that branch, large) and its own smaller map before Directions.
  // The film's buttons are the reels' own (strip.js): a tap stops or plays, the speaker turns that film's sound on, one at a time.
  const TOUR = { gardens: 'reel-8', sweifieh: 'reel-4' };
  const SPEAKER = '<svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/></svg><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>';
  const tourHtml = (b) => {
    const img = `${ROOT}assets/img/s/${TOUR[b.key]}.webp`;
    return `<figure class="tile reel place-tour" style="background-image:url('${img}')"><video playsinline muted loop preload="none" poster="${img}" data-src="${ROOT}assets/video/${TOUR[b.key]}.mp4" width="540" height="960" data-t-aria="tour_${esc(b.key)}_a"></video>`
      + `<span class="tour-chip" data-t="tour_chip"></span><button class="reel-play" type="button" data-t-aria="tour_play">${ICON.play}</button><button class="reel-sound" type="button" aria-pressed="false" data-t-aria="reels_sound">${SPEAKER}</button></figure>`;
  };
  $$('.place[data-place]').forEach((pl) => {
    const b = BUSINESS.branches.find((x) => x.key === pl.dataset.place); if (!b) return;
    if (TOUR[b.key]) pl.insertAdjacentHTML('afterbegin', tourHtml(b));
    const go = $('.route', pl);
    if (go) go.insertAdjacentHTML('beforebegin', mapHtml(b, 'place-map')); else pl.insertAdjacentHTML('beforeend', mapHtml(b, 'place-map'));
  });
  // A tour plays without sound while most of it is on screen and stops when it leaves. With Reduce Motion on, or Save-Data, it waits for a tap.
  // (Template 2 on a laptop does not show the film in the row: its stage plays it, large.)
  function tours() {
    const figs = $$('.place-tour'); if (!figs.length || !window.Strip) return;
    $$('.places').forEach((box) => window.Strip.reels(box));
    const calm = reduce || !!(navigator.connection && navigator.connection.saveData);
    if (calm || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const fig = e.target, v = fig.querySelector('video');
      if (e.intersectionRatio >= .6) tourPlay(fig, v);
      else if (e.intersectionRatio < .15 && !v.paused) { v.pause(); if (fig.classList.contains('sound')) { fig.classList.remove('sound'); v.muted = true; const sb = fig.querySelector('.reel-sound'); if (sb) sb.setAttribute('aria-pressed', 'false'); } }
    }), { threshold: [0, .15, .6, 1] });
    figs.forEach((f) => io.observe(f));
  }
  function lazyMaps() {
    const maps = $$('iframe[data-src]');
    if (!('IntersectionObserver' in window)) { maps.forEach((m) => { if (m.offsetParent !== null) { m.src = m.dataset.src; m.removeAttribute('data-src'); } }); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const m = e.target; io.unobserve(m); if (m.dataset.src) { m.src = m.dataset.src; m.removeAttribute('data-src'); } }), { rootMargin: '1400px 0px' });
    maps.forEach((m) => io.observe(m));
  }

  // ---------- the foot of every page: the sign again, the one number, both branches (a pin that leads to the branch's map on the Branches part, the street, Directions),
  // the accounts, and the preview notes. No map here: the maps live where the branches are shown. ----------
  const footHtml = (n) => `<div class="ft-top">
      <a class="brand" href="index.html"><img src="${ROOT}assets/img/s/logo-124.webp" alt="" width="124" height="124" loading="lazy" decoding="async"><span><b data-t="brand"></b><small data-t="brand_sub"></small></span></a>
      <p class="ft-call"><span data-t="one_number"></span><a class="ft-num" dir="ltr" href="tel:${BUSINESS.phone}"><i>${ICON.phone}</i><b>${BUSINESS.phoneDisplay}</b></a></p>
    </div>
    <div class="ft-grid">${BUSINESS.branches.map((b) => `
      <div class="ft-br"><a class="ft-where" href="${n === '3' ? 'index.html#branches' : 'branches.html#' + esc(b.key)}"><i class="ft-pin">${ICON.pin}</i><div><h2 data-t="br_${b.key}"></h2><p data-t="br_${b.key}_addr"></p></div></a><a class="btn btn-yellow btn-small" href="${esc(dirUrl(b))}" target="_blank" rel="noopener">${ICON.turn}<span data-t="br_dir"></span></a></div>`).join('')}
      <div class="ft-follow"><h2 data-t="reels_follow"></h2><div class="socials" data-socials></div></div>
    </div>
    <p class="credits"><span data-t="ft_preview"></span><span data-t="ft_made"></span>${n === '3' ? '' : `<span data-t="tpl_of" data-n="${esc(n)}"></span><a href="${ROOT}templates.html" data-t="tpl_all"></a>`}</p>`;
  $$('[data-foot]').forEach((el) => { el.innerHTML = footHtml(el.dataset.foot); });
  // The fire line along the edges of a band of photos: drawn once, when the band comes on screen (along the top, then back along the bottom).
  // Without this, or with Reduce Motion on, the two lines simply stand lit.
  function fireLines() {
    const lines = $$('.emberline');
    if (!lines.length || reduce || !('IntersectionObserver' in window)) return;
    lines.forEach((l) => l.classList.add('wait'));
    new IntersectionObserver((es, o) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      o.disconnect(); lines.forEach((l) => { l.classList.remove('wait'); l.classList.add('on'); });
    }), { threshold: .4 }).observe(lines[0].parentElement);
  }
  lazyMaps(); tours(); fireLines();

  // ---------- the moving strips (strip.js): the Instagram feed, "Inside Al Mankal" and what guests say. The button beside a strip's title stops it and starts it again.
  // The reviews (kind 'says') draw nothing while REVIEWS in content.js is empty, and then their part of the page stays hidden. ----------
  const strips = [];
  function stripUp(el, kind, speed) {
    if (!el || !window.Strip) return null;
    if (kind === 'says') { if (!window.Strip.says || !window.Strip.says(el, t)) return null; } else window.Strip.fill(el, kind, t);
    const box = el.closest('[data-strip-box]'); if (box) box.hidden = false;
    const st = window.Strip.mount(el, { speed, way: html.dir === 'rtl' ? -1 : 1 });
    const btn = $(`[data-strip="${el.id}"]`);
    if (!st) { if (btn) btn.hidden = true; return null; }
    strips.push(st);
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', () => {
        st.paused = !st.paused; btn.setAttribute('aria-pressed', String(st.paused));
        btn.dataset.tAria = ({ says: 'says', films: 'watch' }[kind] || 'feed') + (st.paused ? '_play' : '_pause'); btn.setAttribute('aria-label', t(btn.dataset.tAria));
      });
    }
    return st;
  }

  // ---------- language ----------
  const renders = [];
  function applyLang() {
    html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    store.set('mankal-lang', lang);
    renders.forEach((fn) => fn());
    $$('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t, el.dataset.n ? { n: lang === 'ar' ? arDigits(el.dataset.n) : el.dataset.n } : null); });
    // A title written on two lines: the words carry a "|" where the line breaks.
    $$('[data-lines]').forEach((el) => { el.innerHTML = t(el.dataset.lines).split('|').map((s) => `<span>${esc(s)}</span>`).join(' '); });
    $$('[data-t-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.tAria)); });
    $$('[data-t-ph]').forEach((el) => { el.placeholder = t(el.dataset.tPh); });
    $$('[data-map-title]').forEach((el) => { el.title = t('bp_map_title', { b: t('br_' + el.dataset.mapTitle) }); });
    $$('[data-map-open]').forEach((el) => { el.setAttribute('aria-label', t('bp_open', { b: t('br_' + el.dataset.mapOpen) })); });
    $$('[data-years]').forEach((el) => { el.textContent = t('years_on', { n: lang === 'ar' ? arDigits(YEARS) : YEARS }); });
    strips.forEach((st) => { st.way = html.dir === 'rtl' ? -1 : 1; });
    const titles = { home: 'title_home', menu: 'title_menu', branches: 'title_branches', franchise: 'title_franchise' };
    if (titles[page]) document.title = t(titles[page]);
    hours(); socials();
  }
  function toggleLang() { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-lang]')) toggleLang(); });

  // ---------- numbers inside sentences are written in the language's own digits ----------
  const digits = (n) => (lang === 'ar' ? arDigits(n) : String(n));
  const YEARS = new Date().getFullYear() - 1985;
  const DISHES = MENU.reduce((n, c) => n + c.items.length, 0);
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- the magnet: under a mouse, a button or a link leans toward the pointer and springs back when it leaves. One element at a time, eased every frame. ----------
  if (fine && !reduce) {
    const SEL = '.btn, .navlink, .lang, .soc, .x, .brand img, .route i';
    const live = new Set(); let on = false, cur = null, cx = 0, cy = 0;
    const tick = () => {
      live.forEach((m) => {
        m.x += (m.tx - m.x) * .2; m.y += (m.ty - m.y) * .2;
        if (m.el !== cur && Math.abs(m.x) < .05 && Math.abs(m.y) < .05) { m.el.style.translate = ''; live.delete(m); m.el._mag = null; return; }
        m.el.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`;
      });
      if (live.size) requestAnimationFrame(tick); else on = false;
    };
    const wake = () => { if (!on) { on = true; requestAnimationFrame(tick); } };
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const el = e.target.closest ? e.target.closest(SEL) : null;
      if (!el || el === cur) return;
      if (cur && cur._mag) { cur._mag.tx = 0; cur._mag.ty = 0; }
      cur = el;
      const m = el._mag || (el._mag = { el, x: 0, y: 0, tx: 0, ty: 0 });
      const r = el.getBoundingClientRect(); cx = r.left + r.width / 2 - m.x; cy = r.top + r.height / 2 - m.y;
      live.add(m); wake();
    });
    document.addEventListener('pointermove', (e) => {
      if (!cur || !cur._mag) return;
      const m = cur._mag;
      m.tx = Math.max(-12, Math.min(12, (e.clientX - cx) * .28)); m.ty = Math.max(-12, Math.min(12, (e.clientY - cy) * .28));
      wake();
    }, { passive: true });
    const letGo = (e) => { if (!cur) return; if (e.type === 'pointerout' && e.relatedTarget && cur.contains(e.relatedTarget)) return; if (cur._mag) { cur._mag.tx = 0; cur._mag.ty = 0; } cur = null; wake(); };
    document.addEventListener('pointerout', letGo);
    addEventListener('scroll', () => { if (cur) letGo({ type: 'scroll' }); }, { passive: true, capture: true });
  }

  // ---------- Call rings: the handset shakes twice each time a Call button comes into view; on phones, once the page's own Call is out of sight, the Call in the bottom bar takes it up.
  // (Under a mouse it also rings while the pointer is on it: that part is CSS.) Called by each template once its page is drawn. ----------
  function ringCalls() {
    if (reduce || !('IntersectionObserver' in window)) return;
    const ringIt = (b) => { if (!b || b.offsetParent === null) return; b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
    document.addEventListener('animationend', (e) => { if (e.animationName === 'ringing' && e.target.closest) { const b = e.target.closest('[data-call]'); if (b) b.classList.remove('ring'); } });
    const born = performance.now(), barCall = $('.bar [data-call]');
    const ro = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) setTimeout(() => ringIt(e.target), performance.now() - born < 1500 ? 1700 : 120);
      else if (e.boundingClientRect.top < 0 && performance.now() - born > 1500) ringIt(barCall);
    }), { threshold: .9 });
    $$('[data-call]').forEach((b) => { if (!b.closest('.bar') && !b.closest('.sheet')) ro.observe(b); });
  }

  window.MK = {
    $, $$, esc, num, clean, count, arDigits, digits, YEARS, DISHES, fine, reduce, ROOT, page, t, byId, SIG, photoOf, pic, media, guard, chilli, logoTile, ICON,
    openSheet, closeSheet, callSheetHtml, playSeen, film, again, applyLang, ringCalls, dirUrl, stripUp,
    get lang() { return lang; },
    // A template registers what it must draw again when the language changes.
    onLang(fn) { renders.push(fn); }
  };
})();

// AL MANKAL, "The chapters": the design Al Mankal chose on 21 December 2026 (template 3 of the three that were shown), after Basha Kishtaini's notes of 23 December 2026.
// The chapters, in order: 1 the opening (the film, the title, the mankal at its foot: assets/js/mankal.js), 2 the menu printed on a long sheet with the signature dishes
// turning by themselves at its side, and what guests say, 3 cooked over charcoal (four films in one scene) and the reels from Instagram, 4 the two branches, 5 the story,
// 6 franchising, then the foot.
// This script draws what each chapter needs from the same content.js and menu-data.js as the rest of the site (through tpl-core.js, window.MK), moves the visitor calmly
// from one chapter to another, and draws the menu page: every dish with its full words, a search that forgives spelling, and the sections always within reach.
// Nothing here takes an order. No frameworks, no trackers.
(function () {
  'use strict';
  const M = window.MK, { $, $$, esc, t } = M;
  const body = document.body, html = document.documentElement;
  const wide = matchMedia('(min-width: 900px)'), columns = matchMedia('(min-width: 700px)');
  const hasIO = 'IntersectionObserver' in window;
  const JD = () => `<small>${esc(t('jd'))}</small>`;
  const price = (item) => `${M.num(item.price)} ${JD()}`;
  const desc = (item) => M.clean(M.lang === 'ar' ? item.dar : item.den);
  // The portion note the restaurant's own list carries for a few dishes ("Half chicken", "3 pieces").
  const note = (item) => (item.label && item.label[M.lang]) || '';
  // Only Al Mankal's own photos are shown (the set Saif sent on Google Drive). A dish without one is listed in words.
  const own = (item) => { const p = M.photoOf(item); return !!(p && p.own); };
  // A dish's name with its marks (the pepper, the photo): the marks stay on the line of the name's last word.
  const named = (item, more) => { const name = item[M.lang], at = name.lastIndexOf(' ') + 1, marks = M.chilli(item) + (more || ''); return marks ? `${esc(name.slice(0, at))}<span class="nb">${esc(name.slice(at))}${marks}</span>` : esc(name); };
  // The mark of a dish that has its own photo: a press opens it.
  const SEE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 17 5-5 4 4 2.500-2.500L20 17"/><circle cx="15.500" cy="9.500" r="1.200" fill="currentColor"/></svg>';
  const DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  // The call sheet, the sheet that shows a dish's photo large, and the veil that carries a far jump.
  body.insertAdjacentHTML('beforeend', `<div class="sheet" id="call-sheet" role="dialog" aria-modal="true" aria-labelledby="call-title" hidden>${M.callSheetHtml()}</div>
    <div class="sheet" id="dish-sheet" role="dialog" aria-modal="true" aria-labelledby="dish-title" hidden><div class="sheet-back" data-close></div>
      <div class="sheet-panel"><button class="sheet-x" type="button" data-close data-t-aria="close">${M.ICON.close}</button>
        <div class="big-ph" id="dish-ph"></div><h2 id="dish-title"></h2><p class="lb" id="dish-lb"></p><p class="pr price" id="dish-pr"></p><p class="ds" id="dish-ds"></p></div></div>
    <div class="veil" id="veil" aria-hidden="true"></div>`);

  // ---------- which chapter is being read ----------
  let parts = [], links = [], barLinks = [], spyTick = false, tabOn = null, probe = 0, bound = null, boundT = 0;
  function measure() {
    // A chapter begins where its own colour does: a chapter that opens with a melt carries that length as a negative scroll margin (t3.css).
    parts = (M.page === 'home' ? $$('.ch') : $$('.msec').filter((x) => !x.hidden)).map((el) => ({ el, m: Math.max(0, -(parseFloat(getComputedStyle(el).scrollMarginTop) || 0)) }));
    links = $$('#rail li a[href^="#"], #tabs a');
    barLinks = M.page === 'home' ? $$('.bar a[href^="#"]') : [];
    // The line a chapter has to cross to count as the one being read: two fifths of the way down the window; on the menu page, just under the pinned bar.
    probe = innerHeight * .4;
    if (M.page === 'menu' && parts[0]) probe = (parseFloat(getComputedStyle(parts[0].el).scrollMarginTop) || 60) + 44;
  }
  function spy() {
    if (spyTick) return; spyTick = true;
    requestAnimationFrame(() => {
      spyTick = false;
      let cur = parts[0] || null;
      for (let i = 0; i < parts.length; i++) if (parts[i].el.getBoundingClientRect().top + parts[i].m <= probe) cur = parts[i];
      // On the way to a chapter the list marks that chapter at once, and not every one that goes by.
      const at = bound || (cur ? '#' + cur.el.id : '');
      links.concat(barLinks).forEach((a) => { const is = !!at && a.getAttribute('href') === at; if (is !== a.hasAttribute('aria-current')) { if (is) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); } });
      // Phones, the menu page: the row of names slides so the name of the section being read sits in its middle.
      const tab = $('#tabs a[aria-current]');
      if (tab && tab !== tabOn) { tabOn = tab; const row = $('#tabs'); row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: M.reduce ? 'auto' : 'smooth' }); }
    });
  }
  addEventListener('scroll', spy, { passive: true });

  // ---------- going to a chapter ----------
  // A link inside the page used to drag the whole page past the visitor ("it goes all over the places when you scroll": 23 December 2026). Now a chapter that is close is
  // reached by one short glide, and one that is far by a melt: the screen takes that chapter's own colour for a moment and opens again on it. The wheel, the trackpad and
  // the finger are never touched: the page scrolls as the browser scrolls it.
  const veil = $('#veil');
  const jumpTo = (top, how) => { try { scrollTo({ top, behavior: how }); } catch (e) { scrollTo(0, top); } };
  const groundOf = (el) => { const sec = el.closest('.ch, .msec, main') || el; return sec.id === 'charcoal' ? '#1A1410' : sec.id === 'branches' ? '#8A0B20' : '#F5C518'; };
  const free = () => { bound = null; clearTimeout(boundT); };
  let trip = 0;
  function goTo(el, mark) {
    const r = el.getBoundingClientRect(), top = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, Math.round(r.top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0))));
    const far = Math.abs(top - scrollY) > innerHeight * 1.3, me = ++trip;
    if (mark) { bound = mark; spy(); }
    const land = () => { clearTimeout(boundT); boundT = setTimeout(() => { if (me === trip) { free(); spy(); } }, 900); };
    if (M.reduce || !veil) { jumpTo(top, 'instant'); land(); return; }
    if (!far) { jumpTo(top, 'smooth'); land(); return; }
    veil.style.backgroundColor = groundOf(el); veil.classList.add('on');
    setTimeout(() => {
      if (me !== trip) return;
      jumpTo(top, 'instant'); land();
      requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.remove('on')));
    }, 180);
  }
  ['wheel', 'touchstart', 'pointerdown'].forEach((type) => addEventListener(type, () => { if (bound) free(); }, { passive: true }));
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    const id = decodeURIComponent(url.hash.slice(1)), el = id ? document.getElementById(id) : $('.ch, .mhead'); if (!el || a.classList.contains('skip')) return;
    e.preventDefault();
    goTo(el, el.matches('.ch, .msec') ? '#' + el.id : null);
    if (url.hash && url.hash !== location.hash) history.pushState(null, '', url.hash);
    // The keyboard goes on from the chapter that was chosen.
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  });

  // ---------- chapter 2: the menu, printed on one sheet: nine sections, every dish on a dotted line with its price ----------
  // From a small tablet up all nine stand open in two columns. On a phone a section opens at a tap, and the first one stands open.
  let openKeys = null;
  const line = (item) => {
    const tx = `<span>${named(item, own(item) ? `<i class="see" role="img" aria-label="${esc(t('show_photo'))}">${SEE}</i>` : '')}</span><i aria-hidden="true"></i><b class="price">${M.num(item.price)}</b>`;
    return `<li>${own(item) ? `<button class="ln" type="button" data-id="${item.id}">${tx}</button>` : `<span class="ln">${tx}</span>`}</li>`;
  };
  function drawPaper() {
    const box = $('#wall'); if (!box) return;
    if (!openKeys) openKeys = new Set([MENU[0].key]);
    box.innerHTML = MENU.map((c) => {
      const k = esc(c.key), name = esc(c[M.lang]), list = c.items.map(line).join('');
      if (columns.matches) return `<div class="psec" data-key="${k}"><h3>${name}</h3><ul class="pl">${list}</ul></div>`;
      const on = openKeys.has(c.key);
      return `<div class="psec" data-key="${k}"><h3><button type="button" aria-expanded="${on}" aria-controls="p-${k}">${name}<small>${esc(M.count(c.items.length))}</small>${DOWN}</button></h3><ul class="pl" id="p-${k}"${on ? '' : ' hidden'}>${list}</ul></div>`;
    }).join('');
    const n = $('.paper-note', $('#paper')); if (n) n.innerHTML = `<span>${esc(t('mn_note'))}</span><span><i class="see" aria-hidden="true">${SEE}</i>${esc(t('mn_see'))}</span>`;
  }
  function paperEvents() {
    $('#wall').addEventListener('click', (e) => {
      const d = e.target.closest('button.ln'); if (d) { openDish(M.byId[d.dataset.id]); return; }
      const b = e.target.closest('h3 button'); if (!b) return;
      const key = b.closest('.psec').dataset.key, on = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(on)); $('#p-' + key).hidden = !on;
      if (on) openKeys.add(key); else openKeys.delete(key);
      measure(); spy();
    });
    const again = () => { drawPaper(); measure(); spy(); };
    if (columns.addEventListener) columns.addEventListener('change', again);
  }

  // ---------- chapter 2: the signature dishes turn by themselves ----------
  // The line under the chosen plate fills (CSS, t3.css); when it is full the next dish comes. It waits while a mouse is over the dishes, while the keyboard is in them,
  // while they are off the screen or the tab is behind another, and when the button says stop. A dish chosen by hand stays twice as long. With Reduce Motion on nothing
  // turns: the six plates are chosen by hand.
  const CUT = { 23359335: 'chicken-2pc', 34818919: 'shish-tawook', 34818920: 'chicken-kebab', 34818926: 'tikka-sandwich', 23359364: 'puri-bread', 23359396: 'garlic-dip' };
  const cut = (item, small) => `${M.ROOT}assets/img/s/cut-${CUT[item.id]}${small ? '-sm' : ''}.webp`;
  let sigI = 0, sigs = null;
  const sigWords = (item) => { const lb = note(item); return `<h3 class="d sig-n">${named(item)}</h3><p class="price d sig-p">${price(item)}</p><p class="sig-d">${esc([lb, desc(item)].filter(Boolean).join('. '))}</p>`; };
  function plateIn(item, turn) {
    const ph = $('#sig-ph'), old = $$('img', ph), im = new Image(920, 666);
    im.alt = ''; im.decoding = 'async'; im.src = cut(item);
    old.forEach((o) => { if (!turn || M.reduce) { o.remove(); return; } o.className = 'out'; setTimeout(() => o.remove(), 460); });
    if (turn) im.className = 'in';
    ph.appendChild(im);
  }
  function drawSig(turn) {
    const item = M.SIG[sigI]; if (!item) return;
    plateIn(item, turn);
    $('#sig-now').innerHTML = `<div class="sig-now">${sigWords(item)}</div>`;
    $$('#plates .plate').forEach((b, i) => b.setAttribute('aria-pressed', String(i === sigI)));
  }
  function drawPlates() {
    $('#plates').innerHTML = M.SIG.map((it, i) => `<button class="plate" type="button" data-i="${i}" aria-pressed="${i === sigI}" aria-label="${esc(it[M.lang])}"><img src="${cut(it, true)}" alt="" width="232" height="168" loading="lazy" decoding="async"><i aria-hidden="true"><b></b></i></button>`).join('');
  }
  // The words under the plate keep the room the longest of the six needs, so nothing under them moves when another dish comes.
  function sigRoom() {
    const now = $('#sig-now'); if (!now || !now.clientWidth) return;
    const p = document.createElement('div'); p.className = 'sig-now probe'; p.style.width = now.clientWidth + 'px'; p.setAttribute('aria-hidden', 'true');
    now.parentNode.appendChild(p);
    let h = 0; M.SIG.forEach((item) => { p.innerHTML = sigWords(item); h = Math.max(h, p.offsetHeight); });
    p.remove(); now.style.minHeight = h ? h + 'px' : '';
  }
  function sigEvents() {
    sigs = $('#sigs'); const row = $('#plates'), btn = $('#sig-stop'), now = $('#sig-now');
    const show = (i, byHand) => { if (i === sigI) return; sigI = i; sigs.style.setProperty('--sig-ms', byHand ? '10s' : '5s'); if (byHand) now.setAttribute('aria-live', 'polite'); else now.removeAttribute('aria-live'); drawSig(true); };
    row.addEventListener('click', (e) => { const b = e.target.closest('.plate'); if (b) show(+b.dataset.i, true); });
    if (M.reduce || !hasIO) return;
    let hover = false, keys = false;
    const hold = () => sigs.classList.toggle('hold', hover || keys || document.hidden);
    sigs.classList.add('run'); btn.hidden = false;
    row.addEventListener('animationend', (e) => { if (e.animationName === 'sig-run') show((sigI + 1) % M.SIG.length, false); });
    btn.addEventListener('click', () => {
      const run = sigs.classList.toggle('run'); btn.setAttribute('aria-pressed', String(!run));
      btn.dataset.tAria = run ? 'sig_pause' : 'sig_play'; btn.setAttribute('aria-label', t(btn.dataset.tAria));
    });
    sigs.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; hold(); } });
    sigs.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; hold(); } });
    sigs.addEventListener('focusin', (e) => { let ring = true; try { ring = e.target.matches(':focus-visible'); } catch (err) { ring = true; } keys = ring; hold(); });
    sigs.addEventListener('focusout', () => { keys = false; hold(); });
    document.addEventListener('visibilitychange', hold);
    // The next plates are fetched while the first one is being looked at, so a turn never waits for its picture.
    new IntersectionObserver((es) => { const on = es[es.length - 1].isIntersecting; sigs.classList.toggle('seen', on); if (on && !sigs._warm) { sigs._warm = true; M.SIG.forEach((it) => { new Image().src = cut(it); }); } }, { threshold: .4 }).observe($('#sig-ph'));
  }

  // ---------- chapter 3: cooked over charcoal: one scene, four films. Each plays through once and hands over to the next; a press on a word picks its film ----------
  let fireMark = () => {};
  function fireUp() {
    const sec = $('#charcoal'), film = $('#fire-film'); if (!sec || !film) return;
    const vids = $$('video', film), backs = $$('.fire-back i', sec), words = $$('.word', sec), says = $$('#beat-tx > div', sec), coal = $('.coal', sec), lit = $('.lit', coal), tip = $('.tip', coal);
    let beat = 0, seen = false, auto = 0, swapT = 0;
    const want = () => seen && !document.hidden && !M.reduce;
    const load = (v) => { if (!v.src) v.src = M.film(v.dataset.film); };
    function play() {
      const i = beat, v = vids[i]; load(v); if (!v.paused) return;
      const p = v.play(); if (p && p.catch) p.catch(() => M.again(v, () => { if (beat === i && want()) play(); }));
    }
    function mark() {
      const c = coal.getBoundingClientRect(), r = words[beat].getBoundingClientRect(); if (!c.width || !r.width) return;
      if (c.height > c.width) { const y = Math.max(0, Math.min(c.height - 14, r.top + r.height / 2 - c.top - 7)); tip.style.transform = `translateY(${y.toFixed(1)}px)`; lit.style.transform = `scaleY(${((y + 7) / c.height).toFixed(4)})`; }
      else { const x = Math.max(0, Math.min(c.width - 14, r.left + r.width / 2 - c.left - 7)); tip.style.transform = `translateX(${x.toFixed(1)}px)`; lit.style.transform = `scaleX(${((html.dir === 'rtl' ? c.width - x - 7 : x + 7) / c.width).toFixed(4)})`; }
    }
    fireMark = mark;
    function set(i) {
      if (i === beat) { if (want()) play(); return; }
      const prev = vids[beat]; beat = i;
      vids.forEach((v, k) => { v.classList.toggle('on', k === i); v.classList.toggle('was', v === prev); });
      backs.forEach((b, k) => b.classList.toggle('on', k === i));
      words.forEach((b, k) => { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      says.forEach((b, k) => b.classList.toggle('on', k === i));
      try { if (vids[i].currentTime) vids[i].currentTime = 0; } catch (e) {}
      if (want()) play();
      clearTimeout(swapT); swapT = setTimeout(() => vids.forEach((v, k) => { v.classList.remove('was'); if (k !== beat && !v.paused) v.pause(); }), 760);
      if (want()) { const next = vids[(i + 1) % vids.length]; next.preload = 'auto'; load(next); }   // the next film is ready before its turn
      mark();
    }
    words.forEach((b, k) => b.addEventListener('click', () => set(k)));
    vids.forEach((v, k) => {
      v.addEventListener('ended', () => { if (k === beat && want()) set((k + 1) % vids.length); });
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
      $('.reel-play', w).setAttribute('aria-label', `${t('reels_play')}: ${name}`);
      $('.reel-sound', w).setAttribute('aria-label', `${t('reels_sound')}: ${name}`);
    });
  }

  // ---------- chapter 4: the two tours play one at a time: the first to start, or the one of the slip under the mouse ----------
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

  // ---------- chapter 5: the story so far, as dated lines. The middle line is a guest's own memory: the first sentence of a real review (REVIEWS in content.js), word for
  // word and in the language it was written in; its year is the year the guest names. With no such review the line stays hidden. Nothing here is made up. ----------
  function drawStory() {
    const big = $('#year'), then = $('#yr-then');
    if (big) big.innerHTML = [...M.digits(1985)].map((d, i) => `<span><i style="--i:${i}">${d}</i></span>`).join('');
    if (then) then.textContent = M.digits(1985);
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
  // The four digits of the year rise into their places the first time they are seen.
  function yearUp() {
    const el = $('#year'); if (!el || M.reduce || !hasIO) return;
    el.classList.add('wait');
    const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); el.classList.add('up'); el.classList.remove('wait'); }, { threshold: .55 });
    io.observe(el);
  }

  // ---------- the menu page ----------
  let q = '';
  // A dish: its name (and the portion note where the list has one), what is in it in full, its price. With one of Al Mankal's own photos the row is a button that
  // opens the photo large. Without one it is plain words: in a section that has photos the row keeps its shape with the logo; a section with no photos at all is
  // set like a printed menu.
  function dishRow(item, plain) {
    const lb = note(item), d = desc(item);
    // the name and its price share one line, like a printed menu; the description runs under both, at full width
    const tx = `<span class="tx"><span class="hd"><span class="nm"><b class="n">${named(item)}</b>${lb ? ` <span class="lb">${esc(lb)}</span>` : ''}</span><i aria-hidden="true"></i><span class="price d">${price(item)}</span></span>${d ? `<span class="s">${esc(d)}</span>` : ''}</span>`;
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
    const rl = $('#rail-list'); rl.innerHTML = `<li><a href="index.html">${esc(t('nav_home'))}</a></li>` + names.map((a) => `<li>${a}</li>`).join('');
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
  const settle = () => { fitTitle(); sigRoom(); fireMark(); if (M.page === 'menu') tuck(0); measure(); spy(); };
  M.onLang(() => {
    if (M.page === 'home') {
      litTitle(); drawPaper(); drawPlates(); drawSig(false); nameReels(); drawStory();
      // Under a grill film's words: the way to that part of the menu, by the section's own name.
      $$('.film-go').forEach((a) => { const c = MENU.find((x) => x.key === a.dataset.sec); a.hidden = !c; if (c) a.textContent = t('film_on_menu', { s: c[M.lang] }); });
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
    // The opening's film plays, silent, while it is on screen; with Reduce Motion on it rests on its first picture. A phone gets the upright cut and its own first picture.
    const hero = $('.cover-film video');
    if (hero && innerWidth < 700) hero.poster = hero.poster.replace('hero-wide.webp', 'hero-wide-sm.webp');
    M.stripUp($('#reviews'), 'says', 26); M.stripUp($('#reels'), 'films', 30);
    const watch = $('#watch'); if (watch) watch.hidden = false;   // with Reduce Motion on the reels are a plain row that is moved by hand
    const guests = $('#guests'); if (guests && $('#reviews .say')) guests.hidden = false;
    M.applyLang();
    paperEvents(); sigEvents(); fireUp(); toursUp(); yearUp();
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
    document.addEventListener('click', (e) => { if (e.target.closest('#tabs a, #rail-list a[href^="#"]')) jump(); }, true);
    addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) < 6) return; tuck(y > lastY ? 1 : -1); lastY = y; }, { passive: true });
  }
  landOn(); addEventListener('load', landOn);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { settle(); landOn(); });
  settle();
  // The Call buttons ring when they come into view.
  M.ringCalls();
  requestAnimationFrame(() => { body.classList.add('lit'); });
})();

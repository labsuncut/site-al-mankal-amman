// AL MANKAL, template 3: "The sign". Draws the shell (the name on the board, three round buttons that stay, the yellow board of pages,
// the foot, the call sheet) and each board's lists from the same content.js and menu-data.js as the main site. See t3.css for the idea.
// Nothing here takes an order.
(function () {
  'use strict';
  const { $, $$, esc, num, clean, count, t, byId, SIG, photoOf, media, guard, chilli, ICON, reduce, ROOT: R, page } = MK;
  const body = document.body, html = document.documentElement;
  const L = () => MK.lang;
  const digits = (n) => (L() === 'ar' ? MK.arDigits(n) : String(n));
  const price = (item) => `${num(item.price)}<small>${esc(t('jd'))}</small>`;
  const cur = (p) => (p === page ? 'aria-current="page"' : '');
  const home = page === 'home' ? '' : 'index.html';
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  // ---------- the shell ----------
  const brand = `<a class="brand" href="index.html"><img src="${R}assets/img/s/logo-124.webp" alt="" width="124" height="124"><span><b class="d" data-t="brand"></b><small data-t="brand_sub"></small></span></a>`;
  body.insertAdjacentHTML('afterbegin', `
    <a class="skip" href="#main" data-t="skip_main"></a>
    <div class="dock">
      <button class="disc" type="button" data-lang data-t="lang_btn"></button>
      <button class="disc call" type="button" data-call data-t-aria="call">${ICON.phone}<span class="w" data-t="call"></span></button>
      <button class="disc icon" type="button" id="nav-open" aria-haspopup="dialog" data-t-aria="nav_open">${ICON.menu}</button>
    </div>
    <header class="bar${page === 'menu' ? ' solid' : ''}">${brand}</header>`);
  body.insertAdjacentHTML('beforeend', `
    <footer class="p deep foot"><div class="wrap">
      <div class="foot-grid">
        <div>${brand}<p class="socials" data-socials></p></div>
        ${BUSINESS.branches.map((b) => `<div><h2 class="n" data-t="br_${b.key}"></h2><ul><li data-t="br_${b.key}_addr"></li><li><a class="lnk" href="${esc(b.map)}" target="_blank" rel="noopener" data-t="br_dir"></a></li></ul></div>`).join('')}
      </div>
      <div class="foot-bottom"><span>© 2026 Al Mankal Chicken Tikka</span><span data-t="ft_made"></span><span class="pill" data-t="ft_preview"></span><span class="tpl"><span data-t="tpl_of" data-n="3"></span><a href="../templates.html" data-t="tpl_all"></a></span></div>
    </div></footer>
    <div class="sheet nav" id="nav-sheet" role="dialog" aria-modal="true" data-t-aria="sections" hidden>
      <div class="nav-panel">
        <ul>
          <li><a class="d" href="index.html" ${cur('home')} data-t="nav_home"></a></li>
          <li><a class="d" href="menu.html" ${cur('menu')} data-t="nav_menu"></a></li>
          <li><a class="d" href="${home}#story" data-t="nav_story"></a></li>
          <li><a class="d" href="${home}#branches" data-t="nav_branches"></a></li>
          <li><a class="d" href="${home}#franchise" data-t="nav_franchise"></a></li>
        </ul>
        <p class="nav-foot"><span data-t="tpl_of" data-n="3"></span><a href="../templates.html" data-t="tpl_all"></a></p>
        <button class="disc icon" type="button" data-close data-t-aria="close">${ICON.close}</button>
      </div>
    </div>
    <div class="sheet call" id="call-sheet" role="dialog" aria-modal="true" aria-labelledby="call-title" hidden>${MK.callSheetHtml()}</div>`);
  // The board of pages opens from its round button and closes on a choice.
  $('#nav-open').addEventListener('click', () => MK.openSheet($('#nav-sheet'), 'li a'));
  $('#nav-sheet').addEventListener('click', (e) => { if (e.target.closest('a')) MK.closeSheet(); });

  // ---------- the hero ----------
  function renderHero() {
    const h = $('#h-hero'); if (h) h.innerHTML = esc(t('hero_title')).replace(/([0-9\u0660-\u0669]{4})/, '<span class="yr">$1</span>');
    const y = $('#yr-big'); if (y) y.textContent = digits(1985);
  }
  // The restaurant's film, whole, forward, at its own speed, without sound. It plays only while it is on screen.
  const film = $('#hero-film');
  if (film) { const src = MK.film('hero-reel'); MK.playSeen(film, /\.mp4$/.test(src) ? src.replace('hero-reel', 'hero-reel-sm') : src, .3); }

  // ---------- a dish on a shelf ----------
  function cardHtml(item) {
    const d = clean(item['d' + L()]), lbl = item.label && item.label[L()];
    return `<li class="card" data-id="${item.id}">${media(item, '(min-width: 900px) 272px, 66vw')}<b class="n">${esc(item[L()])}${chilli(item)}</b>${lbl ? `<span class="lbl">${esc(lbl)}</span>` : ''}${d ? `<span class="dsc">${esc(d)}</span>` : ''}<span class="pr">${price(item)}</span></li>`;
  }
  const ctl = () => `<div class="ctl" hidden><button type="button" data-dir="-1" aria-label="${esc(t('prev'))}">${ICON.arrow}</button><button type="button" data-dir="1" aria-label="${esc(t('next'))}">${ICON.arrow}</button></div>`;
  // The two arrows show only where a shelf has more than fits.
  function fitCtl() { $$('.ctl').forEach((c) => { const s = $('.shelf', c.closest('section')); c.hidden = !s || s.scrollWidth <= s.clientWidth + 4; }); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.ctl button'); if (!b) return;
    const s = $('.shelf', b.closest('section')); if (!s) return;
    s.scrollBy({ left: +b.dataset.dir * (html.dir === 'rtl' ? -1 : 1) * s.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' });
  });
  let fitT = 0; addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitCtl, 150); });

  // ---------- home ----------
  function renderSig() {
    const el = $('#sig'); if (!el) return;
    el.innerHTML = SIG.map(cardHtml).join(''); guard(el);
    const c = $('.ctl', el.closest('section')); if (c) c.outerHTML = ctl();
  }
  function renderWords() {
    const el = $('#words'); if (!el) return;
    el.innerHTML = MENU.map((c) => `<li><a class="d" href="menu.html#${esc(c.key)}" aria-label="${esc(c[L()] + ', ' + count(c.items.length))}">${esc(c[L()])}<sup aria-hidden="true">${digits(c.items.length)}</sup></a></li>`).join('');
  }
  // The whole table: three words pick which tray of plates is on the board.
  let tray = 0;
  function drawTray() {
    const el = $('#tiles'); if (!el) return;
    el.innerHTML = SUFRA[tray].ids.map((id) => byId[id]).filter(Boolean).map((i) => `<li class="tile">${media(i, '(min-width: 700px) 24vw, 46vw')}<b class="n">${esc(i[L()])}</b><span class="pr">${price(i)}</span></li>`).join('');
    guard(el);
  }
  function renderSufra() {
    const el = $('#pick'); if (!el) return;
    el.innerHTML = SUFRA.map((g, i) => `<button class="d" type="button" aria-pressed="${i === tray}" data-g="${i}">${esc(t('sufra_' + g.key))}</button>`).join('');
    drawTray();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#pick button'); if (!b) return;
    tray = +b.dataset.g; $$('#pick button').forEach((o, k) => o.setAttribute('aria-pressed', k === tray)); drawTray();
  });
  // Cooked over charcoal: four words, one photo. The words take turns until the visitor picks one.
  let fire = 0, fireT = 0, fireAuto = true;
  function renderFire() {
    const w = $('#fire-words'); if (!w) return;
    w.innerHTML = [1, 2, 3, 4].map((n, i) => `<button class="d" type="button" aria-pressed="${i === fire}" data-f="${i}">${esc(t(`film_${n}_w`))}</button>`).join('');
    $('#fire-p').textContent = t(`film_${fire + 1}_p`);
  }
  function goFire(i) {
    fire = (i + 4) % 4;
    $$('#fire-words button').forEach((b, k) => b.setAttribute('aria-pressed', k === fire));
    $$('#fire-ph img').forEach((im, k) => im.classList.toggle('on', k === fire));
    $('#fire-p').textContent = t(`film_${fire + 1}_p`);
  }
  function runFire() {
    const box = $('#fire-ph'), w = $('#fire-words'); if (!box || !w) return;
    const stop = () => { fireAuto = false; clearInterval(fireT); };
    const pick = (e) => { const b = e.target.closest('button'); if (b) { stop(); if (+b.dataset.f !== fire) goFire(+b.dataset.f); } };
    w.addEventListener('click', pick);
    w.addEventListener('mouseover', (e) => { if (fine.matches) pick(e); });
    if (reduce || !('IntersectionObserver' in window)) return;
    let seen = false;
    const tick = () => { clearInterval(fireT); if (fireAuto && seen && !document.hidden) fireT = setInterval(() => goFire(fire + 1), 2600); };
    new IntersectionObserver((es) => { seen = es[0].isIntersecting; tick(); }, { threshold: .35 }).observe(box);
    document.addEventListener('visibilitychange', tick);
  }
  // The reels: nothing plays until the visitor asks. One at a time, without sound until the visitor turns it on.
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function renderReels() {
    const el = $('#reels'); if (!el) return;
    el.innerHTML = REELS.map((r) => `<figure class="reel"><div class="r-box">
      <video playsinline loop muted preload="none" poster="${R}assets/img/s/${r.file}.webp" data-src="${R}assets/video/${r.file}.mp4" aria-label="${esc(r[L()])}"></video>
      <button class="r-play" type="button" aria-label="${esc(t('reels_play') + ': ' + r[L()])}">${ICON.play}</button>
      <button class="r-sound" type="button" hidden aria-label="${esc(t('reels_sound_off'))}">${ICON.mute}</button>
    </div><figcaption><b class="n">${esc(r[L()])}</b><span dir="ltr">${clock(r.sec)}</span></figcaption></figure>`).join('');
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) stopReel(e.target); }), { threshold: .2 }); $$('.reel', el).forEach((f) => io.observe(f)); }
  }
  function stopReel(f) { const v = $('video', f); if (v.paused) return; v.pause(); f.classList.remove('playing'); $('.r-play', f).innerHTML = ICON.play; }
  document.addEventListener('click', (e) => {
    const f = e.target.closest('.reel'); if (!f) return;
    const v = $('video', f);
    if (e.target.closest('.r-sound')) { v.muted = !v.muted; const b = $('.r-sound', f); b.innerHTML = v.muted ? ICON.mute : ICON.sound; b.setAttribute('aria-label', t(v.muted ? 'reels_sound_off' : 'reels_sound_on')); return; }
    if (!e.target.closest('.r-play, video')) return;
    if (!v.paused) { stopReel(f); return; }
    $$('.reel').forEach((o) => { if (o !== f) stopReel(o); });
    if (!v.src) v.src = v.dataset.src;
    const p = v.play(); if (p && p.catch) p.catch(() => {});
    f.classList.add('playing'); $('.r-play', f).innerHTML = ICON.pause; $('.r-sound', f).hidden = false;
  });

  // ---------- the menu page: one shelf for each section ----------
  let spy = null;
  function renderMenu() {
    const el = $('#menu-list'); if (!el) return;
    $('#chips').innerHTML = MENU.map((c) => `<a href="#${esc(c.key)}" data-sec="${esc(c.key)}">${esc(c[L()])}</a>`).join('');
    el.innerHTML = MENU.map((c) => {
      const plain = !c.items.some(photoOf); // the drinks have no photos: a plain list
      const list = plain
        ? `<ul class="plain">${c.items.map((i) => `<li data-id="${i.id}"><b class="n">${esc(i[L()])}</b><span class="pr">${price(i)}</span></li>`).join('')}</ul>`
        : `<ul class="shelf" tabindex="0" aria-labelledby="h-${esc(c.key)}">${c.items.map(cardHtml).join('')}</ul>`;
      return `<section class="msec" id="${esc(c.key)}" aria-labelledby="h-${esc(c.key)}"><div class="head"><h2 class="d" id="h-${esc(c.key)}">${esc(c[L()])}</h2><div class="side"><small>${esc(count(c.items.length))}</small>${plain ? '' : ctl()}</div></div>${list}</section>`;
    }).join('') + `<p class="empty" id="empty" hidden>${esc(t('mn_empty'))}</p>`;
    guard(el); filter();
    if (spy) spy.disconnect();
    if ('IntersectionObserver' in window) {
      spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: '-25% 0px -65% 0px' });
      $$('.msec', el).forEach((s) => spy.observe(s));
    }
  }
  function mark(key) {
    $$('[data-sec]').forEach((a) => { if (a.dataset.sec === key) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const chip = $(`#chips [data-sec="${CSS.escape(key)}"]`), row = $('#chips');
    if (chip && row.scrollWidth > row.clientWidth) row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }
  // Search: by a dish's name or words, in either language.
  function filter() {
    const q = $('#q'); if (!q) return;
    const s = q.value.trim().toLowerCase(); let n = 0;
    $$('.msec').forEach((sec) => {
      let any = false;
      $$('[data-id]', sec).forEach((r) => { const i = byId[r.dataset.id]; const hit = !s || [i.en, i.ar, i.den, i.dar].some((x) => x && String(x).toLowerCase().includes(s)); r.hidden = !hit; if (hit) { any = true; n++; } });
      sec.hidden = !any; const sh = $('.shelf', sec); if (sh) sh.scrollLeft = 0;
    });
    $('#q-count').textContent = count(n);
    $('#empty').hidden = n > 0;
    fitCtl();
  }

  // ---------- start ----------
  MK.onLang(() => { renderHero(); renderSig(); renderWords(); renderSufra(); renderFire(); renderReels(); renderMenu(); fitCtl(); });
  MK.applyLang();
  runFire();
  const q = $('#q'); if (q) q.addEventListener('input', filter);
  // A link to a section of the menu lands on it once the shelves are drawn.
  if (page === 'menu' && location.hash) { const s = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (s) s.scrollIntoView(); }
})();

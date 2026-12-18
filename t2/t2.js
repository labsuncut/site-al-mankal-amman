// AL MANKAL, template 2: "The menu card". Draws the shell (red spine on laptops, top bar and tab bar on phones, footer, sheets)
// and each page's lists from the same content.js and menu-data.js as the main site. See t2.css for the idea. Nothing here takes an order.
(function () {
  'use strict';
  const { $, $$, esc, num, clean, count, t, byId, SIG, photoOf, pic, media, guard, chilli, logoTile, ICON, reduce, ROOT: R, page } = MK;
  const body = document.body;
  const wide = matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine)');
  const cur = (p) => (p === page ? 'aria-current="page"' : '');
  const price = (item) => `${num(item.price)}<small>${esc(t('jd'))}</small>`;

  // ---------- the shell ----------
  const brand = (img) => `<img src="${R}assets/img/s/${img}.webp" alt="" width="124" height="124"><span><b class="d" data-t="brand"></b><small data-t="brand_sub"></small></span>`;
  body.insertAdjacentHTML('afterbegin', `
    <a class="skip" href="#main" data-t="skip_main"></a>
    <header class="top">
      <a class="brand" href="index.html">${brand('logo-124')}</a>
      <button class="lang" type="button" data-lang data-t="lang_btn"></button>
    </header>
    <aside class="spine">
      <a class="s-brand" href="index.html">${brand('logo-380')}</a>
      <nav class="s-nav" aria-label="Site"><ul>
        <li><a href="index.html" ${cur('home')} data-t="nav_home"></a></li>
        <li><a href="menu.html" ${cur('menu')} data-t="nav_menu"></a>${page === 'menu' ? '<ul class="s-sec" id="s-sec"></ul>' : ''}</li>
        <li><a href="branches.html" ${cur('branches')} data-t="nav_branches"></a></li>
        <li><a href="franchise.html" ${cur('franchise')} data-t="nav_franchise"></a></li>
        <li><a href="index.html#story" data-t="nav_story"></a></li>
      </ul></nav>
      <div class="s-call"><span data-t="one_number"></span><a class="d" dir="ltr" href="tel:${BUSINESS.phone}">${BUSINESS.phoneDisplay}</a></div>
      <div class="s-foot"><button class="lang" type="button" data-lang data-t="lang_btn"></button><a class="s-tpl" href="../templates.html" data-t="tpl_all"></a></div>
    </aside>`);
  body.insertAdjacentHTML('beforeend', `
    <footer class="foot"><div class="wrap">
      <div class="foot-grid">
        <div>
          <a class="brand" href="index.html">${brand('logo-124')}</a>
          <p class="ft-tel"><a dir="ltr" href="tel:${BUSINESS.phone}">${BUSINESS.phoneDisplay}</a> <span data-t="ft_one"></span></p>
          <p class="socials" data-socials></p>
        </div>
        ${BUSINESS.branches.map((b) => `<div><h2 class="d" data-t="br_${b.key}"></h2><ul><li data-t="br_${b.key}_addr"></li><li><a href="${esc(b.map)}" target="_blank" rel="noopener" data-t="br_dir"></a></li></ul></div>`).join('')}
      </div>
      <div class="foot-bottom"><span>© 2026 Al Mankal Chicken Tikka</span><span data-t="ft_made"></span><span class="pill" data-t="ft_preview"></span><span class="tpl"><span data-t="tpl_of" data-n="2"></span><a href="../templates.html" data-t="tpl_all"></a></span></div>
    </div></footer>
    <nav class="tabs" aria-label="Quick actions" data-t-aria="bar_aria">
      <a href="index.html" ${cur('home')}>${ICON.home}<span data-t="nav_home"></span></a>
      <a href="menu.html" ${cur('menu')}>${ICON.menu}<span data-t="nav_menu"></span></a>
      <a href="branches.html" ${cur('branches')}>${ICON.pin}<span data-t="nav_branches"></span></a>
      <button class="t-call" type="button" data-call>${ICON.phone}<span data-t="call"></span></button>
    </nav>
    <div class="sheet" id="call-sheet" role="dialog" aria-modal="true" aria-labelledby="call-title" hidden>${MK.callSheetHtml()}</div>
    <div class="sheet" id="dish-sheet" role="dialog" aria-modal="true" aria-labelledby="dish-title" hidden>
      <div class="sheet-back" data-close></div>
      <div class="sheet-panel dish"><div id="dish-ph"></div><h2 id="dish-title"></h2><span class="lbl" id="dish-lbl"></span><p class="dsc" id="dish-dsc"></p><span class="pr" id="dish-pr"></span>
        <button class="sheet-x" type="button" data-close data-t-aria="close">${ICON.close}</button></div>
    </div>`);

  // ---------- a printed list of dishes ----------
  const L = () => MK.lang;
  function rowHtml(item, plain) {
    const d = clean(item['d' + L()]), lbl = item.label && item.label[L()];
    const inner = `${plain ? '' : media(item, '76px')}<span class="tx"><span class="l1"><b class="d">${esc(item[L()])}</b>${chilli(item)}<i class="dots"></i><span class="pr">${price(item)}</span></span>${lbl ? `<span class="lbl">${esc(lbl)}</span>` : ''}${d ? `<span class="dsc">${esc(d)}</span>` : ''}</span>`;
    return plain || !photoOf(item) ? `<li><div class="row" data-id="${item.id}">${inner}</div></li>` : `<li><button class="row" type="button" data-id="${item.id}">${inner}</button></li>`;
  }
  // A list with the photo that follows it. A section without photos (the drinks) is a plain list in two columns.
  function listHtml(items) {
    const plain = !items.some(photoOf);
    return `<div class="lv ${plain ? 'plain' : 'has-viewer'}"><ol class="rows">${items.map((i) => rowHtml(i, plain)).join('')}</ol>${plain ? '' : '<aside class="viewer" aria-hidden="true"><div class="view-ph"></div><p class="view-cap"><b class="d"></b><span></span></p></aside>'}</div>`;
  }
  function show(lv, item) {
    const v = $('.viewer', lv); if (!v || !item) return;
    $$('.row', lv).forEach((r) => r.classList.toggle('on', +r.dataset.id === item.id));
    $('.view-ph', v).innerHTML = media(item, '(min-width: 1000px) 30vw, 1px'); guard(v);
    $('.view-cap b', v).textContent = item[L()];
    $('.view-cap span', v).innerHTML = price(item);
  }
  // Every list opens on its first dish that has a photo.
  const prime = (root) => $$('.lv.has-viewer', root).forEach((lv) => { const first = $$('.row', lv).map((r) => byId[r.dataset.id]).find(photoOf); show(lv, first); });
  const follow = (e) => { if (!wide.matches) return; const r = e.target.closest && e.target.closest('.lv.has-viewer .row'); if (r && !r.classList.contains('on')) show(r.closest('.lv'), byId[r.dataset.id]); };
  document.addEventListener('mouseover', follow); document.addEventListener('focusin', follow);
  // On a phone a tap on a dish opens its photo, name, words and price.
  document.addEventListener('click', (e) => {
    const r = e.target.closest('button.row'); if (!r || wide.matches) return;
    const item = byId[r.dataset.id], lbl = item.label && item.label[L()];
    $('#dish-ph').innerHTML = media(item, '(min-width: 700px) 440px, 92vw'); guard($('#dish-ph'));
    $('#dish-title').textContent = item[L()];
    $('#dish-lbl').textContent = lbl || ''; $('#dish-dsc').textContent = clean(item['d' + L()]);
    $('#dish-pr').innerHTML = price(item);
    MK.openSheet($('#dish-sheet'), '.sheet-x');
  });

  // ---------- home ----------
  const COVER = [23503084, 34818924, 23506593, 34818917]; // four of the big meals that have a photo of their own
  let slide = 0, slideT = 0;
  function renderCover() {
    const box = $('#slides'); if (!box) return;
    if (box.children.length < COVER.length) { box.insertAdjacentHTML('beforeend', COVER.slice(1).map((id) => media(byId[id], '(min-width: 1000px) 40vw, 92vw')).join('')); guard(box); }
    $('#ticks').innerHTML = COVER.map((id, i) => `<button type="button" aria-pressed="${i === slide}" aria-label="${esc(byId[id][L()])}" data-slide="${i}"></button>`).join('');
    goSlide(slide);
  }
  function goSlide(i) {
    slide = (i + COVER.length) % COVER.length; const item = byId[COVER[slide]];
    $$('#slides .ph').forEach((p, k) => p.classList.toggle('on', k === slide));
    $$('#ticks button').forEach((b, k) => b.setAttribute('aria-pressed', k === slide));
    $('#cap-n').textContent = item[L()]; $('#cap-p').innerHTML = price(item);
  }
  function runSlides() {
    const box = $('#slides'); if (!box || reduce) return;
    let seen = true;
    const tick = () => { clearInterval(slideT); if (seen && !document.hidden) slideT = setInterval(() => goSlide(slide + 1), 3400); };
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[0].isIntersecting; tick(); }, { threshold: .3 }).observe(box);
    document.addEventListener('visibilitychange', tick);
    $('#ticks').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { goSlide(+b.dataset.slide); tick(); } });
    tick();
  }
  function renderIndex() {
    const el = $('#index'); if (!el) return;
    const used = new Set(COVER.map((id) => (photoOf(byId[id]) || {}).own)); // a photo already on the cover is not shown again here
    el.innerHTML = MENU.map((c) => {
      const it = c.items.find((i) => { const p = photoOf(i); return p && p.own && !used.has(p.own); });
      if (it) used.add(photoOf(it).own);
      return `<li><a href="menu.html#${esc(c.key)}">${it ? `<span class="ph">${pic(photoOf(it).own, '(min-width: 1000px) 20vw, (min-width: 700px) 30vw, 76px')}</span>` : logoTile()}<b class="d">${esc(c[L()])}</b><small>${esc(count(c.items.length))}</small></a></li>`;
    }).join('');
  }
  function renderSig() { const el = $('#sig'); if (!el) return; el.innerHTML = listHtml(SIG); guard(el); prime(el); }
  function renderSufra() {
    const el = $('#sufra-b'); if (!el) return;
    el.innerHTML = SUFRA.map((g) => `<section><h3 class="d">${esc(t('sufra_' + g.key))}</h3><ul class="plates">${g.ids.map((id) => byId[id]).filter(Boolean).map((i) => `<li class="plate">${media(i, '104px')}<b>${esc(i[L()])}</b><span class="pr">${price(i)}</span></li>`).join('')}</ul></section>`).join('');
    guard(el);
  }
  // The reels: nothing plays until the visitor asks. One at a time, without sound until the visitor turns it on.
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function renderReels() {
    const el = $('#reels'); if (!el) return;
    el.innerHTML = REELS.map((r) => `<figure class="reel"><div class="r-box">
      <video playsinline loop muted preload="none" poster="${R}assets/img/s/${r.file}.webp" data-src="${R}assets/video/${r.file}.mp4" aria-label="${esc(r[L()])}"></video>
      <button class="r-play" type="button" aria-label="${esc(t('reels_play') + ': ' + r[L()])}">${ICON.play}</button>
      <button class="r-sound" type="button" hidden aria-label="${esc(t('reels_sound_off'))}">${ICON.mute}</button>
    </div><figcaption><b>${esc(r[L()])}</b><span dir="ltr">${clock(r.sec)}</span></figcaption></figure>`).join('');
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

  // ---------- the menu page ----------
  let spy = null;
  function renderMenu() {
    const el = $('#menu-list'); if (!el) return;
    const link = (c) => `<a href="#${esc(c.key)}" data-sec="${esc(c.key)}">${esc(c[L()])}</a>`;
    $('#chips').innerHTML = MENU.map(link).join('');
    const ss = $('#s-sec'); if (ss) ss.innerHTML = MENU.map((c) => `<li>${link(c)}</li>`).join('');
    el.innerHTML = MENU.map((c) => `<section class="msec" id="${esc(c.key)}" aria-labelledby="h-${esc(c.key)}"><header><h2 class="d" id="h-${esc(c.key)}">${esc(c[L()])}</h2><small>${esc(count(c.items.length))}</small></header>${listHtml(c.items)}</section>`).join('') + `<p class="empty" id="empty" hidden>${esc(t('mn_empty'))}</p>`;
    guard(el); prime(el); filter();
    if (spy) spy.disconnect();
    if ('IntersectionObserver' in window) {
      spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: '-25% 0px -65% 0px' });
      $$('.msec', el).forEach((s) => spy.observe(s));
    }
  }
  function mark(key) {
    $$('[data-sec]').forEach((a) => { if (a.dataset.sec === key) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const side = $(`#s-sec [data-sec="${CSS.escape(key)}"]`); const nav = side && side.closest('.s-nav');
    if (nav && nav.scrollHeight > nav.clientHeight) nav.scrollTo({ top: side.offsetTop - nav.clientHeight / 2, behavior: reduce ? 'auto' : 'smooth' });
    const chip = $(`#chips [data-sec="${CSS.escape(key)}"]`); const row = $('#chips');
    if (chip && row.scrollWidth > row.clientWidth) row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }
  // Search: by a dish's name or words, in either language.
  function filter() {
    const q = $('#q'); if (!q) return;
    const s = q.value.trim().toLowerCase(); let n = 0;
    $$('.msec').forEach((sec) => {
      let any = false;
      $$('.row', sec).forEach((r) => { const i = byId[r.dataset.id]; const hit = !s || [i.en, i.ar, i.den, i.dar].some((x) => x && String(x).toLowerCase().includes(s)); r.parentElement.hidden = !hit; if (hit) { any = true; n++; } });
      sec.hidden = !any;
    });
    $('#q-count').textContent = count(n);
    $('#empty').hidden = n > 0;
  }

  // ---------- start ----------
  MK.onLang(() => { renderCover(); renderIndex(); renderSig(); renderSufra(); renderReels(); renderMenu(); });
  MK.applyLang();
  runSlides();
  const q = $('#q'); if (q) q.addEventListener('input', filter);
  // A link to a section of the menu lands on it once the list is drawn.
  if (page === 'menu' && location.hash) { const s = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (s) s.scrollIntoView(); }
})();

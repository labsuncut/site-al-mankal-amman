// AL MANKAL: a strip that moves by itself. On the home page it carries the reels from Instagram (kind 'films') and what guests say (kind 'says'); two more kinds, the whole feed with
// its photos ('feed') and the photos and films of the two branches ('inside'), are ready but stand on no page today.
// The row drifts sideways without an end (a tile that leaves one edge comes back at the other), stops under a mouse and under keyboard focus, and a finger or a mouse can drag it
// and let it glide. A reel in the row plays without sound while most of it is on screen; its speaker button turns the sound on and holds the strip still while it plays.
// A press on a reel of the home page opens that same reel on Instagram (Basha Kishtaini, 26 December 2026: "when u press on the reel it takes u to that"): the link lies over the
// film and its name, the two small controls (play, sound) stand above it, and the button beside the title stops the row and its film together.
// "Inside Al Mankal" is one joined band: its pictures touch each other, and each one grows a little as it crosses the middle of the window and settles back as it leaves.
// Two of its pictures are films: Al Mankal's own walks through its branches, without sound.
// With Reduce Motion on nothing is mounted: the row stays a plain strip that scrolls sideways, and a reel plays when it is tapped.
// No frameworks, no trackers. Reads FEED, REELS and INSIDE from content.js (loaded before this file). Exposes window.Strip = { fill, mount, reels, says }.
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const saver = !!(navigator.connection && navigator.connection.saveData);
  const all = [];
  let on = false, last = 0;

  // A reel the phone would not start by itself asks again at the visitor's next touch (polish.js sends "filmwake"), if it is still on screen and has never played.
  const waits = new WeakSet();
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > r.width * .4 && r.left < innerWidth - r.width * .4; };
  const playV = (v) => {
    if (!v.src && v.dataset.src) v.src = v.dataset.src;
    const p = v.play(); if (!p || !p.catch) return;
    p.catch(() => {
      if (waits.has(v)) return; waits.add(v);
      document.addEventListener('filmwake', () => { waits.delete(v); if (v.paused && !v.played.length && inView(v) && !document.hidden) playV(v); }, { once: true });
    });
  };
  function setSound(fig, yes) {
    const v = fig.querySelector('video'), b = fig.querySelector('.reel-sound');
    fig.classList.toggle('sound', yes); if (v) v.muted = !yes; if (b) b.setAttribute('aria-pressed', String(yes));
  }

  // Lays the row out again: how wide one round of tiles is, and where each tile sits in it.
  function measure(s) {
    const row = s.row;
    Array.from(row.querySelectorAll('[data-copy]')).forEach((n) => n.remove());
    const own = Array.from(row.children);
    own.forEach((n) => { n.style.transform = ''; });
    row.style.transform = '';
    s.view = s.el.clientWidth; s.tiles = []; s.W = 0;
    if (own.length < 2) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0, first = own[0].offsetLeft, end = own[own.length - 1];
    const setW = end.offsetLeft + end.offsetWidth + gap - first;
    let widest = 0; own.forEach((n) => { widest = Math.max(widest, n.offsetWidth); });
    if (!(setW > 0)) return;
    // The row has to be longer than the window plus one tile, so that no tile is ever needed in two places at once. A short row is repeated; the copies are hidden from screen readers and from the Tab key.
    const copies = Math.max(0, Math.ceil((s.view + widest + gap) / setW) - 1);
    for (let c = 0; c < copies; c++) own.forEach((n) => {
      const k = n.cloneNode(true); k.setAttribute('data-copy', ''); k.setAttribute('aria-hidden', 'true');
      if (k.matches('a, button')) k.tabIndex = -1;
      Array.from(k.querySelectorAll('a, button')).forEach((x) => { x.tabIndex = -1; });
      row.appendChild(k);
    });
    s.tiles = Array.from(row.children).map((n) => ({ n, fig: n.matches('.tile') ? n : n.querySelector('.tile.reel') || n, o: n.offsetLeft - first, w: n.offsetWidth, sh: 0, vid: n.querySelector('video'), seen: false, img: s.zoom ? n.querySelector('img, video') : null, z: 1 }));
    s.W = setW * (copies + 1);
  }

  function place(s) {
    s.row.style.transform = 'translate3d(' + (-s.x).toFixed(2) + 'px,0,0)';
    for (let i = 0; i < s.tiles.length; i++) {
      const t = s.tiles[i], sh = t.o + t.w - s.x < -2 ? s.W : 0;
      if (sh !== t.sh) { t.sh = sh; t.n.style.transform = sh ? 'translate3d(' + sh + 'px,0,0)' : ''; }
      if (t.img) {
        // The band: how near the photo's middle is to the window's middle (1 at the middle, 0 once it has left), eased, sets its size. The photo grows inside its own frame.
        const k = 1 - Math.min(1, Math.abs(t.o + sh - s.x + t.w / 2 - s.view / 2) / (s.view / 2 + t.w / 2)), z = 1 + s.zoom * k * k * (3 - 2 * k);
        if (Math.abs(z - t.z) > .0012) { t.z = z; t.img.style.transform = 'scale(' + z.toFixed(4) + ')'; }
      }
      if (!t.vid || s.solo) continue;
      const l = t.o + sh - s.x, vis = (Math.min(s.view, l + t.w) - Math.max(0, l)) / t.w;
      if (vis > .62 && !t.seen) { t.seen = true; if (!saver) { t.vid.muted = !t.fig.classList.contains('sound'); playV(t.vid); } }
      else if (vis < .12 && t.seen) { t.seen = false; t.vid.pause(); if (t.fig.classList.contains('sound')) { setSound(t.fig, false); s.hold = false; } }
    }
    if (s.solo) one(s);
  }
  // A strip with data-solo (the reels of the chosen site) plays one film at a time: the one nearest the middle of the window, or the one a visitor pressed while it is in
  // view. A film a visitor stopped stays still until another has had its turn. The rest wait on their first picture.
  function one(s) {
    if (!s.seen) return;   // a strip that is off the screen neither plays nor fetches a film
    let best = null, far = Infinity;
    for (let i = 0; i < s.tiles.length; i++) {
      const t = s.tiles[i]; if (!t.vid) continue;
      const l = t.o + t.sh - s.x, vis = (Math.min(s.view, l + t.w) - Math.max(0, l)) / t.w;
      if (t === s.goal) continue;   // on its way to the middle
      if (t === s.pick && vis < .35) s.pick = null;
      if (t === s.cur && vis < .35) { s.cur = null; t.vid.pause(); if (t.fig.classList.contains('sound')) { setSound(t.fig, false); s.hold = false; } }
      if (vis < .85) continue;
      const d = Math.abs(l + t.w / 2 - s.view / 2) - (t === s.cur ? t.w * .3 : 0);   // the film that is playing keeps its place a little longer
      if (d < far) { far = d; best = t; }
    }
    const want = s.pick || (s.paused ? null : s.cur && s.cur.fig.classList.contains('sound') ? s.cur : best);
    if (!want || want === s.cur) return;
    if (s.cur) s.cur.vid.pause();
    s.cur = want; if (s.rest && s.rest !== want) s.rest = null;
    if (!saver || want === s.pick) { want.vid.muted = !want.fig.classList.contains('sound'); if (s.rest !== want) playV(want.vid); }
  }

  function frame(now) {
    if (!on) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    let live = 0;
    for (let n = 0; n < all.length; n++) {
      const s = all[n]; if (!s.seen || !s.W) continue; live++;
      const want = s.paused || s.hover || s.focus || s.hold || s.drag || s.down ? 0 : s.speed * s.way;   // it also waits under a finger, so a press lands where it was meant
      s.auto += (want - s.auto) * Math.min(1, dt * (want === 0 ? 9 : 3)); if (want === 0 && Math.abs(s.auto) < .5) s.auto = 0;   // it stops quickly and starts gently
      if (!s.drag) { s.x += (s.auto + s.v) * dt; s.v *= Math.exp(-dt * 3.2); if (Math.abs(s.v) < 3) s.v = 0; }
      // A film started at the edge of the window comes to the middle first (chose), the short way round.
      if (s.goal) { let far = s.goal.o + s.goal.sh - s.x + s.goal.w / 2 - s.view / 2; if (far > s.W / 2) far -= s.W; s.x += far * Math.min(1, dt * 6.5); if (Math.abs(far) < 1) s.goal = null; }
      s.x = ((s.x % s.W) + s.W) % s.W;
      place(s);
    }
    if (!live || document.hidden) { on = false; return; }
    requestAnimationFrame(frame);
  }
  function go() { if (on || document.hidden) return; on = true; last = 0; requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { go(); return; }
    all.forEach((s) => { s.cur = null; s.tiles.forEach((t) => { if (t.vid && (t.seen || s.solo)) { t.seen = false; t.vid.pause(); } }); });
  });

  // Makes el (.strip with one .strip-row of .tile children) move. opt: speed in px a second, way 1 (toward the left) or -1.
  function mount(el, opt) {
    opt = opt || {};
    const row = el.querySelector('.strip-row');
    if (!row || reduce || el._strip) return el._strip || null;
    const s = { el, row, tiles: [], W: 0, view: 0, x: 0, v: 0, auto: 0, speed: opt.speed || 32, way: opt.way === -1 ? -1 : 1, zoom: el.classList.contains('joined') ? .09 : 0, solo: el.hasAttribute('data-solo'), cur: null, pick: null, rest: null, goal: null, paused: false, hover: false, focus: false, hold: false, seen: !hasIO, down: null, drag: false, moved: false, vel: 0, lx: 0, lt: 0 };
    // The button beside the title: the row stops, and the film that was playing in it rests with it.
    s.stop = (yes) => { s.paused = yes; if (yes) { s.v = 0; s.goal = null; } if (yes && s.solo) { if (s.cur) { s.cur.vid.pause(); setSound(s.cur.fig, false); } s.cur = s.pick = s.rest = null; s.hold = false; } };
    el.classList.add('on');
    measure(s);
    if (!s.W) { el.classList.remove('on'); return null; }
    s.x = s.tiles[0].w * .3;
    el._strip = s;
    el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; s.down = { x: e.clientX, id: e.pointerId }; s.goal = null; s.v = 0; s.vel = 0; s.moved = false; });
    el.addEventListener('pointermove', (e) => {
      if (!s.down || e.pointerId !== s.down.id) return;
      if (!s.drag) {
        if (Math.abs(e.clientX - s.down.x) < 6) return;
        s.drag = true; s.moved = true; el.classList.add('drag'); s.lx = e.clientX; s.lt = e.timeStamp;
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
        return;
      }
      const step = e.clientX - s.lx, ms = Math.max(1, e.timeStamp - s.lt);
      s.x -= step; s.vel = s.vel * .55 + (-step / ms * 1000) * .45; s.lx = e.clientX; s.lt = e.timeStamp;
    });
    const up = (e) => {
      if (!s.down || e.pointerId !== s.down.id) return;
      if (s.drag) { s.v = e.type === 'pointerup' && e.timeStamp - s.lt < 90 ? Math.max(-2600, Math.min(2600, s.vel)) : 0; el.classList.remove('drag'); }
      s.down = null; s.drag = false;
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);   // also where the finger or the mouse has left the row by then
    // A drag is not a tap: the click that ends it opens nothing.
    el.addEventListener('click', (e) => { if (s.moved) { s.moved = false; e.preventDefault(); e.stopPropagation(); } }, true);
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') s.hover = true; });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') s.hover = false; });
    // Keyboard: the strip stops while the focus ring is in it, the tile with the ring is brought into view, and on the strip itself the arrows move it.
    el.addEventListener('focusin', (e) => {
      let ring = false; try { ring = e.target.matches(':focus-visible'); } catch (err) { ring = true; }
      if (!ring) return;
      s.focus = true;
      const t = s.tiles.find((k) => k.n === e.target || k.n.contains(e.target));
      if (t && e.target !== el) { const l = t.o + t.sh - s.x; if (l < 12 || l + t.w > s.view - 12) { s.x = (((t.o - (s.view - t.w) / 2) % s.W) + s.W) % s.W; s.v = 0; place(s); } }
    });
    el.addEventListener('focusout', () => { s.focus = false; });
    el.addEventListener('keydown', (e) => { if (e.target !== el || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; e.preventDefault(); s.v += (e.key === 'ArrowRight' ? 1 : -1) * 900; });
    // The browser may scroll the box to show a focused tile: the strip is moved by its transform only.
    el.addEventListener('scroll', () => { if (el.scrollLeft) el.scrollLeft = 0; });
    if (hasIO) new IntersectionObserver((es) => es.forEach((e) => {
      s.seen = e.isIntersecting;
      if (s.seen) go(); else { s.cur = null; s.tiles.forEach((t) => { if (t.vid && (t.seen || s.solo)) { t.seen = false; t.vid.pause(); if (s.solo && t.fig.classList.contains('sound')) { setSound(t.fig, false); s.hold = false; } } }); }
    }), { rootMargin: '80px 0px' }).observe(el);
    let rT = 0, vw = innerWidth;
    addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (innerWidth === vw) return; vw = innerWidth; const at = s.W ? s.x / s.W : 0; measure(s); s.x = at * s.W; if (s.W) place(s); }, 200); });
    all.push(s); place(s); go();
    return s;
  }

  // The buttons on a reel tile, with or without the moving strip: the speaker turns that reel's sound on or off (one reel at a time), a tap on the picture plays or stops it.
  function reels(el) {
    el.addEventListener('playing', (e) => { const f = e.target.closest && e.target.closest('.tile.reel'); if (f) f.classList.add('playing'); }, true);
    el.addEventListener('pause', (e) => { const f = e.target.closest && e.target.closest('.tile.reel'); if (f) f.classList.remove('playing'); }, true);
    el.addEventListener('click', (e) => {
      const fig = e.target.closest('.tile.reel'); if (!fig) return;
      const v = fig.querySelector('video'); if (!v) return;
      if (e.target.closest('.reel-sound')) {
        const yes = !fig.classList.contains('sound');
        Array.from(el.querySelectorAll('.tile.reel.sound')).forEach((f) => { if (f !== fig) setSound(f, false); });
        setSound(fig, yes);
        chose(el, fig, yes || !v.paused);
        if (yes && v.paused) playV(v);
        if (el._strip) el._strip.hold = yes;
        return;
      }
      if (e.target.closest('.reel-play')) { const run = v.paused; chose(el, fig, run); if (run) playV(v); else v.pause(); }
    });
  }
  // In a strip that plays one film at a time a press chooses the film, or lets the chosen one rest.
  function chose(el, fig, run) {
    const s = el._strip; if (!s || !s.solo) return;
    const t = s.tiles.find((k) => k.fig === fig); if (!t) return;
    if (run) { if (s.cur && s.cur !== t) { s.cur.vid.pause(); setSound(s.cur.fig, s.cur.fig === fig); } s.pick = s.cur = t; s.rest = null; const l = t.o + t.sh - s.x; if (l < 0 || l + t.w > s.view) { s.goal = t; s.v = 0; } } else { s.rest = s.cur = t; s.pick = null; }
  }

  // Draws a strip's tiles from content.js. kind 'feed': FEED (posts and reels); kind 'films': WATCH (reels alone); kind 'inside': INSIDE (the restaurant's photos). t is the page's own function for words.
  // Each label also carries data-t-aria, so a page that changes language can set it again.
  const BASE = ((document.currentScript && document.currentScript.src) || '').replace(/js\/strip\.js.*$/, '') || 'assets/';
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SPEAKER = '<svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/></svg><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>';
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const GRAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.9"/><circle cx="17.2" cy="6.8" r=".7" fill="currentColor"/></svg>';
  function fill(el, kind, t) {
    const row = el.querySelector('.strip-row'); if (!row) return;
    const label = (k) => `aria-label="${esc(t(k))}" data-t-aria="${k}"`;
    if (kind === 'feed' && typeof FEED !== 'undefined') {
      row.innerHTML = FEED.map((f) => {
        if (f.reel) {
          return `<figure class="tile reel" style="background-image:url('${BASE}img/s/${f.reel}.webp')"><video playsinline muted loop preload="none" poster="${BASE}img/s/${f.reel}.webp" data-src="${BASE}video/${f.reel}.mp4" ${label('feed_reel')}></video>`
            + `<button class="reel-play" type="button" tabindex="-1" ${label('reels_play')}>${PLAY}</button><button class="reel-sound" type="button" aria-pressed="false" ${label('reels_sound')}>${SPEAKER}</button></figure>`;
        }
        const b = `${BASE}img/feed/${f.img}`;
        return `<a class="tile post" href="https://www.instagram.com/p/${esc(f.code)}/" target="_blank" rel="noopener" draggable="false" ${label('feed_post')}><img src="${b}-400.webp" srcset="${b}-400.webp 400w, ${b}-720.webp 720w" sizes="(min-width: 1400px) 336px, (min-width: 834px) 24vw, 200px" alt="" width="720" height="900" loading="lazy" decoding="async" draggable="false"></a>`;
      }).join('');
      reels(el);
    } else if (kind === 'films' && typeof WATCH !== 'undefined' && typeof REELS !== 'undefined') {
      // The chosen site: the restaurant's reels alone (WATCH in content.js), each with its name under it and the link to the reel itself over both, in the page's language
      // (main.js writes the words).
      row.innerHTML = WATCH.map((f) => REELS.find((r) => r.file === f)).filter(Boolean).map((r) => `<div class="rl" data-reel="${esc(r.file)}"><figure class="tile reel" style="background-image:url('${BASE}img/s/${r.file}.webp')"><video playsinline muted loop preload="none" poster="${BASE}img/s/${r.file}.webp" data-src="${BASE}video/${r.file}.mp4" width="540" height="960"></video>`
        + `<i class="reel-mark" aria-hidden="true">${GRAM}</i><button class="reel-play" type="button">${PLAY}</button><button class="reel-sound" type="button" aria-pressed="false">${SPEAKER}</button></figure><p></p>`
        + `${r.code ? `<a class="reel-open" href="https://www.instagram.com/reel/${esc(r.code)}/" target="_blank" rel="noopener" draggable="false"></a>` : ''}</div>`).join('');
      reels(el);
      // One at a time, also where the strip does not move (Reduce Motion): starting a film stops the others.
      el.addEventListener('play', (e) => Array.from(el.querySelectorAll('video')).forEach((v) => { if (v !== e.target && !v.paused) v.pause(); }), true);
    } else if (kind === 'inside' && typeof INSIDE !== 'undefined') {
      el.classList.add('joined');
      // A page that already shows the two tours (each on its branch's card: .place-tour) keeps them out of the band, so no film is on one page twice.
      const list = document.querySelector('.place-tour') ? INSIDE.filter((f) => !f.film) : INSIDE;
      row.innerHTML = list.map((f) => {
        // A walk through a branch (the restaurant's own film, played here without sound): it plays while most of it is on screen, and a tap stops or starts it.
        if (f.film) {
          return `<figure class="tile reel" style="background-image:url('${BASE}img/s/${f.film}.webp')"><video playsinline muted loop preload="none" poster="${BASE}img/s/${f.film}.webp" data-src="${BASE}video/${f.film}.mp4" ${label(f.say || 'inside_film')}></video>`
            + `<button class="reel-play" type="button" tabindex="-1" ${label('reels_play')}>${PLAY}</button></figure>`;
        }
        const b = `${BASE}img/s/${f.img}`, sizes = '(min-width: 900px) 440px, 330px';
        return `<figure class="tile pic" style="--ar:${(f.w / f.h).toFixed(3)}"><picture><source type="image/avif" srcset="${b}-480.avif 480w, ${b}-960.avif 960w" sizes="${sizes}"><source type="image/webp" srcset="${b}-480.webp 480w, ${b}-960.webp 960w" sizes="${sizes}"><img src="${b}-480.webp" alt="" width="${f.w}" height="${f.h}" loading="lazy" decoding="async" draggable="false"></picture></figure>`;
      }).join('');
      reels(el);
    }
  }

  // Draws the guests' reviews (REVIEWS in content.js) as slips of paper: the stars, the review word for word in the language it was written in, the guest's first name
  // and where the review stands. A review marked more: true ends with three dots: the guest wrote more than the slip holds. Returns how many it drew; with none, the
  // page leaves the part hidden.
  const STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.85 5.9 6.45.9-4.7 4.55 1.15 6.45L12 17.55 6.25 20.6l1.15-6.45L2.7 9.6l6.45-.9z"/></svg>';
  function says(el, t) {
    const row = el.querySelector('.strip-row'), list = typeof REVIEWS !== 'undefined' && Array.isArray(REVIEWS) ? REVIEWS.filter((r) => r && r.text && r.name) : [];
    if (!row || !list.length) return 0;
    row.innerHTML = list.map((r, i) => {
      const n = Math.max(1, Math.min(5, Math.round(+r.stars || 5))), ar = r.lang === 'ar', br = r.branch === 'gardens' || r.branch === 'sweifieh' ? r.branch : '';
      return `<figure class="say" style="--tilt:${[-1.1, .8, -.5, 1.2, -.9, .6][i % 6]}deg"><div class="slip"><p class="say-stars" role="img" aria-label="${esc(t('stars' + n))}" data-t-aria="stars${n}">${STAR.repeat(n)}</p>`
        + `<blockquote lang="${ar ? 'ar' : 'en'}" dir="${ar ? 'rtl' : 'ltr'}"><p>${esc(r.text)}${r.more ? '\u00A0\u2026' : ''}</p></blockquote>`
        + `<figcaption><b dir="auto">${esc(r.name)}</b><span>${r.source ? `<i dir="ltr">${esc(r.source)}</i>` : ''}${br ? `<i data-t="br_${br}">${esc(t('br_' + br))}</i>` : ''}</span></figcaption></div></figure>`;
    }).join('');
    return list.length;
  }

  window.Strip = { mount, reels, fill, says, moves: !reduce };
})();

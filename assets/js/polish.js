// AL MANKAL, the small details all three templates share. Each one answers something the visitor does or waits for:
//   1. The highlight glides: one shape sits behind the chosen tab or the chosen signature plate, and slides to the next one. It does not jump.
//   2. Pictures sweep in: a frame whose picture is still on its way carries a light sweep, and the picture fades in when it lands. Only while it is really loading.
//   3. The year counts up into view, once (templates 2 and 3; template 1 does its own in site.js).
//   4. A section's title rises once as it scrolls into view (templates 2 and 3; template 1 marks its own with .ap).
//   5. Call stays within reach on a laptop (template 1's top bar): it shows whenever no other Call button or number is on screen.
//   6. Films wake: a film the phone would not start by itself starts at the visitor's first touch.
// Only transform and opacity move. With Reduce Motion on nothing travels: the highlight is simply where it belongs, pictures appear, the year is the year.
// Without this script every page works and looks as it did: the chosen tab carries its own ground. The styles are in assets/css/polish.css.
// No frameworks, no trackers. Nothing here takes an order.
(function () {
  'use strict';
  const d = document, html = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const $ = (s, r) => (r || d).querySelector(s);
  const $$ = (s, r) => Array.from((r || d).querySelectorAll(s));

  // ---------- 1. the highlight glides ----------
  // A row marks its chosen item itself (aria-selected, aria-current, aria-pressed or .on); this only follows. The shape is drawn once per row and moved with transform:
  //   pill: two round ends and a middle that stretches between them, so the ends stay round while the width changes (three pieces, transform only);
  //   line: a short bar under a name;  box and ring: a shape the size of the item (its size is set at once, only its place travels).
  const ON = '[aria-selected="true"], [aria-current="true"], [aria-current="page"], [aria-pressed="true"], .on';
  // A row can ask the shape to visit another item for a moment (the link under the mouse, the link just pressed): .glide-to wins over the chosen item.
  function glide(row, itemSel, kind, pad) {
    if (!row || row._glide) return;
    const g = d.createElement('i'); g.className = 'glider g-' + kind; g.setAttribute('aria-hidden', 'true');
    if (kind === 'pill') g.innerHTML = '<b></b><b></b><b></b>';
    row._glide = g; row.classList.add('gl');
    let lastEl = null, lastKey = '', lastDir = '', due = false;
    function place() {
      due = false;
      if (g.parentNode !== row) { row.appendChild(g); lastEl = null; }
      const items = $$(itemSel, row).filter((x) => x.offsetParent !== null), el = items.find((x) => x.classList.contains('glide-to')) || items.find((x) => x.matches(ON));
      if (!el) { g.classList.remove('is'); lastEl = null; lastKey = ''; return; }
      const x = el.offsetLeft, y = el.offsetTop, w = el.offsetWidth, h = el.offsetHeight, key = [x, y, w, h].join(' ');
      if (el === lastEl && key === lastKey) return;
      // A journey is a change from one item to another. The first placement, a row drawn again (a change of language) and a change of size are not: the shape is simply there.
      const travel = !reduce && lastEl && lastEl !== el && lastEl.isConnected && lastDir === html.dir;
      if (!travel) g.classList.add('snap');
      if (kind === 'pill') {
        g.style.top = y + 'px'; g.style.height = h + 'px'; g.style.setProperty('--h', h + 'px');
        const b = g.children;
        b[0].style.transform = `translateX(${x}px)`;
        b[1].style.transform = `translateX(${x + h / 2 - 1}px) scaleX(${Math.max(0, w - h + 2) / 100})`;
        b[2].style.transform = `translateX(${x + w - h}px)`;
      } else if (kind === 'line') {
        g.style.transform = `translateX(${x + pad}px) scaleX(${Math.max(0, w - 2 * pad) / 100})`;
      } else {
        g.style.width = w + 'px'; g.style.height = h + 'px';
        g.style.transform = `translate(${x}px, ${y}px)`;
      }
      g.classList.add('is');
      if (!travel) { void g.offsetWidth; g.classList.remove('snap'); }
      lastEl = el; lastKey = key; lastDir = html.dir;
    }
    const ask = () => { if (!due) { due = true; requestAnimationFrame(place); } };
    // The row's own changes (which item is chosen, a new list after a search or a change of language), but not this shape's own.
    new MutationObserver((ms) => {
      if (ms.every((m) => m.target === g || g.contains(m.target) || (m.type === 'childList' && m.target === row && Array.from(m.addedNodes).concat(Array.from(m.removedNodes)).every((n) => n === g)))) return;
      ask();
    }).observe(row, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-selected', 'aria-current', 'aria-pressed', 'class', 'hidden'] });
    if ('ResizeObserver' in window) new ResizeObserver(ask).observe(row);
    addEventListener('resize', ask);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(ask);
    place();
  }
  const GLIDES = [
    ['div#rail', '.tab', 'pill'],               // template 1: the menu's categories (home and menu page)
    ['#chips', '.chip', 'pill'],                // template 2: the menu page's sections
    ['#tabs', 'a', 'line', 10],                 // template 3: the menu page's sections on a phone
    ['#counter, #thumbs', '.thumb', 'ring'],    // the six small signature plates (templates 2 and 3)
    ['.head-nav', 'a', 'pill'],                 // the top bar's pages (laptops): the pill rests on this page and glides to the link under the mouse (Basha, 19 Dec: "tab pill glides")
    ['.bar', 'a, button', 'pill'],              // the phone's bottom bar: the pill rests on this page and glides to the one tapped
    ['nav.rail > ul', 'a', 'box']               // the chosen site's side panel (laptops): the yellow pill travels from name to name
  ];
  GLIDES.forEach(([rows, item, kind, pad]) => $$(rows).forEach((row) => glide(row, item, kind, pad || 0)));

  // The top bar's pages follow the mouse: the pill visits the link under it (dark, the brand's ink) and goes home to this page's link when the mouse leaves the row.
  $$('.head-nav').forEach((row) => {
    const to = (a) => { $$('.glide-to', row).forEach((x) => { if (x !== a) x.classList.remove('glide-to'); }); if (a) a.classList.add('glide-to'); row.classList.toggle('roam', !!a && !a.matches('[aria-current="page"]')); };
    row.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const a = e.target.closest('a'); if (a && row.contains(a)) to(a); });
    row.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !row.classList.contains('going')) to(null); });
  });

  // ---------- 1b. a press you can see, then the page ----------
  // Basha, 19 December 2026: "when clicking on a button make it look like it's being clicked, it just takes me to the page". A link to another page of this site is
  // pressed first: it sinks (.pressing), the pill of its row glides to it, and the next page opens a fifth of a second later and fades in (a view transition, where the
  // browser has them). A new tab, a link with a key held, a link to another site or to a place on this same page goes at once. With Reduce Motion on there is no wait.
  // Safari on a phone only shows :active (the press of every button) when the page listens for touches, so it listens.
  d.addEventListener('touchstart', () => {}, { passive: true });
  d.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;   // a place on this page: the page's own scroll handles it
    if (reduce) return;
    e.preventDefault();
    a.classList.add('pressing');
    const row = a.closest('.gl'); if (row) { row.classList.add('going'); $$('.glide-to', row).forEach((x) => x.classList.remove('glide-to')); a.classList.add('glide-to'); }
    setTimeout(() => { location.href = url.href; }, 190);
  });
  // Back from the next page (the browser kept this one): nothing stays pressed.
  addEventListener('pageshow', (e) => { if (!e.persisted) return; $$('.pressing, .glide-to').forEach((x) => x.classList.remove('pressing', 'glide-to')); $$('.going, .roam').forEach((x) => x.classList.remove('going', 'roam')); });

  // ---------- 2. pictures sweep in ----------
  // A picture that is already there (the browser kept it) shows at once, with no sweep and no fade. Only a picture still on its way after a short moment gets the sweep.
  // Only that one picture is held back (img.ld-w), never the frame's next one; and after twelve seconds the sweep gives up, so no picture is ever left hidden.
  const FRAME = '.card-ph, .ph, .tile, .plate .dish';
  if (hasIO && !reduce) {
    const state = new WeakMap();   // frame -> { img, t }
    const landed = (frame, st) => {
      if (state.get(frame) !== st) return;
      clearTimeout(st.t); state.delete(frame);
      if (!frame.classList.contains('ld')) return;
      frame.classList.remove('ld'); st.img.classList.remove('ld-w');
      if (st.img.naturalWidth && st.img.isConnected) { st.img.classList.add('ld-in'); setTimeout(() => st.img.classList.remove('ld-in'), 420); }
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const frame = e.target, st = state.get(frame); io.unobserve(frame);
      if (!st) return;
      const img = st.img;
      if (img.complete || !img.isConnected) { state.delete(frame); return; }
      st.t = setTimeout(() => {
        if (state.get(frame) !== st) return;
        if (img.complete || !img.isConnected) { state.delete(frame); return; }
        frame.classList.add('ld'); img.classList.add('ld-w');
        const done = () => landed(frame, st);
        img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true });
        st.t = setTimeout(done, 12000);
      }, 160);
    }), { rootMargin: '160px' });
    const watch = (img) => {
      const frame = img.closest(FRAME); if (!frame || frame.classList.contains('none')) return;
      const old = state.get(frame);
      if (old && old.img === img) return;
      // A frame drawn again with another picture starts over: the picture that left takes its sweep with it.
      if (old) { clearTimeout(old.t); state.delete(frame); frame.classList.remove('ld'); old.img.classList.remove('ld-w'); io.unobserve(frame); }
      if (img.complete) return;
      state.set(frame, { img, t: 0 }); io.observe(frame);
    };
    $$('img').forEach(watch);
    // Pictures drawn later (a category, a search, the other language, a moving strip) are watched too.
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      if (n.tagName === 'IMG') watch(n); else if (n.firstElementChild) $$('img', n).forEach(watch);
    }))).observe(d.body, { childList: true, subtree: true });
  }

  // ---------- 3. the year counts up into view, once ----------
  $$('[data-countup]').forEach((el) => {
    const end = +el.dataset.countup;
    if (!hasIO || reduce || !end) return;
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      const from = end - 60, t0 = performance.now(), dur = 1500;
      const step = (now) => { const u = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - u, 3); el.textContent = String(Math.round(from + (end - from) * e)); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: .6 });
    io.observe(el);
  });

  // ---------- 4. a section's title rises once as it scrolls into view (templates 2 and 3) ----------
  // Only titles that start below the first screen are held back, so nothing on the first screen ever blinks; a line of introduction right under a title follows it.
  if (hasIO && !reduce) {
    const heads = $$('.t2 .blk h2, .t3 .ch h2.t').filter((h) => h.getBoundingClientRect().top > innerHeight);
    if (heads.length) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target); e.target.classList.add('rz-in');
        const lead = e.target.nextElementSibling; if (lead && lead.classList.contains('rz')) lead.classList.add('rz-in');
      }), { rootMargin: '0px 0px -8% 0px', threshold: .2 });
      heads.forEach((h) => {
        h.classList.add('rz'); io.observe(h);
        const lead = h.nextElementSibling; if (lead && lead.classList.contains('lead')) lead.classList.add('rz', 'rz-2');
      });
    }
  }

  // ---------- 5. Call within reach on a laptop (template 1's top bar; phones carry Call in the bottom bar) ----------
  // The same button never stands twice on one screen: the top bar's Call shows only while no other Call button and no phone number is in view.
  const hc = $('.head-call');
  if (hc && hasIO) {
    hc.hidden = false;
    const seen = new Set();
    const others = $$('[data-call], a[href^="tel:"]').filter((el) => el !== hc && !el.closest('.bar, .sheet, .head'));
    const set = () => {
      const show = seen.size === 0; if (show === hc.classList.contains('show')) return;
      hc.classList.toggle('show', show);
    };
    const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); set(); }, { rootMargin: '-90px 0px 0px 0px', threshold: .5 });
    others.forEach((el) => io.observe(el));
    if (!others.length) set();
  }

  // ---------- 6. Films wake ----------
  // A phone in Low Power Mode, or an app's own browser, may refuse to start a film by itself. Every film that was refused waits for "filmwake" and then asks again
  // (site.js, tpl-core.js, strip.js, enquiry.js, t2.js). The wake goes out at the visitor's touch, click or key, because inside it the phone allows a film to start;
  // twice shortly after the page opens; and when the page comes back to the front. A touch on a reel, which has its own play and sound buttons, is left to those buttons.
  // While no film is waiting, nobody listens and nothing happens.
  const wake = () => d.dispatchEvent(new Event('filmwake'));
  const touched = (e) => { const el = e.target; if (el && el.closest && el.closest('.reel')) return; wake(); };
  ['touchend', 'click', 'keydown'].forEach((type) => addEventListener(type, touched, { capture: true, passive: true }));
  addEventListener('pageshow', wake);
  d.addEventListener('visibilitychange', () => { if (!d.hidden) wake(); });
  [1200, 4000].forEach((ms) => setTimeout(wake, ms));
})();

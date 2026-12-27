// AL MANKAL, the small details. Each one answers something the visitor does or waits for:
//   1. The highlight glides: one shape sits behind the chosen name of a list and slides to the next one. It does not jump.
//   2. Pictures sweep in: a frame whose picture is still on its way carries a light sweep, and the picture fades in when it lands. Only while it is really loading.
//   3. A section's title rises once as it scrolls into view.
//   4. Films wake: a film the phone would not start by itself starts at the visitor's first touch.
// Only transform and opacity move. With Reduce Motion on nothing travels: the highlight is simply where it belongs, and pictures appear.
// Without this script every page works and looks as it did: the chosen name carries its own ground. The styles are in assets/css/polish.css.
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
  //   line: a short bar under a name;  box: a shape the size of the item (its size is set at once, only its place travels).
  const ON = '[aria-selected="true"], [aria-current="true"], [aria-current="page"], [aria-pressed="true"], .on';
  // A row can ask the shape to visit another item for a moment (the link just pressed): .glide-to wins over the chosen item.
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
    ['#tabs', 'a', 'line', 10],                 // the menu page's sections on a phone
    ['.bar', 'a, button', 'pill'],              // the phone's bottom bar: the pill rests on this page and glides to the one tapped
    ['nav.rail > ul', 'a', 'box']               // the side panel (laptops): the yellow pill travels from name to name
  ];
  GLIDES.forEach(([rows, item, kind, pad]) => $$(rows).forEach((row) => glide(row, item, kind, pad || 0)));

  // ---------- 1b. a press you can see, then the page ----------
  // Basha, 19 December 2026: "when clicking on a button make it look like it's being clicked, it just takes me to the page". A link to another page of this site is
  // pressed first: it sinks (.pressing), the pill of its row glides to it, and the next page is asked for a moment later. Where the browser carries one page over into the
  // other (pages.js) the pressed link stays on the screen until the new page slides in, so the wait is short; elsewhere it is a fifth of a second. A new tab, a link with a key
  // held, a link to another site or to a place on this same page goes at once. With Reduce Motion on there is no wait.
  // Safari on a phone only shows :active (the press of every button) when the page listens for touches, so it listens.
  d.addEventListener('touchstart', () => {}, { passive: true });
  // The host shows menu.html at "/menu" and sends the longer address on to the short one: asking for the short one at once saves that trip.
  const short = (url) => { if (!/\.html$/.test(location.pathname)) url.pathname = url.pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, ''); return url.href; };
  d.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (window.MK.here(url) && url.search === location.search) return;   // a place on this page: the page's own scroll handles it (main.js)
    if (reduce) return;
    e.preventDefault();
    a.classList.add('pressing');
    const row = a.closest('.gl'); if (row) { $$('.glide-to', row).forEach((x) => x.classList.remove('glide-to')); a.classList.add('glide-to'); }
    setTimeout(() => { location.href = short(url); }, 'onpagereveal' in window ? 90 : 190);
  });
  // A page of this site that is about to be asked for (a mouse over its link, a finger on it, the keyboard at it) is fetched ahead where the browser can.
  const ahead = {};
  ['pointerover', 'touchstart', 'focusin'].forEach((type) => d.addEventListener(type, (e) => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || (navigator.connection && navigator.connection.saveData)) return;
    const url = new URL(a.href, location.href); if (url.origin !== location.origin || !/^https?:$/.test(url.protocol) || window.MK.here(url)) return;
    const at = short(url).split('#')[0]; if (ahead[at]) return; ahead[at] = true;
    const l = d.createElement('link'); l.rel = 'prefetch'; l.href = at; d.head.appendChild(l);
    if (/\/menu(\.html)?$/.test(at) && window.MK.firstPhoto) window.MK.firstPhoto();
  }, { passive: true }));
  // Back from the next page (the browser kept this one): nothing stays pressed.
  addEventListener('pageshow', (e) => { if (!e.persisted) return; $$('.pressing, .glide-to').forEach((x) => x.classList.remove('pressing', 'glide-to')); });

  // ---------- 2. pictures sweep in ----------
  // A picture that is already there (the browser kept it) shows at once, with no sweep and no fade. Only a picture still on its way after a short moment gets the sweep.
  // Only that one picture is held back (img.ld-w), never the frame's next one; and after twelve seconds the sweep gives up, so no picture is ever left hidden.
  const FRAME = '.ph, .tile';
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

  // ---------- 3. a section's title rises once as it scrolls into view ----------
  // Only titles that start below the first screen are held back, so nothing on the first screen ever blinks; a line of introduction right under a title follows it.
  if (hasIO && !reduce) {
    const heads = $$('.mk .ch h2.t').filter((h) => h.getBoundingClientRect().top > innerHeight);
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

  // ---------- 4. films wake ----------
  // A phone in Low Power Mode, or an app's own browser, may refuse to start a film by itself. Every film that was refused waits for "filmwake" and then asks again
  // (core.js, strip.js, mankal.js). The wake goes out at the visitor's touch, click or key, because inside it the phone allows a film to start;
  // twice shortly after the page opens; and when the page comes back to the front. A touch on a reel, which has its own play and sound buttons, is left to those buttons.
  // While no film is waiting, nobody listens and nothing happens.
  const wake = () => d.dispatchEvent(new Event('filmwake'));
  const touched = (e) => { const el = e.target; if (el && el.closest && el.closest('.reel')) return; wake(); };
  ['touchend', 'click', 'keydown'].forEach((type) => addEventListener(type, touched, { capture: true, passive: true }));
  addEventListener('pageshow', wake);
  d.addEventListener('visibilitychange', () => { if (!d.hidden) wake(); });
  [1200, 4000].forEach((ms) => setTimeout(wake, ms));

  // Everything on the page is drawn, and its words are shown (main.js, .lit): the page that is on its way in may come (pages.js). The menu page also waits a moment, never longer than
  // a third of a second, for the photo it opens with.
  const whole = () => requestAnimationFrame(() => { window.MK.whole = true; d.dispatchEvent(new Event('whole')); });
  const first = html.classList.contains('held') && d.querySelector('.msec .leaf img');
  if (first && first.decode) Promise.race([first.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 330))]).then(whole); else whole();
})();

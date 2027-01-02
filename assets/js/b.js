// AL MANKAL, the second layout (/b/): what moves in it beside what both layouts share (round.js). The yellow block on the panel glides to the name of the chapter one is in; photographs and
// guests' words walk along on their strips and lie under the finger; the three films of the signature open one after the other; on a phone the bar comes when the opening has gone up.
// Without scripts, or for a visitor who asked for less movement, the strips are moved by hand, the films are pictures, and every word is there.
(function () {
  'use strict';
  var M = window.MK, root = document.documentElement, body = document.body; if (!M) return; var $ = M.$, $$ = M.$$, still = M.still, IO = window.IntersectionObserver;
  var seen = function (el, f, how) { if (IO) new IO(function (e) { f(e[e.length - 1].isIntersecting); }, how || {}).observe(el); else f(true); };

  // ---- the panel, the phone's bar, and the colour of the phone's own bars
  var nav = $('.rail nav'), now = nav && $('.now', nav), bar = $('#bar'), open = $('.s-open'), two = open && $('.two', open), paint = $('meta[name=theme-color]');
  function stand(id) {
    if (!now) return; var a = $$('a', nav).filter(function (x) { return x.hasAttribute('aria-current'); })[0] || (body.parentNode.dataset.page === 'menu' ? $$('a', nav)[3] : null);
    now.style.visibility = a ? '' : 'hidden'; if (!a) return; now.style.height = a.offsetHeight + 'px'; now.style.transform = 'translateY(' + a.offsetTop + 'px)';
  }
  M.told.push(stand); M.sized.push(stand); stand();
  var end = 0, off = null, COLOUR = { cover: '#C8102E', story: '#FDF4E1', ends: '#14100D', charcoal: '#14100D', branches: '#8C0B1F', menu: '#FDF4E1', guests: '#F5C518', contact: '#C8102E', franchise: '#F5C518', foot: '#8C0B1F' }, parts = [], tone = '';
  if (two) {
    M.sized.push(function () {
      end = M.topOf(two) + two.offsetHeight; COLOUR.cover = window.innerWidth < 900 ? '#C8102E' : '#F5C518';      // on a phone the page begins with the red of the panel
      parts = Object.keys(COLOUR).map(function (id) { var el = document.getElementById(id); return [id === 'cover' ? -1 : el ? M.topOf(el) : 1e9, COLOUR[id]]; }).filter(function (p) { return p[0] < 1e9; });
    });
    M.each.push(function (y) {
      var o = y < end - 8, c = parts[0] && parts[0][1]; if (bar && o !== off) { off = o; bar.classList.toggle('off', o); }
      parts.forEach(function (p) { if (p[0] <= y + 24) c = p[1]; }); if (c && c !== tone) { tone = c; paint.content = c; root.style.backgroundColor = c; }      // the ground that shows when a phone is pulled past its end has the colour of the part that is there
    });
  }

  if (body.parentNode.dataset.page === 'menu') M.sized.push(function () { paint.content = window.innerWidth < 900 ? '#C8102E' : '#F5C518'; });

  // ---- a strip: photographs or slips on one line without an end. It walks by itself while it is looked at, lies under the finger, and stands still under a mouse, for the keyboard, and when
  // its button is pressed.
  $$('[data-strip]').forEach(function (box) {
    var ul = $('ul', box), hold = $('.hold', box); if (still || !IO) return;
    var own = [].slice.call(ul.children), way = getComputedStyle(box).direction === 'rtl' ? -1 : 1, pace = box.dataset.strip.split(' '), speed = pace[window.innerWidth < 700 ? 1 : 0] / 1000, rest = +box.dataset.rest * 1000, wait = +pace[2] * 1000 || 0, due = 0, later = 0, long = 0, x = 0, seenIt = false, over = false, keys = false, stopped = false, held = false, run = false, last = 0, step1 = 1, read = 'read' in box.dataset && window.innerWidth < 700, words = own.map(function (li) { return li.textContent.trim().split(/\s+/).length; });
    // the same pictures once more behind the last one, for the eye only
    own.forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('a,button', c).forEach(function (a) { a.tabIndex = -1; }); ul.appendChild(c); });
    box.removeAttribute('tabindex');      // (without movement the strip is a row that the keyboard can move)
    function measure() { var a = own[0].getBoundingClientRect(), b = ul.children[own.length].getBoundingClientRect(); long = Math.abs(b.left - a.left); step1 = long / own.length; put(x); }
    function put(v) { x = long ? M.mod(v, long) : 0; ul.style.transform = 'translate3d(' + (-way * x).toFixed(2) + 'px,0,0)'; }
    // On a phone the words of a guest are as wide as the window: they stand still until they can be read, and then the next ones come.
    function slip() {
      clearTimeout(later); if (!seenIt || stopped) return; var i = Math.round(x / step1);
      later = setTimeout(function () { if (!seenIt || stopped || over || keys || held || ul.glide || document.hidden || M.busy()) slip(); else M.glide(ul, i * step1, (i + 1) * step1, 0, put, slip, 900); }, Math.max(due - performance.now(), 1800 + 280 * words[M.mod(i, own.length)]));
    }
    function go() { if (read) { slip(); return; } var t = due - performance.now(); if (t > 0) { clearTimeout(later); later = setTimeout(go, t + 20); return; }      // after a hand it lies still for some seconds, so that one can look or read
      if (run || !seenIt || over || keys || stopped || held || ul.glide || document.hidden || M.busy()) return; run = true; last = performance.now(); requestAnimationFrame(step); }
    function step(t) { if (due > performance.now()) { run = false; go(); return; } if (!seenIt || over || keys || stopped || held || ul.glide || document.hidden || M.busy()) { run = false; return; } var dt = Math.min(50, t - last); last = t; put(x + speed * dt); requestAnimationFrame(step); }
    M.drag(ul, { any: true, start: function () { return x; }, hand: function () { held = true; box.classList.add('held'); }, move: function (x0, dx) { put(x0 - way * dx); },
      end: function (x0, dx, v) { box.classList.remove('held'); if (!held) { go(); return; } held = false; due = performance.now() + rest; if (read) { var k = Math.round(x0 / step1) - way * M.one(dx, v, step1); M.glide(ul, x0 - way * dx, k * step1, -way * v, put, go, 440); return; } var far = -way * v * 260; M.glide(ul, x, x + far, -way * v, put, go, 620); } });
    box.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') due = performance.now() + rest; }); box.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') over = true; }); box.addEventListener('pointerleave', function () { over = false; go(); });
    box.addEventListener('focusin', function (e) {      // the keyboard: what it stands on is brought into the window
      if (!e.target.matches(':focus-visible')) return; keys = true; box.scrollLeft = 0; if (e.target === hold) return; var r = e.target.getBoundingClientRect(), b = box.getBoundingClientRect(); if (r.left < b.left + 12 || r.right > b.right - 12) put(x + way * (r.left + r.width / 2 - b.left - b.width / 2)); });
    box.addEventListener('focusout', function () { keys = false; go(); }); box.addEventListener('scroll', function () { box.scrollLeft = 0; });
    if (hold) { hold.hidden = false; hold.addEventListener('click', function () { stopped = !stopped; M.press(hold, stopped); if (!stopped) { due = 0; go(); } }); M.calm.push(function (off) { if (off !== stopped) hold.click(); }); }
    M.sized.push(measure); M.quiet.push(go); document.addEventListener('visibilitychange', go); ul.addEventListener('load', function () { measure(); }, true); measure(); seen(box, function (on) { seenIt = on; if (on && wait) { due = Math.max(due, performance.now() + wait); wait = 0; } go(); }, { threshold: .35 });      // what stands first is given its time before the strip sets off
  });

  // ---- films without sound. Each is fetched whole when it comes near, and plays only while it can be seen.
  var can = document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"');
  function film(v) {
    var wish = false, got = false, name = v.dataset.loop, run = function () { if (wish && v.src && v.paused && !M.busy() && !document.hidden) M.play(v); };
    v.muted = true; v.loop = true; v.addEventListener('playing', function () { v.classList.add('on'); }); M.resume(v, run); M.asks.push(run);
    M.quiet.push(function () { if (M.busy()) v.pause(); else run(); });
    return {
      fetch: function () { if (got || M.saver()) return; got = true; M.whole(body.dataset.root + 'assets/video/' + name + (can ? (window.innerWidth < 700 ? '-sm' : '') + '.mp4' : '.webm')).then(function (b) { v.src = URL.createObjectURL(b); run(); }).catch(function () { got = false; }); },
      play: function (on) { wish = on; if (on) run(); else v.pause(); }, start: function () { if (v.src) v.currentTime = 0; },
      part: function () { return v.duration ? v.currentTime / v.duration : 0; }
    };
  }

  // The three films of the signature. One is open and runs twice, then the next one opens; the line over its words fills with that time. Whoever presses a name or a picture keeps that one open for as
  // long as he likes, and so does a mouse that rests on it. On a wide window the three pictures glide along, on a phone the names do.
  var trio = $('.trio');
  if (trio) (function () {
    var lis = $$('li', trio), part = function (q) { return lis.map(function (li) { return $(q, li); }); }, lines = part('.tx>i'), heads = part('h3'), texts = part('p'), hold = $('.hold', trio), films = [];
    var at = 0, round = 0, was = 0, here = false, stopped = false, mine = false, over = false, loop = false, wish = -1, dwell = 0, row = window.matchMedia('(min-width:900px),(min-width:640px) and (min-aspect-ratio:11/10)');
    function level() { trio.style.setProperty('--say', '0px'); trio.style.setProperty('--say', Math.max.apply(null, texts.map(function (p) { return Math.ceil(p.getBoundingClientRect().height); })) + 'px'); }
    function line(k, f) { lines[k].style.transform = 'scaleX(' + f.toFixed(4) + ')'; }
    function run() { films.forEach(function (f, j) { f.play(j === at && here && !stopped); }); if (here && !stopped && !loop) { loop = true; requestAnimationFrame(draw); } }
    function draw() {
      var p = films[at].part(); if (p < was - .5) round++; was = p; line(at, mine ? 1 : Math.min(1, (round + p) / 2));
      if (round > 1 && !mine && !over) show((at + 1) % lis.length);
      if (here && !stopped && !document.hidden) requestAnimationFrame(draw); else loop = false;
    }
    function show(k, hand) {
      if (hand) { mine = true; if (stopped) { stopped = false; M.press(hold, false); } }
      if (k !== at) {
        var top = heads.map(function (h) { return h.getBoundingClientRect().top; });
        at = k; round = was = 0; lis.forEach(function (li, j) { li.classList.toggle('on', j === at); line(j, still && j === at ? 1 : 0); $('button', heads[j]).setAttribute('aria-pressed', j === at); });
        if (!still && heads[0].animate) heads.forEach(function (h, j) { if (h.way) h.way.cancel(); var d = top[j] - h.getBoundingClientRect().top; if (Math.abs(d) > 1) h.way = h.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); });
        if (!still) films[at].start();
      }
      if (!still) run();
    }
    lis.forEach(function (li, k) {
      var h = heads[k], b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; b.setAttribute('aria-pressed', !k); h.textContent = ''; h.appendChild(b);
      if (!still) films[k] = film($('video', li)); [b, $('.ph', li)].forEach(function (el) { el.addEventListener('click', function () { show(k, true); }); });
      li.addEventListener('pointermove', function (e) {      // only a mouse that is moved opens another one, never a page that goes by under it; and only after a short rest
        if (e.pointerType !== 'mouse' || !row.matches) return; over = true; if (k === wish) return; clearTimeout(dwell); wish = k; if (k !== at) dwell = setTimeout(function () { show(k); }, 140);
      });
    });
    trio.addEventListener('pointerleave', function () { clearTimeout(dwell); wish = -1; over = false; round = Math.min(round, 1); });
    M.sized.push(level); level(); if (still) { line(0, 1); return; }
    $('video', trio).addEventListener('playing', function () { hold.hidden = false; }, { once: true });      // the sign comes with the first film that runs
    hold.addEventListener('click', function () { stopped = !stopped; if (!stopped) mine = false; M.press(hold, stopped); run(); }); M.calm.push(function (off) { if (off !== stopped) hold.click(); });
    seen(trio, function (on) { if (on) films.forEach(function (f) { f.fetch(); }); }, { rootMargin: '90% 0px' });
    seen(trio, function (on) { here = on; run(); }, { threshold: .15 }); document.addEventListener('visibilitychange', run);
  })();
})();

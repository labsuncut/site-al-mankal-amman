// AL MANKAL. The movement of the site: round windows that open and close with the page, and nothing else. Every picture stands in the page already; here it is only moved and scaled
// (transform and opacity), so a phone draws it without effort. A scene is a chapter whose first screen stands still for a moment while the page is scrolled: p runs from 0 to 1.
(function () {
  'use strict';
  var root = document.documentElement, body = document.body, ar = root.lang === 'ar', still = !root.classList.contains('moves');
  var $ = function (s, at) { return (at || document).querySelector(s); }, $$ = function (s, at) { return [].slice.call((at || document).querySelectorAll(s)); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, part = function (p, a, b) { return clamp((p - a) / (b - a)); }, mix = function (a, b, t) { return a + (b - a) * t; };
  var swing = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; }, wave = function (t) { return t * t * (3 - 2 * t); };
  var W = 0, H = 0, wide = false;                                            // the width, and the height while the phone's own bars show

  var ruler = document.createElement('i'); ruler.setAttribute('aria-hidden', 'true');
  ruler.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; body.appendChild(ruler);

  // ---- scenes, and the one loop that draws them. What is drawn follows the page by a few hundredths of a second, so the steps of a mouse wheel become one movement.
  var scenes = [], asleep = true, last = 0;
  function scene(el, o) { if (el) { o.el = el; o.p = o.d = -1; scenes.push(o); } }
  function goal(s) { return clamp((window.scrollY - s.top) / s.len); }
  function measure() {
    W = root.clientWidth; H = ruler.offsetHeight; wide = W >= 900;
    scenes.forEach(function (s) { var r = s.el.getBoundingClientRect(); s.top = r.top + window.scrollY; s.h = r.height; s.measure(s); s.p = goal(s); s.d = -1; });
    wake();
  }
  function tick(t) {
    var dt = Math.min(60, t - last), more = false; last = t;
    scenes.forEach(function (s) {
      var g = goal(s), d = g - s.p;
      if (Math.abs(d) < .0006) s.p = g; else { s.p += d * (1 - Math.exp(-dt / 65)); more = true; }
      if (s.p !== s.d) { s.d = s.p; s.draw(s.p, s); }
    });
    read(); top();
    if (more) requestAnimationFrame(tick); else asleep = true;
  }
  function wake() { if (asleep) { asleep = false; last = performance.now(); requestAnimationFrame(tick); } }
  addEventListener('scroll', wake, { passive: true });

  // A round layer of the size D: its middle at x, y on the screen, its size s of the whole. With a picture inside: the point mx, my of the picture stands in the middle, c times its size.
  function round(el, D, x, y, s, pic, mx, my, c) {
    el.style.transform = 'translate3d(' + (x - D / 2) + 'px,' + (y - D / 2) + 'px,0) scale(' + s + ')';
    if (pic) pic.style.transform = 'translate3d(' + (D / 2 - mx * c / s) + 'px,' + (D / 2 - my * c / s) + 'px,0) scale(' + c / s + ')';
  }

  // ---- 1. the opening: the fire goes into the ring of the ٥, or into the 9
  var open = $('.open'), film = open && $('video', open), small = false;
  if (open && !still) (function () {
    var lens = $('.lens', open), at = $('.yr .at', open), say = $$('.lead span', open), g = {};
    scene(open, {
      measure: function (s) {
        var pin = $('.pin', open).getBoundingClientRect(), D = lens.offsetWidth, yr = parseFloat(getComputedStyle(at).fontSize), a = at.getBoundingClientRect();
        s.len = s.h - pin.height;
        // the middle of the ring and its width, measured in the letters themselves: Gulzar's ٥ and Gloock's 9
        g = { x0: lens.offsetLeft + D / 2, y0: lens.offsetTop + D / 2, x1: a.left - pin.left - (ar ? .208 : .322) * yr, y1: a.top - pin.top - (ar ? .287 : .5315) * yr, s1: (ar ? .325 : .54) * yr / D };
      },
      draw: function (p) {
        var q = swing(part(p, 0, .72)), s = Math.exp(Math.log(g.s1) * q), k = (1 - s) / (1 - g.s1);
        lens.style.transform = 'translate3d(' + (g.x1 - g.x0) * k + 'px,' + (g.y1 - g.y0) * k + 'px,0) scale(' + s + ')';
        say.forEach(function (w, i) { w.style.opacity = wave(part(p, .4 + i * .13, .6 + i * .13)); });
        small = q > .5; burn();
      }
    });
  })();
  // The film is fetched whole, when the page has everything else; then it can run on and be set back on every phone. In the ring it shows only its first two seconds, which are fire.
  function burn() { if (film && small && film.currentTime > 2.24) film.currentTime = 0; }
  function play() { var go = film && film.src && film.play(); if (go && go.catch) go.catch(function () {}); }
  function start() {
    var c = navigator.connection || {}; if (!film || film.src || c.saveData || /2g/.test(c.effectiveType || '')) return;
    var name = body.dataset.root + 'assets/video/open-' + (W * (window.devicePixelRatio || 1) > 1300 && wide ? 1080 : 720);
    var kinds = [['av1', 'av01.0.08M.08'], ['hevc', 'hvc1.1.6.L120.90'], ['h264', 'avc1.640028']].filter(function (f) { return film.canPlayType('video/mp4; codecs="' + f[1] + '"') === 'probably'; }).map(function (f) { return f[0]; });
    film.muted = true; film.addEventListener('playing', function () { film.classList.add('on'); }, { once: true }); film.addEventListener('timeupdate', burn);
    (function next() { var k = kinds.shift(); if (!k) return; film.onerror = next; fetch(name + '-' + k + '.mp4').then(function (r) { return r.ok ? r.blob() : Promise.reject(); }).then(function (b) { film.src = URL.createObjectURL(b); play(); }).catch(function () {}); })();
  }
  if (film && window.IntersectionObserver) new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) play(); else film.pause(); }).observe(open);
  if (!still) { if (document.readyState === 'complete') start(); else addEventListener('load', start); }

  // ---- 2. sentences light up word by word as they are read; the words still waiting can be read too (3 to 1)
  var lit = [];
  if (!still) $$('.lit').forEach(function (p) {
    var words = [];
    (function cut(el) {
      [].slice.call(el.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var f = document.createDocumentFragment();
          n.data.split(/(\s+)/).forEach(function (t) { if (!t) return; if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(' ')); return; } var w = document.createElement('span'); w.className = 'w'; w.textContent = t; words.push(w); f.appendChild(w); });
          el.replaceChild(f, n);
        } else if (n.classList && n.classList.contains('o')) words.push(n);
      });
    })(p);
    // a round picture never stands alone at the end of a line
    $$('.o', p).forEach(function (o) { var next = o.nextSibling, w = next && next.nextSibling; if (!w) return; var k = document.createElement('span'); k.className = 'keep'; p.insertBefore(k, o); k.appendChild(o); k.appendChild(next); k.appendChild(w); });
    lit.push({ el: p, words: words, was: [], pinned: p.classList.contains('pinned') });
  });
  function read() {
    lit.forEach(function (l) {
      var r = l.el.getBoundingClientRect(); if (r.top > H * 1.2 || r.bottom < -H * .5) { if (l.done === (r.top < 0)) return; }
      l.done = r.top < 0;
      var a = l.pinned ? part(H * .98 - r.top, 0, H * .52) : part(H * .84 - r.top, 0, r.height + H * .26), n = l.words.length, e = a * (n + 5);
      l.words.forEach(function (w, i) { var v = Math.round((.42 + .58 * clamp((e - i) / 5)) * 50) / 50; if (l.was[i] === v) return; l.was[i] = v; w.style.opacity = v; if (w.firstElementChild) w.style.transform = v < 1 ? 'scale(' + (.28 + .72 * v) + ')' : 'none'; });
    });
  }

  // ---- 3. the family table: the small round picture in the sentence grows until the whole table fills the screen; then the page goes down to the plate in its middle, which stays and turns
  var table = $('.table');
  if (table && !still) (function () {
    var pin = $('.pin', table), iris = $('.iris', table), inn = $('.in', iris), img = $('img', iris), red = $('.red', table), over = $('.over', table), dish = $('.dish', table), hole = $('.hole', table), back = $('.back', table), turn = $('.turn', table), rise = $('.rise', table), dot = $('.o-table', table), g = {};
    var show = function (el, on) { var v = on ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; };
    // The window never looks past the edge of the picture: it is drawn a little larger, or moved a little, where it would.
    var look = function (x, y, r, mx, my, c) {
      var l = Math.max(0, x - r), t = Math.max(0, y - r), w = Math.min(W, x + r), h = Math.min(g.h, y + r);
      c = Math.max(c, (w - l) / g.pw, (h - t) / g.ph);
      return [Math.max((x - l) / c, Math.min(g.pw - (w - x) / c, mx)), Math.max((y - t) / c, Math.min(g.ph - (h - y) / c, my)), c];
    };
    scene(table, {
      measure: function (s) {
        var h = pin.offsetHeight, D = Math.ceil(Math.hypot(W, h) * 1.03), b = pin.getBoundingClientRect(), f = dot.getBoundingClientRect(), pd = wide ? Math.min(H * 1.02, W * .66) : Math.min(W * 1.34, H * .98), tall = W / h <= .8;
        var A = tall ? 1080 / 1742 : 1.6, pw = Math.max(W, h * A), ph = pw / A;
        s.len = parseFloat(getComputedStyle(rise).paddingTop) - h - H * .08;  // the picture's own moment; after it the words come
        // where the chicken stands in the picture (its middle, and its width), and how much of the picture the small round one shows
        g = { h: h, D: D, x0: f.left - b.left + f.width / 2, y0: f.top - b.top + f.height / 2, r0: f.width / 2, pd: pd, x1: wide ? (ar ? W * .2 : W * .8) : W / 2, y1: wide ? H * .5 : H * .6 + pd / 2, pw: pw, ph: ph, ox: (pw - W) / 2, oy: (ph - h) / 2,
          px: (tall ? .5155 : .683) * pw, py: .4835 * ph, pr: (tall ? .331 : .137) * pw, dr: (tall ? .3224 : .1333) * pw, dx: (tall ? .5162 : .6833) * pw, dy: .4948 * ph };
        iris.style.setProperty('--dd', D + 'px'); dish.style.setProperty('--pd', pd + 'px'); inn.style.width = pw + 'px'; inn.style.height = ph + 'px';
      },
      draw: function (p) {
        var a = part(p, .08, .5), z = part(p, .6, 1), R = g.D / 2, cx = g.pw / 2, cy = g.ph / 2, x, y, r, m, v;
        if (z <= 0) {
          var q = Math.pow(swing(a), 1.3), k, u; r = mix(g.r0, R, q); k = (r - g.r0) / (R - g.r0); u = Math.log(r / g.r0) / Math.log(R / g.r0);
          x = mix(g.x0, W / 2, k); y = mix(g.y0, g.h / 2, k);
          m = look(x, y, r, mix(g.dx, cx, k), mix(g.dy, cy, k), r / (g.dr * Math.pow(R / g.dr, u * u * u)));
        } else {
          var e = swing(z), c1 = g.pd / 2 / g.pr; r = mix(R, g.pd / 2, e); x = mix(W / 2, g.x1, e); y = mix(g.h / 2, g.y1, e);
          m = look(x, y, r, mix(cx, g.px, e), mix(cy, g.py, e), Math.pow(c1, e));
        }
        show(iris, a > 0 && z < 1); show(over, z > .16);
        red.style.opacity = z > 0 ? 1 : 0;
        round(iris, g.D, x, y, r / R, inn, m[0], m[1], m[2]);
        round(dish, g.pd, x + (g.px - m[0]) * m[2], y + (g.py - m[1]) * m[2], g.pr * m[2] / (g.pd / 2));
        v = Math.max(.001, wave(part(z, .16, .5))); hole.style.transform = 'scale(' + v + ')'; back.style.transform = 'scale(' + 1 / v + ')'; dish.classList.toggle('down', v === 1);
        spin();
      }
    });
    var spin = function () { var t = clamp((window.scrollY - table.offsetTop - g.h * .8) / (table.offsetHeight - g.h * 1.8)); turn.style.transform = 'rotate(' + ((ar ? 1 : -1) * (t * 150 - 40)).toFixed(2) + 'deg)'; };
    addEventListener('scroll', function () { requestAnimationFrame(spin); }, { passive: true });
  })();

  // ---- the frame: on a laptop the names step aside while the page goes on, and come back as soon as it goes back
  var head = $('.top'), was = 0;
  function top() { var y = window.scrollY; if (Math.abs(y - was) < 6 && y > 4) return; head.classList.toggle('away', y > H * .5 && y > was); head.classList.toggle('solid', y > H * .5); was = y; }

  // The six names on a phone: a page of their own that opens out of the button that was pressed.
  var sheet = $('#sheet');
  function from(e, el) { var b = (e && e.currentTarget || el).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }
  function iris(el, at, back) {
    if (still || !el.animate) return null;
    var far = Math.hypot(Math.max(at[0], innerWidth - at[0]), Math.max(at[1], innerHeight - at[1])) + 4, c = ['circle(0px at ' + at[0] + 'px ' + at[1] + 'px)', 'circle(' + far + 'px at ' + at[0] + 'px ' + at[1] + 'px)'];
    return el.animate({ clipPath: back ? c.reverse() : c }, { duration: back ? 380 : 560, easing: 'cubic-bezier(.65,0,.15,1)', fill: back ? 'forwards' : 'none' });
  }
  if (sheet && sheet.showModal) {
    var spot = [0, 0], shut = function (then) { var a = iris(sheet, spot, true), end = function () { sheet.close(); if (a) a.cancel(); if (then) then(); }; if (a) a.onfinish = end; else end(); };
    $$('[data-sheet]').forEach(function (b) { b.addEventListener('click', function (e) { spot = from(e); sheet.showModal(); iris(sheet, spot); }); });
    $('[data-close]', sheet).addEventListener('click', function () { shut(); });
    sheet.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
    $$('nav a', sheet).forEach(function (a) { a.addEventListener('click', function () { shut(); }); });
  }

  addEventListener('resize', function () { if (root.clientWidth !== W || ruler.offsetHeight !== H) measure(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  addEventListener('load', measure);
  measure();
})();

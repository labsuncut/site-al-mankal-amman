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

  var land = {}, busy = false, quiet = [];                                       // where a chapter is reached; whether a film with sound is open; who then keeps quiet
  var each = [], sized = [], came = [];                                          // what another script does with every movement of the page, with every new size, and when a chapter was reached

  // ---- films. A phone in Low Power Mode, or an app's own browser, may refuse to start one, and a phone may stop one by itself: it is asked for again at the next touch, click or key, when
  // the page comes back to the front, and, when it was stopped, by itself, four times at most. Each film is fetched whole, with two more tries on a weak connection.
  var asks = [], ask4 = function () { asks.forEach(function (f) { f(); }); };
  ['touchend', 'click', 'keydown'].forEach(function (k) { addEventListener(k, ask4, { capture: true, passive: true }); }); addEventListener('pageshow', ask4); document.addEventListener('visibilitychange', ask4);
  function resume(v, run) { var n = 0; v.addEventListener('pause', function () { setTimeout(function () { if (n < 4 && v.paused && !v.ended) { n++; run(); } }, 350); }); }
  function whole(url, n) {
    return fetch(url).then(function (r) { return r.ok ? r.blob() : Promise.reject(r.status); }).catch(function (x) { if (x === 404 || n > 1) throw x; return new Promise(function (ok) { setTimeout(ok, 900); }).then(function () { return whole(url, (n || 0) + 1); }); });
  }

  // ---- scenes, and the one loop that draws them. What is drawn follows the page by a few hundredths of a second, so the steps of a mouse wheel become one movement.
  var scenes = [], asleep = true, last = 0;
  function scene(el, o) { if (el) { o.el = el; o.p = o.d = -1; scenes.push(o); } }
  function goal(s) { return clamp((window.scrollY - s.top) / s.len); }
  function measure() {
    W = root.clientWidth; H = ruler.offsetHeight; wide = W >= 900; see();
    scenes.forEach(function (s) { var r = s.el.getBoundingClientRect(); s.top = r.top + window.scrollY; s.h = r.height; s.measure(s); s.p = goal(s); s.d = -1; });
    sized.forEach(function (f) { f(); }); wake();
  }
  function tick(t) {
    var dt = Math.min(60, t - last), more = false; last = t;
    scenes.forEach(function (s) {
      var g = goal(s), d = g - s.p;
      if (Math.abs(d) < .0006) s.p = g; else { s.p += d * (1 - Math.exp(-dt / 65)); more = true; }
      if (s.p !== s.d) { s.d = s.p; s.draw(s.p, s); }
    });
    read(); top(); each.forEach(function (f) { f(); });
    if (more) requestAnimationFrame(tick); else asleep = true;
  }
  function wake() { if (asleep) { asleep = false; last = performance.now(); requestAnimationFrame(tick); } }
  addEventListener('scroll', wake, { passive: true });

  // A round layer of the size D: its middle at x, y on the screen, its size s of the whole. With a picture inside: the point mx, my of the picture stands in the middle, c times its size.
  function round(el, D, x, y, s, pic, mx, my, c) {
    el.style.transform = 'translate3d(' + (x - D / 2) + 'px,' + (y - D / 2) + 'px,0) scale(' + s + ')';
    if (pic) pic.style.transform = 'translate3d(' + (D / 2 - mx * c / s) + 'px,' + (D / 2 - my * c / s) + 'px,0) scale(' + c / s + ')';
  }

  // A window never looks past the edge of its picture: what it shows is drawn a little larger, or moved a little, where it would. g: the picture's size and the screen's height; up: how far it
  // may stand out above its own chapter.
  function look(g, x, y, r, mx, my, c) {
    var l = Math.max(0, x - r), t = Math.max(-(g.up || 0), y - r), w = Math.min(W, x + r), h = Math.min(g.h, y + r);
    c = Math.max(c, (w - l) / g.pw, (h - t) / g.ph);
    return [Math.max((x - l) / c, Math.min(g.pw - (w - x) / c, mx)), Math.max((y - t) / c, Math.min(g.ph - (h - y) / c, my)), c];
  }
  var show = function (el, on) { var v = on ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; };
  var cover = function (h) { return Math.ceil(Math.hypot(W, h) * 1.03); };       // a circle of this size round the middle hides the whole screen
  var pow = function (a, b, t) { return a * Math.pow(b / a, t); };                // from the size a to the size b, the same part of itself at every step

  // ---- 1. the opening: the fire goes into the ring of the ٥, or into the 9
  var open = $('.open'), film = open && $('video', open), small = false;
  if (open && !still) (function () {
    var lens = $('.lens', open), at = $('.yr .at', open), say = $$('.lead span', open), g = {};
    scene(open, {
      measure: function (s) {
        var pin = $('.pin', open).getBoundingClientRect(), D = lens.offsetWidth, yr = parseFloat(getComputedStyle(at).fontSize), a = at.getBoundingClientRect();
        s.len = s.h - pin.height;
        // the middle of the ring and its width, measured in the letters themselves: Gulzar's ٥ and Gloock's 9
        g = { x0: lens.offsetLeft + D / 2, y0: lens.offsetTop + D / 2, x1: a.left - pin.left - (ar ? .201 : .322) * yr, y1: a.top - pin.top - (ar ? .289 : .5315) * yr, s1: (ar ? .28 : .54) * yr / D };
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
  var near0 = false; function play() { var go = film && film.src && near0 && !busy && !document.hidden && film.paused && film.play(); if (go && go.catch) go.catch(function () {}); }
  function start() {
    var c = navigator.connection || {}; if (!film || film.src || c.saveData || /2g/.test(c.effectiveType || '')) return;
    var name = body.dataset.root + 'assets/video/open-' + (W * (window.devicePixelRatio || 1) > 1300 && wide ? 1080 : 720);
    var kinds = [['av1', 'av01.0.08M.08'], ['hevc', 'hvc1.1.6.L120.90'], ['h264', 'avc1.640028']].filter(function (f) { return film.canPlayType('video/mp4; codecs="' + f[1] + '"') === 'probably'; }).map(function (f) { return f[0]; });
    film.muted = true; film.addEventListener('playing', function () { film.classList.add('on'); }, { once: true }); film.addEventListener('timeupdate', burn); resume(film, play); asks.push(play);
    (function next() { var k = kinds.shift(); if (!k) return; film.onerror = next; whole(name + '-' + k + '.mp4').then(function (b) { film.src = URL.createObjectURL(b); play(); }).catch(function () {}); })();
  }
  if (film && window.IntersectionObserver) new IntersectionObserver(function (e) { near0 = e[e.length - 1].isIntersecting; if (near0) play(); else film.pause(); }).observe(open);
  if (!still) { if (document.readyState === 'complete') start(); else addEventListener('load', start); }

  // ---- 2. sentences light up word by word as they are read; the words still waiting can be read too (3 to 1, on the dark ground and on the bright one)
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
    lit.push({ el: p, words: words, was: [], pinned: p.classList.contains('pinned'), low: +/\d+/.exec(getComputedStyle(p).color)[0] < 120 ? .56 : .42 });
  });
  function read() {
    lit.forEach(function (l) {
      var r = l.el.getBoundingClientRect(); if (r.top > H * 1.2 || r.bottom < -H * .5) { if (l.done === (r.top < 0)) return; }
      l.done = r.top < 0;
      var a = l.pinned ? part(H * .98 - r.top, 0, H * .52) : part(H * .84 - r.top, 0, r.height + H * .26), n = l.words.length, e = a * (n + 5);
      l.words.forEach(function (w, i) { var u = Math.round(clamp((e - i) / 5) * 30) / 30; if (l.was[i] === u) return; l.was[i] = u; w.style.opacity = mix(l.low, 1, u); if (w.firstElementChild) w.style.transform = u < 1 ? 'scale(' + mix(.58, 1, u) + ')' : 'none'; });
    });
  }

  // ---- 4a. the city: where everything lies in its round window. Lengths on the ground are in metres; the window shows ALL of them across for the whole city, NEAR for one branch
  var places = $('.places'), town = null, ALL = 19050, NEAR = 7600, MID = [9650, 12150], SIZE = [20778, 23611];
  if (places && !still) town = { ems: $$('.lights .em', places).map(function (e) { return { el: e, key: e.dataset.em, m: e.dataset.m.split(',').map(Number) }; }), on: 0, light: function (v) { if (v !== town.on) { town.on = v; if (town.draw) town.draw(); } },
    at: function (k) { var m = town.ems.filter(function (e) { return e.key === k; })[0].m; return [town.x + (m[0] - MID[0]) * town.D / ALL, town.y + (m[1] - MID[1]) * town.D / ALL]; } };
  function see() { if (!town) return; var w = $('.win', places), D = w.offsetWidth; town.D = D; town.x = w.offsetLeft + D / 2; town.y = w.offsetTop + D / 2; }

  // ---- 3. the family table: the small round picture in the sentence grows until the whole table fills the screen; then the page goes down to the plate in its middle, which stays and turns
  var table = $('.table');
  if (table && !still) (function () {
    var pin = $('.pin', table), iris = $('.iris', table), inn = $('.in', iris), img = $('img', iris), red = $('.red', table), ground = $('.back', red), over = $('.over', table), dish = $('.dish', table), hole = $('.hole', table), back = $('.back', hole), turn = $('.turn', table), rise = $('.rise', table), dot = $('.o-table', table), words = $('.pinned', table), g = {};
    var main = {
      measure: function (s) {
        var h = pin.offsetHeight, D = Math.ceil(Math.hypot(W, h) * 1.03), b = pin.getBoundingClientRect(), f = dot.getBoundingClientRect(), pd = wide ? Math.min(H * 1.02, W * .66) : Math.min(W * 1.34, H * .98), tall = W / h <= .8;
        var A = tall ? 1080 / 1742 : 1.6, pw = Math.max(W, h * A), ph = pw / A;
        s.len = parseFloat(getComputedStyle(rise).paddingTop) - h - H * .08; red.style.setProperty('--dd', D + 'px');  // the picture's own moment; after it the words come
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
          m = look(g, x, y, r, mix(g.dx, cx, k), mix(g.dy, cy, k), r / (g.dr * Math.pow(R / g.dr, u * u * u)));
        } else {
          var e = swing(z), c1 = g.pd / 2 / g.pr; r = mix(R, g.pd / 2, e); x = mix(W / 2, g.x1, e); y = mix(g.h / 2, g.y1, e);
          m = look(g, x, y, r, mix(cx, g.px, e), mix(cy, g.py, e), Math.pow(c1, e));
        }
        show(iris, a > 0 && z < 1); show(over, z > .16); show(red, z > 0); show(words, z < .1); round(red, g.D, W / 2, g.h / 2, 1, ground, W / 2, g.h / 2, 1);
        round(iris, g.D, x, y, r / R, inn, m[0], m[1], m[2]);
        round(dish, g.pd, x + (g.px - m[0]) * m[2], y + (g.py - m[1]) * m[2], g.pr * m[2] / (g.pd / 2));
        v = Math.max(.001, wave(part(z, .16, .5))); hole.style.transform = 'scale(' + v + ')'; back.style.transform = 'scale(' + 1 / v + ')'; dish.classList.toggle('down', v === 1);
        spin();
      }
    };
    scene(table, main);
    // The end of the table: the red ground and the plate close together into the ember on Gardens Street. The city stands behind them already.
    var last = $$('.sig', table).pop();
    if (town) scene(table, {
      measure: function (s) { s.len = H * .9; s.top += s.h - g.h - s.len; },
      draw: function (p) {
        var R = g.D / 2, E = 5, u = Math.pow(swing(part(p, 0, .9)), 1.15), r = pow(R, E, u), k = (R - r) / (R - E), at = town.at('gardens'), x = mix(W / 2, at[0], k), y = mix(g.h / 2, at[1], k), q = Math.pow(1 - u, 1.7) * r / R, rd = r * mix(g.pd / 2 / R, .88, Math.min(1, u * 1.15));
        if (p > 0) { show(red, u < 1); show(over, u < 1); round(red, g.D, x, y, r / R, ground, x, y, 1); round(dish, g.pd, x + (g.x1 - W / 2) * q, y + (g.y1 - g.h / 2) * q, rd / (g.pd / 2)); }
        else if (main.p === 1) { round(red, g.D, W / 2, g.h / 2, 1, ground, W / 2, g.h / 2, 1); round(dish, g.pd, g.x1, g.y1, 1); }
        last.style.opacity = 1 - part(p, 0, .16); town.light(part(p, .7, 1));
      }
    });
    var spin = function () { var t = clamp((window.scrollY - table.offsetTop - g.h * .8) / (table.offsetHeight - g.h * 1.8)); turn.style.transform = 'rotate(' + ((ar ? 1 : -1) * (t * 150 - 40)).toFixed(2) + 'deg)'; };
    addEventListener('scroll', function () { requestAnimationFrame(spin); }, { passive: true });
    land.charcoal = function () { return $('#h-sig').getBoundingClientRect().top + window.scrollY - H * .2; };
  })();

  // ---- 4b. the branches: the city glides from ember to ember as the names pass
  if (town) (function () {
    var pin = $('.pin', places), city = $('.win:not(.aq) .city', places), aq = $('.aq', places), aqin = $('.back', aq), aqcity = $('.city', aq), me = $('.me', places), list = $('.list', places), rows = $$('.br', list), stops = [], sc = null, now = null;
    var place = function (k) { return town.ems.filter(function (e) { return e.key === k; })[0]; };
    scene(places, sc = {
      measure: function (s) {
        var h = pin.offsetHeight, D = town.D, line = H * (wide ? .5 : .7), y0 = H * .9 + line; s.len = s.h - h;
        city.style.width = D * SIZE[0] / NEAR + 'px'; city.style.height = D * SIZE[1] / NEAR + 'px';
        aqcity.style.width = D * 7749 / 7400 + 'px'; aqcity.style.height = D * 8868 / 7400 + 'px'; aqcity.style.transform = 'translate3d(' + (D / 2 - D * 3874 / 7400) + 'px,' + (D / 2 - D * 4434 / 7400) + 'px,0)';
        var mid = function (el) { var r = el.getBoundingClientRect(); return r.top + window.scrollY - s.top + r.height / 2; };
        stops = [{ y: y0 + H * .1, m: MID, k: NEAR / ALL }].concat($$('.br', list).map(function (li) { var e = place(li.dataset.br); return { y: mid(li), li: li, key: li.dataset.br, m: e ? e.m : null, k: 1 }; }));
        s.line = line;
      },
      draw: function (p, s) {
        var y = p * s.len, Y = y + s.line, i = 0, n = stops.length;
        while (i < n - 2 && Y > stops[i + 1].y) i++;
        var a = stops[i], b = stops[i + 1], e = swing(part((Y - a.y) / (b.y - a.y), .14, .86)), m, k, o = 0, d;
        if (a.m && b.m) {
          if (a.k !== b.k) { k = pow(a.k, b.k, e); m = [0, 1].map(function (j) { return b.m[j] - (b.m[j] - a.m[j]) * a.k * (1 - e) / k; }); }
          else { d = Math.hypot(b.m[0] - a.m[0], b.m[1] - a.m[1]); k = 1 - Math.min(.52, d / 26000) * Math.sin(Math.PI * e); m = [mix(a.m[0], b.m[0], e), mix(a.m[1], b.m[1], e)]; }
        } else if (a.m) { m = a.m; k = a.k * (1 - .45 * e); o = wave(part(e, .2, 1)); }
        else { m = b.m; k = b.k * (.55 + .45 * e); o = 1 - wave(part(e, 0, .8)); }
        town.cam = [m, k]; town.draw();
        show(aq, o > 0); if (o > 0) { aq.style.transform = 'scale(' + o + ')'; aqin.style.transform = 'scale(' + 1 / o + ')'; }
        var c = e < .5 ? a : b; if (c !== now) { now = c; rows.forEach(function (li) { li.classList.toggle('on', li === c.li); }); $$('.em', places).forEach(function (x) { x.classList.toggle('on', c.key ? x.dataset.em === c.key : x.dataset.em === 'gardens'); }); }
      }
    });
    // The picture of the streets, and the embers over it: they keep their size, and go out where the window ends.
    town.draw = function () {
      if (!town.cam) return; var m = town.cam[0], k = town.cam[1], D = town.D, f = D / NEAR * k, w = D * SIZE[0] / NEAR, h = D * SIZE[1] / NEAR;
      city.style.transform = 'translate3d(' + (D / 2 - m[0] / SIZE[0] * w * k) + 'px,' + (D / 2 - m[1] / SIZE[1] * h * k) + 'px,0) scale(' + k + ')';
      town.ems.forEach(function (e, i) {
        var x = (e.m[0] - m[0]) * f, y = (e.m[1] - m[1]) * f, first = e.key === 'gardens', v = first ? part(town.on, 0, .25) : wave(part(town.on, .2 + i * .07, .42 + i * .07));
        e.el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; e.el.style.opacity = v * (1 - part(Math.hypot(x, y) / D * 2, .86, .99));
      });
      if (town.me) { var q = (town.me[0] - m[0]) * f, t = (town.me[1] - m[1]) * f; me.style.transform = 'translate3d(' + q + 'px,' + t + 'px,0)'; me.style.opacity = 1 - part(Math.hypot(q, t) / D * 2, .86, .99); }
    };
    land.branches = function () { return places.getBoundingClientRect().top + window.scrollY + H * .9; };
    rows.forEach(function (li) { land[li.id] = function () { var r = li.getBoundingClientRect(); return r.top + r.height / 2 + window.scrollY - sc.line; }; });   // a link that names a branch
    town.sorted = function () { rows = $$('.br', list); now = null; measure(); };
  })();

  // ---- 5. the menu: the last ember opens into the bright room; there the eight dishes stand on a round table and go round with the finger
  var menu = $('.menu');
  if (menu && !still) (function () {
    var hole = $('.hole', menu), back = $('.back', menu), g = {}, room = $('.eight', menu), leaf = $('.page', menu), lis = $$('li', room), n = lis.length, step = Math.PI * 2 / n, dir = ar ? -1 : 1, pos = 0, extra = 1.6, front = -1, t = {}, z = [];
    scene(menu, {
      measure: function (s) {
        var h = $('.leaf', menu).offsetHeight, x = town ? town.x : W / 2, y = town ? town.y : h / 2, D = 2 * Math.ceil(Math.hypot(Math.max(x, W - x), Math.max(y, h - y)) + 2);
        s.len = H * .8; g = { x: x, y: y, D: D }; hole.style.setProperty('--dd', D + 'px');
        // the round table: the front dish as large as the room allows, the way round it, and how far back it goes
        var w = room.offsetWidth, he = room.offsetHeight, told = $$('.told', room), li0 = lis[0], jd = $('.jd', told[0]), foot = Math.max.apply(null, told.map(function (x) { return x.offsetHeight; })) + H * (wide ? .05 : .024) + (wide ? 0 : 8), up = he - foot, dw = Math.min(w * (wide ? .34 : .74), up * (wide ? .8 : .92));
        t = { told: told, w: w, dw: dw, rx: wide ? Math.min(w * .37, dw * 1.35) : w * .6, y: up - dw * .4, ry: Math.min(up - dw * .72, dw * .5) };
        room.style.setProperty('--dw', dw + 'px'); room.style.setProperty('--tw', 2 * t.rx + dw * 1.16 + 'px'); room.style.setProperty('--th', (t.ry + dw * .34) * 1.42 + 'px'); room.style.setProperty('--ty', t.y - t.ry / 2 + dw * .16 + 'px'); front = -1; t.cx = dw / 2; t.cy = li0.offsetHeight / 2; t.ox = told[0].offsetLeft; t.oy = told[0].offsetTop; lay();
        room.style.setProperty('--at', t.y - dw * .38 + told[0].offsetTop + jd.offsetTop + jd.offsetHeight / 2 + 'px');
      },
      draw: function (p) {
        var R = g.D / 2, r = pow(3, R, Math.pow(swing(part(p, .04, 1)), .8));
        hole.classList.toggle('ajar', p > .04); round(hole, g.D, g.x, g.y, r / R, back, g.x, g.y, 1); leaf.style.opacity = wave(part(p, .34, .66));
        extra = 1.6 * (1 - wave(part(p, .2, 1))); lay();
      }
    });
    function lay() {
      if (!t.dw) return;
      lis.forEach(function (li, i) {
        var a = (i - pos + extra) * step, c = Math.cos(a), s = mix(.34, 1, Math.pow((1 + c) / 2, 1.25)), q = Math.round(c * 50) + 60;
        var x = dir * Math.sin(a) * t.rx, up = (1 - c) / 2 * t.ry, k = 1 / s;
        li.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + (t.y - up - t.dw * .38).toFixed(2) + 'px,0) scale(' + s.toFixed(4) + ')';
        // The words of a dish near the front stay where they are read, in the middle, while the dish goes by: its own way and size are taken back.
        if (c > .3) t.told[i].style.transform = 'translate(' + ((1 - k) * (t.cx - t.ox) - k * x).toFixed(2) + 'px,' + ((1 - k) * (t.cy - t.oy) + k * up).toFixed(2) + 'px) scale(' + k.toFixed(4) + ')';
        if (z[i] !== q) { z[i] = q; li.style.zIndex = q; }
      });
      var f = ((Math.round(pos - extra) % n) + n) % n; if (f !== front) { front = f; lis.forEach(function (li, i) { li.classList.toggle('front', i === f); }); }
    }
    var turnTo = function (to, v) { glide(room, pos, to, v || 0, function (x) { pos = x; lay(); }); };
    // The front dish follows the finger exactly: it lies on a circle, so the way along the glass is turned into a part of the turn.
    drag(room, { start: function () { return pos; }, move: function (p0, dx) { pos = p0 - dir * Math.asin(Math.max(-1, Math.min(1, dx / t.rx))) / step; lay(); },
      end: function (p0, dx, v) { var by = Math.abs(dx) > 12 || Math.abs(v) > .2 ? -dir * (Math.abs(v) > .2 ? Math.sign(v) : Math.sign(dx)) : 0; turnTo(Math.round(p0) + by, -dir * v / t.rx / step); } });
    $$('.turns button', room).forEach(function (b) { b.addEventListener('click', function () { turnTo(Math.round(pos) + +b.dataset.by); }); });
    lis.forEach(function (li, i) {
      var a = $('a', li), near = function () { var d = ((i - pos) % n + n) % n; return pos + (d > n / 2 ? d - n : d); };
      a.addEventListener('click', function (e) { if (i !== front) { e.preventDefault(); turnTo(Math.round(near())); } });
      a.addEventListener('focus', function () { if (a.matches(':focus-visible')) { pos = Math.round(near()); lay(); } });
    });
    land.menu = function () { return menu.getBoundingClientRect().top + window.scrollY + H * .8 + 1; };
  })();

  // ---- the finger: what it holds follows it exactly; let go, it glides on from the finger's own speed and comes to rest. One swipe is one step.
  function drag(el, o) {
    var id = null, x0, y0, st, held = false, trail = [];
    el.addEventListener('pointerdown', function (e) { if (id !== null || e.button) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; held = false; trail = [[e.timeStamp, x0]]; if (el.glide) { cancelAnimationFrame(el.glide); el.glide = 0; } st = o.start(); });
    addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return; var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!held) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; if (Math.abs(dy) > Math.abs(dx)) { id = null; o.end(st, 0, 0); return; } held = true; el.classList.add('held'); try { el.setPointerCapture(id); } catch (x) {} }
      trail.push([e.timeStamp, e.clientX]); if (trail.length > 6) trail.shift(); o.move(st, dx);
    });
    var up = function (e) {
      if (e.pointerId !== id) return; id = null; el.classList.remove('held'); if (!held) { o.end(st, 0, 0); return; }
      var a = trail[0], b = trail[trail.length - 1], v = b[0] > a[0] && e.timeStamp - b[0] < 80 ? (b[1] - a[1]) / (b[0] - a[0]) : 0; o.end(st, e.clientX - x0, v); el.addEventListener('click', stop, true); setTimeout(function () { el.removeEventListener('click', stop, true); }, 60);
    };
    var stop = function (e) { e.preventDefault(); e.stopPropagation(); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  function glide(el, a, b, v, step, done) {   // v: steps a millisecond at the start
    if (el.glide) cancelAnimationFrame(el.glide); el.glide = 0; if (Math.abs(b - a) < .001) { step(b); if (done) done(); return; }
    var T = Math.max(320, Math.min(620, 320 + 260 * Math.abs(b - a))), t0 = 0; if (v * (b - a) < 0) v = 0; v = Math.min(Math.abs(v), 2.6 * Math.abs(b - a) / T) * Math.sign(b - a);
    (function f(t) { if (!t0) t0 = t; var u = clamp((t - t0) / T), h = u * u * (3 - 2 * u), k = u * (1 - u) * (1 - u); step(mix(a, b, h) + v * T * k); if (u < 1) el.glide = requestAnimationFrame(f); else { el.glide = 0; if (done) done(); } })(performance.now());
  }

  // ---- 6. the reels: the bright ground closes into one round film; it runs without sound, and at its end the next one comes to the middle
  var reels = $('.reels');
  if (reels && !still) (function () {
    var pin = $('.pin', reels), ring = $('.ring', reels), lis = $$('li', ring), n = lis.length, disc = $('.shut', reels), back = $('.back', disc), cap = $('.cap', reels), hold = $('.hold', reels), run = $('.run', reels), g = {}, pos = 0, mid = -1, dir = ar ? -1 : 1, seen = false, open = false, off = false, v = null, C = 1.14, saver = (navigator.connection || {}).saveData;
    var d = function (i) { var x = ((i - pos) % n + n) % n; return x > n / 2 ? x - n : x; };
    scene(reels, {
      measure: function (s) { var h = pin.offsetHeight, D = cover(h); s.len = H * .74; g = { h: h, D: D, rd: ring.offsetHeight, x: W / 2, y: ring.offsetTop + ring.offsetHeight / 2 }; disc.style.setProperty('--dd', D + 'px'); lay(); },
      draw: function (p) {
        var R = g.D / 2, u = swing(part(p, .06, 1)), r = pow(R, g.rd / 2 - 1, u), k = (R - r) / (R - g.rd / 2 + 1), x = mix(W / 2, g.x, k), y = mix(g.h / 2, g.y, k);
        show(disc, u < 1); round(disc, g.D, x, y, r / R, back, x, y, 1); if (open !== u > .9) { open = u > .9; film(); }
      }
    });
    function lay() {
      lis.forEach(function (li, i) { var x = d(i), a = Math.abs(x); li.style.transform = 'translate3d(' + (dir * Math.sign(x) * C * g.rd * Math.log(1 + a)).toFixed(2) + 'px,0,0) scale(' + (1 / (1 + a)).toFixed(4) + ')'; li.style.opacity = 1 - part(a, 2.2, 3.1); show(li, a < 3.1); });
      var m = ((Math.round(pos) % n) + n) % n; if (m !== mid) { mid = m; lis.forEach(function (li, i) { li.classList.toggle('mid', i === m); $('button', li).tabIndex = i === m ? 0 : -1; }); cap.textContent = $('button', lis[m]).dataset.name; }
    }
    // One film at a time: the one in the middle. It is fetched whole, so that every phone can play it from the browser's own memory.
    function film() {
      var li = lis[mid], b = $('button', li), go = seen && open && !off && !still && !document.hidden && !busy && !saver;
      if (v && v.li !== li) { var old = v; v = null; old.pause(); setTimeout(function () { old.remove(); if (old.src) URL.revokeObjectURL(old.src); }, 320); run.style.strokeDashoffset = 1; }
      if (!go) { if (v) v.pause(); return; }
      if (!v) {
        v = document.createElement('video'); v.li = li; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.style.opacity = 0; var it = v;
        v.addEventListener('playing', function () { it.style.transition = 'opacity .3s'; it.style.opacity = 1; }, { once: true });
        v.addEventListener('timeupdate', function () { if (it === v && it.duration) run.style.strokeDashoffset = 1 - it.currentTime / it.duration; });
        v.addEventListener('ended', function () { if (it === v && !off) turnTo(Math.round(pos) + 1); }); resume(v, function () { if (it === v) film(); });
        whole(body.dataset.root + 'assets/video/' + b.dataset.film + '.mp4').then(function (x) { if (it !== v) return; it.src = URL.createObjectURL(x); b.appendChild(it); film(); }).catch(function () {});
      } else if (v.src && v.paused && !v.ended) { var q = v.play(); if (q && q.catch) q.catch(function () {}); }
    }
    var turnTo = function (to, s) { glide(ring, pos, to, s || 0, function (x) { pos = x; lay(); }, film); };
    drag(ring, { start: function () { return pos; }, move: function (p0, dx) { pos = p0 - dir * Math.sign(dx) * (Math.exp(Math.abs(dx) / C / g.rd) - 1); lay(); },
      end: function (p0, dx, s) { var by = Math.abs(dx) > 12 || Math.abs(s) > .2 ? -dir * (Math.abs(s) > .2 ? Math.sign(s) : Math.sign(dx)) : 0; turnTo(Math.round(p0) + by, -dir * s / C / g.rd); } });
    $$('.turns [data-by]', reels).forEach(function (b) { b.addEventListener('click', function () { turnTo(Math.round(pos) + +b.dataset.by); }); });
    lis.forEach(function (li, i) { li.addEventListener('click', function (e) { if (i !== mid) { e.stopPropagation(); turnTo(Math.round(pos + d(i))); } }, true); });
    hold.addEventListener('click', function () { off = !off; press(hold, off); film(); });
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; film(); }, { threshold: .25 }).observe(ring);
    asks.push(film); quiet.push(film);
  })();
  function press(b, off) { b.setAttribute('aria-pressed', off); b.setAttribute('aria-label', off ? b.dataset.off : b.dataset.on); }

  // ---- 7. guests: one voice after another; the ring round the button shows when the next one comes
  (function () {
    var box = $('.voices'); if (!box || still || !window.IntersectionObserver) return;
    var figs = $$('figure', box), bar = $('.guests .turns'), hold = $('.hold', bar), run = $('.run', bar), i = 0, off = false, seen = false, clock = null; bar.hidden = false;
    function next(by) {
      var a = figs[i], b = figs[i = (i + by + figs.length) % figs.length];
      figs.forEach(function (f) { f.className = f === a ? 'off' : f === b ? 'on' : ''; });
      a.animate({ opacity: [1, 0] }, { duration: 220, fill: 'forwards' }).onfinish = function () { this.cancel(); if (a !== figs[i]) a.className = ''; };
      b.animate({ clipPath: ['circle(0% at 50% 50%)', 'circle(75% at 50% 50%)'] }, { duration: 760, delay: 170, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
      time();
    }
    function time() { if (clock) clock.cancel(); clock = run.animate({ strokeDashoffset: [1, 0] }, { duration: 4200 + 38 * figs[i].textContent.length }); clock.onfinish = function () { next(1); }; if (off || !seen) clock.pause(); }
    hold.addEventListener('click', function () { off = !off; press(hold, off); if (clock) off ? clock.pause() : clock.play(); });
    $$('[data-by]', bar).forEach(function (b) { b.addEventListener('click', function () { next(+b.dataset.by); }); });
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (!clock) time(); else if (seen && !off) clock.play(); else clock.pause(); }, { threshold: .4 }).observe(box);
  })();

  // ---- 8. contact: a round window opens on the telephone, becomes the whole screen, and closes on the dial; then the number lights up figure by figure
  var contact = $('.contact');
  if (contact && !still) (function () {
    var pin = $('.pin', contact), free = getComputedStyle(pin).overflowY === 'visible', ph = $('.phone', contact), inn = $('.in', ph), ct = $('.ct', contact), title = $('h2', ct), no = $('.no', ct), figs = $$('i', no), was = [], g = {};
    scene(contact, {
      measure: function (s) {
        var h = pin.offsetHeight, D = cover(h), tall = W / h <= .8, A = tall ? 3244 / 5232 : 7846 / 5233, pw = Math.max(W, h * A), b = pin.getBoundingClientRect(), t = title.getBoundingClientRect(), q = no.getBoundingClientRect(), room = q.top - t.bottom, d;
        d = wide ? Math.min(W * .34, H * .5, q.top - b.top - H * .1) : Math.min(W * .74, H * .4, room - 2);
        s.top -= h; s.len = h + H; var pad = parseFloat(getComputedStyle(ct).paddingLeft);
        g = { h: h, D: D, a: h / s.len, pw: pw, ph: pw / A, px: (tall ? .496 : .7916) * pw, py: .458 * pw / A, c: d / 2 / (900 / (tall ? 3244 : 7846) * pw), r: d / 2, x: wide ? (ar ? pad + d / 2 : W - pad - d / 2) : W / 2, y: wide ? q.top - b.top - d / 2 - H * .02 : t.bottom - b.top + room / 2 };
        ph.style.setProperty('--dd', D + 'px'); inn.style.width = pw + 'px'; inn.style.height = g.ph + 'px';
      },
      draw: function (p, s) {
        // While the chapter still comes up, the window opens over the one before it: the photograph then reaches as far as the screen does.
        g.up = free ? Math.max(0, 1 - Math.min(p, goal(s)) / g.a) * g.h * 1.06 : 0;
        var R = g.D / 2, a = g.a, o = swing(part(p, a * .25, a * .98)), z = swing(part(p, a + (1 - a) * .1, a + (1 - a) * .78)), cx = g.pw / 2, cy = g.ph / 2, r, x, y, m, k;
        if (z <= 0) { var r0 = Math.min(W * .3, g.r); r = pow(r0, R, o); k = (r - r0) / (R - r0); x = W / 2; y = g.h * mix(.36, .5, o); m = look(g, x, y, r, mix(g.px, cx, k), mix(g.py, cy + (y - g.h / 2), k), 1); }
        else { r = pow(R, g.r, z); k = (R - r) / (R - g.r); x = mix(W / 2, g.x, k); y = mix(g.h / 2, g.y, k); m = look(g, x, y, r, mix(cx, g.px, k), mix(cy, g.py, k), pow(1, g.c, z)); }
        round(ph, g.D, x, y, r / R, inn, m[0], m[1], m[2]); ct.style.opacity = z > 0 || p >= a ? 1 : 0;   // the words wait behind the photograph
        var e = part(p, a + (1 - a) * .55, 1) * (figs.length + 2);
        figs.forEach(function (f, i) { var v = Math.round((.24 + .76 * clamp((e - i) / 2)) * 40) / 40; if (was[i] !== v) { was[i] = v; f.style.opacity = v; } });
      }
    });
    land.contact = function () { return contact.getBoundingClientRect().top + window.scrollY + H; };
  })();

  // ---- 10. the end: the red ground closes into the round sign
  var foot = $('.foot');
  if (foot && !still) (function () {
    var pin = $('.pin', foot), disc = $('.shut', foot), ground = $('.back', disc), sign = $('.sign', foot), g = {};
    scene(foot, {
      measure: function (s) { var h = pin.offsetHeight, D = cover(h); s.len = H * .66; g = { h: h, D: D, r: sign.offsetWidth / 2, x: sign.offsetLeft + sign.offsetWidth / 2, y: sign.offsetTop + sign.offsetHeight / 2 }; disc.style.setProperty('--dd', D + 'px'); },
      draw: function (p) { var R = g.D / 2, u = 1 - Math.pow(1 - p, 1.9), r = pow(R, g.r - 1, u), k = (R - r) / (R - g.r + 1), x = mix(W / 2, g.x, k), y = mix(g.h / 2, g.y, k); show(disc, u < 1); round(disc, g.D, x, y, r / R, ground, x, y, 1); }
    });
  })();

  // ---- the frame: on a laptop the names step aside while the page goes on, and come back as soon as it goes back
  var head = $('.top'), was = 0;
  function top() { var y = window.scrollY; if (Math.abs(y - was) < 6 && y > 4) return; head.classList.toggle('away', y > H * .5 && y > was); head.classList.toggle('solid', y > H * .5); was = y; }
  function aside() { was = window.scrollY; head.classList.toggle('away', was > H * .5); head.classList.toggle('solid', was > H * .5); }   // a chapter that was asked for by its name has the window to itself

  // The six names on a phone: a page of their own that opens out of the button that was pressed.
  var sheet = $('#sheet');
  function from(e, el) { var b = (e && e.currentTarget || el).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }
  function iris(el, at, back) {
    if (still || !el.animate) return null;
    var far = Math.hypot(Math.max(at[0], innerWidth - at[0]), Math.max(at[1], innerHeight - at[1])) + 4, c = ['circle(0px at ' + at[0] + 'px ' + at[1] + 'px)', 'circle(' + far + 'px at ' + at[0] + 'px ' + at[1] + 'px)'];
    return el.animate({ clipPath: back ? c.reverse() : c }, { duration: back ? 380 : 560, easing: 'cubic-bezier(.65,0,.15,1)', fill: back ? 'forwards' : 'none' });
  }
  function opens(d, after, to) {
    var spot = [0, 0], shut = function (then) { var a = iris(d, to && to() || spot, true), end = function () { d.close(); if (a) a.cancel(); if (after) after(); if (then) then(); }; if (a) a.onfinish = end; else end(); };
    $('[data-close]', d).addEventListener('click', function () { shut(); }); d.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
    return { open: function (at) { spot = at; d.showModal(); iris(d, spot); }, shut: shut };
  }
  var names = sheet && sheet.showModal && opens(sheet);
  if (names) $$('[data-sheet]').forEach(function (b) { b.addEventListener('click', function (e) { names.open(from(e)); }); });

  // ---- from one chapter to the other: nothing rushes past; the chapter opens as a circle out of the name that was pressed
  function where(id) { var el = document.getElementById(id); if (land[id]) return land[id](); if (!el || id === 'cover') return 0; return el.getBoundingClientRect().top + window.scrollY - (id === 'franchise' || !id.indexOf('br-') ? H * .12 : 0); }
  function settle() { scenes.forEach(function (s) { s.p = goal(s); s.d = s.p; s.draw(s.p, s); }); lit.forEach(function (l) { l.done = null; }); read(); top(); each.forEach(function (f) { f(); }); }
  function go(id, at, before) {
    var el = document.getElementById(id), to = function () { if (before) before(); window.scrollTo(0, Math.max(0, Math.round(where(id)))); settle(); aside(); came.forEach(function (f) { f(id); }); if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); } };
    if (still || !at || !document.startViewTransition) to();
    else { root.style.setProperty('--vx', at[0] + 'px'); root.style.setProperty('--vy', at[1] + 'px'); root.style.setProperty('--vr', Math.hypot(Math.max(at[0], innerWidth - at[0]), Math.max(at[1], innerHeight - at[1])) + 8 + 'px'); document.startViewTransition(to); }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.origin !== location.origin || a.pathname !== location.pathname) return;
    var id = a.hash.slice(1); if (!document.getElementById(id)) return; e.preventDefault(); if (location.hash !== a.hash) history.pushState(1, '', a.hash);
    var inside = names && sheet.contains(a), vt = !still && document.startViewTransition; if (inside && !vt) { names.shut(function () { go(id); }); return; }
    go(id, e.detail ? [e.clientX, e.clientY] : from(null, a), inside ? function () { sheet.close(); } : null);
  });
  // The browser's back and forward keys: the page stands again where it stood. A name typed into the address leads to its chapter.
  try { if (history.state === null) history.replaceState(1, ''); } catch (x) {}
  addEventListener('popstate', function (e) { if (!e.state) { go(location.hash.slice(1) || 'cover'); return; } var n = 4; (function f() { settle(); if (n--) requestAnimationFrame(f); })(); });
  // Opened at a place that has a name: the page stands there as soon as everything has its size, and until the visitor goes on; the browser's own jump to the name would end somewhere
  // else. Opened again, or with the back key, it stands where the browser puts it.
  var first = location.hash.slice(1), how = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], free = !document.getElementById(first) || !!how && how.type !== 'navigate', early = true;
  function stand() { if (free || !early) return; var y = Math.max(0, Math.round(where(first))); if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y); settle(); aside(); came.forEach(function (f) { f(first); }); }
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { addEventListener(k, function () { free = true; }, { capture: true, passive: true, once: true }); });
  addEventListener('scroll', function () { if (!early) return; if (free) { if (how && how.type !== 'navigate') settle(); } else stand(); }, { passive: true });
  addEventListener('load', function () { setTimeout(function () { stand(); early = false; }, 600); });
  // Another page of the site opens out of the name that was pressed as well: assets/js/round-first.js asks for this point there.
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (a && a.origin === location.origin && a.pathname !== location.pathname && !a.target) try { sessionStorage.setItem('mankal-at', JSON.stringify(e.detail ? [e.clientX, e.clientY] : from(null, a))); } catch (x) {} }, true);
  // The other language opens at the same chapter.
  $$('[data-lang]').forEach(function (a) { var base = a.getAttribute('href'); a.addEventListener('click', function () {
    var at = 'cover'; ['story', 'charcoal', 'branches', 'menu', 'contact', 'franchise'].forEach(function (id) { if (document.getElementById(id) && where(id) <= window.scrollY + H * .4) at = id; });
    a.setAttribute('href', base + (at === 'cover' ? '' : '#' + at)); try { localStorage.setItem('mankal-lang', a.hreflang); } catch (x) {}
  }); });
  // Whoever goes through the page with the keyboard finds each chapter open.
  document.addEventListener('focusin', function (e) {
    var t = e.target; if (still || !t.matches || !t.matches(':focus-visible') || t.closest('dialog')) return;
    var y = t.closest('.leaf') ? where('menu') : t.closest('.reels .pin') ? reels.getBoundingClientRect().top + window.scrollY + H * .76 : t.closest('.ct') ? where('contact') : t.closest('.foot') ? 1e7 : t.closest('.osm') ? where('branches') : null;
    if (y !== null) { if (Math.abs(y - window.scrollY) > 4) { window.scrollTo(0, y); settle(); } } else if (t.closest('.br')) t.closest('.br').scrollIntoView({ block: 'center' });
  });

  // ---- films with sound, in a round window that becomes the whole screen
  var box = $('#show');
  if (box && box.showModal) (function () {
    var v = $('video', box), name = $('.cap b', box), link = $('.cap a', box), kept = null, stop = function () { v.onerror = null; v.pause(); v.removeAttribute('src'); v.load(); if (kept) { URL.revokeObjectURL(kept); kept = null; } busy = false; quiet.forEach(function (f) { f(); }); }, win = opens(box, stop);
    link.addEventListener('click', function () { v.pause(); });
    $$('[data-film]').forEach(function (b) { b.addEventListener('click', function (e) {
      var f = b.dataset.film, src = body.dataset.root + 'assets/video/' + f + (f.indexOf('reel') ? '-' + (v.canPlayType('video/mp4; codecs="av01.0.05M.08"') === 'probably' ? 'av1' : v.canPlayType('video/mp4; codecs="hvc1.1.6.L93.90"') === 'probably' ? 'hevc' : 'h264') : '') + '.mp4', at = from(null, b);
      busy = true; quiet.forEach(function (f) { f(); }); name.textContent = b.dataset.name || ''; box.setAttribute('aria-label', b.dataset.name || '');
      link.hidden = !b.dataset.code && !b.dataset.tube; if (!link.hidden) { link.href = b.dataset.tube || 'https://www.instagram.com/reel/' + b.dataset.code + '/'; link.textContent = b.dataset.link || box.dataset.insta; }
      v.poster = b.dataset.poster || body.dataset.root + 'assets/img/s/' + f + '.webp'; v.muted = false;
      // A film that breaks off on the way is fetched whole and goes on from the browser's own memory.
      v.onerror = function () { v.onerror = null; whole(src).then(function (x) { if (!busy) return; v.src = kept = URL.createObjectURL(x); var q = v.play(); if (q && q.catch) q.catch(function () {}); }).catch(function () {}); };
      v.src = src; win.open(at); var p = v.play(); if (p && p.catch) p.catch(function () {});
    }); });
  })();

  // ---- the hours, by the clock of Amman, read again every minute
  function hours() {
    var now; try { var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Amman', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()), q = function (k) { return +p.filter(function (x) { return x.type === k; })[0].value; }; now = q('hour') % 24 * 60 + q('minute'); } catch (e) { return; }
    $$('[data-hours]').forEach(function (el) { var h = el.dataset.hours.split(',').map(Number), open = now >= h[0] && now < h[1] || now + 1440 < h[1]; if (!el.dataset.all) el.dataset.all = el.textContent; el.classList.toggle('now', open); el.textContent = (open ? el.dataset.open : el.dataset.shut) + ' \u00B7 ' + el.dataset.all; });
  }
  hours(); setInterval(hours, 60000);

  // ---- "sort by distance": only after a press; the position is used here, on the visitor's own device, and is neither sent nor kept. The distances are straight lines, and the page says so.
  var near = $('.near');
  if (near && navigator.geolocation) (function () {
    var btn = $('button', near), say = $('p', near), list = $('.list'), usual = $$('.br', list), label = btn.textContent, t = near.dataset, sorted = false, wait = false, me = $('.me'), figure = function (n) { return n < 10 ? n.toFixed(1) : String(Math.round(n)); };
    var rad = function (x) { return x * Math.PI / 180; }, km = function (a, b) { var s = Math.sin(rad(b[0] - a[0]) / 2), q = Math.sin(rad(b[1] - a[1]) / 2); return 12742 * Math.asin(Math.sqrt(s * s + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * q * q)); };
    var again = function () { if (town && town.sorted) town.sorted(); };
    near.hidden = false;
    btn.addEventListener('click', function () {
      if (wait) return;
      if (sorted) { usual.forEach(function (li) { list.appendChild(li); $('.far', li).hidden = true; }); sorted = false; btn.textContent = label; say.textContent = ''; if (me) me.hidden = true; if (town) town.me = null; again(); return; }
      wait = true; btn.setAttribute('aria-disabled', 'true'); btn.textContent = t.busy; say.textContent = '';
      var no = function () { wait = false; btn.removeAttribute('aria-disabled'); btn.textContent = label; say.textContent = t.no; again(); };
      try { navigator.geolocation.getCurrentPosition(function (pos) {
        var c = pos.coords, at = [c.latitude, c.longitude]; wait = false; sorted = true; btn.removeAttribute('aria-disabled'); btn.textContent = t.back;
        usual.map(function (li) { return [km(at, li.dataset.at.split(',').map(Number)), li]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x) { var f = $('.far', x[1]); f.textContent = t.far.replace('{n}', figure(x[0])); f.hidden = false; list.appendChild(x[1]); });
        say.textContent = t.done + (c.accuracy > 2000 ? ' ' + t.rough.replace('{n}', figure(c.accuracy / 1000)) : '');
        if (town) { town.me = [(at[1] - 35.795) / .22 * 20778, (32.065 - at[0]) / .213 * 23611]; me.hidden = false; }
        again();
      }, no, { timeout: 12000, maximumAge: 60000, enableHighAccuracy: false }); } catch (x) { no(); }
    });
  })();

  // ---- the franchise inquiry. The answers are checked; what is wrong is said only after a field was left or the button was pressed. While no address is set (ENQUIRY in content.js) nothing is
  // sent anywhere, and the page says so; "it has reached Al Mankal" is said only after the receiver has answered.
  var ask = $('#ask'), go1 = $('[data-form]');
  if (ask && ask.showModal && go1) (function () {
    var win = opens(ask), form = $('form', ask), btn = $('[type=submit]', form), tell = $('.tell', form), wrong = $('.wrong', form), done = $('.done', ask), t = form.dataset, label = btn.textContent, wait = false, ref = null;
    go1.hidden = false; go1.addEventListener('click', function (e) { win.open(from(e)); });
    var latin = function (s) { return String(s).replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[\u06F0-\u06F9]/g, function (c) { return c.charCodeAt(0) - 0x6F0; }); };
    var RULE = { name: function (v) { return v.length >= 2; }, place: function (v) { return v.length >= 2; }, email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }, phone: function (v) { var n = v.replace(/\D/g, '').length; return /^\+?[\d\s().\/-]+$/.test(v) && n >= 7 && n <= 15; } };
    var value = function (el) { var v = el.value.trim(); return el.name === 'phone' ? latin(v) : v; }, must = Object.keys(RULE).map(function (k) { return { el: form.elements[k], err: $('#e-' + k, form), name: $('label[for=q-' + k + ']', form).textContent }; });
    function check(f, say) {
      var ok = RULE[f.el.name](value(f.el)); if (!ok && !say) return ok;
      f.err.textContent = ok ? '' : f.el.dataset.say; f.err.hidden = ok; if (ok) { f.el.removeAttribute('aria-invalid'); f.el.removeAttribute('aria-describedby'); } else { f.el.setAttribute('aria-invalid', 'true'); f.el.setAttribute('aria-describedby', f.err.id); }
      if (ok && !wrong.hidden) { var a = $('[data-for=' + f.el.id + ']', wrong); if (a) a.parentNode.remove(); if (!$('li', wrong)) wrong.hidden = true; }
      return ok;
    }
    must.forEach(function (f) { f.el.addEventListener('input', function () { if (!f.err.hidden) check(f, true); }); f.el.addEventListener('blur', function () { if (f.el.value.trim()) check(f, true); }); });
    // The keyboard's own key goes on to the next answer, and after the last one puts the keyboard away; it never sends a letter that is only half written.
    var all = $$('.f input,.f textarea', form); all.forEach(function (el, i) { if (el.tagName === 'INPUT') el.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); if (all[i + 1]) all[i + 1].focus(); else el.blur(); }); });
    var state = function (on) { wait = on; btn.textContent = on ? t.sending : label; if (on) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled'); }, speak = function (w) { tell.textContent = w; if (w) tell.scrollIntoView({ block: 'nearest' }); };
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (wait) return; speak(''); var bad = must.filter(function (f) { return !check(f, true); });
      if (bad.length) {
        var p = document.createElement('p'), ul = document.createElement('ul'); p.textContent = t.check;
        bad.forEach(function (f) { var li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + f.el.id; a.dataset.for = f.el.id; a.textContent = f.name + ': ' + f.el.dataset.say; a.addEventListener('click', function (x) { x.preventDefault(); x.stopPropagation(); f.el.focus(); }); li.appendChild(a); ul.appendChild(li); });
        wrong.replaceChildren(p, ul); wrong.hidden = false; ask.scrollTop = 0; wrong.focus(); return;
      }
      wrong.hidden = true; if (!t.to) { speak(t.off); return; }
      var data = { lang: root.lang }; [].forEach.call(form.elements, function (el) { if (el.name) data[el.name] = value(el); }); data.ref = ref = ref || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
      state(true); speak(t.sending); var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 15000);
      // An answer in the field that nobody sees is a robot's: it is told that all is well, and nothing is sent.
      (data.website ? Promise.resolve({ ok: true }) : fetch(t.to, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctl.signal })).then(function (r) { if (!r.ok) throw 0; clearTimeout(timer); state(false); speak(''); form.hidden = true; done.hidden = false; done.focus(); }).catch(function () { clearTimeout(timer); state(false); speak(t.fail); });
    });
  })();

  // A chapter's moving layers are kept ready only while it is near the screen; its pictures come then too, also those that wait beyond the window's sides,
  // and are unpacked before they are needed: the circle that shows them does not wait for them.
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('near-by', e.isIntersecting); if (e.isIntersecting) $$('img', e.target).forEach(function (i) { i.loading = 'eager'; if (i.decode) i.decode().catch(function () {}); }); }); }, { rootMargin: '70% 0px' }); $$('.table,.places,.menu,.reels,.contact,.foot').forEach(function (el) { io.observe(el); }); }

  addEventListener('resize', function () { if (root.clientWidth !== W || ruler.offsetHeight !== H) measure(); });
  var size = function () { measure(); stand(); };
  window.MK = { ar: ar, still: still, $: $, $$: $$, clamp: clamp, part: part, mix: mix, drag: drag, glide: glide, opens: opens, from: from, land: land, each: each, sized: sized, came: came, size: size, go: go, wide: function () { return wide; }, high: function () { return H; } };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  addEventListener('load', size);
  size();
})();

// AL MANKAL. What moves on this site is always one of the restaurant's own things: the film of the grill goes into the plate of the year, a match lights the long grill and the fire comes along
// with the page, plates are set down and turn, the printed card is leafed through, the plates of the four dishes roll. Words never move and never wait. Everything that moves is moved by
// transform and opacity only, so a phone draws it without effort. Without scripts, or for a visitor who asked for less movement, every page stands complete.
(function () {
  'use strict';
  var root = document.documentElement, body = document.body, ar = root.lang === 'ar', way = ar ? -1 : 1, still = !root.classList.contains('moves');
  var $ = function (s, at) { return (at || document).querySelector(s); }, $$ = function (s, at) { return [].slice.call((at || document).querySelectorAll(s)); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, part = function (p, a, b) { return clamp((p - a) / (b - a)); }, mix = function (a, b, t) { return a + (b - a) * t; };
  var swing = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; }, wave = function (t) { return t * t * (3 - 2 * t); }, pow = function (a, b, t) { return a * Math.pow(b / a, t); };
  var mod = function (a, n) { return ((a % n) + n) % n; }, fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches, IO = window.IntersectionObserver;
  var W = 0, H = 0, sign = 0, wide = false, busy = false;                     // the width; the height while the phone's own bars show; the sign's height; whether a film with sound is open
  var quiet = [], sized = [], came = [], asks = [];                            // who keeps still meanwhile; who wants to know of a new size, or that a chapter was reached; films to ask again
  var each = [], land = {};                                                    // who follows every movement of the page; names that have a place of their own on it (the menu page's dishes)

  var ruler = document.createElement('i'); ruler.setAttribute('aria-hidden', 'true');
  ruler.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; body.appendChild(ruler);

  // ---- films. A phone in Low Power Mode, or an app's own browser, may refuse to start one, and a phone may stop one by itself: it is asked for again at the next touch, click or key, when
  // the page comes back to the front, and, when it was stopped, by itself, four times at most. Each film is fetched whole, with two more tries on a weak connection.
  var ask4 = function () { asks.forEach(function (f) { f(); }); };
  ['touchend', 'click', 'keydown'].forEach(function (k) { addEventListener(k, ask4, { capture: true, passive: true }); }); addEventListener('pageshow', ask4); document.addEventListener('visibilitychange', ask4);
  function resume(v, run) { var n = 0; v.addEventListener('pause', function () { setTimeout(function () { if (n < 4 && v.paused && !v.ended) { n++; run(); } }, 350); }); }
  function whole(url, n) {
    return fetch(url).then(function (r) { return r.ok ? r.blob() : Promise.reject(r.status); }).catch(function (x) { if (x === 404 || n > 1) throw x; return new Promise(function (ok) { setTimeout(ok, 900); }).then(function () { return whole(url, (n || 0) + 1); }); });
  }
  // A picture that a script works on is taken apart away from the page, where the browser can do that.
  function bitmap(url) {
    return (window.createImageBitmap ? whole(url).then(function (b) { return createImageBitmap(b); }) : Promise.reject()).catch(function () { return new Promise(function (yes, no) { var i = new Image(); i.onload = function () { yes(i); }; i.onerror = no; i.src = url; }); });
  }
  function kinds(all) { var v = document.createElement('video'); return all.filter(function (f) { return v.canPlayType('video/mp4; codecs="' + f[1] + '"') === 'probably'; }).map(function (f) { return f[0]; }); }
  var go1 = function (v) { var q = v.play(); if (q && q.catch) q.catch(function () {}); }, saver = function () { var c = navigator.connection || {}; return c.saveData || /2g/.test(c.effectiveType || ''); };
  function press(b, off) { b.setAttribute('aria-pressed', off); b.setAttribute('aria-label', off ? b.dataset.off : b.dataset.on); }

  // ---- what follows the page. Each of these has a place it should be at (goal) for every position of the page, and comes along by a few hundredths of a second, so the steps of a mouse
  // wheel become one movement.
  var scenes = [], asleep = true, last = 0;
  function scene(o) { o.v = o.d = NaN; scenes.push(o); return o; }
  function measure() {
    W = root.clientWidth; H = ruler.offsetHeight; wide = W >= 900; sign = $('#top').offsetHeight;
    scenes.forEach(function (s) { s.measure(s); }); sized.forEach(function (f) { f(); }); settle(); wake();
  }
  function tick(t) {
    var dt = Math.min(60, t - last), more = false, y = window.scrollY; last = t;
    scenes.forEach(function (s) {
      var g = s.goal(y), d = g - s.v;
      if (!(Math.abs(d) > s.eps)) s.v = g; else { s.v += d * (1 - Math.exp(-dt / s.ms)); more = true; }
      if (s.v !== s.d) { s.d = s.v; s.draw(s.v); }
    });
    names(); each.forEach(function (f) { f(); }); if (more) requestAnimationFrame(tick); else asleep = true;
  }
  function wake() { if (asleep) { asleep = false; last = performance.now(); requestAnimationFrame(tick); } }
  function settle() { var y = window.scrollY; scenes.forEach(function (s) { if (s.now) s.now(y); s.v = s.d = s.goal(y); s.draw(s.v); }); names(); each.forEach(function (f) { f(); }); }
  addEventListener('scroll', wake, { passive: true });
  var topOf = function (el) { return el.getBoundingClientRect().top + window.scrollY; };

  // ---- 1. the opening: the film stands on the border as long as there is room for it, gets round, and goes into the plate that is the 9 of 1985 (the ٥ of ١٩٨٥)
  var open = $('.open'), film = open && $('video', open), small = false;
  if (open && !still) (function () {
    var box = $('.box', open), win = $('.film', open), lens = $('.lens', win), pic = $('.pic', win), band = $('.band', open), ring = $('.nine svg', open), ember = $('.still', ring), roll = $('.roll', ring), btn = $('.b-film', open), g = null;
    scene({ ms: 50, eps: .0005, goal: function (y) { return g ? clamp(y / g.b) : 0; },
      measure: function () {
        var o = box.getBoundingClientRect(), n = ring.getBoundingClientRect(), w = n.width, h = o.height, r = w * 43 / 116, D = Math.ceil(Math.hypot(W, h) * 1.02), cy = n.top + w / 2 - o.top, r1 = Math.min(r * 2.3, h / 3), a = Math.max(90, h - 2 * r1 - 16);
        g = { h: h, D: D, r: r, r1: r1, x: n.left + w / 2 - o.left, y: cy, hh: Math.ceil(Math.max(h, cy + r + 2)), a: a, b: Math.max(a + 70, Math.min(a + 150, cy - 76)) };
        win.classList.add('on'); win.style.height = g.hh + 'px'; lens.style.width = lens.style.height = D + 'px'; pic.style.width = W + 'px'; pic.style.height = h + 'px';
      },
      draw: function (p) {
        if (!g) return;
        // t: the film gets round and smaller with the room between the sign and the headline; d: it goes down into the plate
        var R = g.D / 2, Y = p * g.b, t = clamp(Y / g.a), d = wave(part(Y, g.a * .96, g.b)), c0 = g.h / 2 / R, c = mix(c0, 1, wave(part(t, 0, .94))), r = mix(R, Math.max(g.r1, (g.h - Y - 14 * t) / (1 + c)), wave(part(t, 0, .6)));
        r = mix(r, g.r, d); var x = mix(W / 2, g.x, wave(part(t, .05, 1))); x = g.x > W / 2 ? Math.min(g.x, Math.max(x, W - r)) : Math.max(g.x, Math.min(x, r));
        var y = mix(g.h - r * c, g.y, d), B = Math.min(g.hh, Math.max(g.h, d ? y + r : 0)), T = Math.max(0, y - r), s = r / R, k = (1 - s) / (1 - g.r / R);
        // what the window shows: never past the edge of the picture
        var l = Math.max(0, x - r), e = Math.min(W, x + r), b = Math.min(B, y + r), z = Math.max(pow(1, g.r * 3.7 / g.h, Math.pow(k, 3)), (e - l) / W, (b - T) / g.h), mx = W / 2, my = g.h / 2;
        mx = Math.max((x - l) / z, Math.min(W - (e - x) / z, mx)); my = Math.max((y - T) / z, Math.min(g.h - (b - y) / z, my));
        win.style.transform = 'translate3d(0,' + (B - g.hh) + 'px,0)'; lens.style.transform = 'translate3d(' + (x - R) + 'px,' + (y - R + g.hh - B) + 'px,0) scale(' + s + ')';
        pic.style.transform = 'translate3d(' + (R - mx * z / s) + 'px,' + (R - my * z / s) + 'px,0) scale(' + z / s + ')';
        var half = r * Math.sqrt(Math.max(0, 1 - c * c)); band.style.clipPath = p ? 'inset(0 ' + Math.max(0, W - x - half) + 'px 0 ' + Math.max(0, x - half) + 'px)' : 'none'; band.style.visibility = half > 2 ? 'visible' : 'hidden';
        ember.style.opacity = 1 - part(d, .5, .96); roll.setAttribute('transform', 'rotate(' + (-way * 216 * k).toFixed(2) + ' 58 58)');
        btn.style.opacity = 1 - part(t, .04, .16); btn.style.visibility = t > .16 ? 'hidden' : 'visible'; small = t > .8; burn();
      }
    });
  })();
  // The film is fetched whole, when the page has everything else. In the plate it shows only its fire (from 2.2 to 5.9 seconds).
  var seen0 = false, off0 = false, shape = '';
  function burn() { if (film && small && film.duration && (film.currentTime > 5.82 || film.currentTime < 2.2)) film.currentTime = 2.2; }
  function play() { if (film && film.src && seen0 && !off0 && !busy && !document.hidden && film.paused) go1(film); }
  function start() {
    if (!film || still || saver()) return;
    var tall = matchMedia('(max-aspect-ratio: 1/1)').matches, me = tall ? 'tall' : 'wide', big = !tall && W * Math.min(2, window.devicePixelRatio || 1) > 1400; if (shape === me) return; shape = me;
    var can = kinds([['av1', 'av01.0.08M.08'], ['hevc', 'hvc1.1.6.L120.90']]).map(function (k) { return me + (big ? '-1080-' : '-720-') + k; }).concat(me + '-720-h264');
    film.classList.remove('on'); film.muted = true;
    (function next() { var k = can.shift(); if (!k || shape !== me) return; film.onerror = next; whole(body.dataset.root + 'assets/video/cover-' + k + '.mp4').then(function (b) { if (shape !== me) return; if (film.src) URL.revokeObjectURL(film.src); film.src = URL.createObjectURL(b); play(); }).catch(function () {}); })();
  }
  if (film && !still) {
    var hold0 = $('.b-film', open);
    film.addEventListener('playing', function () { film.classList.add('on'); hold0.hidden = false; }); film.addEventListener('timeupdate', burn); resume(film, play); asks.push(play); quiet.push(function () { if (busy) film.pause(); else play(); });
    hold0.addEventListener('click', function () { off0 = !off0; press(hold0, off0); if (off0) film.pause(); else play(); });
    if (IO) new IO(function (e) { seen0 = e[e.length - 1].isIntersecting; if (seen0) play(); else film.pause(); }).observe(open);
    if (document.readyState === 'complete') start(); else addEventListener('load', start); sized.push(function () { if (shape) start(); });
  }

  // ---- 2. the years: a match lights the long grill at 1985, and the fire comes along with the page to today. What has burned once goes on burning.
  var fire = (function () {       // the flame: 48 photographs of one, grey on black, coloured here once (assets/img/coal/flame.webp, 8 by 6)
    var sheet = null, wait = null, cw = 0, ch = 0;
    return {
      get: function (then) {
        if (sheet) return then(); if (wait) return wait.push(then); wait = [then];
        bitmap(body.dataset.root + 'assets/img/coal/flame.webp').then(function (pic) { return new Promise(function (done) {
          var k = W * (window.devicePixelRatio || 1) > 1600 ? 1 : .5, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), row = [], n = 0, f, v; c.width = pic.width * k; c.height = pic.height * k; cw = c.width / 8; ch = c.height / 6;
          for (v = 0; v < 256; v++) { f = v / 255; row.push([Math.min(255, 196 + 150 * f), Math.min(255, 34 + 250 * Math.pow(f, 1.25)), Math.min(255, 4 + 190 * Math.pow(f, 2.6)), 255 * wave(part(f, .05, .58))]); }
          (function next() {        // one row of eight at a time, so that the page never stands still for it
            x.drawImage(pic, 0, n * pic.height / 6, pic.width, pic.height / 6, 0, n * ch, c.width, ch); var d = x.getImageData(0, n * ch, c.width, ch), p = d.data, i, y, q;
            for (i = 0, y = 0; y < ch; y++) { f = part(ch - y, ch * .02, ch * .17); for (q = 0; q < c.width; q++, i += 4) { v = row[p[i]]; p[i] = v[0]; p[i + 1] = v[1]; p[i + 2] = v[2]; p[i + 3] = v[3] * f; } }
            x.putImageData(d, 0, n * ch); if (++n < 6) setTimeout(next, 12); else { sheet = c; done(); }
          })();
        }); }).catch(function () {}).then(function () { var all = wait; wait = null; all.forEach(function (w) { w(); }); });      // without its picture the coals glow all the same
      },
      put: function (x, n, at, foot, h, flip, alpha) { if (!sheet) return; var w = h * cw / ch, i = Math.floor(n) % 48; x.globalAlpha = alpha; if (flip) { x.save(); x.translate(at, 0); x.scale(-1, 1); x.translate(-at, 0); } x.drawImage(sheet, (i % 8) * cw, Math.floor(i / 8) * ch, cw, ch, at - w / 2, foot - h, w, h); if (flip) x.restore(); }
    };
  })();
  var years = $('.years');
  if (years && !still) (function () {
    var grill = $('.grill', years), hot = $('.hot', grill), hin = $('.in', hot), front = $('.front', grill), fin = $('.in', front), lick = $('.lick', years), match = $('.match', years), stick = $('img', match), head = $('canvas', match), stops = $$('.st,.family,.end', years);
    var g = {}, lit = false, far = 0, f = 0, heat = 0, gust = 0, flames = [], running = false, t0 = 0, ctx = lick.getContext('2d'), hx = head.getContext('2d'), M = 260, hand = 0;
    var s = scene({ ms: 170, eps: .6,
      goal: function (y) { if (!lit && y + H * .74 > g.top) strike(y); if (!lit) return 0; far = Math.max(far, Math.min(g.h, Math.max(M * .55, y + H * .64 - g.top))); return far; },
      now: function (y) { if (y + H * .3 > g.top && !lit) { lit = true; heat = 1; match.style.display = 'none'; } },   // opened in the middle of the page: it burns already
      measure: function () {
        var r = years.getBoundingClientRect(), b = grill.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); M = wide ? 320 : 190;
        g = { top: r.top + window.scrollY, h: r.height, x: b.left - r.left, w: b.width, d: d, cw: Math.round(b.width * (wide ? 1.9 : 2.3)), ch: wide ? 440 : 250 }; if (far) far = Math.min(far, g.h);
        g.cx = g.x + g.w / 2 - g.cw / 2; lick.width = g.cw * d; lick.height = g.ch * d; lick.style.width = g.cw + 'px'; lick.style.height = g.ch + 'px'; front.style.height = M + 'px';
        stops.forEach(function (el) { el.at = topOf(el) - g.top + (el.classList.contains('family') ? 0 : Math.min(H * .16, 120)); });
        // the flames of the front: small ones where the coals are just catching, the tall ones behind them
        var n = wide ? 15 : 9; flames = []; for (var i = 0; i < n; i++) { var u = (i + .5) / n, z = (i * .618) % 1; flames.push({ x: .5 + (((i * .382 + .21) % 1) - .5) * .74, y: u * (wide ? 250 : 138), h: (wide ? 92 : 52) * (.55 + .95 * Math.sin(Math.PI * Math.min(1, .16 + u * .78)) * (.7 + .5 * z)), p: i * 17 % 48, s: .82 + .34 * z, flip: i % 2 }); }
        flames.sort(function (a, b) { return b.y - a.y; });
      },
      draw: function (v) {
        gust = Math.min(1, gust * .9 + Math.abs(v - f) / 90); f = v; var e = f - M;
        hot.style.transform = 'translate3d(0,' + (e - g.h) + 'px,0)'; hin.style.transform = 'translate3d(0,' + (g.h - e) + 'px,0)'; front.style.transform = 'translate3d(0,' + e + 'px,0)'; fin.style.transform = 'translate3d(0,' + -e + 'px,0)'; fin.style.height = g.h + 'px';
        lick.style.transform = 'translate3d(' + g.cx + 'px,' + (f - g.ch + 26) + 'px,0)';
        if (lit) stops.forEach(function (el) { if (!el.lit && f > el.at) { el.lit = true; el.classList.add('lit'); } });
      }
    });
    // The match comes from the free side with its flame, touches the first coals, and goes again.
    function strike(y) {
      if (lit || hand) return; if (y > g.top || !match.animate) { lit = true; heat = 1; burnOn(); return; } hand = 1;
      fire.get(function () {
        var mw = Math.min(W * (wide ? .3 : .62), 430), flip = !ar, hw = wide ? 96 : 76, hh = hw * 1.5, x = g.x + g.w * (ar ? .42 : .58), y0 = wide ? 40 : 30, out = (flip ? 1 : -1) * (wide ? 420 : W * .7), at = function (dx, dy) { return 'translate3d(' + (x + dx) + 'px,' + (y0 + dy) + 'px,0)'; };
        match.style.display = 'block'; stick.style.cssText = 'width:' + mw + 'px;' + (flip ? 'left:0;transform-origin:0 50%;transform:rotate(-13deg) scaleX(-1) translateX(-100%)' : 'right:0;transform-origin:100% 50%;transform:rotate(13deg)'); head.width = hw * g.d; head.height = hh * g.d; head.style.cssText = 'width:' + hw + 'px;height:' + hh + 'px;left:' + -hw / 2 + 'px;top:' + (-hh + 8) + 'px';
        burnOn(); hand = 2;
        match.animate([{ transform: at(out, -90) }, { transform: at(0, 0) }], { duration: 720, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }).onfinish = function () {
          lit = true; t0 = performance.now(); wake();
          setTimeout(function () { match.animate([{ transform: at(0, 0), opacity: 1 }, { transform: at(out * .7, -70), opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' }).onfinish = function () { match.style.display = 'none'; hand = 3; }; }, 420);
        };
      });
    }
    // The flames themselves, thirty pictures a second, and only while their place is on the screen.
    var then = 0, here = false;
    function burnOn() { if (!running) { running = true; fire.get(function () { requestAnimationFrame(frame); }); } }
    function frame(t) {
      var y = window.scrollY - g.top, show = !document.hidden && !busy && here && (f > y - 60 && f - g.ch < y + window.innerHeight + 60 || hand === 2); if (!show && !(hand === 2)) { running = false; return; }
      requestAnimationFrame(frame); if (t - then < 31) return; then = t; var q = t / 1000 * 25;
      if (lit) heat = Math.min(1, heat + .035); gust *= .93;
      if (hand === 2 && head.isConnected) { hx.setTransform(g.d, 0, 0, g.d, 0, 0); var hw = head.width / g.d, hh = head.height / g.d; hx.clearRect(0, 0, hw, hh); hx.globalCompositeOperation = 'lighter'; fire.put(hx, q, hw / 2, hh, hh * .78, false, 1); fire.put(hx, q * .9 + 20, hw / 2, hh, hh * .5, true, .9); }
      ctx.setTransform(g.d, 0, 0, g.d, 0, 0); ctx.clearRect(0, 0, g.cw, g.ch); if (!heat) return; ctx.globalCompositeOperation = 'lighter';
      flames.forEach(function (a, i) { var k = wave(part(heat, i / flames.length * .5, .5 + i / flames.length * .5)), foot = g.ch - 26 - a.y; if (!k || f - a.y < 4) return; fire.put(ctx, q * a.s + a.p, g.cw / 2 + (a.x - .5) * g.w, foot + 6, a.h * k * (1 + .42 * gust) * (1 + .07 * Math.sin(t / 310 + i * 2)), a.flip, .92 * k); });
    }
    if (IO) new IO(function (e) { here = e[e.length - 1].isIntersecting; if (here) { fire.get(function () {}); if (lit) burnOn(); } }, { rootMargin: '30% 0px' }).observe(years);
    addEventListener('scroll', function () { if (here && lit) burnOn(); }, { passive: true }); document.addEventListener('visibilitychange', function () { if (here && lit) burnOn(); }); quiet.push(function () { if (here && lit) burnOn(); });
  })();
  // the family table: the picture draws back a little while it goes by, and more and more of the table is seen
  var table = $('.family .view');
  if (table && !still) (function () { var img = $('img', table), a = 0, h = 1; scene({ ms: 90, eps: .0008, measure: function () { a = topOf(table); h = table.offsetHeight; }, goal: function (y) { return clamp((y + H - a) / (h + H)); }, draw: function (p) { img.style.transform = 'scale(' + mix(1.2, 1, wave(p)).toFixed(4) + ')'; } }); })();

  // ---- the mouse in a thing that goes along by itself: only when the hand brought it there, not when the page was scrolled under a mouse that lies still
  function mouse(el, f) {
    var on = false, say = function (x) { if (x !== on) { on = x; f(x); } };
    el.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) say(true); }); el.addEventListener('pointerleave', function () { say(false); });
  }

  // ---- the finger: what it holds follows it exactly; let go, it glides on from the finger's own speed and comes to rest. One swipe is one step.
  function drag(el, o) {
    var id = null, x0, y0, st, held = false, trail = [];
    el.addEventListener('pointerdown', function (e) { if (id !== null || e.button) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; held = false; trail = [[e.timeStamp, x0]]; if (el.glide) { cancelAnimationFrame(el.glide); el.glide = 0; } st = o.start(e); });
    addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return; var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!held) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; if (Math.abs(dy) > Math.abs(dx) && !(o.any && e.pointerType === 'mouse')) { id = null; o.end(st, 0, 0); return; } held = true; el.classList.add('held'); try { el.setPointerCapture(id); } catch (x) {} if (o.hand) o.hand(); }
      trail.push([e.timeStamp, e.clientX]); if (trail.length > 6) trail.shift(); o.move(st, dx, e);
    });
    var up = function (e) {
      if (e.pointerId !== id) return; id = null; el.classList.remove('held'); if (!held) { o.end(st, 0, 0); return; }
      var a = trail[0], b = trail[trail.length - 1], v = b[0] > a[0] && e.timeStamp - b[0] < 80 ? (b[1] - a[1]) / (b[0] - a[0]) : 0; o.end(st, e.clientX - x0, v, e); el.addEventListener('click', stop, true); setTimeout(function () { el.removeEventListener('click', stop, true); }, 60);
    };
    var stop = function (e) { e.preventDefault(); e.stopPropagation(); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  function glide(el, a, b, v, step, done, ms) {   // v: steps a millisecond at the start
    if (el.glide) cancelAnimationFrame(el.glide); el.glide = 0; if (still || Math.abs(b - a) < .001) { step(b); if (done) done(); return; }
    var T = ms || Math.max(320, Math.min(620, 320 + 260 * Math.abs(b - a))), t0 = 0; if (v * (b - a) < 0) v = 0; v = Math.min(Math.abs(v), 2.6 * Math.abs(b - a) / T) * Math.sign(b - a);
    (function f(t) { if (!t0) t0 = t; var u = clamp((t - t0) / T), h = u * u * (3 - 2 * u), k = u * (1 - u) * (1 - u); step(mix(a, b, h) + v * T * k); if (u < 1) el.glide = requestAnimationFrame(f); else { el.glide = 0; if (done) done(); } })(performance.now());
  }

  // ---- 3. the signature: the whole plate turns a little further every now and then, and with the finger or the mouse
  var dish1 = $('.dish1');
  if (dish1 && !still) (function () {
    var turn = $('.turn', dish1), a = -24 * way, seen = false, v = 0, hold = false, raf = 0, mid, was, by, clock = 0;
    var lay = function (x) { a = x; turn.style.transform = 'rotate(' + a.toFixed(2) + 'deg)'; }, at = function (e) { return Math.atan2(e.clientY - mid[1], e.clientX - mid[0]) * 180 / Math.PI; }; lay(a);
    function on() { clearTimeout(clock); clock = setTimeout(function () { if (seen && !hold && !document.hidden && !busy) glide(turn, a, a + 40 * way, 0, lay, on, 1900); else on(); }, 4600); }
    function run() { v *= .955; lay(a + v); if (Math.abs(v) > .03) raf = requestAnimationFrame(run); else { raf = 0; on(); } }
    drag(dish1, { any: true,
      start: function (e) { var r = dish1.getBoundingClientRect(), p = parseFloat(getComputedStyle(dish1).paddingTop); cancelAnimationFrame(raf); if (turn.glide) { cancelAnimationFrame(turn.glide); turn.glide = 0; } hold = true; mid = [r.left + r.width / 2, r.top + p + (r.height - p) / 2]; was = at(e); v = 0; return 0; },
      move: function (st, dx, e) { by = at(e) - was; if (by > 180) by -= 360; if (by < -180) by += 360; was += by; v = mix(v, by, .5); lay(a + by); }, end: function () { hold = false; v = Math.max(-16, Math.min(16, v)); if (Math.abs(v) > .2) run(); else on(); } });
    if (IO) new IO(function (e) { var s = e[e.length - 1].isIntersecting; if (s && !seen) glide(turn, a, a + 48 * way, 0, lay, on, 1500); seen = s; }, { threshold: .3 }).observe(dish1);
  })();

  // ---- strips that go along by themselves, without an end: slowly, and not while a mouse, a finger or the keyboard is in them, nor off the screen, nor after the button said stop
  function strip(box, o) {
    var ul = $('ul', box), own = [].slice.call(ul.children), hold = $('.hold', box.parentNode), x = 0, v = 0, S = 0, pad = 0, over = false, keys = false, seen = false, off = false, held = false, aim = null, t0 = 0, run = false, me = {};
    box.classList.add('run'); hold.hidden = false;
    function fill() {
      var st = getComputedStyle(ul), gap = parseFloat(st.columnGap) || 0; pad = (function (h, r) { return way > 0 ? h.left - r.left : r.right - h.right; })($('.hd', box.parentNode).firstElementChild.getBoundingClientRect(), box.getBoundingClientRect()); S = own.reduce(function (n, li) { return n + li.offsetWidth + gap; }, 0); if (!S) return;
      var sets = Math.ceil((W + 40) / S) + 1, n = ul.children.length / own.length;
      for (; n < sets; n++) own.forEach(function (li) { var c = li.cloneNode(true); c.classList.add('copy'); c.setAttribute('aria-hidden', 'true'); $$('a,button', c).forEach(function (b) { b.tabIndex = -1; }); $$('video', c).forEach(function (b) { b.remove(); }); ul.appendChild(c); });
      lay();
    }
    function lay() { var d = mod(x - pad, S); ul.style.transform = 'translate3d(' + (S - d < .02 ? 0 : -way * d).toFixed(2) + 'px,0,0)'; }
    function step(t) {
      if (!seen || document.hidden) { run = false; return; } requestAnimationFrame(step); var dt = Math.min(50, t - t0 || 16); t0 = t; if (held) return;
      if (aim !== null) { var d = aim - x; x += d * (1 - Math.exp(-dt / 110)); if (Math.abs(d) < .5) { x = aim; aim = null; } lay(); return; }
      var to = off || busy || over || keys ? 0 : o.speed; v += (to - v) * (1 - Math.exp(-dt / (Math.abs(v) > o.speed * 1.5 ? 420 : 260))); if (Math.abs(v) > .0004) { x += v * dt; lay(); }
    }
    function on() { if (!run && seen) { run = true; t0 = 0; requestAnimationFrame(step); } }
    drag(box, { start: function () { aim = null; held = true; v = 0; return x; }, move: function (x0, dx) { x = x0 - way * dx; lay(); }, end: function (x0, dx, s) { held = false; v = Math.max(-3.4, Math.min(3.4, -way * s)); } });
    box.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); aim = null; v = 0; x += way * e.deltaX; lay(); }, { passive: false });
    mouse(box, function (x) { over = x; });
    box.addEventListener('focusin', function (e) { if (!e.target.matches(':focus-visible')) return; keys = true; box.scrollLeft = 0; var li = e.target.closest('li'), i = own.indexOf(li), at; if (i < 0) return; at = Math.max(pad, Math.abs(li.offsetLeft + (way < 0 ? li.offsetWidth - ul.offsetWidth : 0)) - Math.max(pad, (W - li.offsetWidth) / 2) + pad); aim = at + Math.round((x - at) / S) * S; on(); });
    // a strip that holds only words is a place for the keyboard itself: the arrows lead from one slip to the next
    if (box.tabIndex === 0) box.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? way : e.key === 'ArrowLeft' ? -way : 0, one = S / own.length; if (!d || !S) return; e.preventDefault(); aim = Math.round(((aim === null ? x : aim) + d * one) / one) * one; on(); });
    box.addEventListener('focusout', function () { keys = false; }); box.addEventListener('scroll', function () { box.scrollLeft = 0; });
    hold.addEventListener('click', function () { off = !off; press(hold, off); if (o.changed) o.changed(off); });
    if (IO) new IO(function (e) { seen = e[e.length - 1].isIntersecting; on(); if (o.seen) o.seen(seen); }, { rootMargin: '60px 0px' }).observe(box);
    document.addEventListener('visibilitychange', on); sized.push(fill); me.off = function () { return off; };
    me.mid = function () { var best = null, b = 1e9; [].forEach.call(ul.children, function (li) { var r = li.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - W / 2); if (d < b) { b = d; best = li; } }); return best; };
    return me;
  }
  // The reels: the one in the middle plays, without sound. Each is fetched whole, so that every phone can play it from the browser's own memory.
  var reels = $('[data-strip=reels]');
  if (reels && !still) (function () {
    var seen = false, v = null, got = {}, me = strip(reels, { speed: .026, seen: function (s) { seen = s; film(); }, changed: film });
    function film() {
      var go = seen && !me.off() && !document.hidden && !busy && !saver(), li = go ? me.mid() : null;
      if (v && (!li || v.li !== li)) { var old = v; if (!li) { old.pause(); return; } v = null; old.pause(); old.style.opacity = 0; setTimeout(function () { old.remove(); old.removeAttribute('src'); old.load(); }, 320); }
      if (!li) return;
      if (!v) {
        var b = $('button', li), name = b.dataset.film, it = document.createElement('video'); v = it; it.li = li; it.muted = it.loop = it.playsInline = true; it.setAttribute('playsinline', ''); it.setAttribute('muted', ''); it.style.cssText = 'opacity:0;transition:opacity .3s';
        it.addEventListener('playing', function () { it.style.opacity = 1; }, { once: true }); resume(it, function () { if (it === v) film(); });
        (got[name] = got[name] || whole(body.dataset.root + 'assets/video/' + name + '.mp4').then(function (x) { return URL.createObjectURL(x); })).then(function (u) { if (it !== v) return; it.src = u; b.insertBefore(it, $('.nm', b)); film(); }).catch(function () { delete got[name]; });
      } else if (v.src && v.paused) go1(v);
    }
    setInterval(function () { if (seen) film(); }, 900); asks.push(film); quiet.push(film);
  })();
  var says = $('[data-strip=says]'); if (says && !still) strip(says, { speed: .021 });

  // ---- 4. the menu: the printed card of four pages, leafed through by its tabs or with the finger; and the four dishes of the house, whose plates roll in
  var card = $('#card');
  if (card) (function () {
    var tabs = $$('.tabs button', card), on = $('.tabs .on', card), room = $('.pages', card), pgs = $$('.pg', card), n = pgs.length, pos = 0, now = -1;
    function lay(x) {
      pos = x; var i = Math.max(0, Math.min(n - 1, Math.round(pos))); on.style.transform = 'translate3d(' + way * pos * 100 + '%,0,0)';
      pgs.forEach(function (p, k) { var d = k - pos, by = Math.abs(d) < .999; p.classList.toggle('by', by && k !== i); p.classList.toggle('on', k === i); p.style.transform = by && d ? 'translate3d(' + way * d * 100 + '%,0,0)' : ''; });
      if (i !== now) { now = i; tabs.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
    }
    var to = function (i, v) { glide(room, pos, Math.max(0, Math.min(n - 1, i)), v || 0, lay); };
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { to(i); }); });
    drag(room, { start: function () { return pos; }, move: function (p0, dx) { var p = p0 - way * dx / room.offsetWidth; lay(p < 0 ? p * .3 : p > n - 1 ? n - 1 + (p - n + 1) * .3 : p); },
      end: function (p0, dx, v) { var by = Math.abs(dx) > 12 || Math.abs(v) > .2 ? -way * (Math.abs(v) > .2 ? Math.sign(v) : Math.sign(dx)) : 0; to(Math.round(p0) + by, -way * v / room.offsetWidth); } });
    lay(0);
  })();
  var four = $('#four');
  if (four) (function () {
    var lis = $$('.plates li', four), plates = $$('.plates .plate', four), pick = $$('.pick button', four), n = lis.length, pos = 0, now = -1, step = 400, r = 200, seen = false, hover = false, keys = false;
    function lay(x) {
      pos = x; var i = mod(Math.round(pos), n);
      lis.forEach(function (li, k) { var d = mod(k - pos, n); if (d > n / 2) d -= n; var by = Math.abs(d) < .999; li.classList.toggle('by', by && k !== i); li.classList.toggle('on', k === i); plates[k].style.transform = by && d ? 'translate3d(' + (way * d * step).toFixed(2) + 'px,0,0) rotate(' + (way * d * step / r).toFixed(4) + 'rad)' : ''; });
      if (i !== now) { now = i; pick.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); }
    }
    var to = function (x, v) { four.classList.remove('run'); glide(four, pos, x, v || 0, lay, function () { pos = mod(pos, n); if (auto) { void four.offsetWidth; four.classList.add('run'); } }, 760); }, auto = !still, hand = function () { auto = false; four.classList.remove('run'); };
    pick.forEach(function (b, k) { b.addEventListener('click', function () { hand(); var d = mod(k - pos, n); to(pos + (d > n / 2 ? d - n : d)); }); });
    drag(four, { hand: hand, start: function () { return Math.round(pos); }, move: function (p0, dx) { lay(p0 - way * dx / step); }, end: function (p0, dx, v) { if (!dx && !v) { if (pos !== Math.round(pos)) to(Math.round(pos)); return; } var by = Math.abs(dx) > 12 || Math.abs(v) > .2 ? -way * (Math.abs(v) > .2 ? Math.sign(v) : Math.sign(dx)) : 0; to(p0 + by, -way * v / step); } });
    sized.push(function () { var p = plates[now < 0 ? 0 : now].offsetWidth; r = p / 2; step = (four.offsetWidth + p) / 2 + (wide ? 60 : 16); lay(pos); });
    lay(0); if (still) return;
    // They go round by themselves until someone chooses: the line over the name fills, then the next plate rolls in. It waits under the mouse, for the keyboard, and off the screen.
    var wait = function () { four.classList.toggle('wait', hover || keys || !seen || document.hidden || busy); };
    four.addEventListener('animationend', function (e) { if (e.animationName === 'fill' && auto) to(Math.round(pos) + 1); });
    mouse(four, function (x) { hover = x; wait(); });
    four.addEventListener('focusin', function (e) { keys = e.target.matches(':focus-visible'); wait(); }); four.addEventListener('focusout', function () { keys = false; wait(); }); document.addEventListener('visibilitychange', wait); quiet.push(wait);
    if (IO) new IO(function (e) { seen = e[e.length - 1].isIntersecting; wait(); }, { threshold: .5 }).observe(four); wait(); four.classList.add('run');
  })();

  // ---- the franchise, "beyond borders": a plate rolls along the gold border as the page goes by, and on over the edge
  var onward = $('.onward');
  if (onward && !still) (function () {
    var p = $('.plate', onward), a = 0, h = 1, r = 1;
    scene({ ms: 90, eps: .3, measure: function () { a = topOf(onward); h = onward.offsetHeight; r = p.offsetWidth / 2; }, goal: function (y) { return mix(-1.9 * r, W - .3 * r, part(y + H - a, h * .7, H + h * .1)); }, draw: function (x) { p.style.transform = 'translate3d(' + (way * x).toFixed(1) + 'px,0,0) rotate(' + (way * x / r).toFixed(4) + 'rad)'; } });
  })();

  // ---- 5. the branches: a name in the list, or its light on the map, shows where the branch is and everything one needs to get there
  var places = $('.places'), town = null;
  if (places) (function () {
    var SIZE = [20778, 23611], map = $('.map', places), city = $('.city[data-town=amman]', map), list = $('.list', places), rows = $$('.br', list), pins = $$('.pin', map), me = $('.me', map), mine = pins.filter(function (p) { return p.parentNode === city; }), base = 0, mw = 0, mh = 0, cam = null, now = null, box = null;
    var spot = function (p) { return [parseFloat(p.style.left) / 100 * SIZE[0], parseFloat(p.style.top) / 100 * SIZE[1]]; }, pin = function (k) { return pins.filter(function (p) { return p.dataset.pin === k; })[0]; };
    // the camera: the middle of what is seen, and how many metres of the town go across the map; it never looks past the edge of the picture
    function lens(x, y, span) { span = Math.min(span, SIZE[0], SIZE[1] * mw / mh); var h = span * mh / mw; return [Math.max(span / 2, Math.min(SIZE[0] - span / 2, x)), Math.max(h / 2, Math.min(SIZE[1] - h / 2, y)), span]; }
    function see(c) { cam = c; var z = mw / c[2] * SIZE[0] / base; city.style.transform = 'translate3d(' + (mw / 2 - c[0] / SIZE[0] * base * z).toFixed(2) + 'px,' + (mh / 2 - c[1] / SIZE[1] * base * SIZE[1] / SIZE[0] * z).toFixed(2) + 'px,0) scale(' + z.toFixed(5) + ')'; mine.forEach(function (p) { p.style.transform = 'scale(' + (1 / z).toFixed(4) + ')'; }); if (me) me.style.transform = 'scale(' + (1 / z).toFixed(4) + ')'; }
    function all() { var m = (wide ? 60 : 34) * box[4]; return lens((box[0] + box[2]) / 2, (box[1] + box[3]) / 2, Math.max(box[2] - box[0] + 2 * m, (box[3] - box[1] + 2 * m) * mw / mh)); }
    function fly(to) {
      if (still || !cam) return see(to); var a = cam, d = Math.hypot(a[0] - to[0], a[1] - to[1]), up = Math.min(.55, d / 21000);
      glide(map, 0, 1, 0, function (t) { var s = pow(a[2], to[2], t) * (1 + up * Math.sin(Math.PI * t)); see(lens(mix(a[0], to[0], t), mix(a[1], to[1], t), s)); }, null, 820);
    }
    function choose(k, move) {
      var aq = k === 'aqaba', p = k && pin(k), m = p && spot(p); now = k;
      rows.forEach(function (li) { var on = li.dataset.br === k; li.classList.toggle('on', on); $('h3 a', li).setAttribute('aria-expanded', on); }); pins.forEach(function (q) { q.classList.toggle('on', q.dataset.pin === k); }); map.classList.toggle('aq', aq);
      if (!aq && move) fly(k ? lens(m[0], m[1], wide ? 9200 : 7000) : all());
    }
    // On a phone the details lie under the name like a drawer: the names below slide down over them. The name that was pressed stays where it is under the finger.
    function pressed(li) {
      var k = li.dataset.br, was = rows.map(function (r) { return r.getBoundingClientRect().top; }), i = rows.indexOf(li); choose(wide || now !== k ? k : null, true);
      if (wide) { if (!still) $('.det', li).animate({ opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 300, easing: 'cubic-bezier(.23,1,.32,1)' }); return; }
      var d = li.getBoundingClientRect().top - was[i]; if (Math.abs(d) > 1) window.scrollBy(0, d);
      if (!still) rows.forEach(function (r, j) { var y = was[j] - r.getBoundingClientRect().top; if (Math.abs(y) > 1) r.animate({ transform: ['translateY(' + y + 'px)', 'none'] }, { duration: 380, easing: 'cubic-bezier(.32,.72,0,1)' }); });
    }
    rows.forEach(function (li) { var a = $('h3 a', li); a.setAttribute('role', 'button'); a.setAttribute('aria-controls', 'dt-' + li.dataset.br); $('.det', li).id = 'dt-' + li.dataset.br;
      a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pressed(li); }); a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
    var row = function (k) { return rows.filter(function (li) { return li.dataset.br === k; })[0]; };
    pins.forEach(function (p) { p.addEventListener('click', function () { if (now !== p.dataset.pin) pressed(row(p.dataset.pin)); }); });
    map.addEventListener('click', function (e) { if (!wide && now && !e.target.closest('.pin')) pressed(row(now)); });      // on a phone's small map a press beside the lights shows all of them again
    sized.push(function () {
      mw = map.offsetWidth; mh = map.offsetHeight; if (!mw) return; base = wide ? 1700 : 1000; city.style.width = base + 'px'; var at = mine.map(spot); box = [Math.min.apply(0, at.map(function (m) { return m[0]; })), Math.min.apply(0, at.map(function (m) { return m[1]; })), Math.max.apply(0, at.map(function (m) { return m[0]; })), Math.max.apply(0, at.map(function (m) { return m[1]; }))]; box[4] = (box[3] - box[1]) / mh * 1.1;
      see(!cam || !now || cam[2] > 12000 ? all() : lens(cam[0], cam[1], cam[2]));
    });
    town = { choose: choose, rows: rows, sorted: function () { rows = town.rows = $$('.br', list); }, me: function (lat, lng) { me.hidden = false; me.style.left = (lng - 35.795) / .22 * 100 + '%'; me.style.top = (32.065 - lat) / .213 * 100 + '%'; }, list: list };
    choose('gardens');
  })();

  // ---- the frame: the name of the chapter that is open; the phone's bar steps aside while the opening shows the same two buttons
  var NAMES = ['cover', 'story', 'menu', 'branches', 'contact', 'franchise'], tops = [], cur = '', bar = $('#bar'), links = $$('.top .side a,.sheet nav a').filter(function (a) { return a.hash && a.pathname === location.pathname; });
  function names() {
    if (!open) return; var y = window.scrollY + H * .42, id = 'cover'; tops.forEach(function (t) { if (t[1] <= y) id = t[0]; }); if (id === cur) return; cur = id;
    links.forEach(function (a) { if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  sized.push(function () { tops = NAMES.map(function (id) { var el = document.getElementById(id); return [id, el ? topOf(el) : 1e9]; }).filter(function (t) { return t[1] < 1e9; }); });
  if (open && bar && IO) new IO(function (e) { var on = e[e.length - 1].isIntersecting; bar.classList.toggle('off', on); $('#top').classList.toggle('reach', on); }, { rootMargin: '0px 0px -40px' }).observe($('.first .two', open));

  // ---- pages that lie over this one: they come up from below and go down again; the six names on a phone come down from the sign
  function opens(d, after) {
    var shut = function (then) {
      if (!d.open || d.classList.contains('down')) return; var t = 0, end = function () { clearTimeout(t); d.removeEventListener('animationend', on); d.classList.remove('up', 'down'); d.close(); if (after) after(); if (then) then(); }, on = function (e) { if (e.target === d) end(); };
      if (still) { end(); return; } d.classList.remove('up'); d.classList.add('down'); d.addEventListener('animationend', on); t = setTimeout(end, 700);
    };
    $$('[data-close]', d).forEach(function (b) { b.addEventListener('click', function () { shut(); }); }); d.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
    return { open: function () { d.classList.add('up'); d.showModal(); }, shut: shut };
  }
  var sheet = $('#sheet'), six = sheet && sheet.showModal && opens(sheet);
  if (six) $$('[data-sheet]').forEach(function (b) { b.addEventListener('click', function () { six.open(); }); });

  // ---- from one chapter to another: near by, the page simply goes there; farther, the next sheet slides over this one, from below or from above, whichever way it lies. The sign stays.
  var busyGo = null;
  function where(id) {
    var el = document.getElementById(id), br = id.indexOf('br-') ? null : el; if (!el || id === 'cover') return 0; if (land[id]) return land[id]();
    if (br) return topOf(wide ? $('.finder') : br) - sign - (wide ? 34 : 14); return topOf(el) - sign - (id === 'menu' ? 12 : 0);
  }
  function go(id, soft, before) {
    var el = document.getElementById(id), br = town && !id.indexOf('br-') ? id.slice(3) : null, to, y0 = window.scrollY, back, on = function () { if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); } came.forEach(function (f) { f(id); }); };
    if (br) town.choose(br, true); to = Math.max(0, Math.round(where(id))); back = to < y0;
    var jump = function () { if (before) before(); window.scrollTo({ top: to, behavior: 'instant' }); settle(); on(); };
    if (still || !soft) return jump();
    if (!before && Math.abs(to - y0) < H * 1.25) { window.scrollTo({ top: to, behavior: 'smooth' }); on(); return; }
    if (!document.startViewTransition) return jump();
    if (busyGo) busyGo.skipTransition(); root.classList.toggle('back', back); root.classList.add('jump'); var vt = busyGo = document.startViewTransition(jump), end = function () { if (busyGo === vt) { busyGo = null; root.classList.remove('back', 'jump'); } }; vt.ready.catch(function () {}); vt.finished.then(end, end);
  }
  addEventListener('pointerdown', function () { if (busyGo) busyGo.skipTransition(); }, true);      // a finger that comes down ends the move at once: the press goes to what stands there
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.origin !== location.origin || a.pathname !== location.pathname) return;
    var id = a.hash.slice(1); if (!document.getElementById(id)) return; e.preventDefault(); if (location.hash !== a.hash) history.pushState(1, '', a.hash);
    var inside = six && sheet.contains(a); if (inside && (still || !document.startViewTransition)) { six.shut(function () { go(id); }); return; }
    go(id, true, inside ? function () { sheet.classList.remove('up', 'down'); sheet.close(); } : null);
  });
  // The browser's back and forward keys: the page stands again where it stood. A name typed into the address leads to its chapter.
  try { if (history.state === null) history.replaceState(1, ''); } catch (x) {}
  addEventListener('popstate', function (e) { if (!e.state) { go(location.hash.slice(1) || 'cover'); return; } var n = 4; (function f() { settle(); if (n--) requestAnimationFrame(f); })(); });
  // Opened at a place that has a name: the page stands there as soon as everything has its size, and until the visitor goes on.
  var first = location.hash.slice(1), how = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], free = !document.getElementById(first) || !!how && how.type !== 'navigate', early = true;
  if (!free && town && !first.indexOf('br-')) town.choose(first.slice(3));
  function stand() { if (free || !early || !open && !land[first]) return; var y = Math.max(0, Math.round(where(first))); if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' }); settle(); came.forEach(function (f) { f(first); }); }
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { addEventListener(k, function () { free = true; }, { capture: true, passive: true, once: true }); });
  addEventListener('scroll', function () { if (early && !free) stand(); }, { passive: true });
  addEventListener('load', function () { setTimeout(function () { stand(); early = false; }, 600); });
  // The other language opens at the same chapter.
  $$('[data-lang]').forEach(function (a) { var base = a.getAttribute('href'); a.addEventListener('click', function () {
    var at = cur || 'cover', y = window.scrollY + H * .42, more = ['charcoal', 'watch', 'guests'].filter(function (id) { var el = document.getElementById(id); return el && topOf(el) <= y && topOf(el) + el.offsetHeight > y; })[0];
    if (open) { at = more || at; if (at === 'branches' && !more) { var on = $('.br.on'); if (on) at = on.id; } a.setAttribute('href', base + (at === 'cover' ? '' : '#' + at)); } try { localStorage.setItem('mankal-lang', a.hreflang); } catch (x) {}
  }); });

  // ---- films with sound, on a page of their own
  var box = $('#show');
  if (box && box.showModal) (function () {
    var v = $('video', box), name = $('.cap b', box), link = $('.cap a', box), kept = null, stop = function () { v.onerror = null; v.pause(); v.removeAttribute('src'); v.load(); if (kept) { URL.revokeObjectURL(kept); kept = null; } busy = false; quiet.forEach(function (f) { f(); }); }, win = opens(box, stop);
    link.addEventListener('click', function () { v.pause(); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-film]'); if (!b || e.defaultPrevented) return;
      var f = b.dataset.film, src = body.dataset.root + 'assets/video/' + f + (f.indexOf('reel') ? '-' + (kinds([['av1', 'av01.0.05M.08'], ['hevc', 'hvc1.1.6.L93.90']])[0] || 'h264') : '') + '.mp4';
      busy = true; quiet.forEach(function (f) { f(); }); name.textContent = b.dataset.name || ''; box.setAttribute('aria-label', b.dataset.name || '');
      link.hidden = !b.dataset.code && !b.dataset.tube; if (!link.hidden) { link.href = b.dataset.tube || 'https://www.instagram.com/reel/' + b.dataset.code + '/'; link.textContent = b.dataset.link || box.dataset.insta; }
      v.poster = b.dataset.poster || body.dataset.root + 'assets/img/s/' + f + '.webp'; v.muted = false;
      // A film that breaks off on the way is fetched whole and goes on from the browser's own memory.
      v.onerror = function () { v.onerror = null; whole(src).then(function (x) { if (!busy) return; v.src = kept = URL.createObjectURL(x); go1(v); }).catch(function () {}); };
      v.src = src; win.open(); go1(v);
    });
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
    near.hidden = false;
    btn.addEventListener('click', function () {
      if (wait) return;
      if (sorted) { usual.forEach(function (li) { list.appendChild(li); $('.far', li).hidden = true; }); sorted = false; btn.textContent = label; say.textContent = ''; if (me) me.hidden = true; town.sorted(); town.choose('gardens', true); return; }
      wait = true; btn.setAttribute('aria-disabled', 'true'); btn.textContent = t.busy; say.textContent = '';
      var no = function () { wait = false; btn.removeAttribute('aria-disabled'); btn.textContent = label; say.textContent = t.no; };
      try { navigator.geolocation.getCurrentPosition(function (pos) {
        var c = pos.coords, at = [c.latitude, c.longitude]; wait = false; sorted = true; btn.removeAttribute('aria-disabled'); btn.textContent = t.back;
        usual.map(function (li) { return [km(at, li.dataset.at.split(',').map(Number)), li]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x) { var f = $('.far', x[1]); f.textContent = t.far.replace('{n}', figure(x[0])); f.hidden = false; list.appendChild(x[1]); });
        say.textContent = t.done + (c.accuracy > 2000 ? ' ' + t.rough.replace('{n}', figure(c.accuracy / 1000)) : ''); town.me(at[0], at[1]); town.sorted(); town.choose(town.rows[0].dataset.br, true);
      }, no, { timeout: 12000, maximumAge: 60000, enableHighAccuracy: false }); } catch (x) { no(); }
    });
  })();

  // ---- the number, to take along: on a computer, where a press on it may call nobody
  var copy = $('[data-copy]');
  if (copy && fine && navigator.clipboard) { copy.hidden = false; copy.addEventListener('click', function () { var was = copy.dataset.was = copy.dataset.was || copy.textContent; navigator.clipboard.writeText(copy.dataset.copy).then(function () { copy.textContent = copy.dataset.done; setTimeout(function () { copy.textContent = was; }, 2200); }).catch(function () {}); }); }

  // ---- the franchise inquiry. The answers are checked; what is wrong is said only after a field was left or the button was pressed. While no address is set (ENQUIRY in content.js) nothing is
  // sent anywhere, and the page says so; "it has reached Al Mankal" is said only after the receiver has answered.
  var ask = $('#ask'), goask = $('[data-form]');
  if (ask && ask.showModal && goask) (function () {
    var win = opens(ask), form = $('form', ask), btn = $('[type=submit]', form), tell = $('.tell', form), wrong = $('.wrong', form), done = $('.done', ask), t = form.dataset, label = btn.textContent, wait = false, ref = null;
    goask.hidden = false; goask.addEventListener('click', function () { win.open(); });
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
    form.addEventListener('input', function () { form.style.setProperty('--n', all.filter(function (el) { return el.value.trim(); }).length); });     // every answer turns the rim of the plate a notch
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

  // ---- what turns by itself turns only near the screen (.see); pictures come, and are unpacked, before they are needed; a slip swings a little when it comes into view (.in)
  if (IO && !still) {
    var io = new IO(function (es) { es.forEach(function (e) { e.target.classList.toggle('see', e.isIntersecting); if (e.isIntersecting && !e.target.got) { e.target.got = 1; $$('img', e.target).forEach(function (i) { i.loading = 'eager'; if (i.decode) i.decode().catch(function () {}); }); } }); }, { rootMargin: '60% 0px' }); $$('main>section,.foot').forEach(function (el) { io.observe(el); });
    var once = new IO(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); once.unobserve(e.target); } }); }, { threshold: .3, rootMargin: '0px 0px -12% 0px' }); $$('.said,.pts ul,.why ul,.order,.facts').forEach(function (el) { once.observe(el); });
  }

  // ---- a phone that is turned, a window made wider: the page goes on at the words that were being read, and turned back it stands where it stood. What is read is noted whenever the page
  // has come to rest: the smallest thing near a line a little above the middle of the window, and how far down in it that line is.
  var mark = null, rest = 0, kept = 0;
  function note() {
    var y = H * .42, best = null; if (window.scrollY < 8) { mark = null; return; }
    [0, -.12, .12].forEach(function (d) { [.5, .28, .72].forEach(function (x) {
      var e = document.elementFromPoint(W * x, y + H * d), r, n; if (!e || !e.closest('main,.foot')) return; e = e.closest('.dish1,.plate,.map,.strip,svg') || e; r = e.getBoundingClientRect(); n = r.height + Math.abs(d) * H * 3;
      if (r.height && (!best || n < best.n)) best = { e: e, n: n, p: (y - r.top) / r.height };
    }); });
    if (best) mark = best;
  }
  addEventListener('scroll', function () { clearTimeout(rest); if (performance.now() > kept) rest = setTimeout(note, 180); }, { passive: true });
  addEventListener('resize', function () {
    var turned = root.clientWidth !== W, m = turned && mark, r; if (!turned && ruler.offsetHeight === H) return; if (turned) { clearTimeout(rest); kept = performance.now() + 500; }
    measure(); r = m && m.e.getBoundingClientRect(); if (!r || !r.height) return; window.scrollBy({ top: Math.round(r.top + m.p * r.height - H * .42), behavior: 'instant' }); settle();
  });
  var size = function () { measure(); stand(); };
  window.MK = { ar: ar, way: way, still: still, fine: fine, $: $, $$: $$, clamp: clamp, part: part, mix: mix, mod: mod, drag: drag, glide: glide, scene: scene, opens: opens, sized: sized, came: came, each: each, land: land, quiet: quiet, size: size, go: go, press: press, topOf: topOf, bitmap: bitmap, wide: function () { return wide; }, high: function () { return H; }, sign: function () { return sign; }, busy: function () { return busy; } };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  addEventListener('load', size);
  size();
})();

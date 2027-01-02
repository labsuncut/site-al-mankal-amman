// AL MANKAL. Little moves here, and quietly: the wall slides over the film, the one thin line of the years is drawn along with the page, one thing after the other lies under the finger,
// and the ground turns into the yellow of the sign where the menu begins. Words stand still and are there from the start. Everything that moves is moved
// by transform, opacity and clip-path only, so a phone draws it without effort. Without scripts, or for a visitor who asked for less movement, every page stands complete.
(function () {
  'use strict';
  var root = document.documentElement, body = document.body, ar = root.lang === 'ar', way = ar ? -1 : 1, still = !root.classList.contains('moves');
  var $ = function (s, at) { return (at || document).querySelector(s); }, $$ = function (s, at) { return [].slice.call((at || document).querySelectorAll(s)); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, part = function (p, a, b) { return clamp((p - a) / (b - a)); }, mix = function (a, b, t) { return a + (b - a) * t; };
  var pow = function (a, b, t) { return a * Math.pow(b / a, t); }, mod = function (a, n) { return ((a % n) + n) % n; };
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches, IO = window.IntersectionObserver;
  var W = 0, H = 0, tall = 0, sign = 0, wide = false, busy = false;            // the width; the height while the phone's own bars show; the page's length; the height of a head that stays; whether a film with sound is open
  var quiet = [], sized = [], came = [], asks = [];                            // who keeps still meanwhile; who wants to know of a new size, or that a chapter was reached; films to ask again
  var each = [], land = {};                                                    // who follows every movement of the page; names that have a place of their own on it (the menu page's dishes)

  var ruler = document.createElement('i'); ruler.setAttribute('aria-hidden', 'true');
  ruler.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; body.appendChild(ruler);

  // ---- films. A phone in Low Power Mode, or an app's own browser, may refuse to start one, and a phone may stop one by itself: it is asked for again at the next touch, click or key, when
  // the page comes back to the front, and, when it was stopped, by itself, four times at most. Each film is fetched whole, with two more tries on a weak connection.
  var ask4 = function () { asks.forEach(function (f) { f(); }); }, loops = [];
  ['touchend', 'click', 'keydown'].forEach(function (k) { addEventListener(k, ask4, { capture: true, passive: true }); }); document.addEventListener('visibilitychange', ask4);
  // A page that comes back out of the browser's own store says that its films play, while they stand still: they are stopped and started once more.
  addEventListener('pageshow', function (e) { if (e.persisted) loops.forEach(function (v) { v.pause(); }); setTimeout(ask4, e.persisted ? 60 : 0); });
  function resume(v, run) { var n = 0; loops.push(v); v.addEventListener('pause', function () { setTimeout(function () { if (n < 4 && v.paused && !v.ended) { n++; run(); } }, 350); }); }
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
  // One sign stops all that moves by itself: the film of the opening, what turns or walks along on the way down, and the fire at the end. The opening and the fire have one each.
  var off0 = false, holds = $$('.b-film,.b-fire'), calm = []; holds.forEach(function (b) { b.addEventListener('click', function () { off0 = !off0; holds.forEach(function (x) { press(x, off0); }); calm.forEach(function (f) { f(off0); }); }); });

  // ---- what follows the page. Each of these has a place it should be at (goal) for every position of the page, and comes along by a few hundredths of a second, so the steps of a mouse
  // wheel become one movement.
  var scenes = [], asleep = true, last = 0;
  function scene(o) { o.v = o.d = NaN; scenes.push(o); return o; }
  function across() { return Math.round(root.getBoundingClientRect().width); }      // the page's own width: a laptop's scroll bar leaves while a sheet is open, its room stays
  function measure() {
    W = across(); H = ruler.offsetHeight; wide = window.matchMedia('(min-width:900px)').matches; sign = wide && $('#top') ? $('#top').offsetHeight : 0; tall = body.offsetHeight;
    scenes.forEach(function (s) { s.measure(s); }); sized.forEach(function (f) { f(); }); settle(); wake();
  }
  function tick(t) {
    var dt = Math.min(60, t - last), more = false, y = window.scrollY; last = t;
    scenes.forEach(function (s) {
      var g = s.goal(y), d = g - s.v;
      if (!(Math.abs(d) > s.eps)) s.v = g; else { s.v += d * (1 - Math.exp(-dt / s.ms)); more = true; }
      if (s.v !== s.d) { s.d = s.v; s.draw(s.v); }
    });
    names(); each.forEach(function (f) { f(y); }); if (more) requestAnimationFrame(tick); else asleep = true;
  }
  function wake() { if (asleep) { asleep = false; last = performance.now(); requestAnimationFrame(tick); } }
  function settle() { var y = window.scrollY; scenes.forEach(function (s) { s.v = s.d = s.goal(y); s.draw(s.v); }); names(); each.forEach(function (f) { f(y); }); }
  addEventListener('scroll', wake, { passive: true });
  var topOf = function (el) { return el.getBoundingClientRect().top + window.scrollY; };
  // A part that opens, or letters that arrive, make the page longer: everything below has a new place.
  if (window.ResizeObserver) new ResizeObserver(function () { if (Math.abs(body.offsetHeight - tall) > 1) measure(); }).observe(body);

  // ---- 1. the opening. The film is fetched whole, as soon as its first picture and the letters stand, and runs while it can be seen: the wall slides over it.
  var open = $('.open,.s-open'), film = open && $('video', open), seen0 = false, shape = '';
  function play() { if (film && film.src && seen0 && !off0 && !busy && !document.hidden && film.paused) go1(film); }
  function start() {
    if (!film || still || saver()) return;
    var high = matchMedia('(max-aspect-ratio: 1/1)').matches, d = film.dataset, big = d.large && !high && W * Math.min(2, window.devicePixelRatio || 1) > 1400, me = high ? d.tall : d.wide; if (shape === me) return; shape = me;      // the names of its files stand on the film itself: one for a tall window, one for a wide one, and a larger one
    var can = kinds([['av1', 'av01.0.08M.08'], ['hevc', 'hvc1.1.6.L120.90']]).map(function (k) { return (big ? d.large : me) + '-' + k; }).concat(me + '-h264');
    film.classList.remove('on'); film.muted = true;
    (function next() { var k = can.shift(); if (!k || shape !== me) return; film.onerror = next; whole(body.dataset.root + 'assets/video/' + k + '.mp4').then(function (b) { if (shape !== me) return; if (film.src) URL.revokeObjectURL(film.src); film.src = URL.createObjectURL(b); play(); }).catch(function () {}); })();
  }
  if (film && !still) {
    var hold0 = $('.b-film', open);
    film.addEventListener('playing', function () { film.classList.add('on'); hold0.hidden = false; }); resume(film, play); asks.push(play); quiet.push(function () { if (busy) film.pause(); else play(); });
    calm.push(function (off) { if (off) film.pause(); else play(); });
    var lead = $('img', open), first = function () { if (!shape) start(); };
    Promise.all([document.fonts && document.fonts.ready, lead && !lead.complete && new Promise(function (ok) { lead.addEventListener('load', ok); lead.addEventListener('error', ok); })]).then(first, first); addEventListener('load', first); sized.push(function () { if (shape) start(); });
  }

  // ---- the frame: over the film the head is made of light letters only; on the wall it has the wall's colour, on the menu's yellow the yellow, on the deep red the red; at the end it goes off
  // with the wall.
  // On a phone the head lies under the wall and goes with the film, and the phone's own bar takes the colour of what is under it.
  var wall = $('.wall'), food = $('.food'), foot = $('.foot'), head = $('#top'), edge = {}, state = '', away = 0, grill = $('#mankal'), rise = 0, paint = $('meta[name=theme-color]'), INK = { '': '#14100D', wl: '#F7EAD1', yl: '#F5C518', wn: '#5B0D17' };
  // The deep red wall with the signature stands still while the next one slides over it: it waits with its own foot at the foot of the window.
  var hinge = $('.hinge'), deep = $('.deep'), wine = $('.wine'), door0 = $('.door'), barm = $('.bar [data-there]'), lap = {};
  if (deep) {
    land.charcoal = function () { var s = $('#charcoal'); return topOf(wine) + s.offsetTop + parseFloat(getComputedStyle(s).paddingTop) - (wide ? sign : ar ? Math.min(.7 * parseFloat(getComputedStyle($('h2', s)).fontSize), H * .12) : 26); };      // (the Arabic hand rises far over its own line)
    sized.push(function () { if (still) return; deep.style.position = ''; var h = deep.offsetHeight; deep.style.position = 'sticky'; deep.style.top = Math.min(sign, H - h) + 'px'; wine.style.setProperty('--room', Math.round(H * (wide ? 1 : 1.18)) + 'px');
      var p = $('.places'), o = $('.br.on .det', p), n, k = W + '/' + H;      // how far the next sheet lies over the scene: measured with all names shut, so that a name that opens is not pulled away from under the finger
      if (o) o.style.display = 'none'; n = Math.min(H, p.offsetHeight); if (o) o.style.display = '';
      if (k !== lap.at || n < lap.n || topOf(p) > window.scrollY + H) { lap = { at: k, n: n }; wine.style.setProperty('--lap', n + 'px'); } });
    deep.addEventListener('focusin', function (e) { if (!still && window.scrollY > edge.x - H + 40 && e.target.matches(':focus-visible')) window.scrollTo({ top: Math.max(0, land.charcoal()), behavior: 'instant' }); });      // the keyboard going back: what lies under the next sheet comes out first
  }
  if (open && wall) {
    sized.push(function () { var a = topOf(wall), f = topOf(food), h = foot.offsetHeight, d = topOf(door0); edge = { a: a, b: a + wall.offsetHeight, f: f, g: f + food.offsetHeight, w: topOf(wine), x: topOf($('.places')), d: d, fits: h <= window.innerHeight }; });
    each.push(function (y) {
      var on = y < edge.a - 2; if (on !== seen0) { seen0 = on; $('.film', open).style.visibility = on ? '' : 'hidden'; if (on) play(); else if (film) film.pause(); }
      var mid = y + H * .5, line = y + (wide ? sign / 2 : 20), at = function (v) { return v > edge.f && v < edge.g; }, yl = still ? at(line) : y + H * (wide ? .3 : .42) > edge.f && mid < edge.g, wn = line > edge.w && line < edge.x || line > edge.d, now = line < edge.a || y > edge.b - 1 ? '' : yl ? 'yl' : wn ? 'wn' : 'wl', gone = wide ? Math.round(clamp((y + H * .62 - edge.b) / (H * .22)) * (sign + 46)) : 0;      // the sign hangs a little lower than the head
      root.classList.toggle('wl', !!now); root.classList.toggle('yl', yl); root.classList.toggle('wn', now === 'wn'); if (now !== state) { state = now; paint.content = INK[now]; if (barm) { barm.dataset.here = barm.dataset.here || barm.textContent; barm.textContent = now === 'yl' ? barm.dataset.there : barm.dataset.here; } }
      if (gone !== away) { away = gone; head.style.transform = gone ? 'translateY(' + -gone + 'px)' : ''; }
      var under = !still && wide && edge.fits && y + H * 1.6 > edge.b, up = under ? Math.round(Math.max(0, grill.offsetHeight - Math.max(0, y + H - edge.b))) : 0; if (up !== rise) { rise = up; grill.style.transform = up ? 'translateY(' + up + 'px)' : ''; }      // the grill comes up with the edge of the wall, its flames first, and stands still once it is whole
      foot.classList.toggle('under', under);      // near the end of a wide window, when it has room for all of it, the foot waits under the wall, which slides off it
    });
    // Who walks back with the keyboard into the head or the opening, which the wall has covered, is taken there.
    foot.addEventListener('focusin', function (e) { if (foot.classList.contains('under') && e.target.matches(':focus-visible')) window.scrollTo({ top: root.scrollHeight, behavior: 'instant' }); });      // the keyboard: the wall slides off the foot first
    [head, open].forEach(function (el, i) { el.addEventListener('focusin', function (e) { if ((i || !wide) && window.scrollY > 4 && e.target.matches(':focus-visible')) window.scrollTo({ top: 0, behavior: 'instant' }); }); });
  } else if (film) each.push(function (y) { var on = y < open.offsetHeight - 2; if (on !== seen0) { seen0 = on; if (on) play(); else film.pause(); } });      // the second layout (b.js): its opening simply goes up with the page

  // ---- 2. the years. One thin line comes in from the side, turns on a phone and goes down along the years, and is drawn along with the page. Under it lies the same line, faint, so that the
  // way is there from the start.
  var years = $('.years');
  if (years && !still) (function () {
    var across = $('.rule i', years), down = $('.rule i+i', years), a = 0, b = 0, h = 1;
    scene({ ms: 110, eps: .0008, measure: function () { a = topOf(years); }, goal: function (y) { return part(y + H * .9, a, a + H * (wide ? .5 : .26)); }, draw: function (p) { across.style.transform = 'scaleX(' + p.toFixed(4) + ')'; } });
    scene({ ms: 110, eps: .0008, measure: function () { b = topOf(years); h = years.offsetHeight - 14; }, goal: function (y) { return part(y + H * .62, b, b + h); }, draw: function (p) { down.style.transform = 'scaleY(' + p.toFixed(4) + ')'; } });
  })();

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
  // Which way a swipe goes on: its own way, when it was let go in movement or was carried past a good sixth of the width; back, when the finger turned round or hardly moved.
  function one(dx, v, w) { var s = Math.sign(dx); return Math.abs(v) > .2 ? (Math.sign(v) === s ? s : 0) : Math.abs(dx) > w * .18 ? s : 0; }
  function glide(el, a, b, v, step, done, ms) {   // v: steps a millisecond at the start
    if (el.glide) cancelAnimationFrame(el.glide); el.glide = 0; if (still || Math.abs(b - a) < .001) { step(b); if (done) done(); return; }
    var T = ms || Math.max(320, Math.min(620, 320 + 260 * Math.abs(b - a))), t0 = 0; if (v * (b - a) < 0) v = 0; v = Math.min(Math.abs(v), 2.6 * Math.abs(b - a) / T) * Math.sign(b - a);
    (function f(t) { if (!t0) t0 = t; var u = clamp((t - t0) / T), h = u * u * (3 - 2 * u), k = u * (1 - u) * (1 - u); step(mix(a, b, h) + v * T * k); if (u < 1) el.glide = requestAnimationFrame(f); else { el.glide = 0; if (done) done(); } })(performance.now());
  }

  // ---- 3. a deck: one thing at a time, without an end. On a phone it lies under the finger, and the red mark on the line below goes along. On a wide window the signature changes its picture
  // at the press of a name, and the four dishes stand side by side; a deck that is told to slide does so there as well. Left alone, the signature goes on by itself after seven seconds, on every
  // window, until somebody presses a name or moves a picture. It goes round once whenever it comes into the window, and then rests on the first one again.
  $$('[data-deck]').forEach(function (box) {
    var ul = $('ul', box), lis = [].slice.call(ul.children), pick = $$('.pick button', box), line = $('.pick>span', box), marks = $$('i', line), n = lis.length, self = /auto/.test(box.dataset.deck), slides = /slide/.test(box.dataset.deck), turns = /turn/.test(box.dataset.deck), flat = function () { return wide && !slides; };
    var pos = 0, aim = 0, now = -1, auto = self && !still, seen = false, over = false, keys = false, clock = 0, left = 0; line.style.setProperty('--n', n);      // pos: what is seen; aim: where it is going
    function lay(x) {
      pos = x; var i = mod(Math.round(x), n), p = mod(x, n);
      lis.forEach(function (li, k) { var d = mod(k - x, n), by; if (d > n / 2) d -= n; by = !flat() && Math.abs(d) < .999; li.classList.toggle('by', by && k !== i); li.classList.toggle('on', k === i); li.style.transform = by && d ? 'translate3d(' + (way * d * 100).toFixed(3) + '%,0,0)' : ''; });
      marks[0].style.transform = 'translate3d(' + (way * p * 100).toFixed(3) + '%,0,0)'; marks[1].style.transform = 'translate3d(' + (way * (p - n) * 100).toFixed(3) + '%,0,0)'; marks[1].style.visibility = p > n - 1 ? 'visible' : '';
      if (i !== now) { now = i; pick.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); }
    }
    function to(x, v) { aim = x; if (flat()) { lay(aim = mod(x, n)); go(); return; } glide(ul, pos, x, v || 0, lay, function () { lay(aim = mod(Math.round(x), n)); go(); }, v ? 440 : 560); }
    function go() { clearTimeout(clock); if (auto && left) clock = setTimeout(function () { if (!off0 && (turns || !flat()) && seen && !over && !keys && !document.hidden && !busy && !ul.glide && !ul.classList.contains('held')) { left--; to(aim + 1); } else go(); }, turns ? 7000 : 4800); }
    var hand = function () { auto = false; clearTimeout(clock); };
    pick.forEach(function (b, k) {
      b.addEventListener('click', function () { hand(); var d = mod(k - aim, n); to(aim + (d > n / 2 ? d - n : d)); });
      if (fine && (turns || !self) && !slides) mouse(b, function (on) { if (on && wide && now !== k) to(k); });
    });
    drag(ul, { hand: hand, start: function () { return pos; }, move: function (p0, dx) { if (!flat()) lay(p0 - way * dx / ul.offsetWidth); },
      end: function (p0, dx, v) { if (flat()) return; if (dx || v || pos !== aim) to(aim - way * one(dx, v, ul.offsetWidth), -way * v / ul.offsetWidth); } });
    mouse(box, function (x) { over = x; }); box.addEventListener('focusin', function (e) { keys = e.target.matches(':focus-visible'); }); box.addEventListener('focusout', function () { keys = false; });
    if (IO) new IO(function (e) { var on = e[e.length - 1].isIntersecting; if (on && !seen) { left = n; go(); } seen = on; }, { threshold: .5 }).observe(ul);
    sized.push(function () { if (!ul.glide) lay(aim = mod(Math.round(aim), n)); }); lay(0); go();
  });

  // What a press has opened stands in the window afterwards: from its name (a) down to the last thing one needs of it (b). How far the page has to go for that.
  function reach(a, b) {
    var bar = $('#bar'), low = H - 18 - (wide || !bar ? 0 : bar.offsetHeight), t = a.getBoundingClientRect().top - sign - 12, d = b.getBoundingClientRect().bottom - low;
    d = t < 0 ? t : Math.min(Math.max(0, d), t); return Math.abs(d) > 1 ? d : 0;
  }
  function come(d) { if (d) window.scrollBy({ top: d, behavior: still ? 'instant' : 'smooth' }); }

  // ---- 4. the branches: a name in the list, or its mark on the map beside it, opens where the branch is and what one needs to get there
  var places = $('.places'), town = null;
  if (places) (function () {
    var SIZE = [20778, 23611], map = $('.map', places), city = $('.city[data-town=amman]', map), list = $('.list', places), rows = $$('.br', list), pins = $$('.pin', map), me = $('.me', map), mine = pins.filter(function (p) { return p.parentNode === city; }), base = 1700, mw = 0, mh = 0, cam = null, now = null, box = null;
    var spot = function (p) { return [parseFloat(p.style.left) / 100 * SIZE[0], parseFloat(p.style.top) / 100 * SIZE[1]]; }, pin = function (k) { return pins.filter(function (p) { return p.dataset.pin === k; })[0]; };
    // the camera: the middle of what is seen, and how many metres of the town go across the map; it never looks past the edge of the picture
    function lens(x, y, span) { span = Math.min(span, SIZE[0], SIZE[1] * mw / mh); var h = span * mh / mw; return [Math.max(span / 2, Math.min(SIZE[0] - span / 2, x)), Math.max(h / 2, Math.min(SIZE[1] - h / 2, y)), span]; }
    function see(c) { cam = c; var z = mw / c[2] * SIZE[0] / base; city.style.transform = 'translate3d(' + (mw / 2 - c[0] / SIZE[0] * base * z).toFixed(2) + 'px,' + (mh / 2 - c[1] / SIZE[1] * base * SIZE[1] / SIZE[0] * z).toFixed(2) + 'px,0) scale(' + z.toFixed(5) + ')'; mine.concat(me).forEach(function (p) { p.style.transform = 'scale(' + (1 / z).toFixed(4) + ')'; }); }
    function past(c) { return c[2] > SIZE[0] || c[2] * mh / mw > SIZE[1]; }      // it looks past the edge of the drawn town, which ends softly: in a low or a very wide window all names are seen so
    function all() { var m = 64 * box[4], c = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2, Math.max(box[2] - box[0] + 2 * m, (box[3] - box[1] + 2 * m) * mw / mh)]; return past(c) ? c : lens(c[0], c[1], c[2]); }
    function fly(to) {
      if (still || !cam) return see(to); var a = cam, far = past(a) || past(to), d = Math.hypot(a[0] - to[0], a[1] - to[1]), up = Math.min(.55, d / 21000);
      glide(map, 0, 1, 0, function (t) { var s = pow(a[2], to[2], t) * (1 + up * Math.sin(Math.PI * t)); var c = [mix(a[0], to[0], t), mix(a[1], to[1], t), s]; see(far ? c : lens(c[0], c[1], s)); }, null, 820);
    }
    function choose(k, move) {
      var aq = k === 'aqaba', p = k && pin(k), m = p && spot(p); now = k;
      rows.forEach(function (li) { var on = li.dataset.br === k; li.classList.toggle('on', on); $('h3 a', li).setAttribute('aria-expanded', on); }); pins.forEach(function (q) { q.classList.toggle('on', q.dataset.pin === k); }); map.classList.toggle('aq', aq);
      if (mw && !aq && move) fly(k ? lens(m[0], m[1], 9200) : all());
    }
    // The details lie under the name like a drawer: the names below slide down and uncover them. The name that was pressed stays where it is under the finger; at the press of a mark on
    // the map the first name in sight does, so the map and the list stand still under the mouse. Then the page goes on as far as the two ways to the branch need it, and no farther.
    function pressed(li, mark) {
      var set = rows.concat([].filter.call(list.parentNode.children, function (x) { return x !== list; })), was = set.map(function (r) { return r.getBoundingClientRect().top; }), i = rows.indexOf(li), d, step, how = { duration: 380, easing: 'cubic-bezier(.32,.72,0,1)' }; choose(mark || now !== li.dataset.br ? li.dataset.br : null, true);
      if (mark) i = Math.max(0, was.slice(0, rows.length).findIndex(function (y) { return y >= sign; })); d = rows[i].getBoundingClientRect().top - was[i]; if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: 'instant' });
      step = now ? reach(li, $('.do', li)) : 0; if (still) return come(step);
      set.forEach(function (r, j) { var y = was[j] - r.getBoundingClientRect().top; if (Math.abs(y) > 1) r.animate({ transform: ['translateY(' + y + 'px)', 'none'] }, how); }); if (now) $('.det', li).animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0 0)'] }, how);
      come(step);
    }
    rows.forEach(function (li) { var a = $('h3 a', li); a.setAttribute('role', 'button'); a.setAttribute('aria-controls', 'dt-' + li.dataset.br); $('.det', li).id = 'dt-' + li.dataset.br;
      a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pressed(li); }); a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
    pins.forEach(function (p) { p.addEventListener('click', function () { var li = rows.filter(function (li) { return li.dataset.br === p.dataset.pin; })[0]; if (now !== p.dataset.pin) pressed(li, true); else come(reach(li, $('.do', li))); }); });
    sized.push(function () {
      mw = map.offsetWidth; mh = map.offsetHeight; if (!mw) return; city.style.width = base + 'px'; var at = mine.map(spot), x = at.map(function (m) { return m[0]; }), y = at.map(function (m) { return m[1]; });
      box = [Math.min.apply(0, x), Math.min.apply(0, y), Math.max.apply(0, x), Math.max.apply(0, y)]; box[4] = (box[3] - box[1]) / mh * 1.1; see(!cam || !now || cam[2] > 12000 ? all() : lens(cam[0], cam[1], 9200));
    });
    town = { choose: choose, rows: rows, sorted: function () { rows = town.rows = $$('.br', list); }, me: function (lat, lng) { me.hidden = false; me.style.left = (lng - 35.795) / .22 * 100 + '%'; me.style.top = (32.065 - lat) / .213 * 100 + '%'; } };
    choose(null);
  })();

  // ---- the family table: as it comes up, the picture opens to the sides until it fills the window, and comes a little nearer
  var table = $('.table .ph');
  if (table && !still) (function () { var a = 0, img = $('img', table); scene({ ms: 70, eps: .0008, measure: function () { a = topOf(hinge); }, goal: function (y) { return part(y + H, a + H * .04, a + H * .78); }, draw: function (p) { var q = 1 - p; table.style.clipPath = q <= 0 ? 'none' : 'inset(0 ' + (q * W * (wide ? .11 : .062)).toFixed(2) + 'px)'; img.style.transform = q <= 0 ? 'none' : 'scale(' + (1 + .07 * q).toFixed(4) + ')'; } }); })();

  // ---- the franchise: on a wide window the red door opens to the sides as one comes up to it
  var door = $('.door>.red');
  if (door && !still) (function () { var a = 0; scene({ ms: 60, eps: .0008, measure: function () { a = topOf(door.parentNode); }, goal: function (y) { return part(y + H, a + H * .06, a + H * .62); }, draw: function (p) { door.style.clipPath = p >= 1 || !wide ? 'none' : 'inset(0 ' + ((1 - p) * W * .052).toFixed(2) + 'px)'; } }); })();

  // ---- the name of the chapter one is in
  var NAMES = ['cover', 'story', 'branches', 'menu', 'contact', 'franchise'], tops = [], cur = '', told = [], links = $$('.top .side a,.rail nav a,.sheet nav a').filter(function (a) { return a.hash && a.pathname === location.pathname; });
  function names() {
    if (!open) return; var y = window.scrollY + H * .42, id = 'cover'; tops.forEach(function (t) { if (t[1] <= y) id = t[0]; }); if (id === cur) return; cur = id;
    links.forEach(function (a) { if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); told.forEach(function (f) { f(id); });
  }
  // A reader may set wider letters and lines for every page. The largest words fill their column to the edge, so they are then set smaller instead of being cut; for everybody else nothing happens here.
  var roomy = false;
  sized.push(function () { var c = getComputedStyle(body), on = parseFloat(c.letterSpacing) > .05 * parseFloat(c.fontSize); if (on !== roomy) root.classList.toggle('roomy', roomy = on); });
  ['.open h1', '.contact .no', '.s-open h1', '.year', '.s-story h2', '.s-call .no'].forEach(function (s) {
    var el = $(s), lead = s === '.open h1' && $('.open .lead'); if (!el) return;
    sized.push(function () {
      var z = +el.style.zoom || 1, k = 1, a = 1e5, b = -1e5, r, p, w;
      if (roomy) {
        p = getComputedStyle(el); w = el.getBoundingClientRect().width - (parseFloat(p.paddingLeft) + parseFloat(p.paddingRight)) * z;
        if (lead) { p = lead.getBoundingClientRect(); w = across() - 2 * (ar ? across() - p.right : p.left); }
        r = document.createRange(); r.selectNodeContents(el); [].forEach.call(r.getClientRects(), function (q) { a = Math.min(a, q.left); b = Math.max(b, q.right); });
        k = Math.min(1, z * w / (b - a));
      }
      if (Math.abs(k - z) > .01) el.style.zoom = k === 1 ? '' : k.toFixed(3);
    });
  });
  sized.push(function () { tops = NAMES.map(function (id) { var el = document.getElementById(id); return [id, id === 'cover' ? -1 : el ? topOf(el) : 1e9]; }).filter(function (t) { return t[1] < 1e9; }).sort(function (a, b) { return a[1] - b[1]; }); });      // (the opening stays in the window while the wall slides over it: it is not where it seems to be)

  // ---- sheets that lie over the page: they come up from below (on a wide window in from the side) and go the same way again. A press beside one closes it. Each is a step of its own in the
  // browser: the Back key, or a phone's own way back, takes the sheet away and leaves the page where it stands. A press meant for what was there before the sheet does nothing on it.
  var steps = {}, mine = 0, leafed = function () { var s = history.state; return s && s.leaf; }, plain1 = function () { try { history.replaceState(1, ''); } catch (x) {} };      // plain1: this step is the page again, without a sheet
  function opens(d, after) {
    var since = 0, shut = function (then, back) {
      if (!d.open || d.classList.contains('down')) return; if (!back && !then && leafed() === d.id) { mine = performance.now(); history.back(); } var t = 0, end = function () { clearTimeout(t); d.removeEventListener('animationend', on); d.classList.remove('up', 'down'); d.style.transform = ''; d.close(); if (after) after(); if (then) then(); }, on = function (e) { if (e.target === d) end(); };
      if (still) { end(); return; } d.classList.remove('up'); d.classList.add('down'); d.addEventListener('animationend', on); t = setTimeout(end, 700);
    };
    $$('[data-close]', d).forEach(function (b) { b.addEventListener('click', function () { shut(); }); }); d.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
    d.addEventListener('click', function (e) { if (e.target !== d) return; var r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) shut(); });
    d.addEventListener('click', function (e) { if (performance.now() - since < 350) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    return steps[d.id] = { open: function () { if (d.open) return; since = performance.now(); d.classList.add('up'); d.showModal(); d.scrollTop = 0; try { if (leafed() !== d.id) history[leafed() ? 'replaceState' : 'pushState']({ leaf: d.id }, ''); } catch (x) {} }, shut: shut };
  }
  var leaves = {}, sheet = $('#sheet'), six = null;
  $$('.sheet,.leaf:not(.ask)').forEach(function (d) { if (d.showModal) leaves[d.id] = opens(d); }); six = leaves.sheet;
  $$('[data-leaf]').forEach(function (a) {
    var w = leaves[a.dataset.leaf || a.hash.slice(1)]; if (!w) return; a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog');
    a.addEventListener('click', function (e) { e.preventDefault(); w.open(); }); a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); a.click(); } });
  });
  // The six names on a phone lie under the finger as well: pulled down, or to the side it came from, the sheet goes.
  if (six) (function () {
    var id = null, y0 = 0, t0 = 0, dy = 0, aside = sheet.dataset.from === 'side', along = function (e) { return aside ? e.clientX * way : e.clientY; }, put = function (d) { return aside ? 'translateX(' + way * d + 'px)' : 'translateY(' + d + 'px)'; }, stop = function (e) { e.preventDefault(); e.stopPropagation(); };
    sheet.addEventListener('pointerdown', function (e) { if (id !== null || e.pointerType === 'mouse' || !aside && sheet.scrollHeight > sheet.clientHeight + 1) return; id = e.pointerId; y0 = along(e); t0 = e.timeStamp; dy = 0; });
    addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; dy = Math.max(0, along(e) - y0); if (dy > 5 && !still) { sheet.classList.remove('up'); sheet.style.transform = put(dy); } });
    ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function (e) {
      if (e.pointerId !== id) return; id = null; if (dy < 6) return; sheet.addEventListener('click', stop, true); setTimeout(function () { sheet.removeEventListener('click', stop, true); }, 60);
      if (dy > 110 || dy / Math.max(1, e.timeStamp - t0) > .45) { six.shut(); return; } sheet.style.transform = ''; if (!still) sheet.animate({ transform: [put(dy), 'none'] }, { duration: 260, easing: 'cubic-bezier(.32,.72,0,1)' });
    }); });
  })();

  // ---- from one chapter to another: near by, the page simply goes there; farther, the next sheet slides over this one, from below or from above, whichever way it lies. The head stays.
  var busyGo = null;
  function where(id) {
    var el = document.getElementById(id); if (!el || id === 'cover') return 0; if (land[id]) return land[id]();
    if (!id.indexOf('br-')) return topOf(el) - sign - (wide ? 40 : 16); if (id === 'branches') return wide ? topOf($('.finder') || el) - sign : topOf($('h2', el)) - (ar ? Math.min(.53 * parseFloat(getComputedStyle($('h2', el)).fontSize), H * .09) : 26);      // (on a phone the title stands right at the top, so the names have the window)
    var call = !wide && id === 'contact' && ($('.contact .btn') || $('.do span', el)); if (call) return Math.min(topOf($('h2', el)) - (ar ? 30 : 16), Math.max(topOf(el), topOf(call) + call.offsetHeight + 22 + (bar ? bar.offsetHeight : 0) - H));      // who asked for the number sees the number: the photograph gives way at the top
    return topOf(el) - sign + (wide ? air(el) : 0);
  }
  // On a wide window a chapter that is a little longer than the window gives some of the air over its title, so that its last line stands in it as well. The Arabic hand rises far over its own line
  // and keeps more of it.
  function air(el) { var c = getComputedStyle(el), need = sign + el.offsetHeight - parseFloat(c.paddingBottom) + 8 - H, room = parseFloat(c.paddingTop) - (ar ? (sign && el.id === 'franchise' ? .33 : .77) * parseFloat(getComputedStyle($('h2', el)).fontSize) : 4); return need <= 0 || need > room + 180 ? 0 : Math.max(0, need <= room ? Math.ceil(need) : Math.floor(room - (ar ? 0 : 28))); }
  land.foot = function () { return root.scrollHeight - H; };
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
  document.addEventListener('click', function (e) { if (e.target !== root || !e.isTrusted) return; var t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest('a,button'); if (b) b.click(); }, true);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.origin !== location.origin || a.pathname !== location.pathname) return;
    var id = a.hash.slice(1); if (!document.getElementById(id)) return; e.preventDefault(); if (leafed()) history.replaceState(1, '', a.hash); else if (location.hash !== a.hash) history.pushState(1, '', a.hash);
    var inside = six && sheet.contains(a); if (inside && (still || !document.startViewTransition)) { six.shut(function () { go(id); }); return; }
    go(id, true, inside ? function () { sheet.classList.remove('up', 'down'); sheet.close(); } : null);
  });
  // A way out of an open sheet to another page takes the sheet's own step, so the Back key leads from there to this page and not to the sheet.
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('dialog a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.origin !== location.origin || a.pathname === location.pathname || !leafed()) return; e.preventDefault(); location.replace(a.href); });
  // A sheet that was opened from an address (or came along from the other language) lies over the chapter it belongs to: whoever closes it stands there.
  var beneath = '', back1 = function () { var id = beneath, k = 6; beneath = ''; if (id) (function f() { window.scrollTo({ top: Math.max(0, Math.round(where(id))), behavior: 'instant' }); settle(); if (k--) requestAnimationFrame(f); })(); };
  // The browser's back and forward keys: an open sheet goes away; otherwise the page stands again where it stood. A name typed into the address leads to its chapter, or opens its sheet.
  try { if (history.state === null) history.replaceState(1, ''); } catch (x) {}
  addEventListener('popstate', function (e) {
    var id = location.hash.slice(1), up = $$('dialog[open]').pop(), s = e.state; if (mine && performance.now() - mine < 1500) { mine = 0; back1(); return; } if (up && steps[up.id]) { steps[up.id].shut(null, true); back1(); if (s) return; } if (s && s.leaf) { if (leaves[s.leaf]) leaves[s.leaf].open(); return; }
    if (!s) { if (leaves[id]) leaves[id].open(); else go(id || 'cover'); return; } var n = 4; (function f() { settle(); if (n--) requestAnimationFrame(f); })(); });
  // Opened at a place that has a name: the page stands there as soon as everything has its size, and until the visitor goes on.
  var first = location.hash.slice(1), how = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], over1 = document.getElementById(first), spot = over1 && over1.tagName === 'DIALOG' ? { tale: 'story', vision: 'franchise', ask: 'franchise' }[first] || '' : first;
  var opener = leaves[first] ? leaves[first].open : null, free = !document.getElementById(spot) || !!how && how.type !== 'navigate', early = true;
  if (!opener && leafed()) { var anew = !!how && how.type === 'navigate'; if (leaves[leafed()] && !anew) leaves[leafed()].open(); else if (anew || leafed() !== 'ask') plain1(); } if (!free && town && !first.indexOf('br-')) town.choose(first.slice(3));
  function stand() { if (free || !early || !open && !land[spot]) return; var y = Math.max(0, Math.round(where(spot))); if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' }); settle(); came.forEach(function (f) { f(spot); }); }
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { addEventListener(k, function () { free = true; }, { capture: true, passive: true, once: true }); });
  addEventListener('scroll', function () { if (early && !free) stand(); }, { passive: true });
  addEventListener('load', function () { setTimeout(function () { stand(); early = false; }, 600); });
  // The end of the page: its foot lies on the line one reads at, or the page can go no farther.
  function ended() { var f = document.getElementById('foot'), y = window.scrollY; return !!f && ((open && wall ? edge.b : topOf(f)) <= y + H * .42 || y >= root.scrollHeight - H - 64); }
  // The other language opens at the same chapter.
  $$('[data-lang]').forEach(function (a) { var base = a.getAttribute('href'); a.addEventListener('click', function () {
    if (base.indexOf('#') > 0) { try { localStorage.setItem('mankal-lang', a.hreflang); } catch (x) {} return; }      // it stands in a sheet
    var at = cur || 'cover', y = window.scrollY + H * .42, more = land.charcoal && land.charcoal() <= y && edge.x > y ? 'charcoal' : (land.charcoal ? ['guests'] : ['charcoal', 'guests']).filter(function (id) { var el = document.getElementById(id); return el && topOf(el) <= y && topOf(el) + el.offsetHeight > y; })[0];
    if (here && !wide && root.classList.contains('asks') && topOf(ask) <= y && !ended()) at = more = 'ask'; if (ended()) at = more = 'foot';
    if (open) { at = more || at; if (at === 'branches' && !more) { var on = $('.br.on'); if (on) at = on.id; } a.setAttribute('href', base + (at === 'cover' ? '' : '#' + at)); } try { localStorage.setItem('mankal-lang', a.hreflang); } catch (x) {}
  }); });

  // ---- a film with sound, on a page of its own
  var box = $('#show');
  if (box && box.showModal) (function () {
    var v = $('video', box), name = $('.cap b', box), link = $('.cap a', box), said = $('.cap span', box), kept = null, stop = function () { v.onerror = null; v.pause(); v.removeAttribute('src'); v.load(); if (kept) { URL.revokeObjectURL(kept); kept = null; } busy = false; quiet.forEach(function (f) { f(); }); }, win = opens(box, stop);
    link.addEventListener('click', function () { v.pause(); }); $$('a[data-film]').forEach(function (a) { a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-film]'); if (!b || e.defaultPrevented) return;
      e.preventDefault(); var f = b.dataset.film, src = body.dataset.root + 'assets/video/' + f + (f.indexOf('reel') ? '-' + (kinds([['av1', 'av01.0.05M.08'], ['hevc', 'hvc1.1.6.L93.90']])[0] || 'h264') : '') + '.mp4';
      busy = true; quiet.forEach(function (f) { f(); }); name.textContent = b.dataset.name || ''; said.textContent = b.dataset.say || ''; box.setAttribute('aria-label', b.dataset.name || '');
      link.href = b.href; link.textContent = b.dataset.link || box.dataset.insta;
      v.poster = b.dataset.poster || body.dataset.root + 'assets/img/s/' + f + '.webp'; v.muted = false;
      // A film that breaks off on the way is fetched whole and goes on from the browser's own memory.
      v.onerror = function () { v.onerror = null; whole(src).then(function (x) { if (!busy) return; v.src = kept = URL.createObjectURL(x); go1(v); }).catch(function () { if (busy) name.textContent = box.dataset.none; }); };
      v.src = src; win.open(); go1(v);
    });
  })();

  // ---- the hours, by the clock of Amman, read again every minute
  function hours() {
    var now; try { var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Amman', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()), q = function (k) { return +p.filter(function (x) { return x.type === k; })[0].value; }; now = q('hour') % 24 * 60 + q('minute'); } catch (e) { return; }
    $$('[data-hours]').forEach(function (el) { var h = el.dataset.hours.split(',').map(Number), open = now >= h[0] && now < h[1] || now + 1440 < h[1]; if (!el.dataset.all) el.dataset.all = el.textContent; el.classList.toggle('now', open); el.textContent = (open ? el.dataset.open : el.dataset.shut) + ' \u00B7 ' + el.dataset.all; });
  }
  hours(); setInterval(hours, 60000);

  // ---- "nearest to me": only after a press; the position is used here, on the visitor's own device, and is neither sent nor kept. The distances are straight lines, and the page says so.
  // For somebody in another country, or hours away, the usual order stays.
  var near = $('.near');
  if (near && navigator.geolocation) (function () {
    var btn = $('button', near), word = $('span', btn), say = $('p', near), list = $('.list,.s-list'), usual = $$('li[data-at]', list), label = word.textContent, t = near.dataset, sorted = false, wait = false, me = $('.me'), figure = function (n) { return n < 10 ? n.toFixed(1) : String(Math.round(n)); };
    var rad = function (x) { return x * Math.PI / 180; }, km = function (a, b) { var s = Math.sin(rad(b[0] - a[0]) / 2), q = Math.sin(rad(b[1] - a[1]) / 2); return 12742 * Math.asin(Math.sqrt(s * s + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * q * q)); };
    near.hidden = false;
    btn.addEventListener('click', function () {
      if (wait) return;
      if (sorted) { usual.forEach(function (li) { list.appendChild(li); $('.far', li).hidden = true; }); sorted = false; near.classList.remove('by'); word.textContent = label; say.textContent = ''; if (me) me.hidden = true; if (town) { town.sorted(); town.choose(null, true); } return; }
      wait = true; btn.setAttribute('aria-disabled', 'true'); word.textContent = t.busy; say.textContent = '';
      var late, no = function () { clearTimeout(late); wait = false; btn.removeAttribute('aria-disabled'); word.textContent = label; say.textContent = t.no; };
      late = setTimeout(no, 15000);      // the browser's own question may stay unanswered: the names are here in any case, and a late answer still counts
      try { navigator.geolocation.getCurrentPosition(function (pos) {
        var c = pos.coords, at = [c.latitude, c.longitude], by = usual.map(function (li) { return [km(at, li.dataset.at.split(',').map(Number)), li]; }).sort(function (a, b) { return a[0] - b[0]; }), one = by[0][1]; clearTimeout(late); say.textContent = ''; wait = false; btn.removeAttribute('aria-disabled');
        if (by[0][0] > 150) { word.textContent = label; say.textContent = t.away.replace('{n}', figure(by[0][0])); return; }
        sorted = true; near.classList.add('by'); word.textContent = t.back; by.forEach(function (x) { var f = $('.far', x[1]); f.textContent = t.far.replace('{n}', figure(x[0])); f.hidden = false; list.appendChild(x[1]); });
        say.textContent = t.done + (c.accuracy > 2000 ? ' ' + t.rough.replace('{n}', figure(c.accuracy / 1000)) : ''); if (town) { town.me(at[0], at[1]); town.sorted(); town.choose(one.dataset.br, true); } come(reach(one, $('.do', one)));
      }, no, { timeout: 12000, maximumAge: 60000, enableHighAccuracy: false }); } catch (x) { no(); }
    });
  })();

  // ---- the number, to take along: on a computer, where a press on it may call nobody
  var copy = $('[data-copy]');
  if (copy && fine && navigator.clipboard) { copy.hidden = false; copy.addEventListener('click', function () { var was = copy.dataset.was = copy.dataset.was || copy.textContent; navigator.clipboard.writeText(copy.dataset.copy).then(function () { copy.textContent = copy.dataset.done; setTimeout(function () { copy.textContent = was; }, 2200); }).catch(function () {}); }); }

  // ---- the franchise inquiry. The answers are checked; what is wrong is said only after a field was left or the button was pressed. While no address is set (ENQUIRY in content.js) nothing is
  // sent anywhere, and the page says so; "it has reached Al Mankal" is said only after the receiver has answered.
  // In the second layout it is a part of the page: it stands beside the reasons on a wide window, and on a phone it unfolds under them.
  var ask = $('#ask'), goask = $$('[data-form]'), here = ask && ask.tagName !== 'DIALOG';
  if (ask && (here || ask.showModal) && goask.length) (function () {
    var win = !here ? opens(ask) : { open: function () { if (leafed()) plain1(); root.classList.add('asks'); measure(); var to = topOf(ask) - sign - 24; window.scrollTo({ top: to, behavior: still || Math.abs(to - window.scrollY) > H * 1.25 ? 'instant' : 'smooth' }); $('input', ask).focus({ preventScroll: true }); } }, form = $('form', ask), btn = $('[type=submit]', form), tell = $('.tell', form), wrong = $('.wrong', form), done = $('.done', ask), t = form.dataset, label = btn.textContent, wait = false, ref = null;
    var KEEP = 'mankal-ask', all0 = function (f) { [].forEach.call(form.elements, function (el) { if (el.name && el.name !== 'website') f(el); }); };       // what is typed stays in this tab when the page is loaded again, left for a moment, or read in the other language, and goes when it was sent
      addEventListener('pagehide', function () { var o = {}; if (done.hidden) all0(function (el) { if (el.value.trim()) o[el.name] = el.value; }); try { if (Object.keys(o).length) sessionStorage.setItem(KEEP, JSON.stringify(o)); else sessionStorage.removeItem(KEEP); } catch (x) {} });
    try { var back = JSON.parse(sessionStorage.getItem(KEEP)); sessionStorage.removeItem(KEEP); if (back) all0(function (el) { if (back[el.name]) el.value = back[el.name]; }); if (back && here) root.classList.add('asks'); } catch (x) {}
    if (first === 'ask') { if (here) root.classList.add('asks'); else opener = win.open; } else if (leafed() === 'ask') { if (here) plain1(); else win.open(); } if (here) land.ask = function () { return topOf(ask) - sign - 24; };
    goask.forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { var on = b.closest('dialog'); if (on) leaves[on.id].shut(win.open); else win.open(); }); });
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
    var state = function (on) { wait = on; btn.textContent = on ? t.sending : label; if (on) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled'); },       // the number in the sentence can be pressed, like every other number on the page
      alt = $('.alt', form), dial = alt && $('a', alt), speak = function (w) {
        var n = dial ? dial.textContent.trim() : '', i = n ? w.indexOf(n) : -1, a; if (alt) alt.hidden = i >= 0;                                      // one number is enough: the quiet line with the same number steps back
        tell.textContent = i < 0 ? w : w.slice(0, i);
        if (i >= 0) { a = document.createElement('a'); a.href = dial.getAttribute('href'); a.appendChild(document.createElement('bdi')).textContent = n; var s = tell.appendChild(document.createElement('span')); s.className = 'nw'; s.appendChild(a); s.appendChild(document.createTextNode(w.charAt(i + n.length))); tell.appendChild(document.createTextNode(w.slice(i + n.length + 1))); }
        if (w) tell.scrollIntoView({ block: 'nearest' });
      };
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

  // ---- pictures come, and are unpacked, before they are needed; but the opening's film goes first, unless the visitor is already on the way down
  if (IO) { var io = new IO(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); $$('img', e.target).forEach(function (i) { if (i.closest('.pics')) return; i.loading = 'eager'; if (i.decode) i.decode().catch(function () {}); }); }); }, { rootMargin: '60% 0px' }), ahead = function () { if (ahead) $$('main section,.table,.foot').forEach(function (el) { io.observe(el); }); ahead = null; }, go2 = function () { if (ahead) ahead(); };
    if (film && !still && !saver()) { film.addEventListener('playing', go2); addEventListener('scroll', go2, { passive: true, once: true }); setTimeout(go2, 6000); } else go2(); }

  // ---- a phone that is turned, a window made wider: the page goes on at the words that were being read, and turned back it stands where it stood. What is read is noted whenever the page
  // has come to rest: the smallest thing near a line a little above the middle of the window, and how far down in it that line is.
  var mark = null, rest = 0, kept = 0;
  function note() {
    var y = H * .42, best = null; if (window.scrollY < 8) { mark = null; return; }
    [0, -.12, .12].forEach(function (d) { [.5, .28, .72].forEach(function (x) {
      var e = document.elementFromPoint(W * x, y + H * d), r, n; if (!e || !e.closest('main,.foot,.s-foot')) return; e = e.closest('.open,.s-open,[data-deck],[data-strip],.trio,.map,svg') || e; r = e.getBoundingClientRect(); n = r.height + Math.abs(d) * H * 3;
      if (r.height && (!best || n < best.n)) best = { e: e, n: n, p: (y - r.top) / r.height };
    }); });
    if (best) mark = best;
  }
  addEventListener('scroll', function () { clearTimeout(rest); if (performance.now() > kept) rest = setTimeout(note, 180); }, { passive: true });
  addEventListener('resize', function () {
    var turned = across() !== W, m = turned && mark, r; if (!turned && ruler.offsetHeight === H) return; if (turned) { clearTimeout(rest); kept = performance.now() + 500; }
    measure(); r = m && m.e.getBoundingClientRect(); if (!r || !r.height) return; window.scrollBy({ top: Math.round(r.top + m.p * r.height - H * .42), behavior: 'instant' }); settle();
  });
  // A second, hasty press on the page before does not fall through onto the bar of this one.
  var born = performance.now(), bar0 = $('#bar'); addEventListener('pageshow', function (e) { if (e.persisted) born = performance.now(); }); if (bar0) bar0.addEventListener('click', function (e) { if (performance.now() - born < 450) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  var size = function () { measure(); stand(); };
  window.MK = { ar: ar, way: way, still: still, fine: fine, $: $, $$: $$, clamp: clamp, part: part, mix: mix, mod: mod, drag: drag, one: one, calm: calm, loops: loops, ended: ended, rest: function () { return off0; }, glide: glide, scene: scene, opens: opens, sized: sized, came: came, told: told, at: function () { return cur; }, each: each, land: land, quiet: quiet, size: size, go: go, where: where, press: press, topOf: topOf, bitmap: bitmap, whole: whole, kinds: kinds, resume: resume, asks: asks, saver: saver, play: go1, wide: function () { return wide; }, high: function () { return H; }, sign: function () { return sign; }, busy: function () { return busy; } };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  addEventListener('load', size);
  size(); if (opener) { if (!free) beneath = spot; opener(); }
})();

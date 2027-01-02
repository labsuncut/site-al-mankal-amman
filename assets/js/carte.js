// AL MANKAL, the menu page. Every dish and every price stands in the page already; without this file it is a plain printed menu, and the name of a dish leads to its photograph.
// This adds four things:
//   1. the photographs of a section in one row that stays in the window while the list goes by, and turns to the dish that is being read;
//   2. the red line under the name of the section that is being read;
//   3. a search behind its sign in the bar, which forgives how a word is written, in both languages at once;
//   4. one dish large, with its whole photograph; the next one follows the finger.
(function () {
  'use strict';
  var K = window.MK, all = document.querySelector('#secs'); if (!K || !all) return;
  var $ = K.$, $$ = K.$$, ar = K.ar, way = K.way, still = K.still, clamp = K.clamp, root = document.documentElement, img = document.body.dataset.root + 'assets/img/';
  var bar = $('#tabbar'), low = $('#bar'), head = $('.mhead'), names = $('.cats ul'), over = matchMedia('(max-width: 699px)');   // over: the photographs stand over the list, not beside it
  var bt = 0, seen = 0, headEnd = 0;                                            // the height of what stays of the bar; the height between it and the phone's own bar

  // ---- pictures. SMALL: these three photographs exist in the small size only.
  var SMALL = ['pickles', 'thigh', 'whole-chicken'];
  function photo(name, sizes) {
    var p = document.createElement('picture'), s = document.createElement('source'), i = document.createElement('img'), f = img + 'm/' + name, set = function (k) { return f + '-480.' + k + ' 480w' + (SMALL.indexOf(name) < 0 ? ', ' + f + '-960.' + k + ' 960w' : ''); };
    s.type = 'image/avif'; s.sizes = i.sizes = sizes; s.srcset = set('avif'); i.srcset = set('webp'); i.alt = ''; i.width = 960; i.height = 720; i.draggable = false; i.loading = 'lazy'; i.src = f + '-480.webp'; p.appendChild(s); p.appendChild(i); return p;
  }
  // What the eye sees of a dish: its photograph; or, for a meal without one, the photographs of the dishes it is made of, the main one large and the others beside it, like the frames on a
  // wall of the house.
  function face(of, sizes) {
    var d = document.createElement('div'); d.className = 'face' + (of.length > 1 ? ' of' + of.length : '');
    of.forEach(function (n, k) { d.appendChild(photo(n, of.length === 1 ? sizes : k ? '(min-width: 700px) 18vw, 25vw' : '(min-width: 700px) 40vw, 56vw')); }); return d;
  }
  function near(el) { $$('img', el).forEach(function (i) { if (i.loading === 'eager') return; i.loading = 'eager'; if (i.decode) i.decode().catch(function () {}); }); }

  // ---- the sections and their dishes
  var its = [], secs = $$('.sec').map(function (el) {
    var s = { el: el, tab: $$('a', names).filter(function (a) { return a.hash === '#' + el.id; })[0], name: $('h2', el).textContent.trim(), kind: el.classList.contains('walk') ? 'walk' : el.classList.contains('solo') ? 'solo' : 'bare' };
    s.its = $$('.it', el).map(function (li) { var t = { el: li, sec: s, of: (li.dataset.pic || li.dataset.laid || '').split(' ').filter(Boolean) }; its.push(t); return t; }); return s;
  });
  secs.forEach(function (s) { if (s.kind === 'solo' && s.its[0].of.length) $('.pic', s.el).appendChild(face(s.its[0].of, '(min-width: 700px) 55vw, 100vw')); });

  // ---- 1. the photographs walk along. They turn, one after the other like the photographs on a phone, to the dish that is being read: on a phone, where the row stands over the list with the
  // last and the next one at its sides, the dish right under it; on wider windows the dish at the height of the photograph. A finger or the mouse turns the row by hand and the list follows;
  // the mouse or the keyboard on a dish calls its photograph. The row is there for the eye alone: everything it does, the list does too.
  var walks = secs.filter(function (s) { return s.kind === 'walk'; }).map(function (s) {
    var show = $('.pics', s.el), belt = $('.belt', show), list = $('ul', s.el), w = { s: s, el: s.el, show: show, belt: belt, list: list, rows: s.its.map(function (t) { return t.el; }), i: -1, lead: -1, on: false, y0: 0, zero: 0 };
    w.pics = s.its.map(function (t, k) { var l = k ? null : belt.firstElementChild; if (l) return l; l = document.createElement('div'); l.className = 'pane'; l.appendChild(face(t.of, '(min-width: 700px) 55vw, min(74vw, 36vh)')); belt.appendChild(l); return l; });
    var call = function (row, on, key) { w.on = on; w.key = !!key; w.y0 = window.scrollY; if (row) { w.lead = w.rows.indexOf(row); turn(w, w.lead); } };
    list.addEventListener('pointerover', function (e) { if (e.pointerType !== 'mouse' || (mute && e.clientX === mute[0] && e.clientY === mute[1])) return; mute = null; var d = e.target.closest('.it'); if (d) call(d, true); });
    list.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') call(null, false); });
    list.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) call(e.target.closest('.it'), true, true); });
    list.addEventListener('focusout', function () { call(null, false); });
    hands(w); s.w = w; return w;
  });
  var mute = null, mouse = [0, 0]; addEventListener('pointermove', function (e) { mouse = [e.clientX, e.clientY]; }, { passive: true });   // where the mouse was when the large picture closed: resting there calls nothing
  // Places are measured once, and again when the window, the letters or the search change them; while the page scrolls only the section's own place is read.
  function measure() {
    bt = parseFloat(getComputedStyle(root).getPropertyValue('--bt')) || bar.offsetHeight; var H = window.innerHeight - (low && getComputedStyle(low).display !== 'none' ? low.offsetHeight : 0), y = window.scrollY, tall = 0; seen = H; headEnd = head.getBoundingClientRect().bottom + y;
    walks.forEach(function (w) { tall = tall || w.show.offsetHeight; }); if (!over.matches && tall) all.style.setProperty('--st', Math.round(Math.max(bt + 20, (bt + 10 + H - tall) / 2)) + 'px');
    secs.forEach(function (s) { s.top = s.el.getBoundingClientRect().top + y; });
    walks.forEach(function (w) {
      w.pics.forEach(function (p, k) { p.hidden = w.rows[k].hidden; }); w.live = w.rows.map(function (r, k) { return k; }).filter(function (k) { return !w.rows[k].hidden; }); if (!w.live.length || w.el.hidden) { w.live = []; return; }
      var top = w.el.getBoundingClientRect().top, wide = w.show.clientWidth, cs = getComputedStyle(w.el), first, last, pin, spare, rest, end;
      w.at = w.rows.map(function (r) { var b = r.getBoundingClientRect(); return [b.top - top, b.height, $('.nm', r).getBoundingClientRect().top - b.top]; }); w.x = w.pics.map(function (p) { return (wide - p.offsetWidth) / 2 - p.offsetLeft - (p.offsetParent === w.belt ? w.belt.offsetLeft : 0); });
      if (over.matches && w.tall !== 0) {                                       // on a phone the row begins and ends on the line on which the names and the prices stand; between them the photograph stands in the middle
        var f = w.live[0], z = w.live[w.live.length - 1], mid = (wide - w.pics[f].offsetWidth) / 2, room = mid - Math.abs((way > 0 ? $('.nm', w.rows[f]).getBoundingClientRect().left - w.show.getBoundingClientRect().left : w.show.getBoundingClientRect().right - $('.nm', w.rows[f]).getBoundingClientRect().right));
        w.x = w.x.map(function (x) { var a = w.x[f] - way * room, b = w.x[z] + way * room; return way > 0 ? Math.min(a, Math.max(b, x)) : Math.max(a, Math.min(b, x)); });
      }
      w.pad = parseFloat(cs.paddingTop) || 0; w.all = w.el.offsetHeight; w.tall = w.show.offsetHeight; first = w.at[w.live[0]]; last = w.at[w.live[w.live.length - 1]]; w.from = first[0]; w.long = last[0] + last[1] - first[0];
      // Beside the list: from the moment the whole photograph can be seen until it leaves, the line of reading goes from the first dish to the last. (A section at the top of the page begins with
      // its first dish, and one at its foot ends with its last.)
      pin = parseFloat(getComputedStyle(w.show).top) || 0; spare = Math.max(0, H - bt - w.tall - 30) * .45; rest = top + window.scrollY + w.pad; end = root.scrollHeight - window.innerHeight;
      w.a = Math.min(pin + spare, rest); w.b = Math.min(w.a - 1, Math.max(pin - Math.max(0, w.all - w.pad - (parseFloat(cs.paddingBottom) || 0) - w.tall) - spare, rest - end));
      var k = w.i >= 0 && !w.rows[w.i].hidden ? w.i : w.live[0]; w.i = -1; turn(w, k);
    });
    place(true); follow();
  }
  // Who asks for a section by its name begins with its first dish, wherever the page comes to rest: the line starts anew from there (w.zero), until the section has left the window.
  function share(w, top) { return clamp((w.a - top - w.pad) / Math.max(1, w.a - w.b)); }
  function anew(s) { var w = s.w; if (!w || !w.live || !w.live.length || over.matches) return; var z = share(w, K.topOf(s.el) - Math.min(Math.max(0, K.land[s.el.id]()), root.scrollHeight - window.innerHeight)); w.zero = z > .8 ? 1 : z; w.fresh = true; w.lead = -1; w.on = false; }
  function reading(w, top) {
    var line = over.matches ? w.show.getBoundingClientRect().bottom - top : w.from + w.long * (w.zero === 1 ? 0 : clamp((share(w, top) - w.zero) / (1 - w.zero))), n, r;
    for (n = 0; n < w.live.length; n++) { r = w.at[w.live[n]]; if (r[0] + (over.matches ? r[2] - 4 : r[1]) > line) return w.live[n]; }   // under the photographs: while its whole name can be read
    return w.live[w.live.length - 1];
  }
  var py = 0, pt = 0, slow = 0;
  function follow() {
    var y = window.scrollY, next = [], t = performance.now(), v = Math.abs(y - py) / Math.max(1, t - pt); py = y; pt = t; root.classList.toggle('stuck', y >= headEnd - 2); mark();
    clearTimeout(slow); if (over.matches && v > .45 && v < 20) { slow = setTimeout(follow, 90); return; }      // on a phone, while the page flies, the photographs wait, and turn once when it is slower again
    walks.forEach(function (w) {
      if (!w.live || !w.live.length || w.held) return; var top = w.el.getBoundingClientRect().top; if (!w.warm && top < window.innerHeight * 1.7 && top + w.all > -window.innerHeight * .7) warm(w); if (top > window.innerHeight || top + w.all < 0) { if (!w.fresh) w.zero = 0; return; } w.fresh = false;
      if (w.on && w.key) { var r = w.rows[w.lead].getBoundingClientRect(); if (r.bottom < 8 + (over.matches ? w.show.getBoundingClientRect().bottom : bt) || r.top > seen) w.on = w.key = false; }   // the keyboard's dish has left the window
      if (w.lead >= 0 && (w.on || Math.abs(y - w.y0) < 60)) return;             // a photograph turned by hand stays until the visitor reads on
      w.lead = -1; next.push([w, reading(w, top)]);
    });
    next.forEach(function (n) { turn(n[0], n[1]); });                         // first everything is measured, then everything is moved
  }
  function lay(w, by) { w.belt.style.transform = 'translate3d(' + (w.x[w.i] + (by || 0)).toFixed(1) + 'px,0,0)'; }
  function turn(w, k) {
    if (k === w.i || !w.x) return; var a = Math.min(w.i < 0 ? k : w.i, k) - 1, z = Math.max(w.i, k) + 2; w.i = k; lay(w);      // with the one before, the two after, and all that slide by
    w.pics.forEach(function (p, n) { p.classList.toggle('on', n === k); w.rows[n].classList.toggle('on', n === k); if (w.warm && n >= a && n <= z) near(p); });
  }
  function warm(w) { w.warm = true; w.pics.forEach(function (p, n) { if (n >= w.i - 1 && n <= w.i + 2) near(p); }); }      // its section comes near: from now on its photographs are fetched ahead
  // The photograph in the hand: it follows the finger, turns to the next one when it is let go of, and gives way a little at both ends.
  function hands(w) {
    var held = false, next = function (d) { var n = w.live.indexOf(w.i) + d; return n < 0 || n >= w.live.length ? -1 : w.live[n]; };
    K.drag(w.show, { any: true, start: function () { held = false; return 0; }, hand: function () { held = w.held = true; w.belt.classList.add('held'); },
      move: function (s, dx) { lay(w, next(dx * -way > 0 ? 1 : -1) < 0 ? dx * .3 : dx); },
      end: function (s, dx, v) {
        if (!held) return; w.held = false; w.belt.classList.remove('held'); var go = -way * K.one(dx, v, w.pics[w.i].offsetWidth), k = go ? next(go) : -1;
        if (k < 0) { lay(w); return; } w.lead = k; w.on = false; w.y0 = window.scrollY; turn(w, k); sight(w, k);
      } });
    w.show.addEventListener('click', function (e) { var p = e.target.closest('.pane'), k; if (!p) return; k = w.pics.indexOf(p); if (k !== w.i) { w.lead = k; w.on = false; w.y0 = window.scrollY; turn(w, k); sight(w, k); } else if (w.s.its[k].open) w.s.its[k].open(e); });
  }
  function sight(w, k) {                                                        // the dish has to be in sight: the page follows when it is not
    var r = w.rows[k].getBoundingClientRect(), hi = over.matches ? w.show.getBoundingClientRect().bottom : bt + 20, lo = seen - 12, by = r.top < hi ? r.top - hi - 2 : r.bottom > lo ? r.bottom - lo : 0; if (!by) return;
    w.y0 = window.scrollY + by; w.on = true; window.scrollTo({ top: w.y0, behavior: still ? 'instant' : 'smooth' }); setTimeout(function () { w.on = false; }, 700);
  }

  // ---- 2. the bar: the red line goes to the name of the section one is in, and the row of names keeps that name in its middle
  var line = document.createElement('li'), now = null, asked = null;            // asked: of two sections side by side, the one that was called
  var block = root.dataset.look === 'b';                                       // the second layout has a yellow block behind the name instead, and on a wide window the names stand one under the other
  line.className = 'now'; line.setAttribute('aria-hidden', 'true'); names.appendChild(line);
  function place(hard) {
    if (!now) return; var a = now.tab, p = block ? 0 : parseFloat(getComputedStyle(a).paddingLeft), x = a.offsetLeft + p, w = a.offsetWidth - 2 * p, down = block && getComputedStyle(names).flexDirection === 'column';
    if (hard) line.style.transition = 'none'; line.style.height = down ? a.offsetHeight + 'px' : ''; line.style.transform = down ? 'translate3d(0,' + a.offsetTop + 'px,0)' : 'translate3d(' + x + 'px,0,0) scaleX(' + w / 100 + ')'; if (hard) { void line.offsetWidth; line.style.transition = ''; }
  }
  function middle(el, hard) {
    var a = el.getBoundingClientRect(), b = names.getBoundingClientRect(), by = a.left + a.width / 2 - b.left - b.width / 2; if (Math.abs(by) > 1 && names.scrollWidth > names.clientWidth + 1) names.scrollBy({ left: by, behavior: hard || still ? 'auto' : 'smooth' });
  }
  function mark() {
    var y = window.scrollY + bt + (seen - bt) * .34, s = null, first = !now; if (window.scrollY >= root.scrollHeight - window.innerHeight - 2) y = 1e9; secs.forEach(function (x) { if (!x.el.hidden && (!s || (x.top <= y && (x.top > s.top + 2 || x === asked)))) s = x; });
    if (s === now || !s) { line.style.opacity = s ? 1 : 0; return; } if (now) now.tab.removeAttribute('aria-current'); now = s; line.style.opacity = 1; s.tab.setAttribute('aria-current', 'true'); place(first); middle(s.tab, first);
  }
  names.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) middle(e.target); });   // with the keyboard, too, a name is seen whole

  // ---- a section or a dish is reached at its place: under the bar, or under the photographs
  secs.forEach(function (s) { K.land[s.el.id] = function () { return K.topOf(s.el) - bt + (over.matches && root.dataset.look === 'b' ? -10 : 1); }; });      // a printed card keeps a little ground between itself and the bar
  its.forEach(function (t) { K.land[t.el.id] = function () {
    var y = K.topOf(t.el), w = t.sec.w; if (w && over.matches) return y - bt - w.show.offsetHeight - 4; if (t.sec.kind === 'solo') return y - bt - 40; return y - Math.max(bt + 40, (bt + seen - t.el.offsetHeight) / 2);
  }; });
  K.came.push(function (id) {
    var t = its.filter(function (x) { return x.el.id === id; })[0], s = t ? t.sec : secs.filter(function (x) { return x.el.id === id; })[0], w = s && s.w; if (s) { asked = s; mark(); if (!t) { anew(s); follow(); } } if (!w) return;
    if (performance.now() < 4000) { w.belt.classList.add('held'); setTimeout(function () { w.belt.classList.remove('held'); }, 120); } if (!t) return;      // opened at this place: the row does not run
    w.lead = w.rows.indexOf(t.el); w.on = true; w.y0 = Math.min(Math.max(0, K.land[id]()), root.scrollHeight - window.innerHeight); turn(w, w.lead); setTimeout(function () { w.on = false; }, 900);
  });
  K.each.push(follow); K.sized.push(measure);
  // The other language opens at the same dish.
  $$('[data-lang]').forEach(function (a) { var to = a.getAttribute('href'); a.addEventListener('click', function () { var w = now && now.w, on = window.scrollY > headEnd - 40 && now; if (to.indexOf('#') > 0) return; a.setAttribute('href', to + (K.ended() ? '#foot' : on && !q.value.trim() ? '#' + (w && w.i >= 0 ? w.rows[w.i].id : now.el.id) : '')); }); });

  // ---- 3. the search. Every dish is known by its two names, its two descriptions, its portion and its section. What is typed is brought to the same plain form (small letters, no accents or
  // Arabic vowel marks, one form of alef, ya and ta marbuta, western digits). A typed word finds a dish when it is one of the dish's words, begins one, sits inside one (three letters and
  // more), or is one slip away from one (five letters and more; two slips from eight). The usual other spellings of the menu's own words count as the same word.
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }).replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/[^a-z0-9\u0621-\u064A]+/g, ' ').trim(); };
  var SAME = [
    'tikka tika tekka teka tikah تكا تكه تيكا', 'tawook tawouk tawuk taouk tawooq tawouq tawok طاووق طاوق طاووك', 'shish sheesh shesh شيش',
    'kebab kabab kabob kebob kebap kabeb كباب', 'poori puri pouri bouri bori boori boury pury بوري', 'hummus humus hommos hommus houmous homos حمص',
    'mutabbal mutabal moutabal moutabbal mtabbal متبل', 'kibbeh kibbe kibe kebe kubba kubbe kubbeh kebbeh kebbe كبه', 'sambousek sambosa samosa sambusa sambousak sambosek sambusek سمبوسك سمبوسه',
    'fattoush fatoush fattouch fatouch فتوش', 'tabbouleh tabouleh taboule tabouli tabbouli tabule تبوله', 'biryani biriani briyani breyani برياني',
    'yoghurt yogurt yogourt laban لبن', 'garlic toum toom thoum thum thom toumeh mtawmeh ثوم توم مثومه ثوميه', 'sumac sumak summac sumakye sumakiyeh سماق سماقيه',
    'fries chips potato potatoes batata بطاطا بطاطس فرايز', 'chicken chiken dajaj djaj دجاج دجاجه جاج تشكن تشيكن', 'cola kola كولا',
    'sandwich sandwiches sandwish sandwitch wrap wraps ساندويش سندويش ساندويشه سندويشه ساندويشات سندويشات ساندويتش سندويتش ساندوتش سندوتش', 'meal meals وجبه وجبات', 'salad salads salata سلطه سلطات',
    'sauce sauces dip dips صوص صوصات', 'spicy spicey spice chili chilli حار حاره حر حراق', 'water مياه ماء مي ميه', 'coleslaw colslaw slaw ملفوف كولسلو',
    'curry cury kari كاري', 'butter بتر زبده', 'rice riz roz رز ارز', 'rocca roca rocket arugula جرجير', 'parsley baqdounsieh baqdounieh بقدونس بقدونسيه',
    'beetroot beet شمندر شوندر', 'cucumber khiar خيار', 'cheese jibneh جبنه', 'orange اورنج برتقال', 'lemon ليمون', 'diet دايت', 'shaneeneh shanina shenineh شنينه',
    'pickles pickle مخلل', 'offer offers عرض عروض', 'thigh thighs فخذ افخاذ', 'breast صدر', 'drinks drink مشروبات مشروب', 'appetizers appetizer starters مقبلات'
  ].map(function (g) { return g.split(' ').map(norm); });
  // an everyday word, and the dishes a visitor means by it (one way only: who types "tikka" does not get everything that is grilled)
  var MEANT = [
    ['family families group groups gathering party big large عائلي عائليه عيله للعيله العيله لمه جمعه عزومه كبير كبيره', 'giant jm3at combo value'],
    ['grilled grill bbq barbecue barbeque مشوي مشويه مشاوي', 'tikka tawook kebab'], ['skewer skewers سيخ اسياخ', 'tawook kebab'], ['pepsi coke soda soft بيبسي كوكا غازي غازيه', 'kinza'],
    ['lunch dinner supper box platter plate غدا غداء عشا عشاء صحن', 'meal وجبه'], ['naan nan roti نان', 'poori'], ['healthy صحي', 'diet']
  ].map(function (g) { return g.map(function (x) { return x.split(' ').map(norm); }); });
  function alts(w) {                                                            // what a typed word may also be: the other spellings of its word, and (from four letters) those of a word it begins
    var out = [w], add = function (x) { SAME.forEach(function (g) { if (g.indexOf(x) >= 0 || (x.length >= 4 && g.some(function (m) { return m.indexOf(x) === 0; }))) g.forEach(function (m) { if (out.indexOf(m) < 0) out.push(m); }); }); };
    add(w); if (w.length >= 5 && w.indexOf('\u0627\u0644') === 0) { out.push(w.slice(2)); add(w.slice(2)); }   // "the" joined to an Arabic word
    MEANT.forEach(function (g) { if (out.some(function (x, k) { return g[0].some(function (m) { return m === x || (!k && x.length >= 4 && m.indexOf(x) === 0); }); })) g[1].forEach(function (m) { out.push(m); }); });
    return out;
  }
  function close(a, b, max) {                                                   // at most max slips apart: a letter wrong, missing, extra, or two neighbours swapped
    var n = a.length, m = b.length, p2 = null, p1 = [], r, i, j, v, best; if (Math.abs(n - m) > max) return false; for (j = 0; j <= m; j++) p1[j] = j;
    for (i = 1; i <= n; i++) {
      r = [i]; best = i;
      for (j = 1; j <= m; j++) { v = Math.min(p1[j] + 1, r[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); r[j] = v; if (v < best) best = v; }
      if (best > max) return false; p2 = p1; p1 = r;
    }
    return p1[m] <= max;
  }
  function meets(a, w, typed) {                                                 // typed: the word as it was written (it may still be growing); another spelling of it has to fit more closely
    if (w === a || ((typed || a.length >= 3) && w.indexOf(a) === 0) || (a.length >= (typed ? 3 : 4) && w.indexOf(a) > 0)) return true; if (a.length < 5) return false;
    var max = a.length >= 8 ? 2 : 1; return close(a, w, max) || (w.length > a.length && (close(a, w.slice(0, a.length), max) || close(a, w.slice(0, a.length + 1), max)));
  }
  var find = $('.find'), q = $('input', find), b2 = $('.b-find'), say = $('[role=status]', find), wipe = $('.b-clear', find), none = $('.none'), known = null, called = null, coda = $('.coda', all), usual = secs.slice();
  function split(s) { return norm(s).split(' ').filter(Boolean); }
  function filter() {
    if (!known) { known = its.map(function (t) { return split(t.el.textContent + ' ' + t.el.dataset.k + ' ' + t.sec.name); }); called = its.map(function (t) { return split($('.nm', t.el).textContent + ' ' + t.el.dataset.k.split('|')[0] + ' ' + t.sec.name); }); }
    var asked = split(q.value).map(alts), n = 0, has = function (words) { return asked.every(function (l) { return l.some(function (a, k) { return words.some(function (w) { return meets(a, w, k === 0); }); }); }); };
    usual.forEach(function (s) { s.last = asked.length ? 1 : 0; });
    its.forEach(function (t, i) { t.el.hidden = !has(known[i]); if (!t.el.hidden) { n++; if (has(called[i])) t.sec.last = 0; } });
    // a section in which a dish has this name comes before one where the word only stands in a description
    var was = secs; secs = usual.slice().sort(function (a, b) { return a.last - b.last || usual.indexOf(a) - usual.indexOf(b); }); if (secs.some(function (s, i) { return s !== was[i]; })) secs.forEach(function (s) { all.insertBefore(s.el, coda); });
    root.classList.toggle('seek', !!asked.length);
    secs.forEach(function (s) { s.el.hidden = !s.its.some(function (t) { return !t.el.hidden; }); s.tab.parentNode.hidden = s.el.hidden; });
    none.hidden = n > 0; say.classList.toggle('mute', !n); say.textContent = !asked.length ? '' : !n ? none.textContent : (n === 1 ? say.dataset.one : n === 2 ? say.dataset.two : n <= 10 ? say.dataset.few : say.dataset.n).replace('{n}', n);
    walks.forEach(function (w) { w.lead = -1; w.on = false; }); if (now) now.tab.removeAttribute('aria-current'); now = null; asking(); K.size(); if (asked.length) up(); else if (window.scrollY > headEnd) window.scrollTo(0, headEnd);
  }
  function up() { var y = Math.ceil(headEnd); if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: still || window.scrollY > y ? 'instant' : 'smooth' }); }      // the field at the top of the window: what is found stands right under it
  // The field lies over the names for as long as it is used: it opens at a press of its sign, and its cross empties it, or, when it is empty, puts it away.
  function asking() { root.classList.toggle('asking', find.contains(document.activeElement) || !!q.value); }
  find.hidden = b2.hidden = false; b2.addEventListener('click', function () { root.classList.add('asking'); q.focus({ preventScroll: true }); if (over.matches) up(); });
  find.addEventListener('focusin', asking); find.addEventListener('focusout', function () { setTimeout(asking, 120); }); q.addEventListener('input', filter); find.addEventListener('submit', function (e) { e.preventDefault(); q.blur(); });
  var clear = function () { q.value = ''; filter(); }; q.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; e.preventDefault(); if (q.value) clear(); else q.blur(); }); wipe.addEventListener('pointerdown', function (e) { e.preventDefault(); }); wipe.addEventListener('click', function () { if (q.value) { clear(); q.focus({ preventScroll: true }); return; } q.blur(); root.classList.remove('asking'); b2.focus({ preventScroll: true }); });
  // a word the browser kept when the visitor came back, or the one that was asked for in the other language
  try { var kept = sessionStorage.getItem('mankal-find'); sessionStorage.removeItem('mankal-find'); if (kept && !q.value) q.value = kept; } catch (x) {}
  $$('[data-lang]').forEach(function (a) { a.addEventListener('click', function () { try { if (q.value.trim()) sessionStorage.setItem('mankal-find', q.value); } catch (x) {} }); });
  if (q.value) filter();

  // ---- 4. one dish large. A swipe is one dish; the photograph lies under the finger.
  var look = $('#look');
  if (look && look.showModal) (function () {
    var lane = $('.lane', look), tx = $('.tx', look), title = $('h2', tx), jd = $('b', tx), ds = $('.ds', tx), of = $('.of', look), list = [], pos = 0, at = -1, cells = {}, w = 0, start = null;
    var win = K.opens(look, function () {
      Object.keys(cells).forEach(function (k) { cells[k].remove(); }); cells = {}; mute = mouse; var t = list[at], s = t && t.sec.w; if (!t) return;
      if (t !== start) { window.scrollTo({ top: Math.max(0, K.land[t.el.id]()), behavior: 'instant' }); } if (s) { s.lead = s.rows.indexOf(t.el); s.on = false; s.y0 = window.scrollY; turn(s, s.lead); } t.see.focus({ preventScroll: true });
    });
    function cell(i) { if (cells[i]) return; var c = document.createElement('div'); c.className = 'cell'; c.appendChild(face(list[i].of, '(min-width: 700px) 820px, 100vw')); near(c); lane.appendChild(c); cells[i] = c; }
    function draw() {
      var m = Math.round(pos), i; for (i = Math.max(0, m - 1); i <= Math.min(list.length - 1, m + 1); i++) cell(i);
      Object.keys(cells).forEach(function (k) { if (Math.abs(k - pos) > 2.5) { cells[k].remove(); delete cells[k]; return; } cells[k].style.transform = 'translate3d(' + (way * (k - pos) * w).toFixed(2) + 'px,0,0)'; });
      m = Math.max(0, Math.min(list.length - 1, m)); if (m !== at) { at = m; tell(list[m]); }
    }
    function tell(t) {
      var d = $('.ds', t.el), n = $('.see', t.el).cloneNode(true); title.replaceChildren.apply(title, [].slice.call(n.childNodes)); jd.innerHTML = ''; [].slice.call($('.ro>b', t.el).cloneNode(true).childNodes).forEach(function (x) { jd.appendChild(x); });
      of.textContent = t.sec.name === $('.see', t.el).textContent.trim() ? '' : t.sec.name; ds.textContent = d ? d.textContent : ''; if (!still) tx.animate({ opacity: [0, 1] }, { duration: 240 });
      $$('.turns button', look).forEach(function (b) { b.disabled = +b.dataset.by < 0 ? at === 0 : at === list.length - 1; });
    }
    var goal = 0, to = function (i, v) { goal = i = Math.max(0, Math.min(list.length - 1, i)); K.glide(look, pos, i, v || 0, function (x) { pos = x; draw(); }); }, by = function (d) { to((look.glide ? goal : Math.round(pos)) + d); };
    K.drag(lane, { any: true, start: function () { if (look.glide) { cancelAnimationFrame(look.glide); look.glide = 0; } return pos; }, move: function (p, dx) { var x = p - way * dx / w, out = x < 0 ? x : x > list.length - 1 ? x - list.length + 1 : 0; pos = x - out * .65; draw(); },
      end: function (p, dx, v) { to(Math.round(p) - way * K.one(dx, v, w), -way * v / w); } });
    $$('.turns button', look).forEach(function (b) { b.addEventListener('click', function () { by(+b.dataset.by); }); });
    look.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? way : e.key === 'ArrowLeft' ? -way : 0; if (d) { e.preventDefault(); by(d); } });
    look.addEventListener('click', function (e) { if (e.target === look) win.shut(); });
    addEventListener('resize', function () { if (look.open) { w = step(); draw(); } });
    function step() { var c = lane.offsetHeight * 4 / 3; return c + (lane.offsetWidth - c > 60 ? lane.offsetWidth - c : 12); }
    its.forEach(function (t) {
      if (!t.of.length) return; var h = $('.nm', t.el), b = t.see = $('.see', h);
      if (!b) { b = t.see = document.createElement('button'); b.type = 'button'; b.className = 'see'; [].slice.call(h.childNodes).forEach(function (n) { b.appendChild(n); }); h.appendChild(b); } else b.setAttribute('role', 'button');
      b.setAttribute('aria-haspopup', 'dialog');
      t.open = function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); start = t; list = its.filter(function (x) { return x.of.length && !x.el.hidden; }); at = -1; pos = list.indexOf(t); win.open(); w = step(); draw(); };
      b.addEventListener('click', t.open); b.addEventListener('keydown', function (e) { if (e.key === ' ' && b.tagName === 'A') t.open(e); });
    });
    $$('.solo .pic').forEach(function (p) { var t = its.filter(function (x) { return x.el.contains(p); })[0]; p.style.cursor = 'pointer'; p.addEventListener('click', function (e) { if (t.open) t.open(e); }); });
  })();

  K.size();
})();

// AL MANKAL, the menu page. Every dish and every price stands in the page already; without this file it is a plain printed menu. This adds four things:
//   1. the round table that stays beside the menu: on it lies the dish that is being read (or pointed at), and each new one opens as a circle from the side of its name;
//   2. the ember in the row of sections, which goes from name to name;
//   3. a search that forgives how a word is written, in both languages at once;
//   4. one dish large, with its whole photograph; the next one follows the finger.
(function () {
  'use strict';
  var K = window.MK, hall = document.querySelector('.hall'); if (!K || !hall) return;
  var $ = K.$, $$ = K.$$, ar = K.ar, still = K.still, base = document.body.dataset.root + 'assets/img/m/', saver = (navigator.connection || {}).saveData;
  var desk = $('.desk'), row = $('.secrow'), names = $('ul', row), round = $('.round'), plate = $('.plate', round), word = $('.word', round), three = matchMedia('(min-width: 1180px)'), wide = false, H = 0;
  var secs = $$('.sec').map(function (el) { return { el: el, a: $$('a', names).filter(function (a) { return a.hash === '#' + el.id; })[0], name: $('h2', el).textContent, its: [] }; }), its = [];
  secs.forEach(function (s) { $$('.it', s.el).forEach(function (el) { var t = { el: el, sec: s, of: (el.dataset.pic || el.dataset.laid || '').split(' ').filter(Boolean), b: el.parentNode.className === 'b', alone: s.el.classList.contains('one') }; s.its.push(t); its.push(t); }); s.bare = !s.its.some(function (t) { return t.of.length; }); s.el.classList.toggle('bare', s.bare); });

  // ---- what lies on the table: a dish's photograph, or, for a meal without one, the round pictures of what it is made of. x, y and size of each plate, in halves of the table's width.
  var LAY = { 3: [[-.06, -.41, .53], [-.42, .45, .37], [.41, .4, .4]], 4: [[-.05, -.42, .52], [-.61, .25, .33], [.62, .2, .34], [.02, .62, .35]], 5: [[0, -.44, .5], [-.68, .1, .29], [.67, .14, .31], [-.33, .62, .28], [.34, .63, .27]], 7: [[0, 0, .39], [0, -.68, .3], [.61, -.32, .29], [.6, .36, .28], [0, .69, .29], [-.6, .35, .28], [-.61, -.33, .29]] };
  function photo(name, w) {                                                     // w: how wide the picture is drawn
    var p = document.createElement('picture'), s = document.createElement('source'), i = document.createElement('img'), f = base + name + (w * Math.min(2, window.devicePixelRatio || 1) > 540 ? '-960' : '-480');
    s.type = 'image/avif'; s.srcset = f + '.avif'; i.alt = ''; i.draggable = false; p.appendChild(s); p.appendChild(i); i.src = f + '.webp'; return p;
  }
  function layer(t, D) {
    var d = document.createElement('div'); d.className = 'ly' + (t.of.length > 1 ? ' laid' : '');
    if (t.of.length === 1) d.appendChild(photo(t.of[0], D * 4 / 3));
    else t.of.forEach(function (n, i) { var q = LAY[t.of.length][i], x = ar ? -q[0] : q[0], p = photo(n, Math.min(400, D * q[2]) * .67); p.className = 'pl'; p.style.cssText = 'left:' + (1 + x - q[2]) * 50 + '%;top:' + (1 + q[1] - q[2]) * 50 + '%;width:' + q[2] * 100 + '%;height:' + q[2] * 100 + '%'; d.appendChild(p); });
    return d;
  }
  function whole(d) { return Promise.all($$('img', d).map(function (i) { return i.decode ? i.decode().catch(function () {}) : null; })); }
  function serve(d) { $$('.pl', d).forEach(function (p, i) { p.animate({ transform: ['scale(.72)', 'none'], opacity: [0, 1] }, { duration: 380, delay: 130 + i * 55, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); }); }   // the plates come one after the other

  var shown = null, turn = 0, closing = null, bank = {};
  function lay(t, way) {
    var key = t.of.join(' '), n; if (key === shown) return; shown = key; n = ++turn;
    if (!key) { word.textContent = t.sec.name; shut(); return; }
    var d = layer(t, plate.offsetWidth); whole(d).then(function () { if (n === turn) put(d, t, way); });
  }
  function put(d, t, way) {
    var old = [].slice.call(plate.children), D = plate.offsetWidth, x = D / 2, y = way < 0 ? 0 : D, far = D + 1, first = !old.length;
    if (closing) { closing.cancel(); closing = null; old.forEach(function (o) { o.remove(); }); old = []; first = true; }
    plate.classList.remove('empty'); plate.appendChild(d); if (still) { old.forEach(function (o) { o.remove(); }); return; }
    if (first) { x = y = D / 2; far = D / 2 + 1; }
    else if (wide) { var a = t.el.getBoundingClientRect(), b = plate.getBoundingClientRect(), u = Math.atan2(a.top + a.height / 2 - b.top - D / 2, a.left + a.width / 2 - b.left - D / 2); x = D / 2 * (1 + Math.cos(u)); y = D / 2 * (1 + Math.sin(u)); }
    d.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + far + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: wide ? 640 : 480, easing: 'cubic-bezier(.35,.6,.2,1)' }).onfinish = function () { old.forEach(function (o) { o.remove(); }); };
    serve(d);
  }
  function shut() {                                                             // nothing to show: the table is bare, and carries the section's name
    var end = function () { [].slice.call(plate.children).forEach(function (o) { o.remove(); }); plate.classList.add('empty'); closing = null; };
    if (still || !plate.children.length) { end(); return; }
    closing = plate.animate({ clipPath: ['circle(50% at 50% 50%)', 'circle(0% at 50% 50%)'] }, { duration: 420, easing: 'cubic-bezier(.65,0,.15,1)', fill: 'forwards' }); closing.onfinish = function () { this.cancel(); end(); };
  }
  function ahead(t) { if (saver) return; var i = live.indexOf(t); [i + 1, i + 2, i - 1].forEach(function (k) { var x = live[k], key = x && x.of.join(' '); if (key && !bank[key]) bank[key] = layer(x, plate.offsetWidth); }); }   // the neighbours are fetched before they are needed

  // ---- where everything stands, and which dish is being read. On a phone it is the first one under the table; on a laptop they come forward one after the other, from the left and from the right.
  var live = its, line = [], cur = null, hot = null, held = null, wait = 0, deskH = 0, hallTop = 0, was = window.scrollY;
  function measure() {
    var y = window.scrollY; wide = three.matches; H = window.innerHeight; deskH = wide ? row.offsetHeight : desk.offsetHeight; hallTop = hall.getBoundingClientRect().top + y; document.documentElement.style.setProperty('--desk', deskH + 'px');
    live = its.filter(function (t) { return !t.el.hidden && !t.sec.el.hidden; });
    its.forEach(function (t) { var r = t.el.getBoundingClientRect(); t.top = r.top + y; t.h = r.height; t.at = t.top + (wide && t.b ? t.h * .5 : 0); });
    secs.forEach(function (s) { s.top = s.el.getBoundingClientRect().top + y + parseFloat(getComputedStyle(s.el).paddingTop); });
    line = wide ? live.slice().sort(function (a, b) { return a.at - b.at; }) : live; follow(); if (now) place(now);
  }
  function reading() {
    var y = window.scrollY, i, e, t = line[0];
    if (wide) { e = y + K.mix(line[0].at - y + 1, H * .5, K.clamp(y / (H * .5))); for (i = 0; i < line.length && line[i].at <= e; i++) t = line[i]; return t; }
    e = Math.max(hallTop, y) + deskH - 16; for (i = 0; i < line.length; i++) if (line[i].top >= e) return line[i];
    return line[line.length - 1];
  }
  function follow() {
    desk.classList.toggle('stuck', window.scrollY >= hallTop - 1);
    if (!line.length) { mark(null); return; }
    var y = window.scrollY, way = y < was ? -1 : 1; if (held && Math.abs(y - held.y) > 40) held = null; was = y; choose(hot || held && held.t || reading(), way);
  }
  function choose(t, way) {
    if (t === cur) return; if (cur) cur.el.classList.remove('on'); cur = t; t.el.classList.add('on'); mark(t.sec);
    clearTimeout(wait); wait = setTimeout(function () { lay(t, way); ahead(t); }, shown === null ? 0 : 70);
  }
  $('.secs').addEventListener('pointerover', function (e) { if (e.pointerType !== 'mouse' || !wide || (mute && e.clientX === mute[0] && e.clientY === mute[1])) return; mute = null; var li = e.target.closest('.it,.one'); if (!li) return; hot = its.filter(function (t) { return t.el === li || (t.alone && t.sec.el === li); })[0]; choose(hot, 1); });
  $('.secs').addEventListener('pointerleave', function () { hot = null; });
  var mute = null, last = [0, 0]; addEventListener('pointermove', function (e) { last = [e.clientX, e.clientY]; }, { passive: true });   // where the mouse was when the large picture closed: resting there chooses nothing

  // ---- the ember in the row of sections
  var spark = document.createElement('i'), now = null; spark.className = 'spark'; spark.setAttribute('aria-hidden', 'true'); names.appendChild(spark);
  function place(s, soft) {
    spark.style.transform = 'translate3d(' + (s.a.offsetLeft + s.a.offsetWidth / 2) + 'px,0,0)';
    middle(s.a, soft);
  }
  function middle(el, soft) {
    var a = el.getBoundingClientRect(), b = names.getBoundingClientRect(), by = a.left + a.width / 2 - b.left - b.width / 2; if (Math.abs(by) > 1) names.scrollBy({ left: by, behavior: soft && !still ? 'smooth' : 'auto' });
  }
  names.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) middle(e.target); });   // with the keyboard, too, a name is seen whole
  function mark(s) {
    if (s === now) return; var first = !now, i = secs.indexOf(s); secs.forEach(function (x, n) { if (x.bare) x.el.classList.toggle('gone', n < i); }); if (now) now.a.removeAttribute('aria-current'); now = s; spark.style.opacity = s ? 1 : 0; if (!s) return; s.a.setAttribute('aria-current', 'true');
    if (first) spark.style.transition = 'none'; place(s, true); if (first) { void spark.offsetWidth; spark.style.transition = ''; }
  }

  // ---- a section or a dish is reached at its place: under the table on a phone, beside it on a laptop
  secs.forEach(function (s) { K.land[s.el.id] = function () { measure(); return wide ? s.top - deskH - H * .05 : s.bare ? s.its[0].top - deskH - 8 : s.top - deskH - 14; }; });
  its.forEach(function (t) { K.land[t.el.id] = function () { measure(); return wide ? t.top - Math.max(deskH + H * .16, H * .5 - t.h / 2) : t.top - deskH - 4; }; });
  K.came.push(function (id) { var t = its.filter(function (x) { return x.el.id === id; })[0] || (secs.filter(function (s) { return s.el.id === id; })[0] || { its: [] }).its[0]; hot = null; held = t ? { t: t, y: window.scrollY } : null; follow(); });
  K.each.push(follow); K.sized.push(measure);
  $$('[data-lang]').forEach(function (a) { var to = a.getAttribute('href'); a.addEventListener('click', function () { a.setAttribute('href', to + (cur && window.scrollY > hallTop - 40 ? '#' + cur.el.id : '')); }); });

  // ---- the search. Every dish is known by its two names, its two descriptions, its portion and its section. What is typed is brought to the same plain form (small letters, no accents or
  // Arabic vowel marks, one form of alef, ya and ta marbuta, western digits). A typed word finds a dish when it is one of the dish's words, begins one, sits inside one (three letters and
  // more), or is one slip away from one (five letters and more; two slips from eight). The usual other spellings of the menu's own words count as the same word.
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }).replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/[^a-z0-9\u0621-\u064A]+/g, ' ').trim(); };
  var SAME = [
    'tikka tika tekka teka tikah تكا تكه تيكا', 'tawook tawouk tawuk taouk tawooq tawouq tawok طاووق طاوق طاووك', 'shish sheesh shesh شيش',
    'kebab kabab kabob kebob kebap kabeb كباب', 'puri poori pouri bouri bori boori boury pury بوري', 'hummus humus hommos hommus houmous homos حمص',
    'mutabbal mutabal moutabal moutabbal mtabbal متبل', 'kibbeh kibbe kibe kebe kubba kubbe kubbeh kebbeh kebbe كبه', 'sambousek sambosa samosa sambusa sambousak sambosek sambusek سمبوسك سمبوسه',
    'fattoush fatoush fattouch fatouch فتوش', 'tabbouleh tabouleh taboule tabouli tabbouli tabule تبوله', 'biryani biriani briyani breyani برياني',
    'yoghurt yogurt yogourt laban لبن', 'garlic toum toom thoum thum thom toumeh mtawmeh ثوم توم مثومه ثوميه', 'sumac sumak summac sumakye sumakiyeh سماق سماقيه',
    'fries chips potato potatoes batata بطاطا بطاطس فرايز', 'chicken chiken dajaj djaj دجاج دجاجه جاج تشكن تشيكن', 'cola kola كولا',
    'sandwich sandwiches sandwish sandwitch ساندويش سندويش ساندويشات ساندويتش سندويتش', 'meal meals وجبه وجبات', 'salad salads salata سلطه سلطات',
    'sauce sauces dip dips صوص صوصات', 'spicy spice chili chilli حار حاره', 'water مياه ماء مي ميه', 'coleslaw colslaw slaw ملفوف كولسلو',
    'curry cury kari كاري', 'butter بتر زبده', 'rice riz roz رز ارز', 'rocca roca rocket arugula جرجير', 'parsley baqdounsieh baqdounieh بقدونس بقدونسيه',
    'beetroot beet شمندر شوندر', 'cucumber khiar خيار', 'cheese jibneh جبنه', 'orange اورنج برتقال', 'lemon ليمون', 'diet دايت', 'shaneeneh shanina shenineh شنينه',
    'pickles pickle مخلل', 'offer offers عرض عروض', 'thigh thighs فخذ افخاذ', 'breast صدر', 'drinks drink مشروبات مشروب', 'appetizers appetizer starters مقبلات'
  ].map(function (g) { return g.split(' ').map(norm); });
  function alts(w) {                                                            // what a typed word may also be: the other spellings of its word, and (from four letters) those of a word it begins
    var out = [w], add = function (x) { SAME.forEach(function (g) { if (g.indexOf(x) >= 0 || (x.length >= 4 && g.some(function (m) { return m.indexOf(x) === 0; }))) g.forEach(function (m) { if (out.indexOf(m) < 0) out.push(m); }); }); };
    add(w); if (w.length >= 5 && w.indexOf('\u0627\u0644') === 0) { out.push(w.slice(2)); add(w.slice(2)); }   // "the" joined to an Arabic word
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
  var find = $('.find'), q = $('input', find), ask = $('.b-find'), say = $('[role=status]', find), none = $('.none'), known = null;
  function circle(back, end) {                                                  // the field opens out of the magnifier and closes into it
    var a = ask.getBoundingClientRect(), b = find.getBoundingClientRect(), x = a.left + a.width / 2 - b.left, y = b.height / 2, c = ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + (Math.max(x, b.width - x) + 40) + 'px at ' + x + 'px ' + y + 'px)'];
    if (still) { if (end) end(); return; } find.animate({ clipPath: back ? c.reverse() : c }, { duration: back ? 300 : 440, easing: 'cubic-bezier(.65,0,.15,1)' }).onfinish = end || null;
  }
  function filter() {
    if (!known) known = its.map(function (t) { return norm(t.el.textContent + ' ' + t.el.dataset.k).split(' ').filter(Boolean); });
    var asked = norm(q.value).split(' ').filter(Boolean).map(alts), n = 0;
    its.forEach(function (t, i) { t.el.hidden = !asked.every(function (l) { return l.some(function (a, k) { return known[i].some(function (w) { return meets(a, w, k === 0); }); }); }); if (!t.el.hidden) n++; });
    secs.forEach(function (s) { s.el.hidden = !s.its.some(function (t) { return !t.el.hidden; }); s.a.parentNode.hidden = s.el.hidden; });
    none.hidden = n > 0; say.textContent = !asked.length || !n ? '' : (n === 1 ? say.dataset.one : n === 2 ? say.dataset.two : n <= 10 ? say.dataset.few : say.dataset.n).replace('{n}', n);
    hot = held = null; K.size(); if (window.scrollY > hallTop) window.scrollTo(0, hallTop);
    if (!n) { if (cur) cur.el.classList.remove('on'); cur = null; }
  }
  if (find && ask) {
    ask.hidden = false;
    ask.addEventListener('click', function () { find.hidden = false; ask.setAttribute('aria-expanded', 'true'); circle(false); q.focus({ preventScroll: true }); });
    var leave = function () { q.value = ''; filter(); ask.setAttribute('aria-expanded', 'false'); circle(true, function () { find.hidden = true; ask.focus({ preventScroll: true }); }); };
    find.addEventListener('submit', function (e) { e.preventDefault(); q.blur(); }); q.addEventListener('input', filter);
    find.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); leave(); } }); $('.b-clear', find).addEventListener('click', leave);
    if (q.value) { find.hidden = false; filter(); }                             // a word the browser kept when the visitor came back
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.secrow li a'); if (a && q.value) { q.value = ''; filter(); find.hidden = true; } }, true);
  }

  // ---- one dish large. A swipe is one dish; the photograph lies under the finger.
  var look = $('#look');
  if (look && look.showModal) (function () {
    var strip = $('.strip', look), tx = $('.tx', look), title = $('h2', tx), jd = $('.jd', tx), ds = $('.ds', tx), warm = $('.hot', tx), list = [], pos = 0, at = -1, cells = {}, w = 0, dir = ar ? -1 : 1;
    var win = K.opens(look, function () { Object.keys(cells).forEach(function (k) { cells[k].remove(); }); cells = {}; }, function () {      // it closes into the table, on which the last dish lies by then
      var t = list[at]; if (t && t !== start) { window.scrollTo(0, Math.max(0, K.land[t.el.id]())); held = { t: t, y: window.scrollY }; hot = null; choose(t, 1); } mute = last; if (t) setTimeout(function () { t.see.focus({ preventScroll: true }); }, 420);
      var r = round.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];
    }), start = null;
    function cell(i) {
      if (cells[i]) return cells[i]; var t = list[i], c = document.createElement('div'); c.className = 'cell'; c.appendChild(layer(t, strip.offsetHeight)); strip.appendChild(c); return (cells[i] = c);
    }
    function draw() {
      var m = Math.round(pos), i; for (i = Math.max(0, m - 1); i <= Math.min(list.length - 1, m + 1); i++) cell(i);
      Object.keys(cells).forEach(function (k) { if (Math.abs(k - pos) > 2.5) { cells[k].remove(); delete cells[k]; return; } var d = k - pos; cells[k].style.transform = 'translate3d(' + (dir * d * w).toFixed(2) + 'px,0,0)'; cells[k].style.opacity = 1 - .6 * Math.min(1, Math.abs(d)); });
      m = Math.max(0, Math.min(list.length - 1, m)); if (m !== at) { at = m; tell(list[m]); }
    }
    function tell(t) {
      var d = $('.ds', t.el), h = $('.hot', t.el); title.textContent = $('h3', t.el).textContent; jd.innerHTML = ''; [].slice.call($('.jd', t.el).cloneNode(true).childNodes).forEach(function (n) { jd.appendChild(n); });
      ds.textContent = d ? d.textContent : ''; warm.textContent = h ? h.textContent : ''; tx.scrollTop = 0; if (!still) tx.animate({ opacity: [0, 1] }, { duration: 260 });
      $$('.turns button', look).forEach(function (b) { b.disabled = +b.dataset.by < 0 ? at === 0 : at === list.length - 1; });
    }
    var to = function (i, v) { i = Math.max(0, Math.min(list.length - 1, i)); if (still) { pos = i; draw(); } else K.glide(look, pos, i, v || 0, function (x) { pos = x; draw(); }); };
    K.drag(look, { start: function () { return pos; }, move: function (p, dx) { var x = p - dir * dx / w, over = x < 0 ? x : x > list.length - 1 ? x - list.length + 1 : 0; pos = x - over * .65; draw(); },
      end: function (p, dx, v) { to(Math.round(p) + (Math.abs(dx) > 12 || Math.abs(v) > .2 ? -dir * (Math.abs(v) > .2 ? Math.sign(v) : Math.sign(dx)) : 0), -dir * v / w); } });
    $$('.turns button', look).forEach(function (b) { b.addEventListener('click', function () { to(Math.round(pos) + +b.dataset.by); }); });
    look.addEventListener('keydown', function (e) { var by = e.key === 'ArrowRight' ? dir : e.key === 'ArrowLeft' ? -dir : 0; if (by) { e.preventDefault(); to(Math.round(pos) + by); } });
    addEventListener('resize', function () { if (look.open) { w = step(); draw(); } });
    function step() { var c = strip.offsetHeight * 4 / 3; return Math.max(c + 26, Math.min(strip.offsetWidth, c + 60)); }
    its.forEach(function (t) {
      if (!t.of.length) return; var h = t.alone ? $('h2', t.sec.el) : $('h3', t.el), b = t.see = $('.see', h);   // alone: the dish is a section of its own, and the name one sees is the section's
      if (!b) { b = t.see = document.createElement('button'); b.type = 'button'; b.className = 'see'; b.textContent = h.textContent; h.textContent = ''; h.appendChild(b); } else b.setAttribute('role', 'button');
      b.setAttribute('aria-haspopup', 'dialog');
      var open = function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); start = t; list = its.filter(function (x) { return x.of.length && !x.el.hidden; }); at = -1; pos = list.indexOf(t); var p = e.detail ? [e.clientX, e.clientY] : K.from(null, b); win.open(p); w = step(); draw(); };
      b.addEventListener('click', open); b.addEventListener('keydown', function (e) { if (e.key === ' ' && b.tagName === 'A') open(e); });
      b.addEventListener('focus', function () { if (b.matches(':focus-visible')) { hot = null; held = { t: t, y: window.scrollY }; choose(t, 1); } });
    });
  })();

  measure(); K.size();
})();

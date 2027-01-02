// AL MANKAL, the menu page. Every dish, portion and price is in the page already and can be read, found with the browser's own search and shared without this file. It adds three things:
//   1. a search that forgives how a word is written, in both languages at once;
//   2. a mark on the section that is being read, in the row (on a phone) or the list (on a laptop) of sections;
//   3. a dish's photograph, large, when it is pressed.
(function () {
  'use strict';
  const d = document, $ = (s, r) => (r || d).querySelector(s), $$ = (s, r) => Array.from((r || d).querySelectorAll(s));
  const cats = $('.cats'), row = cats && $('ul', cats), links = $$('.cats a'), secs = $$('.sec'), rtl = d.documentElement.dir === 'rtl', laptop = matchMedia('(min-width: 56.25em)');
  if (!secs.length) return;

  // ---------- the section being read ----------
  let now = null, queued = false;
  const linkOf = (s) => links.find((a) => a.hash === '#' + s.id);
  function mark(s) {
    if (s === now) return; now = s; links.forEach((a) => a.removeAttribute('aria-current')); const a = s && linkOf(s); if (!a) { if (row) row.scrollLeft = 0; return; }
    a.setAttribute('aria-current', 'true');
    if (!laptop.matches) { const r = a.getBoundingClientRect(), b = row.getBoundingClientRect(); row.scrollBy({ left: r.left + r.width / 2 - (b.left + b.width / 2), behavior: 'auto' }); }   // the row on a phone brings its name into view
  }
  function spy() {
    queued = false; const line = Math.min(innerHeight * .4, 300), live = secs.filter((s) => !s.hidden); if (!live.length) { mark(null); return; }
    let at = null; for (const s of live) if (s.getBoundingClientRect().top <= line) at = s;
    if (innerHeight + scrollY >= d.documentElement.scrollHeight - 4) at = live[live.length - 1];
    mark(at || (laptop.matches ? live[0] : null));
  }
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(spy); } };
  addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); addEventListener('load', later); spy();

  // ---------- the search ----------
  // Every dish is known by its two names, its two descriptions, its portion and its section. What is typed is brought to the same plain form (small letters, no accents or Arabic vowel marks,
  // one form of alef, ya and ta marbuta, western digits). A typed word finds a dish when it is one of the dish's words, begins one, sits inside one (three letters and more), or is one slip
  // away from one (five letters and more; two slips from eight). The usual other spellings of the menu's own words count as the same word. Every typed word has to find the dish.
  const norm = (s) => String(s || '').toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
    .replace(/[^a-z0-9\u0621-\u064A]+/g, ' ').trim();
  const SAME = [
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
  ].map((g) => g.split(' ').map(norm));
  // What a typed word may also be: itself, the other spellings of its word, and (from four letters) those of a word it begins.
  function alts(w) {
    const out = new Set([w]), add = (x) => SAME.forEach((g) => { if (g.indexOf(x) >= 0 || (x.length >= 4 && g.some((m) => m.indexOf(x) === 0))) g.forEach((m) => out.add(m)); });
    add(w); if (w.length >= 5 && w.indexOf('\u0627\u0644') === 0) { out.add(w.slice(2)); add(w.slice(2)); }   // "the" joined to an Arabic word
    return Array.from(out);
  }
  // Are two words at most max slips apart (a letter wrong, missing, extra, or two neighbours swapped)?
  function near(a, b, max) {
    const n = a.length, m = b.length; if (Math.abs(n - m) > max) return false;
    let p2 = null, p1 = [], r; for (let j = 0; j <= m; j++) p1[j] = j;
    for (let i = 1; i <= n; i++) {
      r = [i]; let best = i;
      for (let j = 1; j <= m; j++) {
        let v = Math.min(p1[j] + 1, r[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        r[j] = v; if (v < best) best = v;
      }
      if (best > max) return false; p2 = p1; p1 = r;
    }
    return p1[m] <= max;
  }
  // typed: the word as the visitor wrote it (it may still be growing, so even one letter finds the words it begins). Another spelling of it that is shorter than three letters has to be the
  // whole word, and one of three letters has to begin it, or "water" would find every creamy dish in Arabic.
  function meets(a, tok, typed) {
    if (tok === a) return true;
    if ((typed || a.length >= 3) && tok.indexOf(a) === 0) return true;
    if (a.length >= (typed ? 3 : 4) && tok.indexOf(a) > 0) return true;
    if (a.length < 5) return false;
    const max = a.length >= 8 ? 2 : 1;
    return near(a, tok, max) || (tok.length > a.length && (near(a, tok.slice(0, a.length), max) || near(a, tok.slice(0, a.length + 1), max)));
  }
  const form = $('[data-find]'), q = form && $('input', form), clear = form && $('[data-clear]', form), say = $('[data-find-say]'), box = $('[data-secs]'); let known = null;
  function filter() {
    if (!known) known = new Map($$('.dish').map((li) => [li, Array.from(new Set(norm(li.textContent + ' ' + li.dataset.k).split(' ').filter(Boolean)))]));
    const asked = norm(q.value).split(' ').filter(Boolean).map(alts); let total = 0;
    secs.forEach((s) => {
      let n = 0; $$('.dish', s).forEach((li) => { const ok = asked.every((l) => l.some((a, k) => known.get(li).some((t) => meets(a, t, k === 0)))); li.hidden = !ok; if (ok) n++; });
      s.hidden = !n; total += n; const a = linkOf(s); if (a) a.parentNode.hidden = !n;   // a section with nothing found leaves the list of sections too
    });
    cats.hidden = !total; $('.mn-back').hidden = asked.length > 0; clear.hidden = !q.value;
    say.textContent = !asked.length ? '' : total ? box.dataset.found.replace('{n}', total) : say.dataset.none;
    now = null; spy();
  }
  if (form) {
    form.hidden = false;
    form.addEventListener('submit', (e) => { e.preventDefault(); q.blur(); });
    q.addEventListener('input', filter); q.addEventListener('keydown', (e) => { if (e.key === 'Escape' && q.value) { e.preventDefault(); q.value = ''; filter(); } });
    clear.addEventListener('click', () => { q.value = ''; filter(); q.focus(); });
    if (q.value) filter();   // a word the browser kept when the visitor came back
    // A link to a dish or a section while a search hides it: the search gives way.
    addEventListener('hashchange', () => { const t = location.hash.length > 1 && d.getElementById(decodeURIComponent(location.hash.slice(1))); if (t && q.value && !t.offsetParent) { q.value = ''; filter(); t.scrollIntoView(); } });
  }

  // ---------- a dish's photograph, large ----------
  const look = $('#look');
  if (look && look.showModal) {
    const img = $('img', look), text = $('.d-text', look);
    $$('a[data-photo]').forEach((a) => {
      a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog');
      const open = (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const li = a.closest('.dish'), small = $('img', a), t = $('.d-text', li);
        img.src = small.currentSrc || small.src; img.alt = ''; $('#look-name').textContent = $('.d-top b', li).textContent; $('.price', look).textContent = $('.price', li).textContent;
        text.replaceChildren(...(t ? Array.from(t.cloneNode(true).childNodes) : [])); text.hidden = !t;
        const big = new Image(); big.onload = () => { if (look.open && $('#look-name').textContent === $('.d-top b', li).textContent) img.src = big.src; }; big.src = a.href;   // the small one is there at once, the large one takes its place when it has arrived
        look.showModal(); look.scrollTop = 0;
      };
      a.addEventListener('click', open); a.addEventListener('keydown', (e) => { if (e.key === ' ') open(e); });
    });
    look.addEventListener('click', (e) => { if (e.target === look || e.target.closest('[data-close]')) look.close(); });
  }
})();

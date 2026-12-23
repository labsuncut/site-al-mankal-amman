// AL MANKAL, the Franchising enquiry form (franchise.html, t2/franchise.html and template 3's Franchising chapter). The styles are in assets/css/enquiry.css.
// What it does:
//   0. The opening film (the two shopfronts and rooms, cut from Al Mankal's own branch tours) plays without sound while it is on screen.
//   1. The figures on the page (years on the coals, branches, dishes, menu sections) are counted from the facts, in the language's own digits. Each one counts up
//      from nought the first time it comes on screen (a founder's note, 19 December 2026). Two graphs stand under them: the years since 1985 as one line, and how
//      guests rate each branch on Google as five stars (RATED in content.js: the source and the day it was read). With Reduce Motion on the figures and graphs stand
//      finished, and nothing counts or grows.
//   2. The instant tick: the moment an answer is good, a tick lands at the end of its field. A mistake is only pointed out after the visitor leaves a field or presses Send.
//   3. Send, Sending, Sent: the button says what is happening, and a sent enquiry gives the form's place to one plain confirmation.
// Where an enquiry goes is set once in assets/js/content.js (ENQUIRY), by ONE of two routes:
//   whatsapp: the form opens WhatsApp with the enquiry written, addressed to that number; the visitor presses send there.
//   endpoint: the form sends the answers to that address on this site and says Sent only when it answers that it has them.
// While neither is set, the form checks the answers and then says plainly that it is not switched on yet. It never says Sent for something that was not sent.
// Every word is in the page (content.js, both languages), so a change of language needs nothing from here. No frameworks, no trackers, nothing sent anywhere else.
(function () {
  'use strict';
  const d = document, html = d.documentElement;
  const $ = (s, r) => (r || d).querySelector(s);
  const $$ = (s, r) => Array.from((r || d).querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Arabic-Indic and Persian digits typed into the phone field are read as the same numbers.
  const latin = (s) => String(s).replace(/[\u0660-\u0669]/g, (c) => c.charCodeAt(0) - 0x0660).replace(/[\u06F0-\u06F9]/g, (c) => c.charCodeAt(0) - 0x06F0);
  const arDigits = (n) => String(n).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c]);

  // ---------- 0. the opening film ----------
  const BASE = ((d.currentScript && d.currentScript.src) || '').replace(/js\/enquiry\.js.*$/, '') || 'assets/';
  const hasIO = 'IntersectionObserver' in window;
  $$('video.fr-film').forEach((v) => {
    if (reduce || !hasIO) return;   // it rests on its first picture
    const name = BASE + 'video/' + v.dataset.film;
    const src = v.canPlayType('video/mp4; codecs="avc1.4d401e"') ? name + (innerWidth < 700 ? '-sm' : '') + '.mp4' : name + '.webm';
    let seen = false, asked = false, auto = 0, wait = false;
    // A film the phone refused asks again at "filmwake" (polish.js: the visitor's touch, and twice shortly after the page opens); one it stopped by itself starts again.
    const later = () => { if (wait) return; wait = true; d.addEventListener('filmwake', () => { wait = false; go(); }, { once: true }); };
    const go = () => {
      if (!seen || d.hidden) { asked = false; if (!v.paused) v.pause(); return; }
      if (!v.src) v.src = src;
      asked = true; if (!v.paused) return;
      const p = v.play(); if (p && p.catch) p.catch(later);
    };
    new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; go(); }), { threshold: .2 }).observe(v);
    d.addEventListener('visibilitychange', go);
    addEventListener('pageshow', go);
    v.addEventListener('pause', () => setTimeout(() => { if (!asked || !v.paused) return; if (auto++ < 4) go(); else later(); }, 350));
  });

  // ---------- 1. the figures and the graphs ----------
  const NOW = new Date().getFullYear(), SINCE = 1985, YEARS = NOW - SINCE;
  const SECTIONS = typeof MENU === 'undefined' ? [] : MENU.map((c) => ({ en: c.en, ar: c.ar, n: c.items.length }));
  const DISHES = SECTIONS.reduce((n, c) => n + c.n, 0);
  const ar = () => html.lang === 'ar';
  const num = (n) => (ar() ? arDigits(n) : String(n));
  const figOf = (k) => (k === 'years' ? YEARS : k === 'dishes' ? DISHES : k === 'sections' ? SECTIONS.length : +k);

  // A figure is drawn twice: the one that counts is for the eye, the finished one is for a screen reader.
  const figs = [];
  function figure(el) {
    const n = figOf(el.dataset.fig); if (!(n > 0)) return null;
    el.textContent = '';
    const v = d.createElement('span'), sr = d.createElement('span');
    v.className = 'fig-v'; v.setAttribute('aria-hidden', 'true'); sr.className = 'fig-sr';
    el.appendChild(v); el.appendChild(sr);
    const f = { el, v, sr, n, at: reduce || !hasIO ? n : 0, run: 0 };   // where it will count, it waits at nought
    figs.push(f); return f;
  }
  const paint = (f) => { f.v.textContent = num(f.at); f.sr.textContent = num(f.n); };
  // Counts from nought to the figure, fast at first and gently at the end; a bigger figure takes a little longer. after: a wait in ms before it starts.
  function count(f, after) {
    if (f.run) return; f.run = 1;
    if (reduce) return;
    f.at = 0; paint(f);
    const ms = Math.min(1700, 800 + f.n * 14); let t0 = 0;
    const step = (now) => {
      if (!t0) t0 = now + (after || 0);
      const k = Math.max(0, Math.min(1, (now - t0) / ms)), at = Math.round(f.n * (1 - Math.pow(1 - k, 3)));
      if (at !== f.at) { f.at = at; f.v.textContent = num(at); }
      if (k < 1) requestAnimationFrame(step); else { f.at = f.n; paint(f); }
    };
    requestAnimationFrame(step);
  }
  const seenOnce = (el, fn, part) => {
    if (reduce || !hasIO) { fn(); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold: part || .5, rootMargin: '0px 0px -70px 0px' });   // clear of the phone's bottom bar
    io.observe(el);
  };
  $$('[data-fig]').forEach((el) => { const f = figure(el); if (!f) return; paint(f); seenOnce(el, () => count(f), .6); });

  // How guests rate each branch on Google: one row for each branch: its name, five stars that light one after another (the last only as far as the rating goes),
  // the rating, and about how many reviews it stands on. The facts are RATED in content.js; this script only draws them.
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.85 5.9 6.45.9-4.7 4.55 1.15 6.45L12 17.55 6.25 20.6l1.15-6.45L2.7 9.6l6.45-.9z"/></svg>';
  const RATES = typeof RATED === 'object' && RATED && Array.isArray(RATED.branches) ? RATED.branches.filter((r) => r && r.key && r.stars > 0 && r.stars <= 5) : [];
  const rated = $$('[data-rated]').map((ol) => {
    if (!RATES.length) return null;
    ol.innerHTML = RATES.map((r, i) => `<li class="rt" style="--i:${i}"><span class="rt-k"></span><span class="rt-line"><span class="rt-stars" role="img">`
      + [0, 1, 2, 3, 4].map((n) => `<span class="st" style="--n:${n}">${STAR}<span class="st-on" style="width:${Math.round(Math.max(0, Math.min(1, r.stars - n)) * 100)}%">${STAR}</span></span>`).join('')
      + '</span><b class="rt-v" aria-hidden="true"></b></span><span class="rt-n"></span></li>').join('');
    const box = ol.closest('.graph'); if (box) box.hidden = false;
    seenOnce(ol, () => ol.classList.add('drawn'), .5);
    return { rows: $$('.rt', ol) };
  }).filter(Boolean);

  // The years as one line: from 1985 to this year, a mark every ten years; the line runs to today when it comes on screen.
  const lines = $$('[data-since]').map((box) => {
    const marks = []; for (let y = SINCE; y < NOW - 3; y += 10) marks.push(y); marks.push(NOW);
    box.innerHTML = '<div class="since-track"><i class="since-run"><b class="since-dot"></b></i></div><ol class="since-ticks">'
      + marks.map((y, i) => `<li${i === marks.length - 1 ? ' class="end"' : ''} style="--at:${((y - SINCE) / YEARS * 100).toFixed(2)}%"></li>`).join('') + '</ol>';
    const g = box.closest('.graph'); if (g) g.hidden = false;
    seenOnce(box, () => box.classList.add('drawn'), .6);
    return { marks, ticks: $$('.since-ticks li', box) };
  });

  // Everything that is written in a language: on a change of language the figures, the ratings and the years are written again.
  function words() {
    figs.forEach(paint);
    const W = (typeof TEXT === 'object' && TEXT && TEXT[ar() ? 'ar' : 'en']) || {}, say = (k, key, v) => String(W[k] || '').replace('{' + key + '}', v);
    const dec = (v) => (ar() ? arDigits(v.toFixed(1)).replace('.', '\u066B') : v.toFixed(1)), big = (n) => (ar() ? arDigits(n.toLocaleString('en-US')).replace(/,/g, '\u066C') : n.toLocaleString('en-US'));
    rated.forEach((g) => g.rows.forEach((li, i) => {
      const r = RATES[i];
      $('.rt-k', li).textContent = W['br_' + r.key] || ''; $('.rt-v', li).textContent = dec(r.stars);
      $('.rt-stars', li).setAttribute('aria-label', say('fq_rated_a', 'v', dec(r.stars))); $('.rt-n', li).textContent = r.about > 0 ? say(li.parentNode.dataset.words || 'fq_rated_n', 'n', big(r.about)) : '';
    }));
    lines.forEach((l) => l.ticks.forEach((el, i) => { el.textContent = num(l.marks[i]); }));
  }
  words();
  new MutationObserver(words).observe(html, { attributes: true, attributeFilter: ['lang'] });

  const form = d.getElementById('enq'); if (!form) return;
  const cfg = typeof ENQUIRY === 'object' && ENQUIRY ? ENQUIRY : {};
  const btn = $('.enq-send', form), live = $('#enq-live'), fail = $('#enq-fail'), off = $('#enq-off'), done = $('#enq-done'), viaWa = $('#enq-wa');

  // ---------- 2. the answers, checked as they are written ----------
  const RULES = {
    name: (v) => v.trim().length >= 2,
    phone: (v) => { const s = latin(v).trim(), n = s.replace(/\D/g, '').length; return /^\+?[\d\s().-]+$/.test(s) && n >= 7 && n <= 15; },
    where: (v) => v.trim().length >= 2
  };
  const fields = Object.keys(RULES).map((k) => { const input = form.elements[k]; return { k, input, wrap: input.closest('.in'), row: input.closest('.f'), err: d.getElementById(input.id + '-e') }; });
  // The tick follows the answer at once. The words under a field (what is missing) are shown only when asked for, and leave the moment the answer is good.
  function check(f, say) {
    const ok = RULES[f.k](f.input.value), bad = !ok && say;
    f.wrap.classList.toggle('ok', ok);
    if (ok || say) {
      f.row.classList.toggle('bad', bad); f.err.hidden = !bad;
      if (bad) f.input.setAttribute('aria-invalid', 'true'); else f.input.removeAttribute('aria-invalid');
    }
    return ok;
  }
  fields.forEach((f, i) => {
    f.input.addEventListener('input', () => check(f, !f.err.hidden));
    f.input.addEventListener('blur', () => check(f, f.input.value.trim() !== ''));
    // The keyboard's own key moves to the next answer; on the last short answer it puts the keyboard away. It does not send a half-written form.
    f.input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      const next = fields[i + 1]; if (next) next.input.focus(); else f.input.blur();
    });
    if (f.input.value) check(f, false);   // an answer the browser kept or filled in
  });

  // ---------- 3. Send, Sending, Sent ----------
  let busy = false;
  function state(s) {
    btn.dataset.state = s; btn.setAttribute('aria-disabled', String(s !== 'idle')); form.setAttribute('aria-busy', String(s === 'busy'));
    if (live) live.textContent = s === 'busy' ? $('.l-busy', btn).textContent.trim() : '';
  }
  // The form gives its place to a confirmation: it fades, the confirmation arrives, and the reader is taken to it.
  function give(panel) {
    form.classList.add('leaving');
    setTimeout(() => {
      form.hidden = true; form.classList.remove('leaving'); panel.hidden = false;
      panel.focus({ preventScroll: true });
      const r = panel.getBoundingClientRect();
      if (r.top < 80 || r.bottom > innerHeight - 80) panel.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }, reduce ? 0 : 190);
  }
  const val = (k) => { const el = form.elements[k]; return el ? String(el.value || '').trim() : ''; };
  const label = (id) => { const l = $(`label[for="${id}"]`, form); return l ? l.textContent.trim() : ''; };

  form.addEventListener('submit', (e) => {
    e.preventDefault(); if (busy) return;
    fail.hidden = true; off.hidden = true;
    const wrong = fields.filter((f) => !check(f, true));
    if (wrong.length) { wrong[0].input.focus(); return; }
    const data = { name: val('name'), phone: latin(val('phone')), where: val('where'), ran: val('ran'), message: val('message'), lang: html.lang || 'en', website: val('website') };
    const wa = String(cfg.whatsapp || '').replace(/\D/g, ''), url = String(cfg.endpoint || '');

    if (wa) {
      // WhatsApp: the enquiry is written for the visitor, who sends it from their own WhatsApp. Nothing passes through this site.
      if (data.website) return;
      const picked = $('input[name="ran"]:checked', form), ask = $('.chips-f legend [data-t]', form);
      const lines = [d.title.split('|')[0].trim(), `${label('enq-name')}: ${data.name}`, `${label('enq-phone')}: ${data.phone}`, `${label('enq-where')} ${data.where}`];
      if (picked && ask) lines.push(`${ask.textContent.trim()} ${picked.nextElementSibling.textContent.trim()}`);
      if (data.message) lines.push(data.message);
      if (viaWa) give(viaWa);
      location.href = `https://wa.me/${wa}?text=${encodeURIComponent(lines.join('\n'))}`;
      return;
    }
    if (!url) {
      // Not switched on yet: say so. Nothing was sent, so nothing says Sent.
      off.hidden = false;
      const r = off.getBoundingClientRect(); if (r.bottom > innerHeight - 70) off.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    busy = true; state('busy');
    const began = Date.now(), ctl = 'AbortController' in window ? new AbortController() : null;
    const timer = setTimeout(() => { if (ctl) ctl.abort(); }, 15000);
    // An answer in the field no person sees is a robot's: it is told "sent" and nothing is sent.
    const send = data.website ? Promise.resolve({ ok: true }) : fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctl ? ctl.signal : undefined });
    send.then((r) => { if (!r.ok) throw new Error('not accepted'); })
      // "Sending" stays long enough to be read, even on a fast line.
      .then(() => new Promise((go) => setTimeout(go, Math.max(0, 500 - (Date.now() - began)))))
      .then(() => { clearTimeout(timer); state('ok'); setTimeout(() => give(done), reduce ? 0 : 950); })
      .catch(() => { clearTimeout(timer); busy = false; state('idle'); fail.hidden = false; });
  });

  // The form is in the page from the start but shown only once this script can run it; without the script the page offers the number and Facebook.
  form.hidden = false;
})();

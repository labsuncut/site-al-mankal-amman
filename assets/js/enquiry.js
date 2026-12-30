// AL MANKAL: how guests rate two of its branches on Google (five stars that light up one after another; RATED in content.js holds the source and the day it was read), and the franchise
// inquiry form. The styles are in assets/css/enquiry.css.
//   1. The instant tick: the moment an answer is good, a tick lands at the end of its field. A mistake is only pointed out after the visitor leaves a field or presses the button.
//   2. Send, Sending, Sent: the button says what is happening, and an inquiry that arrived gives the form's place to one plain confirmation.
// Where an inquiry goes is set once, in content.js (ENQUIRY.endpoint). While that is empty the form checks the answers, keeps them, and says plainly that it is not open yet: nothing is
// sent anywhere, and it never says sent for something that was not. No frameworks, no trackers.
(function () {
  'use strict';
  const d = document, html = d.documentElement;
  const $ = (s, r) => (r || d).querySelector(s);
  const $$ = (s, r) => Array.from((r || d).querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Arabic-Indic and Persian digits typed into the phone field are read as the same numbers.
  const latin = (s) => String(s).replace(/[\u0660-\u0669]/g, (c) => c.charCodeAt(0) - 0x0660).replace(/[\u06F0-\u06F9]/g, (c) => c.charCodeAt(0) - 0x06F0);
  const arDigits = (n) => String(n).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c]);

  const hasIO = 'IntersectionObserver' in window;

  // ---------- the stars ----------
  const ar = () => html.lang === 'ar';
  const seenOnce = (el, fn, part) => {
    if (reduce || !hasIO) { fn(); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold: part || .5, rootMargin: '0px 0px -70px 0px' });   // clear of the phone's bottom bar
    io.observe(el);
  };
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

  // On a change of language the ratings are written again.
  function words() {
    const W = (typeof TEXT === 'object' && TEXT && TEXT[ar() ? 'ar' : 'en']) || {}, say = (k, key, v) => String(W[k] || '').replace('{' + key + '}', v);
    const dec = (v) => (ar() ? arDigits(v.toFixed(1)).replace('.', '\u066B') : v.toFixed(1)), big = (n) => (ar() ? arDigits(n.toLocaleString('en-US')).replace(/,/g, '\u066C') : n.toLocaleString('en-US'));
    rated.forEach((g) => g.rows.forEach((li, i) => {
      const r = RATES[i];
      $('.rt-k', li).textContent = W['br_' + r.key] || ''; $('.rt-v', li).textContent = dec(r.stars);
      $('.rt-stars', li).setAttribute('aria-label', say('fq_rated_a', 'v', dec(r.stars))); $('.rt-n', li).textContent = r.about > 0 ? say(li.parentNode.dataset.words || 'fq_rated_n', 'n', big(r.about)) : '';
    }));
  }
  words();
  new MutationObserver(words).observe(html, { attributes: true, attributeFilter: ['lang'] });

  const form = d.getElementById('enq'); if (!form) return;
  const cfg = typeof ENQUIRY === 'object' && ENQUIRY ? ENQUIRY : {};
  const btn = $('.enq-send', form), live = $('#enq-live'), fail = $('#enq-fail'), off = $('#enq-off'), done = $('#enq-done');

  // ---------- 1. the answers, checked as they are written ----------
  const RULES = {
    name: (v) => v.trim().length >= 2,
    phone: (v) => { const s = latin(v).trim(), n = s.replace(/\D/g, '').length; return /^\+?[\d\s().-]+$/.test(s) && n >= 7 && n <= 15; },
    place: (v) => v.trim().length >= 2,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
  };
  const fields = ['name', 'place', 'email', 'phone'].map((k) => { const input = form.elements[k]; return { k, input, wrap: input.closest('.in'), row: input.closest('.f'), err: d.getElementById(input.id + '-e') }; });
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
    if (f.input.value) check(f, false);   // an answer the browser kept or filled in
  });

  // The keyboard's own key moves to the next answer, and on the last short one it puts the keyboard away. It does not send a half-written form.
  const all = $$('.f input, .f textarea', form);
  all.forEach((el, i) => { if (el.tagName === 'INPUT') el.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const next = all[i + 1]; if (next) next.focus(); else el.blur(); }); });

  // ---------- 2. Send, Sending, Sent ----------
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
  form.addEventListener('submit', (e) => {
    e.preventDefault(); if (busy) return;
    fail.hidden = true; off.hidden = true;
    const wrong = fields.filter((f) => !check(f, true));
    if (wrong.length) { wrong[0].input.focus(); return; }
    const data = { phone: latin(val('phone')), lang: html.lang || 'en' }; ['name', 'company', 'place', 'email', 'experience', 'budget', 'website'].forEach((k) => { data[k] = val(k); });
    const url = String(cfg.endpoint || '');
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

})();

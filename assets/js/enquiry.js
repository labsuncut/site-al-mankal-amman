// AL MANKAL, the Franchising enquiry form (franchise.html, t2/franchise.html and template 3's Franchising chapter). The styles are in assets/css/enquiry.css.
// What it does:
//   1. The three figures on the page (years on the coals, dishes on the menu) are counted from the facts, in the language's own digits.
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

  // ---------- 1. the figures ----------
  const YEARS = new Date().getFullYear() - 1985;
  const DISHES = typeof MENU === 'undefined' ? 0 : MENU.reduce((n, c) => n + c.items.length, 0);
  function figures() {
    $$('[data-fig]').forEach((el) => {
      const k = el.dataset.fig, n = k === 'years' ? YEARS : k === 'dishes' ? DISHES : +k;
      if (n > 0) el.textContent = html.lang === 'ar' ? arDigits(n) : String(n);
    });
  }
  figures();
  new MutationObserver(figures).observe(html, { attributes: true, attributeFilter: ['lang'] });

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

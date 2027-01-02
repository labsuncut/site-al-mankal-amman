// AL MANKAL, the franchise inquiry form.
//   1. The answers are checked. What is wrong is only pointed out after the visitor has left a field with something in it, or has pressed the button; it goes away the moment the answer is good.
//   2. The button sends once: while an inquiry is on its way a second press does nothing, and a repeat after a failure carries the same number, so the receiver can tell it is the same one.
//   3. "Your inquiry has reached Al Mankal" is said only after the receiver has answered that it has it. If it did not arrive the page says so and every answer is still there.
// Where an inquiry goes stands in content/copy.cjs (INQUIRY.endpoint). While that is empty the form checks the answers, keeps them, and says that it is not open yet. Nothing is sent anywhere.
(function () {
  'use strict';
  const d = document, form = d.querySelector('[data-ask]'); if (!form) return;
  const $ = (s) => form.querySelector(s), btn = $('button[type="submit"]'), tell = $('[data-tell]'), wrong = $('[data-wrong]'), done = d.querySelector('[data-done]'), says = form.dataset, label = btn.textContent;
  // Arabic-Indic and Persian digits are read as the same numbers.
  const latin = (s) => String(s).replace(/[\u0660-\u0669]/g, (c) => c.charCodeAt(0) - 0x0660).replace(/[\u06F0-\u06F9]/g, (c) => c.charCodeAt(0) - 0x06F0);
  const GOOD = {
    name: (v) => v.length >= 2, place: (v) => v.length >= 2, email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
    phone: (v) => { const n = v.replace(/\D/g, '').length; return /^\+?[\d\s().\/-]+$/.test(v) && n >= 7 && n <= 15; }
  };
  const value = (el) => { const v = el.value.trim(); return el.name === 'phone' ? latin(v) : v; };
  const must = Array.from(form.elements).filter((el) => GOOD[el.name]).map((el) => ({ el, err: d.getElementById('e-' + el.name), name: form.querySelector('label[for="' + el.id + '"]').textContent.trim() }));

  function check(f, say) {
    const ok = GOOD[f.el.name](value(f.el)); if (!ok && !say) return ok;
    f.err.textContent = ok ? '' : f.el.dataset.say; f.err.hidden = ok;
    if (ok) { f.el.removeAttribute('aria-invalid'); f.el.removeAttribute('aria-describedby'); } else { f.el.setAttribute('aria-invalid', 'true'); f.el.setAttribute('aria-describedby', f.err.id); }
    if (!wrong.hidden) { const a = wrong.querySelector('[data-for="' + f.el.id + '"]'); if (ok && a) a.closest('li').remove(); if (!wrong.querySelector('li')) wrong.hidden = true; }
    return ok;
  }
  must.forEach((f) => {
    f.el.addEventListener('input', () => { if (!f.err.hidden) check(f, true); });
    f.el.addEventListener('blur', () => { if (f.el.value.trim()) check(f, true); });
  });
  // Everything that still needs an answer, in one list at the top; each line leads to its field.
  function list(all) {
    const p = d.createElement('p'), ul = d.createElement('ul'); p.textContent = says.check;
    all.forEach((f) => { const li = d.createElement('li'), a = d.createElement('a'); a.href = '#' + f.el.id; a.dataset.for = f.el.id; a.textContent = f.name + ': ' + f.el.dataset.say; a.addEventListener('click', (e) => { e.preventDefault(); f.el.focus(); }); li.append(a); ul.append(li); });
    wrong.replaceChildren(p, ul); wrong.hidden = false; still(); wrong.focus();
  }

  // What happened is said under the button, and it is brought into view: on a phone the bar at the foot of the screen would otherwise lie over it.
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });   // a page that is still gliding stops first, or it would carry the words out of sight again
  const speak = (words) => { tell.textContent = words; if (words) { still(); tell.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest' }); } };
  let busy = false, ref = null;
  const state = (on) => { busy = on; btn.textContent = on ? says.sending : label; if (on) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled'); form.setAttribute('aria-busy', String(on)); };
  form.addEventListener('submit', (e) => {
    e.preventDefault(); if (busy) return; speak('');
    const bad = must.filter((f) => !check(f, true)); if (bad.length) { list(bad); return; } wrong.hidden = true;
    if (!says.to) { speak(says.off); return; }   // not open yet: say so. Nothing was sent, so nothing says it was.
    const data = { lang: d.documentElement.lang }; Array.from(form.elements).forEach((el) => { if (el.name) data[el.name] = value(el); });
    ref = ref || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)); data.ref = ref;
    state(true); speak(says.sending);
    const began = Date.now(), ctl = 'AbortController' in window ? new AbortController() : null, timer = setTimeout(() => { if (ctl) ctl.abort(); }, 15000);
    fetch(says.to, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctl ? ctl.signal : undefined })
      .then((r) => { if (!r.ok) throw new Error('not taken'); return new Promise((go) => setTimeout(go, Math.max(0, 500 - (Date.now() - began)))); })   // "Sending" stays long enough to be read
      .then(() => { clearTimeout(timer); state(false); speak(''); form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ behavior: 'instant', block: 'center' }); })
      .catch(() => { clearTimeout(timer); state(false); speak(says.fail); });
  });
  btn.disabled = false;   // the button works from here on; without this file the page gives the number to call instead
})();

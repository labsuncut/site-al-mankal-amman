// AL MANKAL, the Locations page. Every branch, its address, its Google Maps link and the number are in the page already and work without this file. It adds two things:
//   1. "Sort by distance from me", only after a press. The browser asks the visitor first; the position is used here, on the visitor's own device, and is neither sent nor kept.
//      The distances are straight lines and the page says so. If the visitor says no, or the device does not know, the page says that too and everything stays as it is.
//   2. A Google map under a branch, only when its button is pressed: until then nothing is asked of Google.
(function () {
  'use strict';
  const d = document, $ = (s, r) => (r || d).querySelector(s), $$ = (s, r) => Array.from((r || d).querySelectorAll(s));
  const list = $('[data-branches]'); if (!list) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- the map under a branch ----------
  $$('button[data-show]', list).forEach((btn) => {
    const say = btn.textContent, row = btn.closest('.br'); let box = null;
    btn.addEventListener('click', () => {
      if (!box) {
        box = d.createElement('div'); box.className = 'br-map'; box.id = 'map-' + row.id; box.hidden = true;
        const f = d.createElement('iframe'); f.title = btn.dataset.title; f.src = btn.dataset.show; f.width = 900; f.height = 900; f.referrerPolicy = 'no-referrer-when-downgrade';
        box.append(f); row.append(box); btn.setAttribute('aria-controls', box.id);
      }
      box.hidden = !box.hidden; btn.setAttribute('aria-expanded', String(!box.hidden)); btn.textContent = box.hidden ? say : btn.dataset.hide;
    });
  });

  // ---------- by distance, if the visitor wants it ----------
  const wrap = $('[data-near-box]'), btn = wrap && $('[data-near]', wrap), say = wrap && $('[data-near-say]', wrap), told = $('[data-near-done]'), map = $('[data-map]');
  if (!btn || !('geolocation' in navigator)) return;
  wrap.hidden = false;
  const usual = $$('.br', list), label = btn.textContent, note = say.textContent; let sorted = false, busy = false;

  const rad = (x) => x * Math.PI / 180;
  function km(a, b) {   // the straight line between two points on the globe
    const s = Math.sin(rad(b[0] - a[0]) / 2), t = Math.sin(rad(b[1] - a[1]) / 2);
    return 12742 * Math.asin(Math.sqrt(s * s + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * t * t));
  }
  const figure = (n) => (n < 10 ? n.toFixed(1) : String(Math.round(n)));

  // The visitor's own dot, only if the position lies inside the drawn map.
  function dot(at) {
    const old = map && $('.you', map); if (old) old.remove(); if (!at || !map) return;
    const m = map.dataset, x = (at[1] - m.west) * m.k / m.w, y = (m.north - at[0]) / m.h; if (x < 0 || x > 1 || y < 0 || y > 1) return;
    const i = d.createElement('i'), s = d.createElement('span'); i.className = 'you'; s.textContent = list.dataset.you; s.dir = 'auto'; i.style.setProperty('--x', (x * 100).toFixed(1) + '%'); i.style.setProperty('--y', (y / m.foot * 100).toFixed(1) + '%'); i.append(s); map.append(i);
  }
  function back() {
    usual.forEach((li) => { list.append(li); $('.br-far', li).hidden = true; });
    dot(null); sorted = false; btn.textContent = label; say.textContent = note; told.textContent = '';
  }
  function sort(pos) {
    const c = pos.coords, me = [c.latitude, c.longitude];
    usual.map((li) => [km(me, li.dataset.at.split(',').map(Number)), li]).sort((a, b) => a[0] - b[0]).forEach(([n, li]) => {
      const far = $('.br-far', li); far.textContent = list.dataset.far.replace('{n}', figure(n)); far.hidden = false; list.append(li);
    });
    dot(me); sorted = true; done(); btn.textContent = btn.dataset.back; say.textContent = note;
    // A laptop often knows its position only roughly. Then the page says how roughly.
    told.textContent = told.dataset.text + (c.accuracy > 2000 ? ' ' + told.dataset.rough.replace('{n}', figure(c.accuracy / 1000)) : '');
    const h = $('#t-all'); h.focus({ preventScroll: true }); h.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
  const done = () => { busy = false; btn.removeAttribute('aria-disabled'); btn.textContent = label; };
  const no = () => { done(); say.textContent = say.dataset.no; scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' }); say.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); };
  btn.addEventListener('click', () => {
    if (busy) return; if (sorted) { back(); return; }
    busy = true; btn.setAttribute('aria-disabled', 'true'); btn.textContent = btn.dataset.busy; say.textContent = note;
    try { navigator.geolocation.getCurrentPosition(sort, no, { timeout: 12000, maximumAge: 60000, enableHighAccuracy: false }); } catch (e) { no(); }
  });
})();

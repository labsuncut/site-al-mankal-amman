// AL MANKAL: the song and the old film. Neither ever starts by itself.
//   1. The song made for Al Mankal: the cassette on the panel (laptops) and at the top of the page (phones) starts and stops it, and its two reels turn while it plays. It goes on from
//      where it was when the visitor opens another page of the site. While it plays and no cassette is in sight, a small one stands at the foot of the window.
//   2. The film for Al Mankal's forty years: its picture stands on the page; a press brings the film itself, with sound and the browser's own controls.
// One sound at a time: whoever starts a sound says so ("sound-on"), and the others rest (strip.js does the same for the reels). When the song or the film does not come, the page says so and
// leads to the same one on YouTube. Loaded last; without it the page works, and both buttons lead nowhere, so they stay hidden until this file is here.
(function () {
  'use strict';
  const M = window.MK; if (!M) return;
  const { $, $$, t } = M, d = document, TUBE = 'https://www.youtube.com/watch?v=88X_bWXsLzg', KEY = 'mankal-song';
  const visit = { get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else sessionStorage.removeItem(KEY); } catch (e) {} } };
  const whole = (at) => fetch(at).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => URL.createObjectURL(b));   // a file that broke off is fetched once more, whole

  // ---------- 1. the song ----------
  const at = new URL(`${M.ROOT}assets/audio/wal-shu-zaman.m4a`, d.baseURI).href, keys = $$('[data-song]'), said = visit.get();
  let song = null, second = false, lost = false, told = false, small = null, seen = new Set(), hideT = 0;
  if (keys.length) {
    small = d.createElement('div'); small.className = 'tune'; small.hidden = true;
    small.innerHTML = `<button type="button" aria-pressed="false">${$('svg', keys[0]).outerHTML}<span></span></button><p role="status"></p>`;
    d.body.appendChild(small);
  }
  const words = () => {
    if (!small) return; $('span', small).textContent = t('song'); $('button', small).setAttribute('aria-label', t('song_play'));
    keys.forEach((b) => { b.title = t('song'); b.setAttribute('aria-label', t('song_play')); });
    const p = $('p', small); p.textContent = ''; if (lost) { const a = d.createElement('a'); a.href = TUBE; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t('song_fail'); p.appendChild(a); }
  };
  const paint = () => {
    const on = !!song && !song.paused && !lost; clearTimeout(hideT);
    keys.concat($$('.tune button')).forEach((b) => b.setAttribute('aria-pressed', String(on)));
    if (!small) return; const show = (lost && !told) || (on && !seen.size);
    if (show) { small.hidden = false; if (lost) hideT = setTimeout(() => { told = true; small.hidden = true; }, 20000); }   // that it did not come stands there for a while
    else hideT = setTimeout(() => { small.hidden = true; }, on ? 0 : 3500);   // stopped from the small one: it stays a moment, to be started again
  };
  const note = () => { if (song && !lost) visit.set({ t: song.currentTime, on: !song.paused }); };
  const gone = () => { lost = true; told = false; song.pause(); visit.set(null); words(); paint(); };
  function tune() {
    song = new Audio(); song.preload = 'auto'; song.loop = false;
    song.addEventListener('play', () => { d.dispatchEvent(new CustomEvent('sound-on', { detail: song })); paint(); note(); });
    song.addEventListener('pause', () => { paint(); note(); });
    song.addEventListener('ended', () => { song.currentTime = 0; visit.set(null); paint(); });
    song.addEventListener('error', () => {
      if (second) { gone(); return; } second = true; const was = song.currentTime || 0;
      whole(at).then((url) => { song.src = url; song.currentTime = was; return song.play(); }).catch((e) => { if (e && e.name === 'NotAllowedError') paint(); else gone(); });
    });
  }
  const press = () => {
    if (!song) tune();
    if (!song.src || lost) { second = false; song.src = at; }   // it did not come the last time: it is asked for once more
    if (song.paused) { lost = false; words(); const p = song.play(); if (p && p.catch) p.catch(() => paint()); } else song.pause();
  };
  keys.forEach((b) => b.addEventListener('click', press)); if (small) $('button', small).addEventListener('click', press);
  // The visitor came here from another page of the site with the song playing: it goes on, where the browser allows it.
  if (said && said.on && keys.length) { tune(); second = true; whole(at).then((url) => { song.src = url; song.currentTime = said.t || 0; return song.play(); }).catch(() => paint()); }
  addEventListener('pagehide', note); setInterval(() => { if (song && !song.paused) note(); }, 2000);
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); paint(); }); keys.forEach((b) => io.observe(b)); }
  M.onLang(words); words();
  d.documentElement.classList.add('tunes');

  // ---------- 2. the film for the forty years ----------
  const fig = $('#oldfilm'), go = fig && $('.of-go', fig), frame = fig && $('.of-frame', fig);
  if (go) go.addEventListener('click', () => {
    let v = $('video', frame); if (v) return;
    v = d.createElement('video'); const can = (c) => v.canPlayType(`video/mp4; codecs="${c}, mp4a.40.2"`), base = `${M.ROOT}assets/video/wal-shu-zaman-`;
    // The lightest file the device surely plays.
    const list = [can('av01.0.05M.08') === 'probably' && 'av1', can('hvc1.1.6.L90.B0') && 'hevc', 'h264'].filter(Boolean).map((x) => `${base}${x}.mp4`); let n = 0, again = false;
    v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.dataset.tAria = 'reel_alt'; v.setAttribute('aria-label', t('reel_alt')); v.setAttribute('aria-describedby', 'of-desc');
    const none = () => { v.remove(); fig.classList.remove('open'); $('.of-fail', fig).hidden = false; };
    v.addEventListener('error', () => {
      if (n < list.length - 1) { v.src = list[++n]; v.play().catch(() => {}); return; }
      if (again) { none(); return; } again = true; whole(list[n]).then((url) => { v.src = url; return v.play(); }).catch(none);
    });
    v.addEventListener('play', () => d.dispatchEvent(new CustomEvent('sound-on', { detail: v })));
    v.src = list[0]; frame.appendChild(v); fig.classList.add('open'); v.play().catch(() => {}); v.focus({ preventScroll: true });
  });

  d.addEventListener('sound-on', (e) => { if (song && e.detail !== song && !song.paused) song.pause(); const v = fig && $('video', fig); if (v && v !== e.detail && !v.paused) v.pause(); });
})();

// AL MANKAL, on every page: the band at the top, the list of pages, the quick bar, the language link, the opening film, the song and the forty-year film.
// The pages are complete without this file: every link leads somewhere, every word is in the page. No frameworks, no trackers, nothing is sent anywhere.
(function () {
  'use strict';
  const d = document, root = d.documentElement, $ = (s, r) => (r || d).querySelector(s), $$ = (s, r) => Array.from((r || d).querySelectorAll(s));
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), laptop = matchMedia('(min-width: 56.25em)');
  const keep = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const visit = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { if (v) sessionStorage.setItem(k, JSON.stringify(v)); else sessionStorage.removeItem(k); } catch (e) {} } };

  // ---------- the other language: the same page, the same place on it ----------
  // The place is the one the address names while it is on the screen, else the section, menu category or branch being read.
  const spots = $$('main section[id], main li.br[id]'), box = (n) => n.getBoundingClientRect();
  const here = () => {
    let named = null; try { named = location.hash.length > 1 && d.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
    if (named && named.offsetParent && box(named).bottom > innerHeight * .1 && box(named).top < innerHeight * .9) return location.hash;
    let at = ''; if (scrollY > 200) spots.forEach((n) => { if (box(n).top <= innerHeight * .4 && box(n).bottom > innerHeight * .2) at = '#' + n.id; });
    return at;
  };
  $$('a[data-lang]').forEach((a) => {
    const base = a.getAttribute('href').split('#')[0], aim = () => { a.setAttribute('href', base + here()); };
    ['pointerdown', 'focus', 'pointerenter'].forEach((n) => a.addEventListener(n, aim));
    a.addEventListener('click', () => { aim(); keep('mankal-lang', a.dataset.lang); });
  });

  // ---------- a link to a place on the same page: near by, the page glides there; farther than a screen and a half, it is simply there ----------
  // A page that is opened at a place (a dish, a branch, the other language) opens at that place, without running past everything above it.
  d.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]'), t = a && a.hash.length > 1 && d.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (t && !calm.matches && Math.abs(box(t).top) < innerHeight * 1.5) { root.classList.add('glide'); setTimeout(() => root.classList.remove('glide'), 1200); } else root.classList.remove('glide');
  }, true);

  // ---------- the band at the top steps aside while the page is read downward, and comes back on the way up ----------
  // It stays while the song plays (its pause button is up there), while something in it has the focus, and near the top of the page. A jump to a place leaves it as it is.
  let last = scrollY, down = 0, queued = false;
  const settle = () => {
    queued = false; const y = Math.max(0, scrollY), by = y - last; last = y;
    if (y < 160 || root.classList.contains('song-on')) { root.classList.remove('up'); down = 0; return; }
    if (Math.abs(by) > innerHeight) { down = 0; return; }
    down = by > 0 ? Math.max(0, down) + by : Math.min(0, down) + by;
    if (down > 26) root.classList.add('up'); else if (down < -22) root.classList.remove('up');
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(settle); } }, { passive: true });

  // ---------- the list of pages ----------
  const drawer = $('#drawer'), opener = $('[data-drawer]');
  if (drawer && drawer.showModal && opener) {
    opener.setAttribute('role', 'button'); opener.setAttribute('aria-haspopup', 'dialog'); opener.setAttribute('aria-expanded', 'false');
    const open = (e) => { e.preventDefault(); drawer.showModal(); opener.setAttribute('aria-expanded', 'true'); };
    opener.addEventListener('click', open); opener.addEventListener('keydown', (e) => { if (e.key === ' ') open(e); });
    drawer.addEventListener('close', () => { opener.setAttribute('aria-expanded', 'false'); });
    drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) drawer.close(); });
    laptop.addEventListener('change', () => { if (drawer.open) drawer.close(); });
    addEventListener('pageshow', (e) => { if (e.persisted && drawer.open) drawer.close(); });   // back from another page: the list is not left open
  }

  // ---------- the quick bar on the home page waits until the opening's own two links have left the screen ----------
  const bar = $('.bar.off'), acts = $('.open .acts');
  if (bar && acts && 'IntersectionObserver' in window) new IntersectionObserver((all) => { const n = all[all.length - 1]; bar.classList.toggle('off', n.isIntersecting || n.boundingClientRect.top > 0); }, { rootMargin: '-40px 0px 0px' }).observe(acts);
  else if (bar) bar.classList.remove('off');

  // ---------- the drawn map: pointing at a name lights the line that leads to it ----------
  $$('[data-map]').forEach((m) => {
    const light = (id) => $$('path[data-to]', m).forEach((p) => p.classList.toggle('lit', p.dataset.to === id));
    ['pointerover', 'focusin'].forEach((n) => m.addEventListener(n, (e) => { const a = e.target.closest('[data-branch]'); light(a && a.dataset.branch); }));
    ['pointerleave', 'focusout'].forEach((n) => m.addEventListener(n, () => light(null)));
  });

  // ---------- films: what a phone may do to one ----------
  // A phone in Low Power Mode, or an app's own browser, may refuse to start a film by itself, and a phone may stop one. A refused film waits for the visitor's next touch, click or key
  // (inside it the phone allows a film to start) and asks again; it also asks twice shortly after the page opens and when the page comes back to the front.
  const wake = () => d.dispatchEvent(new Event('filmwake'));
  ['touchend', 'click', 'keydown'].forEach((n) => addEventListener(n, wake, { passive: true, capture: true }));
  setTimeout(wake, 1000); setTimeout(wake, 4000);
  addEventListener('pageshow', wake); d.addEventListener('visibilitychange', () => { if (!d.hidden) wake(); });

  // The opening film: silent, in a loop, over its own first picture. The picture is there at once; the film fades in when it really plays. If it cannot play, the picture stays.
  $$('[data-film]').forEach((box) => {
    const btn = $('.film-btn', box), saving = navigator.connection && navigator.connection.saveData;
    let v = null, wanted = !calm.matches && !saving, near = false, pausedByUs = false, restarts = 0, whole = null, waiting = false, tries = 0;
    const label = () => { const on = wanted && !!v && !v.paused; box.classList.toggle('playing', on); btn.setAttribute('aria-label', on ? btn.dataset.pause : btn.dataset.play); };
    const source = () => new URL(laptop.matches ? box.dataset.lg : box.dataset.sm, location.href).href;
    const play = () => {
      if (!v || !wanted || !near || d.hidden) return;
      pausedByUs = false; const p = v.play();
      if (p && p.catch) p.catch(() => { label(); if (waiting) return; waiting = true; d.addEventListener('filmwake', () => { waiting = false; if (v.paused) play(); }, { once: true }); });
    };
    const rest = () => { if (v && !v.paused) { pausedByUs = true; v.pause(); } };
    const make = () => {
      v = d.createElement('video'); v.muted = v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1; v.disablePictureInPicture = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.src = source();
      v.addEventListener('playing', () => { v.classList.add('on'); label(); });
      v.addEventListener('pause', () => { label(); if (pausedByUs || !wanted || !near || d.hidden || restarts > 3) return; restarts++; setTimeout(() => { if (v.paused && wanted && !pausedByUs) play(); }, 350); });
      // The host hands a film out whole, and Safari's engine can lose one over that when it goes round again: then it is fetched once and played from the browser's own memory.
      v.addEventListener('error', () => {
        const at = v.src; if (/^blob:/.test(at) || whole === at) { v.classList.remove('on'); label(); return; } whole = at;
        fetch(at).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => { v.src = URL.createObjectURL(b); play(); }, () => { v.classList.remove('on'); label(); if (++tries < 3) setTimeout(() => { if (whole === at) { whole = null; if (near && wanted) { v.src = at; play(); } } }, 6000); });   // twice more, then the picture is all there is
      });
      $('picture', box).after(v); laptop.addEventListener('change', () => { const at = source(); if (v.src !== at) { v.classList.remove('on'); whole = null; v.src = at; play(); } });
    };
    btn.hidden = false; label();
    btn.addEventListener('click', () => { const on = wanted && v && !v.paused; wanted = !on; if (on) { pausedByUs = true; v.pause(); label(); } else { if (!v) make(); restarts = 0; play(); } });
    calm.addEventListener('change', () => { if (calm.matches) { wanted = false; rest(); label(); } });
    const start = () => new IntersectionObserver((all) => { near = all[all.length - 1].isIntersecting; if (near) { if (!v && wanted) make(); play(); } else rest(); }, { threshold: .15 }).observe(box);
    if (d.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
    d.addEventListener('visibilitychange', () => { if (d.hidden) rest(); else play(); });
  });

  // ---------- the song, only when a visitor presses ----------
  // It goes on from where it was when the visitor opens another page of the site, as long as the browser allows it; its button then stands in the band at the top.
  const strip = $('[data-song]'), mini = $('[data-song-mini]'), said = visit.get('mankal-song');
  let song = null, blob = null;
  const says = () => { const on = !!song && !song.paused; root.classList.toggle('song-on', on); if (on) root.classList.remove('up'); [strip, mini].forEach((n) => { if (n) n.classList.toggle('playing', on); });
    if (mini) { mini.hidden = !song; mini.setAttribute('aria-label', on ? mini.dataset.pause : mini.dataset.play); } const go = strip && $('.song-go', strip); if (go && mini) go.setAttribute('aria-label', (on ? mini.dataset.pause : mini.dataset.play) + ': ' + $('b', strip).textContent); };
  const note = () => { if (song) visit.set('mankal-song', { at: song.dataset.at, t: song.currentTime, on: !song.paused }); };
  const failed = () => { const say = strip && $('.song-say', strip); if (!say || say.firstChild) return; const a = $('.song-go', strip), l = d.createElement('a'); l.href = a.href; l.target = '_blank'; l.rel = 'noopener'; l.textContent = strip.dataset.fail; say.append(l); };
  const tune = (at) => {
    song = new Audio(); song.preload = 'auto'; song.dataset.at = at; song.src = at;
    song.addEventListener('play', () => { d.dispatchEvent(new CustomEvent('sound-on', { detail: song })); says(); note(); }); song.addEventListener('pause', () => { says(); note(); });
    song.addEventListener('timeupdate', () => { const l = strip && $('.song-line', strip); if (l && song.duration) l.style.transform = 'scaleX(' + (song.currentTime / song.duration).toFixed(4) + ')'; if (Math.floor(song.currentTime * 2) % 4 === 0) note(); });
    song.addEventListener('ended', () => { song.currentTime = 0; says(); visit.set('mankal-song', null); });
    song.addEventListener('error', () => {   // like the films: once more, whole, from memory
      if (blob) { says(); failed(); return; } blob = true; const was = song.currentTime || 0;
      fetch(at).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => { song.src = URL.createObjectURL(b); song.addEventListener('loadedmetadata', () => { song.currentTime = was; }, { once: true }); return song.play(); }).catch(() => { says(); failed(); });
    });
  };
  const press = (e) => { if (e) e.preventDefault(); if (!song && strip) tune(new URL(strip.dataset.song, location.href).href); if (!song) return; if (song.paused) song.play().catch(() => says()); else song.pause(); };
  if (strip) { const go = $('.song-go', strip); go.setAttribute('role', 'button'); go.removeAttribute('target'); go.addEventListener('click', press); go.addEventListener('keydown', (e) => { if (e.key === ' ') press(e); }); }
  if (mini) mini.addEventListener('click', press);
  if (said && said.on && said.at) {   // the visitor came here with the song playing
    tune(said.at); blob = true;
    fetch(said.at).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => { song.src = URL.createObjectURL(b); song.addEventListener('loadedmetadata', () => { song.currentTime = said.t || 0; song.play().catch(() => says()); }, { once: true }); }).catch(() => {});
    says();
  }
  addEventListener('pagehide', note);

  // ---------- the forty-year film: its picture until somebody presses, then the film itself, with sound and the browser's own controls ----------
  $$('[data-reel]').forEach((fig) => {
    const go = $('[data-reel-go]', fig.parentNode); if (!go) return;
    go.setAttribute('role', 'button'); go.removeAttribute('target');
    const start = (e) => {
      e.preventDefault(); let v = $('video', fig); if (v) { v.play().catch(() => {}); v.focus(); return; }
      v = d.createElement('video'); const can = (t) => v.canPlayType('video/mp4; codecs="' + t + ', mp4a.40.2"'), at = fig.dataset.reel;
      const list = [can('av01.0.05M.08') === 'probably' && 'av1', can('hvc1.1.6.L90.B0') && 'hevc', 'h264'].filter(Boolean).map((x) => at + '-' + x + '.mp4'); let n = 0, kept = false;
      v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.setAttribute('aria-label', fig.dataset.label); v.setAttribute('aria-describedby', fig.dataset.desc);
      v.addEventListener('error', () => {
        if (n < list.length - 1) { v.src = list[++n]; v.play().catch(() => {}); return; }
        if (!kept) { kept = true; fetch(list[n]).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => { v.src = URL.createObjectURL(b); return v.play(); }).catch(() => lost()); return; } lost();
      });
      const lost = () => { v.remove(); $('picture', fig).hidden = false; go.setAttribute('target', '_blank'); go.removeEventListener('click', start); $('span', go).textContent = fig.dataset.fail; };
      v.addEventListener('play', () => d.dispatchEvent(new CustomEvent('sound-on', { detail: v })));
      v.src = list[0]; $('picture', fig).hidden = true; fig.prepend(v); v.play().catch(() => {}); v.focus({ preventScroll: true }); if (v.getBoundingClientRect().top < 0) v.scrollIntoView({ block: 'center' });
    };
    go.addEventListener('click', start); go.addEventListener('keydown', (e) => { if (e.key === ' ') start(e); });
    $('picture', fig).addEventListener('click', start);
  });
  // One sound at a time.
  d.addEventListener('sound-on', (e) => { if (song && e.detail !== song && !song.paused) song.pause(); $$('[data-reel] video').forEach((v) => { if (v !== e.detail && !v.paused) v.pause(); }); });
})();

// AL MANKAL: from one page of the site to the other (Basha Kishtaini, 26 December 2026: "use transitional awareness, make the transitions from page to page smooth").
// The full menu lies one step further in than the home page. So it comes in from the side the menu card's next page comes from, over the page that was open, and it goes back
// out by the same side, while the red panel (laptops) and the bar at the foot (phones) stand still. The browser carries the two pages itself (a view transition between
// documents: Chrome and Edge from version 126, Safari from 18.2); this script, which runs before the page paints, only says which way, and holds the open page a moment until the
// new one is drawn, so it arrives whole. The movement is in assets/css/polish.css. A browser that cannot do this opens the page as always, and with Reduce Motion on nothing travels.
(function () {
  var html = document.documentElement, KEY = 'mankal-at', deep = /\/menu(\.html)?$/.test(location.pathname) ? 2 : 1;
  var been = function () { try { return +sessionStorage.getItem(KEY) || 0; } catch (e) { return 0; } }, note = function () { try { sessionStorage.setItem(KEY, deep); } catch (e) {} };
  var clear = function () { html.classList.remove('going', 'deeper', 'back', 'held'); };
  addEventListener('pageswap', function (e) { note(); if (e.viewTransition) html.classList.add('going'); });
  addEventListener('pagehide', note);
  addEventListener('pageshow', function (e) { if (e.persisted && !html.classList.contains('deeper') && !html.classList.contains('back')) clear(); });
  addEventListener('pagereveal', function (e) {
    var go = e.viewTransition, from = been(), free = function () { html.classList.remove('held'); };
    clear(); if (!go) return;
    html.classList.add('going');
    if (from && from !== deep) html.classList.add(deep > from ? 'deeper' : 'back');
    if (!window.MK || !window.MK.whole) { html.classList.add('held'); document.addEventListener('whole', free, { once: true }); setTimeout(free, 1000); }
    if (go.ready && go.ready.catch) go.ready.catch(function () {});
    go.finished.then(clear, clear); window.mankalMove(go);
  });
  // While a page or a far chapter (main.js) is on its way, the browser shows the list of names and the phone's bar as pictures, and a picture takes no press: the second of two
  // quick presses would be lost. So a finger that comes down ends the move at once, and the press goes to the name, or the button, that stands under it.
  var run = null, cut = 0;
  window.mankalMove = function (go) { var done = function () { if (run === go) run = null; }; run = go; go.finished.then(done, done); };
  addEventListener('pointerdown', function () { if (run) { cut = performance.now(); run.skipTransition(); run = null; } }, true);
  addEventListener('click', function (e) {
    if (e.target !== html || performance.now() - cut > 1200) return;
    var x = e.clientX, y = e.clientY, on = function () { var el = document.elementFromPoint(x, y); el = el && el.closest('.rail a, .rail button, .bar a, .bar button, .tabbar a, .tabbar button'); if (el) el.click(); return !!el; };
    cut = -1e4; if (!on()) requestAnimationFrame(on);
  }, true);
})();

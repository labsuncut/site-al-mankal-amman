// Runs before the page is shown, so nothing changes its place afterwards: the page moves when scripts work and the visitor has not asked for less movement.
(function (d) {
  var r = d.documentElement, own = null, KEY = 'mankal-page', me = r.dataset.page + ' ' + r.lang;
  // An Arabic reader who comes from outside to an English address is led to the same page in Arabic; whoever has chosen a language keeps it. An Arabic address always stays Arabic, and
  // inside the site, on the way back, or when a page is loaded again, nobody is led anywhere.
  var way = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (r.dataset.ar && d.referrer.indexOf(location.origin + '/') !== 0 && !(way && /^(reload|back_forward)$/.test(way.type))) {
    try { own = localStorage.getItem('mankal-lang'); } catch (x) {}
    if (own ? own === 'ar' : /^ar\b/i.test(navigator.language || '')) { r.style.visibility = 'hidden'; setTimeout(function () { r.style.visibility = ''; }, 2500); location.replace((r.dataset.ar === '*' ? location.pathname.replace(/^(\/b)?\//, '$1/ar/') : r.dataset.ar) + location.search + location.hash); return; }
  }
  r.className = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'js' : 'js moves';
  addEventListener('error', function (e) { var s = e.target; if (s && s.tagName === 'SCRIPT' && /\/(round|carte|b)\.js/.test(s.src)) r.className = ''; }, true);      // one of the page's own scripts has not arrived: everything stands there, as without scripts
  // From page to page (browsers that carry the two pages themselves): the menu lies beside the home page. It comes in from the side and goes out by the same side, while the yellow sign
  // stays where it is. The other language takes the place of this one without a movement. An address that names a chapter waits, at most a second, until the page stands there.
  var note = function () { try { sessionStorage.setItem(KEY, me); } catch (x) {} }; addEventListener('pageswap', note); addEventListener('pagehide', note);
  addEventListener('pagereveal', function (e) {
    var go = e.viewTransition, was = ''; if (!go) return; try { was = sessionStorage.getItem(KEY) || ''; } catch (x) {} was = was.split(' ');
    r.classList.add(was[1] && was[1] !== r.lang ? 'same' : 'side'); if (was[0] === 'menu' && r.dataset.page !== 'menu') r.classList.add('back');
    if (location.hash.length > 1 && d.readyState === 'loading') { r.classList.add('held'); var on = function () { r.classList.remove('held'); }; addEventListener('DOMContentLoaded', function () { requestAnimationFrame(on); }); setTimeout(on, 1000); }
    var end = function () { r.classList.remove('side', 'same', 'back', 'held'); }; go.ready.catch(function () {}); go.finished.then(end, end);
  });
})(document);

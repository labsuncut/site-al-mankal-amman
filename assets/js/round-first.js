// Runs before the page is shown, so nothing changes its place afterwards: the page moves when scripts work and the visitor has not asked for less movement.
(function (d) {
  var r = d.documentElement, own = null;
  // An Arabic reader who comes from outside to an English address is led to the same page in Arabic; whoever has chosen a language keeps it. An Arabic address always stays Arabic, and
  // inside the site nobody is led anywhere.
  if (r.dataset.ar && d.referrer.indexOf(location.origin + '/') !== 0) {
    try { own = localStorage.getItem('mankal-lang'); } catch (x) {}
    if (own ? own === 'ar' : /^ar\b/i.test(navigator.language || '')) { r.style.visibility = 'hidden'; setTimeout(function () { r.style.visibility = ''; }, 2500); location.replace((r.dataset.ar === '*' ? '/ar' + location.pathname : r.dataset.ar) + location.search + location.hash); return; }
  }
  r.className = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'js' : 'js moves';
  // From page to page (browsers that carry the two pages themselves): the new page opens as a circle out of the name that was pressed; on the way back the page that is left closes into it.
  // An address that names a chapter waits, at most a second, until the page stands there.
  addEventListener('pagereveal', function (e) {
    var go = e.viewTransition, at = null, act = window.navigation && navigation.activation; if (!go) return;
    try { at = JSON.parse(sessionStorage.getItem('mankal-at')); } catch (x) {} at = at || [innerWidth / 2, innerHeight / 2];
    r.style.setProperty('--vx', at[0] + 'px'); r.style.setProperty('--vy', at[1] + 'px'); r.style.setProperty('--vr', Math.hypot(Math.max(at[0], innerWidth - at[0]), Math.max(at[1], innerHeight - at[1])) + 8 + 'px');
    if (act && act.navigationType === 'traverse') r.classList.add('closing');
    if (location.hash.length > 1 && d.readyState === 'loading') { r.classList.add('held'); var on = function () { r.classList.remove('held'); }; addEventListener('DOMContentLoaded', function () { requestAnimationFrame(on); }); setTimeout(on, 1000); }
    go.ready.catch(function () {}); go.finished.then(function () { r.classList.remove('closing', 'held'); }, function () {});
  });
})(document);

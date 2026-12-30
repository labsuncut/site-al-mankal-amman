// Runs before the page paints, so there is no flash of the wrong language. What the visitor chose during this visit wins; then the address (the pages under /ar/ are Arabic); then what
// they chose the last time; then Arabic for a browser that is set to Arabic. The button in the page switches (core.js).
(function () {
  var html = document.documentElement, l = null;
  try { l = sessionStorage.getItem('mankal-lang'); } catch (e) {}
  if (!l && html.lang === 'ar') l = 'ar';
  if (!l) { try { l = localStorage.getItem('mankal-lang'); } catch (e) {} }
  if (!l && /^ar\b/i.test(navigator.language || '')) l = 'ar';
  html.lang = l === 'ar' ? 'ar' : 'en'; html.dir = l === 'ar' ? 'rtl' : 'ltr';
})();

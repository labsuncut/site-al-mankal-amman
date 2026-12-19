// The page that compares the three templates: the language button. Both languages are in the page; lang.js picks the first one before paint.
(function () {
  'use strict';
  var html = document.documentElement, btn = document.querySelector('[data-lang]');
  function set(l) {
    html.lang = l; html.dir = l === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('mankal-lang', l); } catch (e) {}
    btn.textContent = l === 'ar' ? 'English' : 'عربي';
    document.title = l === 'ar' ? 'ثلاثة تصاميم | المنقل تشكن تكا' : 'Three designs | Al Mankal Chicken Tikka';
  }
  set(html.lang === 'ar' ? 'ar' : 'en');
  btn.addEventListener('click', function () { set(html.lang === 'ar' ? 'en' : 'ar'); });
})();

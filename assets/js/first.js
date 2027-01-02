// Only on the English home page, before anything is drawn: a visitor who chose Arabic before, or whose browser speaks Arabic and who has not chosen yet, goes to the Arabic home page.
// Whoever presses "English" stays with English from then on. The Arabic page never sends anybody away.
(function () {
  var l = null;
  try { l = localStorage.getItem('mankal-lang'); } catch (e) {}
  if (!l && /^ar\b/i.test(navigator.language || '')) l = 'ar';
  if (l === 'ar') location.replace('ar/' + location.search + location.hash);
})();

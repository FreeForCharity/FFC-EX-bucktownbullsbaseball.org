// Cookie notice for a site that sets no cookies. Shown until dismissed; the
// dismissal is the only thing this site stores in the browser (see the
// Cookie Policy). No network requests, no third parties.
(function () {
  'use strict';
  var KEY = 'ffc-cookie-notice';
  var box = document.getElementById('ffc-cookie');
  var ok = document.getElementById('ffc-cookie-ok');
  if (!box || !ok) return;
  var seen = false;
  try { seen = window.localStorage.getItem(KEY) === 'dismissed'; } catch (e) { seen = false; }
  if (!seen) box.hidden = false;
  ok.addEventListener('click', function () {
    box.hidden = true;
    try { window.localStorage.setItem(KEY, 'dismissed'); } catch (e) { /* storage blocked */ }
  });
})();

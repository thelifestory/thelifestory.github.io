// If the book has not started after a few seconds, show the way to the rescue page.
// This file is deliberately tiny and separate from the rest of the app.
(function () {
  function check() {
    if (document.documentElement.getAttribute('data-started') === 'yes') return;
    var box = document.getElementById('fallback');
    if (box) box.hidden = false;
  }
  setTimeout(check, 6000);
  window.addEventListener('error', function () { setTimeout(check, 500); });
})();

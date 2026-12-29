// Decides, before anything else loads, whether this page has a manifest.
// An iPhone opens an installed page at the manifest's address, which would drop the
// gift link's note. Without a manifest it keeps the page's whole address instead.
(function () {
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (ios && /[#&]gift=/.test(location.hash)) return;
  var link = document.createElement('link');
  link.rel = 'manifest';
  link.href = 'app.webmanifest';
  document.head.appendChild(link);
})();

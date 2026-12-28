// Builds a gift link. Everything stays on this page; nothing is sent anywhere.
(function () {
  var field = function (id) { return document.getElementById(id); };
  field('make').addEventListener('click', function () {
    var gift = { name: field('name').value.trim(), note: field('note').value.trim(), email: field('email').value.trim() };
    var bytes = new TextEncoder().encode(JSON.stringify(gift));
    var binary = '';
    bytes.forEach(function (b) { binary += String.fromCharCode(b); });
    var code = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    field('link').value = new URL('../#gift=' + code, location.href).href;
    field('result').hidden = false;
    field('copied').hidden = true;
  });
  field('copy').addEventListener('click', function () {
    var link = field('link');
    link.select();
    if (navigator.clipboard) navigator.clipboard.writeText(link.value).then(function () { field('copied').hidden = false; });
  });
})();

// The rescue page. It shares no code with the rest of the app on purpose:
// if the app cannot start, this can still read the stories from this device's
// storage and save them as one whole-book file. It only ever reads.
(function () {
  var state = document.getElementById('state');
  var saveButton = document.getElementById('save');

  function readAll(db, name) {
    return new Promise(function (resolve) {
      if (!db.objectStoreNames.contains(name)) return resolve([]);
      var request = db.transaction(name, 'readonly').objectStore(name).getAll();
      request.onsuccess = function () { resolve(request.result || []); };
      request.onerror = function () { resolve([]); };
    });
  }
  function readBook(db) {
    return new Promise(function (resolve) {
      if (!db.objectStoreNames.contains('meta')) return resolve(null);
      var request = db.transaction('meta', 'readonly').objectStore('meta').get('book');
      request.onsuccess = function () { resolve(request.result || null); };
      request.onerror = function () { resolve(null); };
    });
  }
  function esc(text) {
    return String(text == null ? '' : text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function build(data) {
    var parts = [];
    data.stories.forEach(function (story) {
      if (!story.text && !story.title) return;
      parts.push('<h2>' + esc(story.title || story.questionText || 'Untitled story') + (story.removedAt ? ' (removed)' : '') + '</h2>');
      String(story.text || '').split('\n').forEach(function (line) { parts.push('<p>' + (esc(line) || '&nbsp;') + '</p>'); });
    });
    var json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
      esc((data.book && data.book.title) || 'My Story') + '</title></head><body style="max-width:34em;margin:0 auto;padding:1.5em;font:1.15rem/1.6 Georgia,serif">' +
      '<h1>' + esc((data.book && data.book.title) || 'My Story') + '</h1>' + parts.join('\n') +
      '<script type="application/json" id="family-book-data">' + json + '<\/script></body></html>\n';
  }

  function slot() {
    try { return JSON.parse(localStorage.getItem('fb-draft') || 'null'); } catch (e) { return null; }
  }

  var open = indexedDB.open('family-book');
  // If there is no book on this device, do not create an empty database by accident.
  open.onupgradeneeded = function () { try { open.transaction.abort(); } catch (e) {} };
  open.onerror = function (event) {
    if (event && event.preventDefault) event.preventDefault();
    state.textContent = open.error && open.error.name === 'AbortError' ? 'No writing was found on this device.' : 'This device\'s storage could not be opened. Please do not clear your browser data, and ask for help.';
  };
  open.onsuccess = function () {
    var db = open.result;
    Promise.all([readBook(db), readAll(db, 'chapters'), readAll(db, 'stories'), readAll(db, 'versions')]).then(function (found) {
      var data = {
        format: 'family-book', formatVersion: 1, madeAt: new Date().toISOString(), appVersion: 'rescue',
        book: found[0] || { title: 'My Story', author: '' }, chapters: found[1], stories: found[2], versions: found[3],
      };
      // Words that reached the emergency slot but not the main storage are included too.
      var draft = slot();
      if (draft && draft.id && (draft.text || draft.title)) {
        var match = data.stories.filter(function (s) { return s.id === draft.id; })[0];
        if (match && (match.text !== draft.text || match.title !== draft.title)) {
          data.versions.push({ storyId: match.id, title: match.title, text: match.text, reason: 'before-recovery', savedAt: data.madeAt });
          match.title = draft.title || ''; match.text = draft.text || '';
        }
      }
      var written = data.stories.filter(function (s) { return String(s.text || '').trim(); }).length;
      state.textContent = written === 0 ? 'No writing was found on this device.' :
        (written === 1 ? '1 story was found on this device.' : written + ' stories were found on this device.');
      if (!written) return;
      saveButton.hidden = false;
      saveButton.onclick = function () {
        var html = build(data);
        var name = 'My book - rescued copy.html';
        var file = null;
        try { file = new File([html], name, { type: 'text/html' }); } catch (e) { file = null; }
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: name }).catch(function () {});
          return;
        }
        var link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
      };
    });
  };
})();

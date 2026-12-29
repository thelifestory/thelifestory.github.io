/**
 * Family Book safety copies.
 * Lives in the Google account of the person who gave the books. Every night it
 * copies new history files from each book shared with this account into files
 * that THIS account owns. It never changes or deletes anything.
 *
 * Set up: paste into a new project at script.google.com, choose "setUp" at the
 * top, press Run, and allow access. See docs/PLAN.md section 6.9.
 */
var COPIES = 'Family Book safety copies';
var MARKER = 'Family Book folder (please leave).json';
var STOP_AFTER_MS = 4 * 60 * 1000;
var QUIET_DAYS = 60;

function setUp() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'nightly') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('nightly').timeBased().everyDays(1).atHour(3).create();
  nightly();
  MailApp.sendEmail(me(), 'Family Book safety copies are set up', 'The nightly copy is on. You will get a short email on the 1st of each month. If that email ever stops, open script.google.com and run setUp again.');
}

function me() { return Session.getEffectiveUser().getEmail(); }

function nightly() {
  var began = Date.now();
  var problems = [];
  var report = [];
  var props = PropertiesService.getScriptProperties();
  try {
    var home = childFolder(DriveApp.getRootFolder(), COPIES);
    var books = findBooks(problems);
    // A book seen before that can no longer be found is reported once, never passed over in silence.
    var known = JSON.parse(props.getProperty('books') || '{}');
    books.forEach(function (b) { known[b.id] = { owner: b.owner, missing: false }; });
    Object.keys(known).forEach(function (id) {
      if (known[id].missing || books.some(function (b) { return b.id === id; })) return;
      known[id].missing = true;
      problems.push('The book shared by ' + known[id].owner + ' can no longer be found. They may have stopped sharing, or its folder was removed. Copies already kept here are safe.');
    });
    props.setProperty('books', JSON.stringify(known));
    books.forEach(function (book) {
      try { report.push(copyBook(book, home, began)); } catch (e) { problems.push(book.owner + ': ' + e.message); }
    });
  } catch (e) { problems.push(e.message); }

  if (problems.length) {
    MailApp.sendEmail(me(), 'Family Book safety copy had a problem last night', problems.join('\n') + '\n\nThe books themselves, and the writers\' own copies, are not affected.');
  }
  report.forEach(function (r) {
    var key = 'quiet-' + r.id;
    var quiet = r.finished && r.newest && Date.now() - r.newest.getTime() > QUIET_DAYS * 86400000;
    if (quiet && !props.getProperty(key)) {
      MailApp.sendEmail(me(), 'Nothing new from ' + r.owner + ' for ' + QUIET_DAYS + ' days', 'This may just mean a break from writing. If they have been writing, open Keeping it safe in their book together.');
      props.setProperty(key, 'sent');
    }
    if (!quiet) props.deleteProperty(key);
  });
  if (new Date().getDate() === 1) {
    MailApp.sendEmail(me(), problems.length ? 'Family Book: monthly report, with problems' : !report.length ? 'Family Book: no books are being copied' : 'Family Book safety copies are working',
      (report.map(function (r) { return r.owner + ': ' + r.held + ' copies held' + (r.finished ? '' : ' (more to copy tomorrow)') + ', newest from ' + (r.newest ? r.newest.toDateString() : 'never'); }).join('\n') || 'No book is shared with you yet.') +
      '\n\nOpen Family Book yourself now and then and sign in to Google in it. Google removes sign-in setups that nobody uses for six months.');
  }
}

// Every shared book, recognised by its marker file even if its folder was renamed.
function findBooks(problems) {
  var books = {};
  var markers = [];
  var direct = DriveApp.searchFiles("title = '" + MARKER + "' and trashed = false");
  while (direct.hasNext()) markers.push(direct.next());
  var shared = DriveApp.searchFolders('sharedWithMe and trashed = false');
  while (shared.hasNext()) {
    var inside = shared.next().getFilesByName(MARKER);
    while (inside.hasNext()) markers.push(inside.next());
  }
  markers.forEach(function (marker) {
    try {
      var info = JSON.parse(marker.getBlob().getDataAsString());
      if (info.familyBook !== 1) return;
      books[info.book] = { id: info.book, owner: marker.getOwner() ? marker.getOwner().getEmail() : 'unknown', history: DriveApp.getFolderById(info.history) };
    } catch (e) { problems.push('A shared book was found, but its History folder could not be opened: ' + e.message); }
  });
  return Object.keys(books).map(function (id) { return books[id]; });
}

function copyBook(book, home, began) {
  var folder = childFolder(home, book.owner + ' ' + String(book.id).slice(0, 8));
  var have = {};
  var held = 0;
  var mine = folder.getFiles();
  while (mine.hasNext()) { have[mine.next().getDescription()] = true; held++; }
  var newest = null;
  var files = book.history.getFiles();
  while (files.hasNext() && Date.now() - began < STOP_AFTER_MS) {
    var file = files.next();
    var changed = file.getLastUpdated();
    if (!newest || changed > newest) newest = changed;
    var mark = file.getId() + '@' + changed.getTime(); // the same file changed later is copied again beside the first
    if (have[mark]) continue;
    var name = file.getName().replace(/\.html$/, '') + ' saved ' + Utilities.formatDate(changed, Session.getScriptTimeZone(), 'yyyy-MM-dd HHmm') + '.html';
    folder.createFile(Utilities.newBlob(file.getBlob().getBytes(), 'text/html', name)).setDescription(mark);
    held++;
  }
  return { id: book.id, owner: book.owner, held: held, newest: newest, finished: !files.hasNext() };
}

function childFolder(parent, name) {
  var found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
}

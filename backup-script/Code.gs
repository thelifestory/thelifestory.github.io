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
  try {
    var home = childFolder(DriveApp.getRootFolder(), COPIES);
    findBooks(problems).forEach(function (book) {
      try { report.push(copyBook(book, home, began)); } catch (e) { problems.push(book.owner + ': ' + e.message); }
    });
  } catch (e) { problems.push(e.message); }

  if (problems.length) {
    MailApp.sendEmail(me(), 'Family Book safety copy had a problem last night', problems.join('\n') + '\n\nThe books themselves, and the writers\' own copies, are not affected.');
  }
  var props = PropertiesService.getScriptProperties();
  report.forEach(function (r) {
    var key = 'quiet-' + r.id;
    var quiet = r.newest && Date.now() - r.newest.getTime() > QUIET_DAYS * 86400000;
    if (quiet && !props.getProperty(key)) {
      MailApp.sendEmail(me(), 'Nothing new from ' + r.owner + ' for ' + QUIET_DAYS + ' days', 'This may just mean a break from writing. If they have been writing, open Keeping it safe in their book together.');
      props.setProperty(key, 'sent');
    }
    if (!quiet) props.deleteProperty(key);
  });
  if (new Date().getDate() === 1) {
    MailApp.sendEmail(me(), problems.length ? 'Family Book: monthly report, with problems' : 'Family Book safety copies are working',
      (report.map(function (r) { return r.owner + ': ' + r.held + ' copies held, newest from ' + (r.newest ? r.newest.toDateString() : 'never'); }).join('\n') || 'No book is shared with you yet.') +
      '\n\nOpen Family Book yourself now and then and sign in to Google in it. Google removes sign-in setups that nobody uses for six months.');
  }
}

// Every shared book, recognised by its marker file even if its folder was renamed.
function findBooks(problems) {
  var books = {};
  var markers = DriveApp.searchFiles("title = '" + MARKER + "' and trashed = false");
  while (markers.hasNext()) {
    var marker = markers.next();
    try {
      var info = JSON.parse(marker.getBlob().getDataAsString());
      if (info.familyBook !== 1) continue;
      books[info.book] = { id: info.book, owner: marker.getOwner() ? marker.getOwner().getEmail() : 'unknown', history: DriveApp.getFolderById(info.history) };
    } catch (e) { problems.push('A shared book was found, but its History folder could not be opened: ' + e.message); }
  }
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
  return { id: book.id, owner: book.owner, held: held, newest: newest };
}

function childFolder(parent, name) {
  var found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
}

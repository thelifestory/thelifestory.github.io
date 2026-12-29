// Runs the second copy: when to save to Google Drive, when to ask Google again,
// and what the status line may truthfully say. Writing never waits for any of this.

import { say } from './words.js';
import { getMeta, setMeta } from './store.js';
import { saveBook, listStories } from './book.js';
import { Keeper, readState, waitingCount, mergeDetails } from './keep.js';
import { DriveStore } from './drive.js';
import * as google from './google.js';

const QUIET = 3000;      // save this long after the last change
const AT_MOST = 30000;   // and at least this often during long typing
const LOOK_EVERY = 60000;

// `store` only ever works with permission checked to be for this book's own account.
export const store = new DriveStore(() => google.tokenFor(cloud.account));
const unchecked = new DriveStore(google.token); // for asking whose account it is, and what books it has
const listeners = new Set();
let app = null;
let keeper = null;
let timer = null;
let firstWaiting = 0;
let failures = 0;
let mayRenewByItself = true;
let sentCounts = {};
export const cloud = { connected: false, account: '', trouble: null, waiting: 0, lastSavedAt: null };

export const isSetUp = google.isSetUp;
export function onChange(listener) { listeners.add(listener); return () => listeners.delete(listener); }
function tellAll() { for (const listener of listeners) listener(); }

export async function refresh(state) {
  state = state || await readState();
  cloud.connected = Boolean(state.account);
  cloud.account = state.account || '';
  cloud.lastSavedAt = state.lastSavedAt || null;
  sentCounts = Object.fromEntries(Object.entries(state.files || {}).map(([id, f]) => [id, f.sent]));
  cloud.waiting = cloud.connected ? await waitingCount() : 0;
  tellAll();
}

// Has Google confirmed exactly these words?
export const confirmed = (id, count) => cloud.connected && sentCounts[id] === count;

// The honest line for a story that is saved on the device. { text, action, label }
export function describe(confirmedNow) {
  const signIn = { action: () => signInAgain(), label: say('signIn') };
  if (!cloud.connected) return { text: say('savedDevice') };
  if (confirmedNow) return { text: say('savedBoth') };
  if (cloud.trouble === 'gone') return { text: say('driveGone') };
  if (cloud.trouble === 'account') return { text: say('driveOtherAccount', { account: cloud.account }), ...signIn };
  if (cloud.trouble === 'full') return { text: say('driveFull') };
  if (!navigator.onLine || cloud.trouble === 'offline') return { text: say('driveOffline') };
  if (!google.tokenFor(cloud.account)) {
    return mayRenewByItself ? { text: say('savedDevice'), action: signIn.action, label: say('tapToSave') } : { text: say('driveSignIn'), ...signIn };
  }
  if (cloud.trouble) return { text: say('driveTrouble') };
  return { text: say('driveSending') };
}

function note(error) {
  if (error?.kind === 'permission') { google.forgetToken(); if (cloud.trouble !== 'account') cloud.trouble = null; }
  else if (error?.kind) { cloud.trouble = error.kind === 'missing' ? 'trouble' : error.kind; }
  else { console.error(error); cloud.trouble = 'trouble'; }
}

export async function save({ pull = false, progress } = {}) {
  clearTimeout(timer);
  firstWaiting = 0;
  if (!cloud.connected || app.readOnly || cloud.trouble === 'account' || !google.tokenFor(cloud.account)) { await refresh(); return false; }
  keeper.progress = progress || (() => {});
  try {
    await keeper.sync({ pull });
    cloud.trouble = null;
    failures = 0;
    await refresh();
    return true;
  } catch (error) {
    note(error);
    await refresh();
    if (cloud.trouble) timer = setTimeout(() => save(), Math.min(10 * 60000, 15000 * 2 ** failures++));
    return false;
  }
}

// Something changed on the device: save it once things go quiet.
export function nudge() {
  if (!cloud.connected) return;
  if (!firstWaiting) firstWaiting = Date.now();
  clearTimeout(timer);
  timer = setTimeout(() => save(), Date.now() - firstWaiting > AT_MOST ? 0 : QUIET);
  waitingCount().then((n) => { if (n !== cloud.waiting) { cloud.waiting = n; tellAll(); } }).catch(() => {});
}

async function checkAccount() {
  const account = await unchecked.account();
  cloud.trouble = cloud.account && account !== cloud.account ? 'account' : null;
  if (cloud.trouble) google.forgetToken(); else google.markAccount(account);
  return account;
}

// ---------- asking Google ----------

export async function signInAgain({ quiet = false } = {}) {
  try {
    await google.askWithWindow({ account: cloud.account, choose: cloud.trouble === 'account' });
    mayRenewByItself = true;
    await checkAccount();
    if (cloud.trouble) { tellAll(); return; }
    await save({ pull: true });
  } catch (error) {
    // Permission we could not check is not kept.
    if (!google.tokenFor(cloud.account)) google.forgetToken();
    mayRenewByItself = false; // no more windows by surprise; the Sign in button stays
    if (error.message === 'gone') cloud.trouble = 'gone';
    else if (error.message === 'blocked' && !quiet) google.askWithPage({ account: cloud.account, why: { purpose: 'renew' } });
    else if (error.kind) note(error);
    tellAll();
  }
}

// Coming back from Google's own page to carry on writing.
export async function renewed() {
  try { await checkAccount(); } catch (error) { note(error); }
  tellAll();
  return save({ pull: true });
}

// Once the hour is up, the next tap on any ordinary button renews permission.
function renewOnTap(event) {
  if (!cloud.connected || !mayRenewByItself || google.tokenFor(cloud.account) || !google.ready() || !navigator.onLine || cloud.trouble === 'gone') return;
  const target = event.target.closest?.('button');
  if (!target || target.dataset.ownTap) return; // this tap is needed for something else, such as choosing a file
  signInAgain({ quiet: true });
}

// ---------- connecting for the first time, or getting a book back ----------

// Call straight from a tap. Resolves to { books } found in that Google account.
export async function askGoogle({ otherWay = null } = {}) {
  if (otherWay) { google.askWithPage({ why: otherWay }); return new Promise(() => {}); }
  await google.askWithWindow({ choose: true });
  return lookInDrive();
}
export async function lookInDrive() {
  const account = await unchecked.account();
  if (cloud.connected && account !== cloud.account) { // never move a book to another account by accident
    google.forgetToken();
    cloud.trouble = 'account';
    tellAll();
    throw new Error('other-account');
  }
  google.markAccount(account);
  return { account, books: await unchecked.findBooks() };
}

// Join this device to a book in Drive, or start a new folder when `found` is null.
export async function connect({ account, found = null, progress } = {}) {
  if (found) {
    const mine = await getMeta('book');
    await mergeDetails(found.data, { takeTheirBook: !mine || mine.id !== found.data.book.id });
  }
  const before = await readState();
  const book = await getMeta('book');
  if (before.account !== account || before.bookId !== book.id) await setMeta('drive', { account, files: {}, docs: {} });
  cloud.trouble = null;
  mayRenewByItself = true;
  await refresh();
  const ok = await save({ pull: true, progress });
  navigator.storage?.persist?.().then((kept) => setMeta('persist', kept)).catch(() => {});
  return ok;
}

// ---------- the safety copy with the person who gave the book ----------

export async function sayYesToHelper() {
  const book = await getMeta('book');
  const state = await readState();
  if (!state.rootId || !google.tokenFor(cloud.account)) throw new Error('not-connected');
  const permission = await store.share(state, book.helperEmail);
  await saveBook({ helperShare: { answer: 'yes', at: new Date().toISOString(), email: book.helperEmail, permission } });
  nudge();
}
export async function sayNoToHelper() {
  await saveBook({ helperShare: { answer: 'no', at: new Date().toISOString() } });
  nudge();
}
export async function stopHelper() {
  const book = await getMeta('book');
  await store.stopSharing(await readState(), book.helperShare.permission);
  await saveBook({ helperShare: { answer: 'stopped', at: new Date().toISOString() } });
  nudge();
}

// ---------- start ----------

export async function startCloud(theApp) {
  app = theApp;
  keeper = new Keeper(store, {
    openStory: () => app.openStory?.() || null,
    swapped: (id) => app.swapped?.(id),
    notice: (what) => app.notice?.(what),
    progress: () => {},
    changed: (state) => refresh(state),
  });
  await refresh();
  if (!isSetUp()) return;
  if (cloud.connected) google.prepare().catch(() => {});
  document.addEventListener('click', renewOnTap, true);
  window.addEventListener('online', () => { cloud.trouble = null; google.prepare().catch(() => {}); save({ pull: true }); });
  window.addEventListener('offline', tellAll);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') save({ pull: true }); });
  setInterval(() => { if (document.visibilityState === 'visible') save({ pull: true }); }, LOOK_EVERY);
  save({ pull: true });
}

export async function writtenCount() {
  return (await listStories()).filter((s) => s.text.trim()).length;
}

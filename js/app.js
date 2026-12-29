// Start-up, moving between screens, and the one-writer-per-device rule.

import { say, setHelper } from './words.js';
import { h, button, readSettings, applySettings } from './ui.js';
import { getMeta, setMeta } from './store.js';
import { getBook, recoverDraft } from './book.js';
import { writeScreen } from './write.js';
import { startCloud, nudge, renewed } from './cloud.js';
import { comeBack } from './google.js';
import { connectScreen, helperScreen, daysScreen } from './drivescreens.js';
import { installScreen, isInstalled, browserAllowed } from './install.js';
import {
  welcomeScreen, coverScreen, drawScreen, dedicationScreen, howScreen, contentsScreen, questionsScreen,
  readScreen, shareScreen, safeScreen, removedScreen, versionsScreen, getBackScreen, helpScreen, makeSheets,
} from './screens.js';

const screens = {
  install: installScreen, connect: connectScreen, helper: helperScreen, days: daysScreen,
  welcome: welcomeScreen, cover: coverScreen, draw: drawScreen, dedication: dedicationScreen, how: howScreen,
  contents: contentsScreen, questions: questionsScreen, write: writeScreen, read: readScreen, share: shareScreen,
  safe: safeScreen, removed: removedScreen, versions: versionsScreen, getback: getBackScreen, help: helpScreen,
};

const root = document.getElementById('app');
let current = null;
let currentAt = null;
let moving = Promise.resolve();

const app = {
  readOnly: false,
  flash: null,
  gift: null,
  go(name, params = {}, options = {}) {
    moving = moving.then(() => show(name, params, options)).catch((error) => {
      console.error(error);
      root.replaceChildren(h('main', { class: 'screen centre' }, h('article', { class: 'paper card' },
        h('p', {}, 'This page could not be shown. Your writing is still on this device.'),
        h('div', { class: 'stack' }, button(say('contents'), () => app.go('contents'), 'main')),
        h('p', {}, h('a', { href: 'rescue.html' }, 'Save a copy of my writing')))));
    });
    return moving;
  },
  takeOver() { takeLock(true); },
  // For the second copy: which story is on screen, and whether its words may change now.
  openStory() { return current?.openStory || null; },
  swapped() { if (currentAt?.name === 'write') app.go('write', currentAt.params, { replace: true, scroll: window.scrollY }); },
  notice(what) {
    if (current?.openStory && (!what.id || current.openStory.id === what.id)) { app.pendingNotice = null; current.openStory.notice(what); } else app.pendingNotice = what;
  },
};
app.sheets = makeSheets(app);

async function show(name, params, { push = true, replace = false, scroll = 0 } = {}) {
  if (current?.leave) {
    const leaving = current;
    current = null;
    await leaving.leave();
  }
  let result = await screens[name](params, app);
  let guard = 0;
  while (result?.redirect && guard++ < 3) {
    [name, params] = result.redirect;
    result = await screens[name](params, app);
  }
  root.replaceChildren(result.screen);
  current = result;
  nudge(); // moves, renames and cover changes are saved to Drive too
  currentAt = { name, params };
  window.scrollTo(0, scroll);
  if (result.place) {
    setMeta('place', result.place).catch(() => {});
    if (result.place.name === 'write') setMeta('lastStory', result.place.params.id).catch(() => {});
  }
  const state = { name, params };
  const address = location.pathname + location.search + location.hash;
  if (replace || !push) history.replaceState(state, '', address);
  else history.pushState(state, '', address);
}

window.addEventListener('popstate', (event) => {
  if (event.state?.name) app.go(event.state.name, event.state.params || {}, { push: false });
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && current?.place) {
    setMeta('place', { ...current.place, scroll: window.scrollY }).catch(() => {});
  }
});

// Only one window on a device may write (docs/PLAN.md 6.2 step 0).
function setReadOnly(value) {
  if (app.readOnly === value) return;
  app.readOnly = value;
  if (currentAt) app.go(currentAt.name, currentAt.params, { replace: true, scroll: window.scrollY });
}

function takeLock(steal) {
  if (!navigator.locks) return;
  navigator.locks.request('family-book-writer', steal ? { steal: true } : { ifAvailable: true }, (lock) => {
    if (!lock) { setReadOnly(true); return undefined; }
    setReadOnly(false);
    return new Promise(() => {}); // held for as long as this window lives
  }).catch(() => setReadOnly(true)); // another window took over
}

// The gift link: #gift=<base64url of {"name","note","email"}>. The part after # is not sent to the website.
// The cookie below is, with each request for the app's own files, so it is removed once the book has the gift.
const pad = (code) => { const b = code.replace(/-/g, '+').replace(/_/g, '/'); return b + '='.repeat((4 - (b.length % 4)) % 4); };

function readGift() {
  let gift = null;
  try {
    const match = /[#&]gift=([^&]+)/.exec(location.hash);
    if (match) {
      const bytes = Uint8Array.from(atob(pad(match[1])), (c) => c.charCodeAt(0));
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      gift = {
        name: String(parsed.name || '').slice(0, 60),
        note: String(parsed.note || '').slice(0, 500),
        email: String(parsed.email || '').slice(0, 120),
      };
      localStorage.setItem('fb-gift', JSON.stringify(gift));
      // An iPhone copies cookies into the Home Screen app when it is added (iOS 17.2 and later),
      // so the gift also travels as a cookie. The address keeps its #gift part for the same reason.
      document.cookie = `fbgift=${match[1]}; max-age=${60 * 60 * 24 * 14}; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    } else {
      gift = JSON.parse(localStorage.getItem('fb-gift') || 'null');
      const cookie = /(?:^|; )fbgift=([^;]+)/.exec(document.cookie);
      if (!gift && cookie) {
        const bytes = Uint8Array.from(atob(pad(cookie[1])), (c) => c.charCodeAt(0));
        const parsed = JSON.parse(new TextDecoder().decode(bytes));
        gift = { name: String(parsed.name || '').slice(0, 60), note: String(parsed.note || '').slice(0, 500), email: String(parsed.email || '').slice(0, 120) };
        localStorage.setItem('fb-gift', JSON.stringify(gift));
      }
    }
  } catch { gift = null; }
  if (isInstalled()) document.cookie = 'fbgift=; max-age=0; path=/';
  return gift;
}

async function start() {
  applySettings(readSettings());
  if (!('indexedDB' in window) || !window.crypto || !('replaceChildren' in Element.prototype)) {
    root.replaceChildren(h('main', { class: 'screen centre' }, h('article', { class: 'paper card' }, h('p', {}, say('tooOld')))));
    document.documentElement.dataset.started = 'yes';
    return;
  }
  const back = comeBack(); // returning from Google's own page
  app.gift = readGift();
  takeLock(false);
  await recoverDraft();
  const book = await getBook();
  setHelper(book?.helperName || app.gift?.name || '');
  await startCloud(app);
  if (back && back.purpose !== 'renew') {
    await app.go(back.purpose, { fresh: back.fresh, back: back.ok ? 'yes' : 'refused' }, { replace: true });
  } else if (!book) {
    const first = isInstalled() || browserAllowed() ? 'welcome' : 'install';
    await app.go(first, {}, { replace: true });
  } else {
    const place = await getMeta('place');
    const name = place?.name && screens[place.name] ? place.name : 'contents';
    await app.go(name, place?.params || {}, { replace: true, scroll: place?.scroll || 0 });
    if (back?.ok) renewed();
  }
  document.documentElement.dataset.started = 'yes';
}

// Keep the app's own files on the device so the book opens with no internet.
// On this computer's test address it is off unless asked for, so that edits show up at once.
const wantOffline = location.protocol === 'https:' || (location.hostname === 'localhost' && localStorage.getItem('fb-offline-test') === '1');
if ('serviceWorker' in navigator && wantOffline) {
  navigator.serviceWorker?.register('sw.js').catch((error) => console.error('Offline copy could not be set up', error));
}

start().catch((error) => {
  console.error(error);
  document.documentElement.dataset.started = 'failed';
});

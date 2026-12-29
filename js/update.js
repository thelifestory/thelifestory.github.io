// New versions of the book. sw.js downloads one quietly; this offers to switch to
// it, on the contents page only, so nobody is ever interrupted while writing.
// Ignoring the message is fine: the new version is used after the book is next closed.

import { say } from './words.js';
import { h, button } from './ui.js';

const LOOK_AGAIN = 10 * 60 * 1000; // at most this often when someone comes back to the book
const TOO_LONG = 15 * 1000;

let registration = null;
let ready = false; // a new version is on this device, waiting
let asked = false; // this window's button was pressed
let lastLook = 0;
let slot = null; // the message's place on the contents page now showing

function found() {
  ready = true;
  fill();
}

function follow(worker) {
  // With no controller this is the very first copy, not an update.
  const check = () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) found(); };
  worker.addEventListener('statechange', check);
  check();
}

export async function startUpdates() {
  const workers = navigator.serviceWorker;
  const hadOne = Boolean(workers.controller);
  workers.addEventListener('controllerchange', () => {
    if (asked) location.reload();
    else if (hadOne) found(); // another window switched; this one offers, never reloads by itself
  });
  registration = await workers.register('sw.js');
  lastLook = Date.now();
  if (registration.waiting) follow(registration.waiting);
  if (registration.installing) follow(registration.installing);
  registration.addEventListener('updatefound', () => { if (registration.installing) follow(registration.installing); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - lastLook < LOOK_AGAIN) return;
    lastLook = Date.now();
    registration.update().catch(() => {}); // offline: look again another time
  });
}

function updateNow() {
  asked = true;
  slot?.replaceChildren(h('span', { role: 'status' }, say('updating')));
  // If another window already switched, this one only needs to open again.
  if (!registration.waiting) { location.reload(); return; }
  registration.waiting.postMessage('use-this-version');
  setTimeout(() => { asked = false; slot?.replaceChildren(h('span', { role: 'status' }, say('updateLater'))); }, TOO_LONG);
}

function fill() {
  if (!slot || !ready || asked) return;
  slot.replaceChildren(h('span', {}, say('updateReady')), ' ', button(say('updateNow'), updateNow, 'small'));
  slot.hidden = false;
}

export function updateMessage() {
  slot = h('div', { class: 'notice update', hidden: true });
  fill();
  return slot;
}

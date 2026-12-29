// Small helpers for building screens out of plain elements. No framework.

import { say } from './words.js';

// h('button', { class: 'btn', onclick: fn }, 'Words') -> element
export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') element.className = value;
    else if (key === 'text') element.textContent = value;
    else if (key.startsWith('on') && typeof value === 'function') element.addEventListener(key.slice(2), value);
    else if (key === 'value' || key === 'checked' || key === 'disabled' || key === 'readOnly' || key === 'hidden') element[key] = value;
    else element.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    element.append(child);
  }
  return element;
}

// A line that says where in the book this screen is: My Story › Early years › Story 1 of 3
export function whereLine(...parts) {
  const line = h('p', { class: 'where', 'aria-label': 'Where you are in the book' });
  parts.filter(Boolean).forEach((part, index) => {
    if (index) line.append(h('span', { class: 'where-sep', 'aria-hidden': 'true' }, ' › '));
    line.append(typeof part === 'string' ? h('span', { dir: 'auto' }, part) : part);
  });
  return line;
}

// A button whose tap is used up by a file chooser, a share sheet or Google's window.
export function ownTap(element) { element.dataset.ownTap = '1'; return element; }

export function button(label, onClick, className = '') {
  return h('button', { type: 'button', class: `btn ${className}`.trim(), onclick: onClick }, label);
}

// A calm, modal sheet. `build(close)` returns the content.
export function openSheet(title, build, { onClose } = {}) {
  const dialog = h('dialog', { class: 'sheet', 'aria-label': title });
  const close = () => { if (dialog.open) dialog.close(); };
  dialog.append(h('h2', { class: 'sheet-title' }, title), h('div', { class: 'sheet-body' }, build(close)));
  dialog.addEventListener('close', () => { dialog.remove(); if (onClose) onClose(); });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });
  document.body.append(dialog);
  if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
  return { close, dialog };
}

export function ask(title, explain, yesLabel, noLabel) {
  return new Promise((resolve) => {
    let answer = false;
    openSheet(title, (close) => [
      explain ? h('p', {}, explain) : null,
      h('div', { class: 'row' },
        button(yesLabel, () => { answer = true; close(); }, 'main'),
        button(noLabel, close)),
    ], { onClose: () => resolve(answer) });
  });
}

export function tell(title, message) {
  return new Promise((resolve) => {
    openSheet(title, (close) => [h('p', {}, message), h('div', { class: 'row' }, button(say('close'), close, 'main'))], { onClose: resolve });
  });
}

export function when(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return `Today, ${time}`;
  const sameYear = date.getFullYear() === today.getFullYear();
  const day = date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', ...(sameYear ? {} : { year: 'numeric' }) });
  return `${day}, ${time}`;
}

export function day(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}

// Settings that must apply before the first paint are mirrored in localStorage.
const SIZES = 5;
const USUAL_SIZE = 2;
// An iPhone or iPad tells a page how large its owner has set text (17px is the usual).
// Someone who already uses large text starts with larger words here too.
let phoneSize = 0;
function startingSize() {
  if (phoneSize) return phoneSize;
  phoneSize = USUAL_SIZE;
  if (document.body && CSS.supports('font', '-apple-system-body')) {
    const probe = h('span', { hidden: true });
    probe.style.font = '-apple-system-body';
    document.body.append(probe);
    const px = parseFloat(getComputedStyle(probe).fontSize) || 0;
    probe.remove();
    phoneSize = px >= 28 ? 5 : px >= 23 ? 4 : px >= 19 ? 3 : USUAL_SIZE;
  }
  return phoneSize;
}
export function readSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem('fb-settings') || '{}');
    // Before 0.4.2 the usual size was stored even when nobody had picked it.
    const sizeChosen = Boolean(Number(stored.size)) && (stored.sizeChosen === true || Number(stored.size) !== USUAL_SIZE);
    return { size: sizeChosen ? Math.min(SIZES, Math.max(1, Number(stored.size))) : startingSize(), sizeChosen, paper: ['cream', 'white', 'night'].includes(stored.paper) ? stored.paper : 'cream', letters: stored.letters === 'plain' ? 'plain' : 'book', light: stored.light === 'white' ? 'white' : 'cream' };
  } catch { return { size: startingSize(), sizeChosen: false, paper: 'cream', letters: 'book', light: 'cream' }; }
}
export function applySettings(settings) {
  document.documentElement.dataset.size = String(settings.size);
  document.documentElement.dataset.paper = settings.paper;
  document.documentElement.dataset.letters = settings.letters;
  const sizeChosen = settings.sizeChosen || settings.size !== startingSize();
  const kept = { ...settings, sizeChosen, size: sizeChosen ? settings.size : undefined };
  try { localStorage.setItem('fb-settings', JSON.stringify(kept)); } catch { /* cosmetic only */ }
  window.dispatchEvent(new Event('fb-settings'));
}
// One tap between dark and light, going back to whichever light paper they had.
export function darkButton(className = 'small') {
  const label = () => say(readSettings().paper === 'night' ? 'lightMode' : 'darkMode');
  const toggle = button(label(), () => {
    const settings = readSettings();
    if (settings.paper === 'night') settings.paper = settings.light;
    else { settings.light = settings.paper; settings.paper = 'night'; }
    applySettings(settings);
  }, `dark-button ${className}`);
  window.addEventListener('fb-settings', function change() {
    if (toggle.isConnected) toggle.textContent = label(); else window.removeEventListener('fb-settings', change);
  });
  return toggle;
}
export const MAX_SIZE = SIZES;

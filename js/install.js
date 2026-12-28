// The screen shown when the link is opened in a browser, before the book is installed.
// See docs/PLAN.md section 2.2. The words are checked on real devices (stage 3).

import { WORDS, say } from './words.js';
import { h, button, ask, tell } from './ui.js';

let installPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); installPrompt = event; });

export function isInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

export function browserKind() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) {
    if (/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)) return 'ios-other';
    // In-app browsers (WhatsApp, Gmail, Messenger and others) usually leave "Safari" out of their name.
    if (!/Safari/.test(ua) || /FBAN|FBAV|Instagram|Line\/|GSA\//.test(ua)) return 'ios-inapp';
    return 'ios-safari';
  }
  if (/Firefox/.test(ua)) return 'firefox';
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) return 'mac-safari';
  return 'chromium';
}

function allowBrowser() {
  try { localStorage.setItem('fb-browser-ok', '1'); } catch { /* only a preference */ }
}
export function browserAllowed() {
  try { return localStorage.getItem('fb-browser-ok') === '1'; } catch { return false; }
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(location.href);
    await tell(say('copyLink'), say('linkCopied'));
  } catch {
    await tell(say('copyLink'), say('linkNotCopied'));
  }
}

export async function installScreen(_params, app) {
  const kind = browserKind();
  const helperLine = h('p', {}, say(app.gift?.name ? 'welcomeGift' : 'welcomePlain'));
  const carryOn = () => { allowBrowser(); app.go('welcome', {}, { replace: true }); };
  let body;

  if (kind === 'ios-safari' || kind === 'ios-other' || kind === 'ios-inapp') {
    body = [
      kind === 'ios-safari' ? null : h('p', {}, h('strong', {}, say('installBestSafari'))),
      kind === 'ios-safari' ? null : h('div', { class: 'stack' }, button(say('copyLink'), copyLink, 'main')),
      h('p', {}, say('installWhy')),
      h('ol', { class: 'steps' }, WORDS.installIos.map((step) => h('li', {}, step))),
      h('p', { class: 'soft' }, say('installLost')),
      kind === 'ios-safari' ? h('div', { class: 'stack' }, button(say('copyLink'), copyLink)) : null,
      h('div', { class: 'stack' }, button(say('cannotInstall'), async () => {
        if (await ask(say('safariWarnTitle'), say('safariWarn'), say('writeHereAnyway'), say('goBack'))) {
          try { localStorage.setItem('fb-in-safari', '1'); } catch { /* only a reminder */ }
          carryOn();
        }
      }, 'quiet')),
    ];
  } else if (kind === 'firefox') {
    body = [h('p', {}, say('installFirefox')), h('div', { class: 'stack' }, button(say('writeAStory') , carryOn, 'main big'))];
  } else if (kind === 'mac-safari') {
    body = [h('p', {}, say('installWhy2')), h('p', {}, say('installMacSafari')),
      h('div', { class: 'stack' }, button(say('writeInBrowser'), carryOn, 'quiet'))];
  } else {
    const hint = h('p', { hidden: true }, say('installMenuChrome'));
    body = [h('p', {}, say('installWhy2')),
      h('div', { class: 'stack' },
        button(say('installButton'), async () => {
          if (!installPrompt) { hint.hidden = false; return; }
          installPrompt.prompt();
          const choice = await installPrompt.userChoice.catch(() => null);
          installPrompt = null;
          if (choice?.outcome === 'accepted') carryOn();
        }, 'main big'),
        hint,
        button(say('writeInBrowser'), carryOn, 'quiet'))];
  }

  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card' }, h('h1', {}, say('installTitle')), helperLine, body)),
  };
}

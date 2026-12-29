// Screens about the copy in Google Drive: connecting, getting a book back,
// earlier days, and the safety copy with the person who gave the book.

import { say, setHelper } from './words.js';
import { h, button, ask, tell, when, whereLine } from './ui.js';
import { getBook } from './book.js';
import * as cloudy from './cloud.js';
import { prepare } from './google.js';
import { readState } from './keep.js';

const { cloud, store } = cloudy;

// The button that opens Google's window, with a line under it for progress and trouble.
// `finish({ account, books, line })` runs once Google has said yes.
function googleButton(finish, { fresh = false, purpose = 'connect' } = {}) {
  prepare().catch(() => {});
  const line = h('p', { class: 'soft', role: 'status' });
  const other = button(say('connectOtherWay'), () => {
    cloudy.askGoogle({ otherWay: { purpose, fresh } });
  }, 'small quiet');
  other.hidden = true;
  const main = button(say('connectButton'), () => run(() => cloudy.askGoogle()), 'main big');
  main.dataset.ownTap = '1';
  other.dataset.ownTap = '1';
  async function run(getAnswer) {
    main.disabled = true;
    line.textContent = '';
    const offerOther = setTimeout(() => { other.hidden = false; main.disabled = false; }, 8000);
    try {
      const answer = await getAnswer();
      line.textContent = say('looking');
      await finish({ ...answer, line });
    } catch (error) {
      console.error(error);
      line.textContent = error.message === 'other-account' ? say('driveOtherAccount', { account: cloud.account }) : say(error.kind === 'offline' || error.message === 'offline' ? 'connectOffline' : 'connectFailed');
      other.hidden = false;
    } finally { clearTimeout(offerOther); main.disabled = false; }
  }
  const failed = () => { line.textContent = say('connectFailed'); };
  return { element: h('div', { class: 'stack' }, main, line, other), run, failed };
}

const showProgress = (line) => (n, of) => { line.textContent = say('bringing', { n, of }); };
const newest = (books) => [...books].sort((a, b) => (b.data.book.updatedAt || '').localeCompare(a.data.book.updatedAt || ''))[0];

async function afterConnecting(app, { fresh }) {
  const book = await getBook();
  setHelper(book?.helperName || app.gift?.name || '');
  if (book?.helperEmail && !book.helperShare) return app.go('helper', { fresh });
  return app.go(fresh ? 'how' : 'safe', {});
}

// ---------- connect ----------

export async function connectScreen({ fresh = false, back = null }, app) {
  const book = await getBook();

  async function finish({ account, books, line }) {
    let found = books.find((b) => book && b.data.book.id === book.id) || null;
    if (!found && books.length) {
      const candidate = newest(books);
      if (!book || await ask(say('foundTitle'), say('foundOther', { title: candidate.data.book.title }), say('foundJoin'), say('connectLater'))) found = candidate;
      else { line.textContent = ''; return; }
    }
    if (!book && !found) { line.textContent = say('noBookFound'); return; }
    const ok = await cloudy.connect({ account, found, progress: showProgress(line) });
    await tell(say('connectTitle'), say(ok ? 'connectDone' : 'connectPartly'));
    await afterConnecting(app, { fresh: fresh && !(found && book?.id !== found.data.book.id) });
  }

  const google = googleButton(finish, { fresh });
  if (back === 'yes') setTimeout(() => google.run(() => cloudy.lookInDrive()), 0);
  if (back === 'refused') google.failed();
  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card' },
        h('h1', {}, say('connectTitle')),
        h('p', {}, say('connectWhy')),
        h('p', {}, say('connectSees')),
        h('p', { class: 'soft' }, say('connectPassword')),
        google.element,
        h('div', { class: 'stack' }, button(say('connectLater'), () => app.go(book ? (fresh ? 'how' : 'contents') : 'welcome'), 'quiet')))),
  };
}

// On the "Get your book back" screen.
export function bringBackFromDrive(app, back) {
  const google = googleButton(async ({ account, books, line }) => {
    if (!books.length) { line.textContent = say('noBookFound'); return; }
    const book = await getBook();
    const found = books.find((b) => book && b.data.book.id === book.id) || newest(books);
    if (book && found.data.book.id !== book.id && !(await ask(say('foundTitle'), say('foundOther', { title: found.data.book.title }), say('foundJoin'), say('connectLater')))) { line.textContent = ''; return; }
    const ok = await cloudy.connect({ account, found, progress: showProgress(line) });
    const count = await cloudy.writtenCount();
    setHelper((await getBook())?.helperName || '');
    await tell(say('getBackTitle'), ok ? say('bookIsBack', { n: count }) : say('connectPartly'));
    app.go('contents');
  }, { purpose: 'getback' });
  if (back === 'yes') setTimeout(() => google.run(() => cloudy.lookInDrive()), 0);
  if (back === 'refused') google.failed();
  return google.element;
}

// ---------- in Keeping it safe ----------

export async function driveSection(app) {
  if (!cloudy.isSetUp()) return h('section', {}, h('h2', {}, say('driveTitle')), h('p', {}, say('driveSoon')));
  if (!cloud.connected) {
    return h('section', {}, h('h2', {}, say('driveTitle')), h('p', {}, say('onlyHereDrive')),
      h('div', { class: 'stack' }, button(say('connectTitle'), () => app.go('connect'), 'main')));
  }
  await cloudy.refresh(); // never open this page with old numbers
  const state = await readState();
  const line = h('p', {});
  const act = h('div', { class: 'stack' });
  const draw = () => {
    const good = cloud.waiting === 0 && !cloud.trouble && cloud.lastSavedAt;
    const now = cloudy.describe(false);
    line.textContent = good ? say('allInDrive', { when: when(cloud.lastSavedAt) }) : `${cloud.waiting ? `${say('someWaiting')} ` : ''}${now.text}`;
    const next = button(now.label || say('tryNow'), now.action || (() => cloudy.save({ pull: true })));
    next.dataset.ownTap = '1';
    act.replaceChildren(...(good ? [] : [next]));
  };
  draw();
  let shown = false;
  const stop = cloudy.onChange(() => {
    shown = shown || line.isConnected;
    if (shown && !line.isConnected) stop(); else draw();
  });
  return h('section', {}, h('h2', {}, say('driveTitle')),
    h('p', {}, say('connectedAs', { account: cloud.account })), line, act,
    state.rootId ? h('p', {}, h('a', { href: `https://drive.google.com/drive/folders/${state.rootId}`, target: '_blank', rel: 'noopener' }, say('openFolder'))) : null);
}

export async function helperSection(app) {
  const book = await getBook();
  if (!cloud.connected || !book.helperEmail) return null;
  const on = book.helperShare?.answer === 'yes';
  return h('section', {}, h('h2', {}, say('helperTitle')),
    h('p', {}, on ? say('helperOn', { email: book.helperShare.email }) : say('helperOff')),
    h('div', { class: 'stack' }, on
      ? button(say('helperStop'), async () => {
        if (!(await ask(say('helperStopAsk'), say('helperStopExplain'), say('helperStop'), say('helperKeep')))) return;
        try { await cloudy.stopHelper(); app.go('safe', {}, { replace: true }); } catch (error) { console.error(error); await tell(say('helperTitle'), say('helperFailed')); }
      })
      : button(say('helperChange'), () => app.go('helper', {}))));
}

// ---------- the one question about the safety copy ----------

export async function helperScreen({ fresh = false }, app) {
  const book = await getBook();
  const on = () => app.go(fresh ? 'how' : 'safe', {});
  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card' },
        h('h1', {}, say('helperTitle')),
        h('p', {}, say('helperAsk')),
        h('p', {}, h('strong', {}, say('helperEmailLine', { email: book.helperEmail }))),
        h('p', {}, say('helperYesMeans')),
        h('p', {}, say('helperNoMeans')),
        h('div', { class: 'stack' },
          button(say('helperYes'), async () => {
            try { await cloudy.sayYesToHelper(); } catch (error) { console.error(error); await tell(say('helperTitle'), say('helperFailed')); }
            on();
          }, 'big'),
          button(say('helperNo'), async () => { await cloudy.sayNoToHelper(); on(); }, 'big')))),
  };
}

// ---------- earlier days ----------

export async function daysScreen(_params, app) {
  const list = h('ul', { class: 'plain-list' });
  const line = h('p', { class: 'soft', role: 'status' }, say('looking'));
  (async () => {
    try {
      const files = await store.listHistory(await readState());
      line.textContent = files.length ? '' : say('earlierDaysNone');
      list.replaceChildren(...files.map((file) => h('li', { class: 'removed-row' }, h('a', { href: `https://drive.google.com/file/d/${file.id}/view`, target: '_blank', rel: 'noopener' }, file.name.replace(/\.html$/, '')))));
    } catch (error) {
      console.error(error);
      line.textContent = say(error.kind === 'offline' ? 'connectOffline' : 'driveSignIn');
    }
  })();
  return {
    screen: h('main', { class: 'screen' },
      h('header', { class: 'bar' }, button(say('goBack'), () => app.go('safe'))),
      whereLine(say('keepingSafe'), say('earlierDays')),
      h('article', { class: 'paper page' }, h('h1', {}, say('earlierDays')), h('p', {}, say('earlierDaysHelp')), line, list)),
  };
}

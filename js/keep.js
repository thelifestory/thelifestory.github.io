// The rules for keeping a second copy in the writer's own Google Drive.
// This file never talks to Google itself: it is given a `store` (drive.js).
// Nothing here removes words. See docs/PLAN.md sections 6.5 to 6.7.

import { transact, done, getMeta, setMeta, getAll } from './store.js';
import { deviceId, isBigRemoval, saveBook } from './book.js';
import { collect, toHtml } from './bookfile.js';
import { detectDevice } from './words.js';

const HISTORY_EVERY = 10 * 60 * 1000;
const PULL_EVERY = 20 * 1000;
const now = () => new Date().toISOString();

export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// ---------- fingerprints ----------

function ordered(value) {
  if (Array.isArray(value)) return value.map(ordered);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, ordered(value[key])]));
  }
  return value;
}
async function sha(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}
const plain = (text) => String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
const squash = (text) => plain(text).replace(/\s+/g, ' ').trim();

// ---------- the state of the copy ----------

export async function readState() {
  return (await getMeta('drive')) || { files: {}, docs: {} };
}
const writeState = (state) => setMeta('drive', state);

const hasWords = (story) => Boolean(story.everWritten || story.text.trim() || story.title.trim());
const META_FIELDS = ['chapterId', 'questionId', 'questionText', 'order', 'removedAt'];

function storyFile(story, writer) {
  return JSON.stringify({
    kind: 'family-book-story', v: 1, writer, count: story.changeCount,
    id: story.id, chapterId: story.chapterId, questionId: story.questionId, questionText: story.questionText,
    title: story.title, text: story.text, order: story.order, removedAt: story.removedAt || null,
    createdAt: story.createdAt, updatedAt: story.updatedAt, deviceId: story.deviceId,
    otherVersion: story.otherVersion || null,
  });
}
function readStoryFile(text) {
  try {
    const data = JSON.parse(text);
    if (data.kind === 'family-book-story' && typeof data.id === 'string' && typeof data.text === 'string' && typeof data.title === 'string') return data;
  } catch { /* fall through */ }
  return null;
}

async function keepVersion(tx, storyId, words, reason, from = null) {
  if (!words || (!words.title && !words.text)) return;
  const versions = tx.objectStore('versions');
  const all = await done(versions.index('storyId').getAll(storyId));
  if (all.some((v) => v.text === words.text && (v.title || '') === (words.title || ''))) return;
  versions.add({ storyId, title: words.title || '', text: words.text || '', reason, sitting: null, from, deviceId: words.deviceId || null, savedAt: now() });
}

// Bring one story from Drive into this device (docs/PLAN.md 6.6).
// `sent` is the change count Drive last confirmed from here.
// Returns { result, count, settled, shrunk }. "settled" means both sides now agree.
export function applyIncoming(remote, sent, device) {
  return transact(['stories', 'versions'], 'readwrite', async (tx) => {
    const stories = tx.objectStore('stories');
    const local = await done(stories.get(remote.id));
    if (remote.otherVersion) await keepVersion(tx, remote.id, remote.otherVersion, 'other-device');

    if (!local) {
      const story = {
        id: remote.id, chapterId: remote.chapterId || 'more', questionId: remote.questionId || null,
        questionText: remote.questionText || '', title: remote.title, text: remote.text,
        order: Number(remote.order) || 1, createdAt: remote.createdAt || now(), updatedAt: remote.updatedAt || now(),
        deviceId: remote.deviceId || null, removedAt: remote.removedAt || null, everWritten: true,
        changeCount: 1, otherVersion: remote.otherVersion || null,
      };
      stories.put(story);
      return { result: 'added', count: 1, settled: true };
    }

    // Our own earlier write, whose answer never reached us. Nothing new in it.
    if (remote.writer === device && remote.count <= local.changeCount) {
      return { result: 'mine', count: remote.count, settled: false };
    }

    const unsent = local.changeCount !== sent;
    const same = local.text === remote.text && local.title === remote.title;
    const count = local.changeCount + 1;
    const theirs = {
      ...local, title: remote.title, text: remote.text, updatedAt: remote.updatedAt || now(), deviceId: remote.deviceId || null,
      everWritten: true, changeCount: count, otherVersion: remote.otherVersion || null,
    };
    for (const field of META_FIELDS) if (remote[field] !== undefined) theirs[field] = remote[field];

    if (same) {
      if (unsent) return { result: 'same', count: sent, settled: false };
      stories.put(theirs);
      return { result: 'details', count, settled: true };
    }

    await keepVersion(tx, local.id, local, 'before-incoming');
    await keepVersion(tx, local.id, remote, 'other-device');

    if (!unsent) {
      stories.put(theirs);
      return { result: 'adopted', count, settled: true, shrunk: isBigRemoval(local.text, remote.text) };
    }
    if (local.removedAt && !remote.removedAt) { // removing never beats an edit
      stories.put(theirs);
      return { result: 'adopted', count, settled: true };
    }
    if (remote.removedAt && !local.removedAt) {
      stories.put({ ...local, changeCount: count });
      return { result: 'kept-mine', count: sent, settled: false };
    }

    // Changed in both places. Both are kept; the later one is on top, and the
    // other travels with the story so every device can show it.
    const words = (s) => ({ title: s.title, text: s.text, updatedAt: s.updatedAt || '', deviceId: s.deviceId || null });
    const mineOnTop = (local.updatedAt || '') >= (remote.updatedAt || '');
    const top = mineOnTop ? local : remote;
    const other = mineOnTop ? remote : local;
    stories.put({
      ...local, title: top.title, text: top.text, updatedAt: top.updatedAt, deviceId: top.deviceId || null,
      changeCount: count, otherVersion: words(other),
    });
    return { result: 'clash', count: sent, settled: false };
  });
}

// A story edited by hand in Google Docs (docs/PLAN.md 6.7).
function applyDocEdit(storyId, text, sent) {
  return transact(['stories', 'versions'], 'readwrite', async (tx) => {
    const stories = tx.objectStore('stories');
    const story = await done(stories.get(storyId));
    if (!story || squash(story.text) === squash(text)) return 'same';
    await keepVersion(tx, storyId, { title: story.title, text }, 'google-docs');
    if (story.changeCount !== sent) return 'kept-as-version';
    await keepVersion(tx, storyId, story, 'before-incoming');
    stories.put({ ...story, text, updatedAt: now(), changeCount: story.changeCount + 1, removedAt: text.trim() ? null : story.removedAt });
    return 'adopted';
  });
}

// ---------- the book's own details: title, cover, chapters ----------

async function bookDetails() {
  const [book, chapters] = await Promise.all([getMeta('book'), getAll('chapters')]);
  return { kind: 'family-book', v: 1, book, chapters };
}
const detailsPrint = async (details) => sha(JSON.stringify(ordered({ book: details.book, chapters: details.chapters })));

// The later change wins; equal times fall back to a fixed order so devices agree.
function later(a, b) {
  if (!a) return b;
  if (!b) return a;
  const [x, y] = [a.updatedAt || '', b.updatedAt || ''];
  if (x !== y) return x > y ? a : b;
  return JSON.stringify(ordered(a)) >= JSON.stringify(ordered(b)) ? a : b;
}

const same = (a, b) => JSON.stringify(ordered(a ?? null)) === JSON.stringify(ordered(b ?? null));
const max = (a, b) => ((a || '') >= (b || '') ? a : b);

// Title, name, cover, drawing and sharing are each decided on their own time.
export function mergeBook(a, b) {
  const book = { id: b.id, times: {} };
  const drawings = [...(a.earlierDrawings || []), ...(b.earlierDrawings || [])];
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (['id', 'times', 'earlierDrawings'].includes(key)) continue;
    if (key === 'changeCount' || key === 'updatedAt') { book[key] = max(a[key], b[key]); continue; }
    const [x, y] = [a.times?.[key] || '', b.times?.[key] || ''];
    if (max(x, y)) book.times[key] = max(x, y);
    const mine = x !== y ? x > y : JSON.stringify(ordered(a[key] ?? null)) >= JSON.stringify(ordered(b[key] ?? null));
    book[key] = (mine ? a : b)[key] ?? null;
    const other = (mine ? b : a)[key];
    if (key === 'drawing' && other?.strokes?.length && !same(other, book.drawing)) drawings.push({ clearedAt: max(x, y) || max(a.createdAt, b.createdAt), drawing: other });
  }
  const seen = new Map(drawings.map((d) => [JSON.stringify(ordered(d.drawing)), d]));
  if (seen.size) book.earlierDrawings = [...seen.keys()].sort().map((key) => seen.get(key));
  return book;
}

export function mergeDetails(remote, { takeTheirBook = false } = {}) {
  return transact(['meta', 'chapters'], 'readwrite', async (tx) => {
    const meta = tx.objectStore('meta');
    const chapters = tx.objectStore('chapters');
    const mine = await done(meta.get('book'));
    let book = remote.book;
    if (mine && !takeTheirBook) book = mergeBook(mine, remote.book);
    if (mine && takeTheirBook) {
      if (mine.drawing?.strokes?.length) book = { ...book, earlierDrawings: [...(book.earlierDrawings || []), { clearedAt: now(), drawing: mine.drawing }] };
      if (mine.helperEmail && !book.helperEmail) book = { ...book, helperEmail: mine.helperEmail, helperName: book.helperName || mine.helperName, times: { ...book.times, helperEmail: now(), helperName: now() } };
    }
    meta.put(book, 'book');
    for (const chapter of remote.chapters || []) {
      if (chapter && typeof chapter.id === 'string') chapters.put(later(await done(chapters.get(chapter.id)), chapter));
    }
  });
}

// ---------- the keeper ----------

export class Keeper {
  // hooks.openStory(): null, or { id, canSwap: async () => boolean } for the story on screen.
  // hooks.swapped(id): the story on screen was changed underneath; show it again.
  constructor(store, { openStory = () => null, swapped = () => {}, notice = () => {}, progress = () => {}, changed = () => {} } = {}) {
    Object.assign(this, { store, openStory, swapped, notice, progress, changed });
    this.lastPull = 0;
    this.current = null;
    this.again = false;
  }

  // Runs one at a time. A call made during a run makes it run once more.
  sync(options = {}) {
    if (this.current) { this.again = true; return this.current; }
    this.current = (async () => {
      try {
        let rounds = 0;
        do {
          this.again = false;
          await this.once(rounds === 0 ? options : { pull: true });
        } while (this.again && ++rounds < 4);
      } finally { this.current = null; }
    })();
    return this.current;
  }

  async once({ pull = false } = {}) {
    const device = await deviceId();
    let state = await readState();
    const book = await getMeta('book');
    if (!book) return;

    if (!(await this.store.inPlace(state))) {
      const before = state.rootId;
      state = { ...state, ...await this.store.makeFolders(book) };
      await writeState(state);
      pull = true; // what was in the missing folder is noticed below, and made again
      if (before) this.notice({ kind: 'folder-remade' });
      // A new main folder is not shared with anyone. Say so, and never share again without asking.
      if (before && before !== state.rootId && book.helperShare?.answer === 'yes') await saveBook({ helperShare: { answer: 'ended', at: now() } });
    }

    const held = new Set(); // stories left alone this time
    if (pull || Date.now() - this.lastPull > PULL_EVERY) {
      await this.pull(state, device, held);
      this.lastPull = Date.now();
    }
    await this.pushStories(state, device, held);
    await this.pushDetails(state);
    // Trouble with the day's file must not hold up the readable documents.
    let trouble = null;
    try { await this.pushHistory(state); } catch (error) { if (error.kind !== 'trouble') throw error; trouble = error; }
    await this.pushDocs(state, held);
    if (trouble) throw trouble;
    state.lastSavedAt = now();
    await writeState(state);
    this.changed(state);
  }

  // Can this story's words be changed now? Not while someone is typing in it.
  async free(id) {
    const open = this.openStory();
    return !open || open.id !== id || open.canSwap();
  }

  async pull(state, device, held) {
    const remoteDetails = await this.store.getDetails(state);
    if (!remoteDetails) Object.assign(state, { detailsId: null, detailsHead: null, detailsSent: null }); // gone, so make it again
    if (remoteDetails && remoteDetails.head !== state.detailsHead) {
      await mergeDetails(remoteDetails.data);
      Object.assign(state, { detailsId: remoteDetails.id, detailsHead: remoteDetails.head, detailsSent: await detailsPrint(remoteDetails.data) });
      await writeState(state);
    }

    // One file per story. If two were ever made, all devices settle on the same one
    // and the words in the other are brought in like any other change.
    const files = (await this.store.listStories(state)).sort((a, b) => a.id.localeCompare(b.id));
    const chosen = new Map();
    for (const file of files) if (!chosen.has(file.storyId)) chosen.set(file.storyId, file.id);

    // Known files that are gone (deleted, or in the trash) must be made again, not called saved.
    const listed = new Set(files.map((f) => f.id));
    for (const [storyId, known] of Object.entries(state.files)) {
      if (!listed.has(known.id) && !known.making && !(await this.store.headOf(known.id))) delete state.files[storyId];
    }
    await writeState(state);

    let seen = 0;
    for (const file of files) {
      this.progress(++seen, files.length);
      const extra = chosen.get(file.storyId) !== file.id;
      const known = state.files[file.storyId];
      if (extra ? state.extras?.[file.id] === file.head : known?.id === file.id && known.head === file.head) continue;
      const remote = readStoryFile(await this.store.read(file.id));
      if (!remote || remote.id !== file.storyId) continue;
      if (remote.writer !== device && !(await this.free(remote.id))) { held.add(remote.id); continue; }
      const outcome = await applyIncoming(remote, extra ? undefined : known?.sent, device);
      if (extra) state.extras = { ...state.extras, [file.id]: file.head };
      else state.files[remote.id] = { id: file.id, head: file.head, sent: outcome.count };
      await writeState(state);
      if (['adopted', 'clash', 'details'].includes(outcome.result) && this.openStory()?.id === remote.id) this.swapped(remote.id);
      if (outcome.shrunk) this.notice({ kind: 'shrunk', id: remote.id });
    }

    const docs = await this.store.listDocs(state);
    for (const [storyId, known] of Object.entries(state.docs)) {
      if (!docs.some((d) => d.id === known.id) && !(await this.store.modifiedOf(known.id))) delete state.docs[storyId];
    }
    const looked = new Set();
    for (const doc of docs) {
      if (looked.has(doc.storyId)) continue;
      looked.add(doc.storyId);
      const known = state.docs[doc.storyId] || {};
      if (known.modified === doc.modified) continue;
      let edited = false;
      if (doc.print) {
        const text = plain(await this.store.readDoc(doc.id));
        const print = await sha(squash(text));
        const ours = print === doc.print || print === doc.back;
        if (!ours && !doc.checked) {
          // Our own upload that was interrupted before it could be checked. Never treat it as
          // someone's edit; keep the words as an earlier version in case it was one.
          await transact(['versions'], 'readwrite', (tx) => keepVersion(tx, doc.storyId, { title: '', text: text.replace(/\n+$/, '') }, 'google-docs'));
        } else if (!ours) {
          if (!(await this.free(doc.storyId))) { held.add(doc.storyId); continue; }
          const outcome = await applyDocEdit(doc.storyId, text.replace(/\n+$/, ''), state.files[doc.storyId]?.sent);
          edited = true;
          if (outcome !== 'same') {
            this.notice({ kind: 'docs-edit', id: doc.storyId, adopted: outcome === 'adopted' });
            if (outcome === 'adopted' && this.openStory()?.id === doc.storyId) this.swapped(doc.storyId);
          }
        }
      }
      // sent: null makes the document be written again; a hand-edited one is copied aside first.
      state.docs[doc.storyId] = { id: doc.id, modified: doc.modified, name: doc.name, print: edited ? '' : doc.print, sent: edited || !doc.print ? null : (known.sent ?? null), edited: edited || known.edited || false };
      await writeState(state);
    }
  }

  async pushStories(state, device, held) {
    for (const { id } of await getAll('stories')) {
      if (held.has(id)) continue;
      const story = await transact(['stories'], 'readonly', (tx) => done(tx.objectStore('stories').get(id)));
      if (!story || !hasWords(story)) continue;
      const known = state.files[id];
      if (known && known.sent === story.changeCount) continue;
      const head = known?.id ? await this.store.headOf(known.id) : null;
      if (head && head !== known.head) { this.again = true; held.add(id); continue; } // changed elsewhere: look first
      let saved;
      if (head) saved = await this.store.updateStory(known.id, storyFile(story, device));
      else {
        // The id is written down first. If the answer is lost, the next try finds the same file.
        const fileId = known?.making ? known.id : await this.store.newId();
        state.files[id] = { id: fileId, making: true };
        await writeState(state);
        try { saved = await this.store.createStory(state, id, storyFile(story, device), fileId); } catch (error) {
          if (/^trouble 409/.test(error.message)) { delete state.files[id]; await writeState(state); } // that id is used up: take a new one next time
          throw error;
        }
      }
      state.files[id] = { id: saved.id, head: saved.head, sent: story.changeCount };
      await writeState(state);
      this.changed(state);
    }
  }

  async pushDetails(state) {
    const details = await bookDetails();
    const print = await detailsPrint(details);
    if (print === state.detailsSent && state.detailsId) return;
    const existing = await this.store.getDetails(state);
    if (existing && existing.head !== state.detailsHead) { this.again = true; return; }
    const saved = await this.store.putDetails(state, existing?.id, JSON.stringify(details));
    Object.assign(state, { detailsId: saved.id, detailsHead: saved.head, detailsSent: print });
    await writeState(state);
  }

  // One readable whole-book file per device per day. Only today's own file is ever refreshed.
  async pushHistory(state) {
    const data = await collect({ versions: false });
    data.stories = data.stories.filter(hasWords);
    if (!data.stories.length) return;
    const print = await sha(JSON.stringify(ordered([data.book, data.chapters, data.stories])));
    const last = state.history;
    const today = localDay();
    if (last?.print === print) return;
    if (last?.day === today && Date.now() - last.at < HISTORY_EVERY) return;
    const existing = last?.day === today && await this.store.alive(last.id) ? last.id : null;
    const id = await this.store.putHistory(state, existing, `Book ${today} (${detectDevice()}).html`, toHtml(data));
    state.history = { day: today, id, print, at: Date.now() };
    await writeState(state);
  }

  // One ordinary Google document per story, for people to open and read.
  async pushDocs(state, held) {
    const chapters = new Map((await getAll('chapters')).map((c) => [c.id, c.title]));
    for (const story of await getAll('stories')) {
      const known = state.docs[story.id];
      if (held.has(story.id) || !hasWords(story) || known?.sent === story.changeCount) continue;
      const words = story.title.trim() || story.questionText || story.text.trim().split('\n')[0].slice(0, 60) || 'Untitled story';
      const name = `${story.removedAt ? '(removed) ' : ''}${chapters.get(story.chapterId) || 'More stories'} - ${words}`;
      // Another device already wrote exactly this document.
      if (known?.print && known.name === name && known.print === await sha(squash(story.text))) {
        known.sent = story.changeCount;
        await writeState(state);
        continue;
      }
      const modified = known ? await this.store.modifiedOf(known.id) : null;
      if (modified && modified !== known.modified) { this.again = true; continue; } // edited just now: look first
      if (modified && known.edited) await this.store.copyAside(state, known.id, `${name} (edited in Google Docs ${localDay()})`);
      const print = await sha(squash(story.text));
      let id = modified ? known.id : null;
      if (!id) { // look again before making one, in case an earlier try did arrive
        const there = (await this.store.listDocs(state)).find((d) => d.storyId === story.id);
        if (there && there.id !== known?.id) { this.again = true; continue; }
        id = await this.store.createDoc(state, story.id, name, story.text, print);
      } else await this.store.updateDoc(id, name, story.text, print);
      // Also remember the words as Google gives them back, so its own small changes are not mistaken for a person's.
      const back = await sha(squash(await this.store.readDoc(id)));
      state.docs[story.id] = { id, modified: await this.store.markDoc(id, back), name, print, sent: story.changeCount, edited: false };
      await writeState(state);
    }
  }
}

// How much is not yet confirmed by Drive: stories, plus one if the title, cover or chapters changed.
export async function waitingCount() {
  const [state, stories] = await Promise.all([readState(), getAll('stories')]);
  const details = await detailsPrint(await bookDetails());
  return stories.filter((s) => hasWords(s) && state.files[s.id]?.sent !== s.changeCount).length + (details === state.detailsSent ? 0 : 1);
}

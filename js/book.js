// The rules of the book: stories, chapters, versions, removing, putting back.
// Nothing in this file ever deletes a version or a story that has had words in it.
// See docs/PLAN.md sections 5.3 and 6.2 to 6.4.

import { transact, done, getMeta, setMeta, getAll } from './store.js';
import { CHAPTERS } from './questions.js';

export const APP_VERSION = '0.4.2';

export function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

const now = () => new Date().toISOString();

// ---------- pure helpers (tested directly) ----------

// True when going from `before` to `after` removes a lot at once.
export function isBigRemoval(before, after) {
  const lost = before.length - after.length;
  if (lost > 200) return true;
  return lost >= 80 && lost > before.length / 3;
}

// How much of `before` is gone from `after`, ignoring what they share at the start and end.
// Catches a whole story replaced by a different one of the same length.
export function replacesALot(before, after) {
  const shortest = Math.min(before.length, after.length);
  let start = 0;
  while (start < shortest && before[start] === after[start]) start += 1;
  let end = 0;
  while (end < shortest - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end += 1;
  const gone = before.length - start - end;
  return gone > 200 || (gone >= 80 && gone > before.length / 3);
}

export function countWords(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  // Scripts written without spaces: fall back to characters.
  const chars = Array.from(text.replace(/\s/g, '')).length;
  if (words.length && chars / words.length > 12) return Math.round(chars / 6);
  return words.length;
}

export function pagesFor(words) {
  return Math.max(words > 0 ? 1 : 0, Math.round(words / 250));
}

export function storyLabel(story) {
  const title = (story.title || '').trim();
  if (title) return title;
  if (story.questionText) return story.questionText;
  const first = (story.text || '').trim().split('\n')[0];
  if (first) return first.length > 60 ? first.slice(0, 57) + '...' : first;
  return 'Untitled story';
}

// ---------- the device ----------

export async function deviceId() {
  let id = await getMeta('deviceId');
  if (!id) { id = newId(); await setMeta('deviceId', id); }
  return id;
}

// ---------- the book ----------

export function getBook() {
  return getMeta('book');
}

export async function createBook({ title, author, cover, coverDesign, gift }) {
  const book = {
    id: newId(),
    title: (title || '').trim() || 'My Story',
    author: (author || '').trim(),
    cover: cover || 'forest',
    coverDesign: coverDesign || 'plain',
    drawing: null,
    dedication: gift?.note || '',
    helperName: gift?.name || '',
    helperEmail: gift?.email || '',
    createdAt: now(),
    updatedAt: now(),
    changeCount: 1,
  };
  await transact(['meta', 'chapters'], 'readwrite', async (tx) => {
    tx.objectStore('meta').put(book, 'book');
    const chapters = tx.objectStore('chapters');
    const existing = await done(chapters.count());
    if (existing === 0) {
      CHAPTERS.forEach((chapter, index) => {
        chapters.put({ id: chapter.id, title: chapter.title, order: index + 1, cameWithBook: true, removedAt: null });
      });
    }
  });
  return book;
}

export async function saveBook(changes) {
  return transact(['meta'], 'readwrite', async (tx) => {
    const store = tx.objectStore('meta');
    const book = await done(store.get('book'));
    // Each detail remembers when it changed, so a new title here and a new colour on another device both survive.
    const times = { ...(book.times || {}) };
    for (const key of Object.keys(changes)) if (JSON.stringify(changes[key]) !== JSON.stringify(book[key])) times[key] = now();
    const next = { ...book, ...changes, times, updatedAt: now(), changeCount: (book.changeCount || 0) + 1 };
    store.put(next, 'book');
    return next;
  });
}

// ---------- chapters ----------

export async function listChapters() {
  const all = await getAll('chapters');
  return all.filter((c) => !c.removedAt).sort((a, b) => a.order - b.order);
}

export async function addChapter(title) {
  const all = await getAll('chapters');
  const more = all.find((c) => c.id === 'more');
  const others = all.filter((c) => c.id !== 'more');
  const order = Math.max(0, ...others.map((c) => c.order)) + 1;
  const chapter = { id: newId(), title: title.trim(), order, cameWithBook: false, removedAt: null, updatedAt: now() };
  await transact(['chapters'], 'readwrite', (tx) => {
    const store = tx.objectStore('chapters');
    store.put(chapter);
    // "More stories" always stays last.
    if (more && more.order <= order) store.put({ ...more, order: order + 1, updatedAt: now() });
  });
  return chapter;
}

export function renameChapter(id, title) {
  return transact(['chapters'], 'readwrite', async (tx) => {
    const store = tx.objectStore('chapters');
    const chapter = await done(store.get(id));
    if (chapter && title.trim()) store.put({ ...chapter, title: title.trim(), updatedAt: now() });
  });
}

export async function moveChapter(id, direction) {
  const list = await listChapters();
  const index = list.findIndex((c) => c.id === id);
  const other = list[index + direction];
  if (index < 0 || !other) return;
  await transact(['chapters'], 'readwrite', (tx) => {
    const store = tx.objectStore('chapters');
    store.put({ ...list[index], order: other.order, updatedAt: now() });
    store.put({ ...other, order: list[index].order, updatedAt: now() });
  });
}

// Only a chapter they added themselves, and only once it holds no stories at all.
export async function removeChapter(id) {
  const stories = await getAll('stories');
  if (stories.some((s) => s.chapterId === id)) return false;
  return transact(['chapters'], 'readwrite', async (tx) => {
    const store = tx.objectStore('chapters');
    const chapter = await done(store.get(id));
    if (!chapter || chapter.cameWithBook) return false;
    store.put({ ...chapter, removedAt: now(), updatedAt: now() });
    return true;
  });
}

// ---------- stories ----------

export async function listStories({ removed = false } = {}) {
  const [stories, chapters] = await Promise.all([getAll('stories'), getAll('chapters')]);
  const chapterOrder = new Map(chapters.map((c) => [c.id, c.order]));
  return stories
    .filter((s) => (removed ? s.removedAt : !s.removedAt))
    .sort((a, b) =>
      (chapterOrder.get(a.chapterId) ?? 1e9) - (chapterOrder.get(b.chapterId) ?? 1e9) ||
      a.order - b.order || a.createdAt.localeCompare(b.createdAt));
}

export function getStory(id) {
  return transact(['stories'], 'readonly', (tx) => done(tx.objectStore('stories').get(id)));
}

export async function newStory({ chapterId, questionId = null, questionText = '' }) {
  const device = await deviceId();
  return transact(['stories'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const siblings = await done(store.index('chapterId').getAll(chapterId));
    const story = {
      id: newId(), chapterId, questionId, questionText,
      title: '', text: '',
      order: Math.max(0, ...siblings.map((s) => s.order)) + 1,
      createdAt: now(), updatedAt: now(), deviceId: device,
      removedAt: null, everWritten: false, changeCount: 0,
    };
    store.put(story);
    return story;
  });
}

async function newestVersion(tx, storyId) {
  const cursor = await done(tx.objectStore('versions').index('storyId').openCursor(IDBKeyRange.only(storyId), 'prev'));
  return cursor ? cursor.value : null;
}

// Keep a copy of a story's words. Identical copies are never stored twice.
// A "timed" copy replaces the previous timed copy from the same sitting.
async function keepVersion(tx, { storyId, title, text, reason, sitting = null, from = null, deviceId: device = null }) {
  if (!title && !text) return null;
  const store = tx.objectStore('versions');
  const newest = await newestVersion(tx, storyId);
  if (newest && newest.text === text && newest.title === title) return newest.n;
  const version = { storyId, title, text, reason, sitting, from, deviceId: device, savedAt: now() };
  if (reason === 'timed' && newest && newest.reason === 'timed' && newest.sitting === sitting && sitting && !replacesALot(newest.text, text)) {
    version.n = newest.n;
  }
  return done(store.put(version));
}

export function addVersion(details) {
  return transact(['versions'], 'readwrite', (tx) => keepVersion(tx, details));
}

// Save a story's words. `seenCount` is the change count this window last saw;
// if storage holds a different one, another window wrote in between and this
// write is refused, with the refused words kept as a version.
// `keep` is an optional earlier, fuller text to store as a version first.
export async function writeStory(id, { title, text }, seenCount, { keep = null, sitting = null } = {}) {
  const device = await deviceId();
  return transact(['stories', 'versions'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const story = await done(store.get(id));
    if (!story) throw new Error('That story is not on this device.');
    if (story.changeCount !== seenCount) {
      await keepVersion(tx, { storyId: id, title, text, reason: 'other-window', deviceId: device });
      return { ok: false, story };
    }
    if (story.title === title && story.text === text) return { ok: true, story, keptVersion: null };
    let keptVersion = null;
    if (keep && (keep.text !== text)) {
      keptVersion = await keepVersion(tx, { storyId: id, title: keep.title, text: keep.text, reason: 'before-removal', sitting, deviceId: device });
    }
    if (replacesALot(story.text, text)) {
      const n = await keepVersion(tx, { storyId: id, title: story.title, text: story.text, reason: 'before-removal', sitting, deviceId: device });
      keptVersion = keptVersion || n;
    }
    const next = {
      ...story, title, text,
      updatedAt: now(), deviceId: device,
      everWritten: story.everWritten || Boolean(title.trim() || text.trim()),
      changeCount: story.changeCount + 1,
    };
    store.put(next);
    return { ok: true, story: next, keptVersion };
  });
}

export async function versionsOf(storyId) {
  const all = await transact(['versions'], 'readonly', (tx) =>
    done(tx.objectStore('versions').index('storyId').getAll(storyId)));
  return all.sort((a, b) => b.n - a.n);
}

// Bringing an old version back adds it as the newest. The words it replaces are kept first.
export async function restoreVersion(storyId, n) {
  const device = await deviceId();
  return transact(['stories', 'versions'], 'readwrite', async (tx) => {
    const stories = tx.objectStore('stories');
    const story = await done(stories.get(storyId));
    const version = await done(tx.objectStore('versions').get(n));
    if (!story || !version || version.storyId !== storyId) throw new Error('That version could not be found.');
    await keepVersion(tx, { storyId, title: story.title, text: story.text, reason: 'before-restore', deviceId: device });
    const next = { ...story, title: version.title, text: version.text, updatedAt: now(), deviceId: device, everWritten: true, changeCount: story.changeCount + 1 };
    stories.put(next);
    await done(tx.objectStore('versions').add({ storyId, title: version.title, text: version.text, reason: 'restored', sitting: null, from: null, deviceId: device, savedAt: now() }));
    return next;
  });
}

// A story changed on two devices: choose which one stays on top. The other stays in Earlier versions.
export async function settleClash(id, useOther) {
  const device = await deviceId();
  return transact(['stories', 'versions'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const story = await done(store.get(id));
    if (!story?.otherVersion) return story;
    const other = story.otherVersion;
    await keepVersion(tx, { storyId: id, title: story.title, text: story.text, reason: 'before-incoming', deviceId: story.deviceId });
    await keepVersion(tx, { storyId: id, title: other.title, text: other.text, reason: 'other-device', deviceId: other.deviceId });
    const next = { ...story, ...(useOther ? { title: other.title, text: other.text } : {}), otherVersion: null, updatedAt: now(), deviceId: device, changeCount: story.changeCount + 1 };
    store.put(next);
    return next;
  });
}

// Leaving a story. One that never had a word is dropped; one that had words and
// is now empty goes to Removed stories with its versions.
export async function leaveStory(id, sitting) {
  const device = await deviceId();
  return transact(['stories', 'versions'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const story = await done(store.get(id));
    if (!story) return 'gone';
    const empty = !story.title.trim() && !story.text.trim();
    if (empty && !story.everWritten) { store.delete(id); return 'dropped'; }
    if (empty) {
      store.put({ ...story, removedAt: now(), changeCount: story.changeCount + 1 });
      return 'removed-empty';
    }
    await keepVersion(tx, { storyId: id, title: story.title, text: story.text, reason: 'left', sitting, deviceId: device });
    return 'kept';
  });
}

export function removeStory(id) {
  return transact(['stories', 'versions'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const story = await done(store.get(id));
    if (!story) return;
    await keepVersion(tx, { storyId: id, title: story.title, text: story.text, reason: 'removed' });
    store.put({ ...story, removedAt: now(), changeCount: story.changeCount + 1 });
  });
}

export function putBackStory(id) {
  return transact(['stories', 'versions', 'chapters'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const story = await done(store.get(id));
    if (!story) return null;
    let { title, text, chapterId } = story;
    // A story that was removed because it had been emptied comes back with its last words.
    if (!title.trim() && !text.trim()) {
      const all = await done(tx.objectStore('versions').index('storyId').getAll(id));
      const last = all.sort((a, b) => b.n - a.n).find((v) => v.text.trim() || v.title.trim());
      if (last) { title = last.title; text = last.text; }
    }
    const chapter = await done(tx.objectStore('chapters').get(chapterId));
    if (!chapter || chapter.removedAt) chapterId = 'more';
    const next = { ...story, title, text, chapterId, removedAt: null, changeCount: story.changeCount + 1 };
    store.put(next);
    return next;
  });
}

export async function moveStory(id, direction) {
  const all = await listStories();
  const story = all.find((s) => s.id === id);
  if (!story) return;
  const siblings = all.filter((s) => s.chapterId === story.chapterId);
  const index = siblings.findIndex((s) => s.id === id);
  const other = siblings[index + direction];
  if (!other) return;
  await transact(['stories'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const a = await done(store.get(story.id));
    const b = await done(store.get(other.id));
    store.put({ ...a, order: b.order, changeCount: a.changeCount + 1 });
    store.put({ ...b, order: a.order, changeCount: b.changeCount + 1 });
  });
}

export function moveStoryToChapter(id, chapterId) {
  return transact(['stories'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const story = await done(store.get(id));
    const siblings = await done(store.index('chapterId').getAll(chapterId));
    if (!story || story.chapterId === chapterId) return;
    store.put({ ...story, chapterId, order: Math.max(0, ...siblings.map((s) => s.order)) + 1, changeCount: story.changeCount + 1 });
  });
}

export function setQuestion(id, questionId, questionText, chapterId) {
  return transact(['stories'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const story = await done(store.get(id));
    if (story) store.put({ ...story, questionId, questionText, chapterId: chapterId || story.chapterId, changeCount: story.changeCount + 1 });
  });
}

export async function progress() {
  const stories = (await listStories()).filter((s) => s.text.trim());
  const words = stories.reduce((sum, s) => sum + countWords(s.text), 0);
  return { stories: stories.length, pages: pagesFor(words) };
}

// ---------- the emergency slot (docs/PLAN.md 6.2) ----------

const DRAFT_KEY = 'fb-draft';

export function writeDraft(draft) {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* the slot is a spare; IndexedDB is the real save */ }
}

export function clearDraft(id, count) {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    if (draft && draft.id === id && draft.count <= count) localStorage.removeItem(DRAFT_KEY);
  } catch { /* nothing to clear */ }
}

// On start-up: words that reached the slot but not IndexedDB are never thrown away.
export async function recoverDraft() {
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch { draft = null; }
  if (!draft || !draft.id) return null;
  const device = await deviceId();
  const outcome = await transact(['stories', 'versions'], 'readwrite', async (tx) => {
    const store = tx.objectStore('stories');
    const story = await done(store.get(draft.id));
    if (!story) {
      if (!String(draft.text || '').trim() && !String(draft.title || '').trim()) return 'no-story';
      // The story record is missing but its words are in the slot: make it again.
      store.put({
        id: draft.id, chapterId: draft.chapterId || 'more', questionId: null, questionText: '',
        title: draft.title || '', text: draft.text || '', order: Date.now(),
        createdAt: now(), updatedAt: now(), deviceId: device,
        removedAt: null, everWritten: true, changeCount: draft.count || 1,
      });
      return 'recovered';
    }
    if (story.text === draft.text && story.title === draft.title) return 'same';
    if (draft.count > story.changeCount) {
      await keepVersion(tx, { storyId: story.id, title: story.title, text: story.text, reason: 'before-recovery', deviceId: device });
      store.put({ ...story, title: draft.title, text: draft.text, updatedAt: now(), everWritten: true, removedAt: null, changeCount: draft.count });
      return 'recovered';
    }
    await keepVersion(tx, { storyId: story.id, title: draft.title, text: draft.text, reason: 'recovered-spare', deviceId: device });
    return 'kept-as-version';
  });
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* fine */ }
  return outcome;
}

// The "whole book" file: one ordinary web page that anyone can open and read,
// which also carries the complete data so this app can load it back.
// See docs/PLAN.md section 6.4. Reading a file back never runs anything from it.

import { transact, done, getAll, getMeta } from './store.js';
import { APP_VERSION, deviceId } from './book.js';

export const FORMAT = 'family-book';
export const FORMAT_VERSION = 1;

const COVERS = { forest: '#2F4A3C', wine: '#6B2737', midnight: '#23314F', charcoal: '#33312E' };

export async function collect({ versions = true } = {}) {
  const [book, chapters, stories] = await Promise.all([getMeta('book'), getAll('chapters'), getAll('stories')]);
  const data = {
    format: FORMAT, formatVersion: FORMAT_VERSION,
    madeAt: new Date().toISOString(), appVersion: APP_VERSION,
    book, chapters, stories,
  };
  if (versions) data.versions = await getAll('versions');
  return data;
}

const escapeHtml = (text) => String(text ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function paragraphs(text) {
  return text.split('\n').map((line) => (line.trim() ? `<p dir="auto">${escapeHtml(line)}</p>` : '<p class="gap">&nbsp;</p>')).join('\n');
}

export function drawingSvg(drawing, colour = '#E8D9A8') {
  if (!drawing || !drawing.strokes || !drawing.strokes.length) return '';
  const paths = drawing.strokes.map((stroke) => {
    const d = stroke.points.map((p, i) => `${i ? 'L' : 'M'}${Number(p[0]) || 0} ${Number(p[1]) || 0}`).join(' ');
    const single = stroke.points.length === 1 ? ` l0.01 0` : '';
    return `<path d="${d}${single}" stroke-width="${Number(stroke.width) || 4}"/>`;
  }).join('');
  return `<svg viewBox="0 0 ${Number(drawing.width) || 300} ${Number(drawing.height) || 400}" fill="none" stroke="${colour}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

export function toHtml(data) {
  const book = data.book || {};
  const chapters = [...(data.chapters || [])].filter((c) => !c.removedAt).sort((a, b) => a.order - b.order);
  const live = (data.stories || []).filter((s) => !s.removedAt && (s.text.trim() || s.title.trim()));
  const removed = (data.stories || []).filter((s) => s.removedAt && (s.text.trim() || s.title.trim()));
  const body = [];
  for (const chapter of chapters) {
    const inChapter = live.filter((s) => s.chapterId === chapter.id).sort((a, b) => a.order - b.order);
    if (!inChapter.length) continue;
    body.push(`<section><h2 dir="auto">${escapeHtml(chapter.title)}</h2>`);
    for (const story of inChapter) {
      body.push('<article>');
      if (story.title.trim()) body.push(`<h3 dir="auto">${escapeHtml(story.title)}</h3>`);
      if (story.questionText) body.push(`<p class="question" dir="auto">${escapeHtml(story.questionText)}</p>`);
      body.push(paragraphs(story.text), '</article>');
    }
    body.push('</section>');
  }
  if (removed.length) {
    body.push('<section class="removed"><h2>Removed stories</h2><p class="note">These were taken out of the book but never thrown away.</p>');
    for (const story of removed) {
      body.push(`<article><h3 dir="auto">${escapeHtml(story.title || story.questionText || 'Untitled story')}</h3>${paragraphs(story.text)}</article>`);
    }
    body.push('</section>');
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const made = new Date(data.madeAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const cover = COVERS[book.cover] || COVERS.forest;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(book.title || 'My Story')}</title>
<style>
body{margin:0;background:#F6F0E2;color:#26211B;font:1.15rem/1.65 "Literata","Iowan Old Style","Palatino Linotype",Georgia,serif}
main{max-width:34em;margin:0 auto;padding:1.5em}
header{background:${cover};color:#E8D9A8;text-align:center;padding:4em 1.5em}
header h1{font-size:2.2em;margin:0 0 .3em;font-weight:500}
header svg{max-width:16em;display:block;margin:0 auto 1em}
h2{font-size:1.5em;margin:3em 0 1em;text-align:center;font-weight:500}
h3{font-size:1.2em;margin:2.5em 0 .3em}
p{margin:0 0 .9em}.gap{margin:0;line-height:1}
.question,.dedication{font-style:italic;color:#5E5446}
.dedication{text-align:center;margin:3em 0}
.note,footer{color:#5E5446;font-size:.85em}
.removed{border-top:1px solid #D9CFBA;margin-top:4em}
footer{border-top:1px solid #D9CFBA;margin-top:4em;padding-top:1em}
@media print{body{background:#fff}header{color:#000;background:none}}
</style>
</head>
<body>
<header>${drawingSvg(book.drawing)}<h1 dir="auto">${escapeHtml(book.title || 'My Story')}</h1>${book.author ? `<div dir="auto">${escapeHtml(book.author)}</div>` : ''}</header>
<main>
${book.dedication ? `<p class="dedication" dir="auto">${escapeHtml(book.dedication)}${book.helperName ? `<br>${escapeHtml(book.helperName)}` : ''}</p>` : ''}
${body.join('\n')}
<footer>This is a complete copy of this book, saved on ${escapeHtml(made)}. It can be read here in any web browser. The Family Book app can also load it back in: open the app, choose Share or print, then Bring a book back from a file.</footer>
</main>
<script type="application/json" id="family-book-data">${json}</script>
</body>
</html>
`;
}

// Read a whole-book file. Throws Error('not-a-book') or Error('damaged').
export function fromHtml(text) {
  const match = /<script type="application\/json" id="family-book-data">([\s\S]*?)<\/script>/.exec(String(text));
  if (!match) throw new Error('not-a-book');
  let data;
  try { data = JSON.parse(match[1]); } catch { throw new Error('damaged'); }
  if (!data || data.format !== FORMAT) throw new Error('not-a-book');
  if (typeof data.formatVersion !== 'number' || data.formatVersion > FORMAT_VERSION) throw new Error('damaged');
  if (!data.book || !Array.isArray(data.chapters) || !Array.isArray(data.stories)) throw new Error('damaged');
  for (const story of data.stories) {
    if (!story || typeof story.id !== 'string' || typeof story.text !== 'string' || typeof story.title !== 'string') throw new Error('damaged');
  }
  for (const chapter of data.chapters) {
    if (!chapter || typeof chapter.id !== 'string' || typeof chapter.title !== 'string') throw new Error('damaged');
  }
  if (data.versions && !Array.isArray(data.versions)) throw new Error('damaged');
  return data;
}

// Bring a book in from a file. Nothing already on the device is ever replaced:
// a story the device already has keeps its words, and different incoming words
// are kept as a version of it.
export async function bringIn(data) {
  const device = await deviceId();
  return transact(['meta', 'chapters', 'stories', 'versions'], 'readwrite', async (tx) => {
    const meta = tx.objectStore('meta');
    const chapters = tx.objectStore('chapters');
    const stories = tx.objectStore('stories');
    const versions = tx.objectStore('versions');
    const result = { added: 0, keptAsVersions: 0, same: 0, newBook: false };
    const haveBook = await done(meta.get('book'));
    if (!haveBook) { meta.put(data.book, 'book'); result.newBook = true; }

    const maxOrder = (await done(chapters.getAll())).reduce((m, c) => Math.max(m, c.order), 0);
    let extra = 0;
    for (const chapter of data.chapters) {
      const mine = await done(chapters.get(chapter.id));
      if (!mine) {
        chapters.put({
          id: chapter.id, title: chapter.title,
          order: result.newBook && typeof chapter.order === 'number' ? chapter.order : maxOrder + (++extra),
          cameWithBook: Boolean(chapter.cameWithBook), removedAt: chapter.removedAt || null,
        });
      }
    }

    const addedIds = new Set();
    for (const story of data.stories) {
      const mine = await done(stories.get(story.id));
      if (!mine) {
        stories.put({
          id: story.id, chapterId: story.chapterId || 'more',
          questionId: story.questionId || null, questionText: story.questionText || '',
          title: story.title, text: story.text,
          order: typeof story.order === 'number' ? story.order : Date.now(),
          createdAt: story.createdAt || new Date().toISOString(),
          updatedAt: story.updatedAt || new Date().toISOString(),
          deviceId: story.deviceId || null, removedAt: story.removedAt || null,
          everWritten: true, changeCount: story.changeCount || 1,
        });
        addedIds.add(story.id);
        result.added += 1;
      } else if (mine.text !== story.text || mine.title !== story.title) {
        const all = await done(versions.index('storyId').getAll(story.id));
        if (!all.some((v) => v.text === story.text && v.title === story.title) && (story.text || story.title)) {
          versions.add({ storyId: story.id, title: story.title, text: story.text, reason: 'from-file', sitting: null, from: data.madeAt || null, deviceId: device, savedAt: new Date().toISOString() });
        }
        result.keptAsVersions += 1;
      } else {
        result.same += 1;
      }
    }

    for (const version of data.versions || []) {
      if (!version || typeof version.storyId !== 'string' || typeof version.text !== 'string') continue;
      if (!addedIds.has(version.storyId)) {
        // For stories already here, older versions from the file are still kept if new to us.
        const all = await done(versions.index('storyId').getAll(version.storyId));
        if (all.some((v) => v.text === version.text && (v.title || '') === (version.title || ''))) continue;
      }
      versions.add({
        storyId: version.storyId, title: version.title || '', text: version.text,
        reason: version.reason || 'from-file', sitting: null, from: version.from || null,
        deviceId: version.deviceId || null, savedAt: version.savedAt || new Date().toISOString(),
      });
    }
    return result;
  });
}

export function fileName(book, date = new Date()) {
  const clean = (part) => String(part || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return [clean(book?.title) || 'My Story', clean(book?.author), day].filter(Boolean).join(' - ') + '.html';
}

// Hand the file to the person: the share sheet where it can take a file, a download otherwise.
export async function saveCopy({ override = null } = {}) {
  const data = await collect({ versions: true });
  if (override) {
    // Words on screen that storage has not accepted yet still go into the copy.
    const story = data.stories.find((s) => s.id === override.id);
    if (story) { story.title = override.title; story.text = override.text; }
  }
  const html = toHtml(data);
  const name = fileName(data.book);
  const file = new File([html], name, { type: 'text/html' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return 'shared';
    } catch (error) {
      if (error && error.name === 'AbortError') return 'cancelled';
      // Fall through to a plain download.
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'downloaded';
}

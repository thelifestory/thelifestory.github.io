// The "whole book" file: one ordinary web page that anyone can open and read,
// which also carries the complete data so this app can load it back.
// See docs/PLAN.md section 6.4. Reading a file back never runs anything from it.

import { transact, done, getAll, getMeta } from './store.js';
import { APP_VERSION, deviceId } from './book.js';
import { paragraphsOf } from './pages.js';
import { DRAW_W, DRAW_H, coverOf, inkOnCover, strokeShape, strokeWidth, designShapes, titleAtTop } from './cover.js';

export const FORMAT = 'family-book';
export const FORMAT_VERSION = 1;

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
  return paragraphsOf(text).map((p) => `<p${p.pause ? ' class="pause"' : ''} dir="auto">${escapeHtml(p.text)}</p>`).join('\n');
}

// The cover as a picture: its design, then the drawing on top. Every value that
// comes from the book is a number or picks from a fixed list, so nothing in a
// book file can put its own markup on this page.
export function coverSvg(book) {
  const design = designShapes(book).map(({ d, width, transform }) =>
    `<path d="${d}"${transform ? ` transform="${transform}"` : ''} ${width ? `stroke-width="${width}"` : 'fill="currentColor" stroke="none"'}/>`);
  const drawn = (book.drawing?.strokes || []).map((stroke) =>
    `<path d="${strokeShape(stroke)}" stroke="${inkOnCover(stroke.ink, book.cover)}" stroke-width="${strokeWidth(stroke)}"/>`);
  if (!design.length && !drawn.length) return '';
  return `<svg viewBox="0 0 ${DRAW_W} ${DRAW_H}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${design.join('')}${drawn.join('')}</svg>`;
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
  const cover = coverOf(book.cover);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(book.title || 'My Story')}</title>
<style>
body{margin:0;background:#F6F0E2;color:#26211B;font:1.15rem/1.65 "Literata","Iowan Old Style","Palatino Linotype",Georgia,serif}
main{max-width:34em;margin:0 auto;padding:1.5em}
header{position:relative;box-sizing:border-box;width:min(20em,86vw);aspect-ratio:3/4;margin:2.5em auto 1em;border-radius:3px 8px 8px 3px;background:${cover.cloth};color:${cover.title};display:grid;place-items:center;text-align:center;box-shadow:inset 12px 0 0 rgba(0,0,0,.14),0 8px 22px rgba(0,0,0,.3)}
header h1{font-size:1.7em;line-height:1.2;margin:0 0 .4em;font-weight:500;overflow-wrap:anywhere}
header .words{position:relative;padding:1em 2em 1em 2.6em}
header.drawn .words{align-self:end;padding-bottom:2.6em}header.drawn.top .words{align-self:start;padding-top:1.6em}header.drawn h1{font-size:1.3em}
header svg{position:absolute;inset:0;width:100%;height:100%}
h2{font-size:1.5em;margin:3em 0 1em;text-align:center;font-weight:500}
h3{font-size:1.2em;margin:2.5em 0 .3em}
p{margin:0 0 .9em}.pause{margin-top:2em}
.question,.dedication{font-style:italic;color:#5E5446}
.dedication{text-align:center;margin:3em 0}
.note,footer{color:#5E5446;font-size:.85em}
.removed{border-top:1px solid #D9CFBA;margin-top:4em}
footer{border-top:1px solid #D9CFBA;margin-top:4em;padding-top:1em}
@media print{body{background:#fff}header{print-color-adjust:exact;-webkit-print-color-adjust:exact;break-after:page}}
</style>
</head>
<body>
<header${book.drawing?.strokes?.length ? ` class="drawn${titleAtTop(book) ? ' top' : ''}"` : ''}>${coverSvg(book)}<div class="words"><h1 dir="auto">${escapeHtml(book.title || 'My Story')}</h1>${book.author ? `<div dir="auto">${escapeHtml(book.author)}</div>` : ''}</div></header>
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

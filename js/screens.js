// Every screen except the writing page. Each function returns { screen, place?, leave? }.
// The words come from words.js; the rules come from book.js.

import { WORDS, say, detectDevice, detectSystem, hasHelper } from './words.js';
import { h, button, openSheet, ask, tell, when, day, readSettings, applySettings, MAX_SIZE, whereLine, ownTap } from './ui.js';
import { CHAPTERS, FIRST_QUESTION, findQuestion } from './questions.js';
import {
  APP_VERSION, getBook, createBook, saveBook, listChapters, addChapter, renameChapter, moveChapter, removeChapter,
  listStories, getStory, newStory, versionsOf, restoreVersion, removeStory, putBackStory, moveStory,
  moveStoryToChapter, setQuestion, progress, storyLabel, countWords,
} from './book.js';
import { getMeta, setMeta } from './store.js';
import { fromHtml, bringIn, saveCopy } from './bookfile.js';
import { cloud, isSetUp } from './cloud.js';
import { driveSection, helperSection, bringBackFromDrive } from './drivescreens.js';

const COVER_NAMES = ['forest', 'wine', 'midnight', 'charcoal'];
const SVG = 'http://www.w3.org/2000/svg';
const DRAW_W = 300;
const DRAW_H = 400;

// ---------- small shared pieces ----------

function drawingElement(drawing) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${DRAW_W} ${DRAW_H}`);
  svg.setAttribute('class', 'cover-drawing');
  svg.setAttribute('aria-hidden', 'true');
  for (const stroke of drawing?.strokes || []) svg.append(strokePath(stroke));
  return svg;
}

function strokePath(stroke) {
  const path = document.createElementNS(SVG, 'path');
  const points = (stroke.points || []).map((p) => [Number(p[0]) || 0, Number(p[1]) || 0]);
  let d = points.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  if (points.length === 1) d += ' l0.01 0';
  path.setAttribute('d', d);
  path.setAttribute('stroke-width', String(Number(stroke.width) || 4));
  return path;
}

function coverView(book) {
  const hasDrawing = Boolean(book.drawing?.strokes?.length);
  return h('div', { class: 'cover', 'data-cover': book.cover || 'forest' },
    hasDrawing ? drawingElement(book.drawing) : null,
    h('div', { class: 'cover-words' },
      h('p', { class: 'cover-title', dir: 'auto' }, book.title || say('defaultTitle')),
      h('span', { class: 'cover-rule', 'aria-hidden': 'true' }),
      book.author ? h('p', { class: 'cover-author', dir: 'auto' }, book.author) : null));
}

function topBar(app, ...right) {
  return h('header', { class: 'bar' }, button(say('contents'), () => app.go('contents')), h('span', { class: 'bar-gap' }), ...right);
}

// Bar plus the line that says where this screen is in the book.
async function top(app, here, ...right) {
  const book = await getBook();
  return [topBar(app, ...right), whereLine(book?.title || say('defaultTitle'), here)];
}

function pagesWords(pages) {
  return pages === 1 ? say('onePage') : say('manyPages', { n: pages });
}

function wordsWords(text) {
  const n = countWords(text);
  return n === 1 ? say('wordsOne') : say('wordsMany', { n });
}

function pickFile() {
  return new Promise((resolve) => {
    const input = h('input', { type: 'file', accept: '.html,.htm,text/html', hidden: true });
    input.addEventListener('change', () => { const file = input.files[0]; input.remove(); resolve(file || null); });
    input.addEventListener('cancel', () => { input.remove(); resolve(null); });
    document.body.append(input);
    input.click();
  });
}

// Choose a whole-book file and bring it in. Returns the result, or null if nothing was changed.
async function bringBackFromFile() {
  const file = await pickFile();
  if (!file) return null;
  let data;
  try {
    data = fromHtml(await file.text());
  } catch (error) {
    await tell(say('bringBackTitle'), say(error.message === 'damaged' ? 'damagedBook' : 'notABook'));
    return null;
  }
  const book = await getBook();
  const mine = book ? await listStories() : [];
  if (book && mine.some((s) => s.text.trim())) {
    const yes = await ask(say('alreadyHasBook'), '', say('addStoriesFromOther'), say('cancel'));
    if (!yes) return null;
  }
  try {
    return await bringIn(data);
  } catch (error) {
    console.error(error);
    await tell(say('bringBackTitle'), say('damagedBook'));
    return null;
  }
}

async function doSaveCopy() {
  try {
    const outcome = await saveCopy();
    if (outcome === 'downloaded') await tell(say('saveCopyTitle'), say('copySaved'));
  } catch (error) {
    console.error(error);
    await tell(say('saveCopyTitle'), say('copyFailed'));
  }
}

// ---------- first opening ----------

export async function welcomeScreen(_params, app) {
  const gift = app.gift;
  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card' },
        h('h1', {}, say('welcomeTitle')),
        h('p', {}, say(gift?.name ? 'welcomeGift' : 'welcomePlain')),
        h('div', { class: 'stack' },
          button(say('startBook'), () => app.go('cover', { fresh: true }), 'main big'),
          button(say('haveBook'), () => app.go('getback'), 'big')))),
  };
}

export async function coverScreen({ fresh = false }, app) {
  const existing = await getBook();
  const draft = existing ? { ...existing } : { title: say('defaultTitle'), author: '', cover: 'forest', drawing: null };
  const preview = h('div', { class: 'cover-preview' }, coverView(draft));
  const redraw = () => preview.replaceChildren(coverView(draft));

  const name = h('input', { id: 'cover-name', type: 'text', dir: 'auto', value: draft.author, autocomplete: 'name', autocapitalize: 'words' });
  const title = h('input', { id: 'cover-title', type: 'text', dir: 'auto', value: draft.title, autocomplete: 'off' });
  name.addEventListener('input', () => { draft.author = name.value; redraw(); });
  title.addEventListener('input', () => { draft.title = title.value; redraw(); });

  const swatches = h('div', { class: 'swatches', role: 'radiogroup', 'aria-label': say('coverColour') },
    COVER_NAMES.map((cover) => {
      const input = h('input', { type: 'radio', name: 'cover', id: `cover-${cover}`, value: cover, checked: draft.cover === cover });
      input.addEventListener('change', () => { draft.cover = cover; redraw(); });
      return h('label', { class: 'swatch', for: `cover-${cover}`, 'data-cover': cover }, input, h('span', {}, WORDS.covers[cover]));
    }));

  async function keep() {
    const details = { title: title.value.trim() || say('defaultTitle'), author: name.value.trim(), cover: draft.cover };
    if (existing) await saveBook(details);
    else await createBook({ ...details, gift: app.gift });
  }

  async function finish() {
    await keep();
    if (!fresh) return app.go('contents');
    const book = await getBook();
    return app.go(book.dedication ? 'dedication' : (isSetUp() ? 'connect' : 'how'), { fresh: true });
  }

  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card' },
        h('h1', {}, say(fresh ? 'coverTitle' : 'changeCover')),
        preview,
        h('label', { for: 'cover-name' }, say('coverName')), name,
        h('label', { for: 'cover-title' }, say('coverBookTitle')), title,
        h('p', { class: 'label' }, say('coverColour')), swatches,
        h('div', { class: 'stack' },
          button(say('drawOnCover'), async () => { await keep(); app.go('draw', { fresh }); }),
          fresh ? h('p', { class: 'soft' }, say('coverLater')) : null,
          button(say(fresh ? 'openBook' : 'saveCover'), finish, 'main big')))),
  };
}

export async function drawScreen({ fresh = false }, app) {
  const book = await getBook();
  const strokes = (book.drawing?.strokes || []).map((s) => ({ width: s.width, points: s.points.map((p) => [...p]) }));
  const before = JSON.stringify(strokes);
  let width = 4;
  let active = null;

  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${DRAW_W} ${DRAW_H}`);
  svg.setAttribute('class', 'cover-drawing drawing-surface');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', say('drawTitle'));
  const render = () => svg.replaceChildren(...strokes.map(strokePath));
  render();

  const point = (event) => {
    const box = svg.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * DRAW_W;
    const y = ((event.clientY - box.top) / box.height) * DRAW_H;
    return [Math.round(Math.min(DRAW_W, Math.max(0, x)) * 10) / 10, Math.round(Math.min(DRAW_H, Math.max(0, y)) * 10) / 10];
  };
  svg.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    svg.setPointerCapture(event.pointerId);
    active = { width, points: [point(event)] };
    strokes.push(active);
    render();
  });
  svg.addEventListener('pointermove', (event) => {
    if (!active) return;
    const next = point(event);
    const last = active.points[active.points.length - 1];
    if (Math.abs(next[0] - last[0]) + Math.abs(next[1] - last[1]) < 0.8) return;
    active.points.push(next);
    svg.lastChild.replaceWith(strokePath(active));
  });
  const end = () => { if (active) { active = null; store(); } };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);

  // Every finished stroke is saved at once, like every word.
  let saving = Promise.resolve();
  function store() {
    const drawing = { width: DRAW_W, height: DRAW_H, strokes: strokes.map((s) => ({ width: s.width, points: s.points })) };
    saving = saving.then(() => saveBook({ drawing })).catch((error) => console.error(error));
    return saving;
  }

  const pens = h('div', { class: 'row pens', role: 'radiogroup', 'aria-label': 'Pen' },
    [[2, 'penThin'], [4, 'penMedium'], [8, 'penThick']].map(([w, label]) => {
      const input = h('input', { type: 'radio', name: 'pen', id: `pen-${w}`, checked: w === width });
      input.addEventListener('change', () => { width = w; });
      return h('label', { class: 'pen', for: `pen-${w}` }, input, h('span', {}, say(label)));
    }));

  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card' },
        h('h1', {}, say('drawTitle')),
        h('p', { class: 'soft' }, say('drawHint')),
        h('div', { class: 'cover drawing-cover', 'data-cover': book.cover }, svg),
        pens,
        h('div', { class: 'row' },
          button(say('undo'), () => { strokes.pop(); render(); store(); }),
          button(say('startAgain'), async () => {
            if (!strokes.length) return;
            if (!(await ask(say('startAgainAsk'), '', say('startAgainYes'), say('startAgainNo')))) return;
            const current = await getBook();
            // The drawing being cleared is kept, like an earlier version.
            const earlier = [...(current.earlierDrawings || []), { clearedAt: new Date().toISOString(), drawing: current.drawing }];
            strokes.length = 0;
            render();
            saving = saving.then(() => saveBook({ drawing: { width: DRAW_W, height: DRAW_H, strokes: [] }, earlierDrawings: earlier }));
          })),
        book.earlierDrawings?.length ? h('div', { class: 'stack' }, button(say('earlierDrawings'), () => openSheet(say('earlierDrawings'), (close) => [
          h('div', { class: 'drawings' }, book.earlierDrawings.map((earlier) => h('div', {},
            h('div', { class: 'cover', 'data-cover': book.cover }, drawingElement(earlier.drawing)),
            button(say('bringDrawingBack'), async () => {
              close();
              await saving;
              const current = await getBook();
              const kept = current.drawing?.strokes?.length ? [...current.earlierDrawings, { clearedAt: new Date().toISOString(), drawing: current.drawing }] : current.earlierDrawings;
              strokes.length = 0;
              strokes.push(...earlier.drawing.strokes.map((s) => ({ width: s.width, points: s.points.map((p) => [...p]) })));
              render();
              await saveBook({ earlierDrawings: kept });
              store();
            }, 'small')))),
          h('div', { class: 'row' }, button(say('close'), close, 'main')),
        ]))) : null,
        h('div', { class: 'stack' }, button(say('done'), async () => { await saving; app.go('cover', { fresh }); }, 'main big')))),
    async leave() {
      await saving;
      if (JSON.stringify(strokes) !== before) await store();
    },
  };
}

export async function dedicationScreen(_params, app) {
  const book = await getBook();
  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card dedication' },
        h('p', { class: 'dedication-note', dir: 'auto' }, book.dedication),
        book.helperName ? h('p', { class: 'dedication-from', dir: 'auto' }, book.helperName) : null,
        h('div', { class: 'stack' }, button(say('turnPage'), () => app.go(isSetUp() ? 'connect' : 'how', { fresh: true }), 'main big')))),
  };
}

export async function howScreen(_params, app) {
  const touch = detectDevice() !== 'computer';
  async function start() {
    if (navigator.storage?.persist) {
      navigator.storage.persist().then((kept) => setMeta('persist', kept)).catch(() => {});
    }
    const question = findQuestion(FIRST_QUESTION);
    const existing = (await listStories()).find((s) => s.questionId === question.id);
    const story = existing || await newStory({ chapterId: question.chapterId, questionId: question.id, questionText: question.text });
    app.go('write', { id: story.id });
  }
  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card' },
        h('h1', {}, say('howTitle')),
        h('p', {}, say('how1')),
        h('p', {}, say(touch ? 'how2Touch' : 'how2Computer')),
        h('p', {}, say('how3')),
        h('p', {}, say('how4')),
        h('div', { class: 'stack' }, button(say('startWriting'), start, 'main big')))),
  };
}

// ---------- contents ----------

export async function contentsScreen(_params, app) {
  const [book, chapters, stories, done] = await Promise.all([getBook(), listChapters(), listStories(), progress()]);
  const place = await getMeta('lastStory');
  const last = stories.find((s) => s.id === place) || stories[stories.length - 1];
  const notice = h('div', { class: 'notice', hidden: true });

  if (app.flash?.kind === 'emptied') {
    const id = app.flash.id;
    app.flash = null;
    notice.replaceChildren(h('span', {}, say('emptiedStory')), ' ',
      button(say('putItBack'), async () => { const story = await putBackStory(id); if (story) app.go('write', { id }); }, 'small'),
      button(say('close'), () => { notice.hidden = true; }, 'small quiet'));
    notice.hidden = false;
  }

  let progressLine = say('progressNone');
  if (done.stories === 1) progressLine = say('progressOne', { pages: pagesWords(done.pages) });
  if (done.stories > 1) progressLine = say('progressMany', { stories: done.stories, pages: pagesWords(done.pages) });

  const list = chapters.map((chapter) => {
    const inChapter = stories.filter((s) => s.chapterId === chapter.id);
    return h('section', { class: `chapter ${inChapter.length ? '' : 'not-started'}`.trim() },
      h('h2', {}, h('button', { type: 'button', class: 'chapter-button', onclick: () => app.sheets.chapterMenu(chapter, inChapter.length === 0) },
        h('span', { dir: 'auto' }, chapter.title))),
      h('ul', { class: 'story-list' }, inChapter.map((story) =>
        h('li', {}, h('button', { type: 'button', class: 'story-row', onclick: () => app.go('write', { id: story.id }) },
          h('span', { class: 'story-row-title', dir: 'auto' }, storyLabel(story)))))),
      app.readOnly ? null : button(say('addStoryHere'), () => app.go('questions', { chapterId: chapter.id }), 'small quiet'));
  });

  return {
    place: { name: 'contents', params: {} },
    screen: h('main', { class: 'screen contents' },
      whereLine(book.title, say('contents')),
      notice,
      h('article', { class: 'paper page' },
        h('button', { type: 'button', class: 'title-button', onclick: () => app.go('cover', {}), 'aria-label': say('changeCover') },
          h('span', { class: 'book-title', dir: 'auto' }, book.title),
          book.author ? h('span', { class: 'book-author', dir: 'auto' }, `${say('by')} ${book.author}`) : null),
        last ? h('div', { class: 'stack' }, button(say('continueWith', { title: storyLabel(last) }), () => app.go('write', { id: last.id }), 'main big continue')) : null,
        h('p', { class: 'progress' }, progressLine),
        done.stories > 0 && !cloud.connected && !isSetUp() ? h('p', { class: 'soft only-here' }, say('onlyHere')) : null,
        !cloud.connected && isSetUp() ? h('p', { class: 'soft only-here' }, say('onlyHereDrive'), ' ', button(say('connectTitle'), () => app.go('connect'), 'small')) : null,
        list,
        app.readOnly ? null : h('div', { class: 'stack' }, button(say('addChapter'), () => app.sheets.newChapter())),
        h('nav', { class: 'grid-nav', 'aria-label': 'Book' },
          button(say('readBook'), () => app.go('read')),
          button(say('shareOrPrint'), () => app.go('share')),
          button(say('keepingSafe'), () => app.go('safe')),
          button(say('help'), () => app.go('help'))))),
  };
}

// ---------- picking a question ----------

export async function questionsScreen({ chapterId = null, forStory = null }, app) {
  const [chapters, stories] = await Promise.all([listChapters(), listStories()]);
  const target = forStory ? await getStory(forStory) : null;
  const openChapter = chapterId || target?.chapterId || 'early';
  const usedBy = new Map(stories.filter((s) => s.questionId).map((s) => [s.questionId, s]));

  async function choose(question, chapter) {
    const used = usedBy.get(question.id);
    if (used && used.id !== forStory) return app.go('write', { id: used.id });
    if (target && !target.text.trim()) {
      await setQuestion(target.id, question.id, question.text, chapter.id);
      return app.go('write', { id: target.id });
    }
    const story = await newStory({ chapterId: chapter.id, questionId: question.id, questionText: question.text });
    return app.go('write', { id: story.id });
  }

  async function withoutQuestion() {
    if (chapterId) {
      const story = await newStory({ chapterId });
      return app.go('write', { id: story.id });
    }
    openSheet(say('whichChapter'), (close) => h('div', { class: 'stack' },
      chapters.map((chapter) => button(chapter.title, async () => {
        close();
        const story = await newStory({ chapterId: chapter.id });
        app.go('write', { id: story.id });
      })),
      button(say('decideLater'), async () => {
        close();
        const story = await newStory({ chapterId: 'more' });
        app.go('write', { id: story.id });
      }, 'quiet')));
  }

  const sections = chapters.map((chapter) => {
    const builtIn = CHAPTERS.find((c) => c.id === chapter.id);
    const questions = builtIn?.questions || [];
    return h('details', { class: 'question-group', open: chapter.id === openChapter },
      h('summary', {}, h('span', { dir: 'auto' }, chapter.title)),
      builtIn?.note ? h('p', { class: 'soft' }, builtIn.note) : null,
      h('ul', { class: 'question-list' },
        questions.map((question) => h('li', {},
          h('button', { type: 'button', class: 'question-row', onclick: () => choose(question, chapter) },
            h('span', {}, question.text),
            usedBy.has(question.id) ? h('span', { class: 'soft' }, ` ${say('written')}`) : null))),
        h('li', {}, button(say('writeAStory'), async () => {
          const story = await newStory({ chapterId: chapter.id });
          app.go('write', { id: story.id });
        }, 'small quiet'))));
  });

  return {
    screen: h('main', { class: 'screen' },
      await top(app, say('addStory')),
      h('article', { class: 'paper page' },
        h('h1', {}, say('pickTitle')),
        h('div', { class: 'stack' }, button(say('noQuestion'), withoutQuestion, 'main big')),
        sections)),
  };
}

// ---------- reading ----------

export async function readScreen({ print = false, only = null }, app) {
  const [book, chapters, stories] = await Promise.all([getBook(), listChapters(), listStories()]);
  const written = stories.filter((s) => s.text.trim() || s.title.trim());
  const shown = chapters
    .filter((c) => !only || only.includes(c.id))
    .map((chapter) => ({ chapter, stories: written.filter((s) => s.chapterId === chapter.id) }))
    .filter((entry) => entry.stories.length);

  const paragraphs = (text) => text.split('\n').map((line) =>
    (line.trim() ? h('p', { dir: 'auto' }, line) : h('p', { class: 'gap', 'aria-hidden': 'true' }, '\u00a0')));

  const body = shown.length ? [
    h('section', { class: 'book-contents' },
      h('h2', {}, say('contents')),
      shown.map(({ chapter, stories: list }) => h('div', {},
        h('p', { class: 'chapter-name', dir: 'auto' }, chapter.title),
        h('ul', {}, list.map((story) => h('li', { dir: 'auto' }, h('a', { href: `#story-${story.id}`, onclick: (event) => {
          event.preventDefault();
          document.getElementById(`story-${story.id}`)?.scrollIntoView();
        } }, storyLabel(story))))))))
    ,
    shown.map(({ chapter, stories: list }) => h('section', { class: 'book-chapter' },
      h('h2', { dir: 'auto' }, chapter.title),
      list.map((story) => h('article', { class: 'book-story', id: `story-${story.id}` },
        story.title.trim() ? h('h3', { dir: 'auto' }, story.title) : null,
        story.questionText ? h('p', { class: 'question', dir: 'auto' }, story.questionText) : null,
        paragraphs(story.text),
        h('p', { class: 'no-print' }, button(say('editStory'), () => app.go('write', { id: story.id }), 'small quiet')))))),
  ] : [h('p', {}, say('nothingToRead')), h('div', { class: 'stack no-print' }, button(say('writeAStory'), () => app.go('questions')))];

  if (print && shown.length) setTimeout(() => window.print(), 400);

  return {
    place: print ? undefined : { name: 'read', params: {} },
    screen: h('main', { class: 'screen read' },
      h('div', { class: 'no-print' }, await top(app, say('reading'), button(say('textSize'), () => app.sheets.textSize()))),
      h('div', { class: 'book-cover-page' }, coverView(book)),
      h('article', { class: 'paper page book' },
        book.dedication ? h('section', { class: 'dedication' },
          h('p', { class: 'dedication-note', dir: 'auto' }, book.dedication),
          book.helperName ? h('p', { class: 'dedication-from', dir: 'auto' }, book.helperName) : null) : null,
        body)),
  };
}

// ---------- share or print ----------

export async function shareScreen(_params, app) {
  const [chapters, stories] = await Promise.all([listChapters(), listStories()]);
  const withStories = chapters.filter((c) => stories.some((s) => s.chapterId === c.id && s.text.trim()));
  const ticks = withStories.map((chapter) => {
    const input = h('input', { type: 'checkbox', id: `tick-${chapter.id}`, checked: true, value: chapter.id });
    return { input, row: h('label', { class: 'tick-row', for: `tick-${chapter.id}` }, input, h('span', { dir: 'auto' }, chapter.title)) };
  });

  return {
    screen: h('main', { class: 'screen' },
      await top(app, say('shareOrPrint')),
      h('article', { class: 'paper page' },
        h('h1', {}, say('shareOrPrint')),
        h('p', {}, say('shareIntro')),
        h('section', {},
          h('h2', {}, say('makeBookTitle')),
          withStories.length ? [
            h('div', { class: 'ticks' }, ticks.map((t) => t.row)),
            h('div', { class: 'stack' }, button(say('makeBook'), () => {
              const only = ticks.filter((t) => t.input.checked).map((t) => t.input.value);
              app.go('read', { print: true, only });
            }, 'main')),
            h('p', { class: 'soft' }, say('makeBookExplain'), detectDevice() === 'computer' ? ` ${say('makeBookComputer')}` : ''),
          ] : h('p', { class: 'soft' }, say('nothingToRead'))),
        h('section', {},
          h('h2', {}, say('saveCopyTitle')),
          h('p', {}, say('saveCopyExplain')),
          h('div', { class: 'stack' }, ownTap(button(say('saveCopy'), doSaveCopy, 'main')))),
        h('section', {},
          h('h2', {}, say('bringBackTitle')),
          h('div', { class: 'stack' }, ownTap(button(say('chooseFile'), async () => {
            const result = await bringBackFromFile();
            if (!result) return;
            await tell(say('bringBackTitle'), say('broughtBack', { added: result.added }) + (result.keptAsVersions ? say('broughtBackVersions') : ''));
            app.go('contents');
          })))))),
  };
}

// ---------- keeping it safe ----------

export async function safeScreen(_params, app) {
  const stories = (await listStories()).filter((s) => s.text.trim());
  const kept = await getMeta('persist');
  let saved = say('allSavedNone');
  if (stories.length === 1) saved = say('allSavedOne');
  if (stories.length > 1) saved = say('allSavedMany', { n: stories.length });
  return {
    screen: h('main', { class: 'screen' },
      await top(app, say('keepingSafe')),
      h('article', { class: 'paper page' },
        h('h1', {}, say('keepingSafe')),
        h('section', {}, h('h2', {}, say('onThisDevice')), h('p', {}, saved),
          kept === true ? h('p', { class: 'soft' }, say('keepPromiseYes')) : null,
          kept === false ? h('p', { class: 'soft' }, say('keepPromiseNo')) : null),
        await driveSection(app),
        await helperSection(app),
        h('section', {}, h('h2', {}, say('more')),
          h('div', { class: 'stack' },
            ownTap(button(say('saveCopyTitle'), doSaveCopy, 'main')),
            cloud.connected ? button(say('earlierDays'), () => app.go('days')) : null,
            button(say('removedStories'), () => app.go('removed')),
            button(say('newDevice'), () => openSheet(say('newDevice'), (close) => [
              h('ol', {}, WORDS.newDeviceSteps.map((step) => h('li', {}, say(step)))),
              h('div', { class: 'row' }, button(say('close'), close, 'main')),
            ])))))),
  };
}

export async function removedScreen(_params, app) {
  const removed = await listStories({ removed: true });
  return {
    screen: h('main', { class: 'screen' },
      await top(app, say('removedStories')),
      h('article', { class: 'paper page' },
        h('h1', {}, say('removedStories')),
        h('p', { class: 'soft' }, say(removed.length ? 'nothingThrownAway' : 'nothingRemoved')),
        h('ul', { class: 'plain-list' }, removed.map((story) => h('li', { class: 'removed-row' },
          h('p', { dir: 'auto' }, h('strong', {}, storyLabel(story)), h('span', { class: 'soft' }, ` ${say('removedOn', { date: day(story.removedAt) })}`)),
          h('div', { class: 'row' },
            button(say('putItBack'), async () => { await putBackStory(story.id); app.go('write', { id: story.id }); }, 'small main'),
            button(say('readIt'), async () => {
              let text = story.text;
              if (!text.trim()) text = (await versionsOf(story.id)).find((v) => v.text.trim())?.text || '';
              openSheet(storyLabel(story), (close) => [h('div', { class: 'reading-box', dir: 'auto' }, text), h('div', { class: 'row' }, button(say('close'), close, 'main'))]);
            }, 'small'))))))),
  };
}

// ---------- earlier versions ----------

export async function versionsScreen({ id }, app) {
  const story = await getStory(id);
  if (!story) return { redirect: ['contents', {}] };
  const versions = (await versionsOf(id)).filter((v) => !(v.text === story.text && v.title === story.title));

  function show(version) {
    openSheet(when(version.savedAt), (close) => [
      version.title ? h('p', { dir: 'auto' }, h('strong', {}, version.title)) : null,
      h('div', { class: 'reading-box', dir: 'auto' }, version.text),
      h('div', { class: 'row' },
        app.readOnly ? null : button(say('bringVersionBack'), async () => {
          close();
          await restoreVersion(id, version.n);
          await tell(say('versionsTitle'), say('versionBroughtBack'));
          app.go('write', { id });
        }, 'main'),
        button(say('close'), close)),
    ]);
  }

  return {
    screen: h('main', { class: 'screen' },
      h('header', { class: 'bar' }, button(say('goBack'), () => app.go('write', { id }))),
      whereLine(storyLabel(story), say('versionsTitle')),
      h('article', { class: 'paper page' },
        h('h1', {}, say('versionsTitle')),
        h('p', { dir: 'auto' }, h('strong', {}, storyLabel(story))),
        h('ul', { class: 'plain-list' },
          h('li', { class: 'version-row current' }, `${when(story.updatedAt)}, ${wordsWords(story.text)} (${say('versionNow')})`),
          versions.map((version) => h('li', {},
            h('button', { type: 'button', class: 'story-row', onclick: () => show(version) },
              `${when(version.savedAt)}, ${wordsWords(version.text)}${version.reason === 'from-file' ? `, ${say('fromFile')}` : ''}`)))),
        versions.length ? null : h('p', { class: 'soft' }, say('noVersions')))),
  };
}

// ---------- getting a book back ----------

export async function getBackScreen({ back = null }, app) {
  const book = await getBook();
  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card' },
        h('h1', {}, say('getBackTitle')),
        isSetUp() ? [h('h2', {}, say('fromDriveTitle')), h('p', {}, say('fromDriveExplain')), bringBackFromDrive(app, back)] : null,
        h('h2', {}, say('fromFileTitle')),
        h('p', {}, say('fromFileExplain')),
        h('div', { class: 'stack' },
          ownTap(button(say('chooseFile'), async () => {
            const result = await bringBackFromFile();
            if (!result) return;
            const count = (await listStories()).length;
            await tell(say('getBackTitle'), say('bookIsBack', { n: count }));
            app.go('contents');
          }, 'main big'))),
        isSetUp() ? null : h('p', { class: 'soft' }, say('fromDriveSoon')),
        h('div', { class: 'stack' }, button(say('goBack'), () => app.go(book ? 'contents' : 'welcome'))))),
  };
}

// ---------- help ----------

function talkSheet() {
  const system = detectSystem();
  openSheet(say('howToTalk'), (close) => [
    h('p', {}, WORDS.talk[system]),
    system === 'ios' || system === 'android' ? null : h('p', {}, WORDS.talk.tools),
    h('div', { class: 'row' }, button(say('close'), close, 'main')),
  ]);
}

export async function helpScreen(_params, app) {
  return {
    screen: h('main', { class: 'screen' },
      await top(app, say('help')),
      h('article', { class: 'paper page' },
        h('h1', {}, say('help')),
        h('div', { class: 'stack' },
          button(say('helpTalk'), talkSheet),
          button(say('helpBigger'), () => app.sheets.textSize()),
          button(say('helpWhere'), () => app.go('safe')),
          button(say('helpNewPhone'), () => app.go('safe')),
          button(say('helpWrong'), () => openSheet(say('helpWrong'), (close) => [
            h('p', {}, say('wrongIntro')),
            h('ol', {}, h('li', {}, say('wrong1')), h('li', {}, say('wrong2')), h('li', {}, say(hasHelper() ? 'wrong3Helper' : 'wrong3Plain'))),
            h('div', { class: 'row' }, ownTap(button(say('saveCopy'), doSaveCopy, 'main')), button(say('close'), close)),
          ]))),
        h('p', { class: 'soft' }, say('version', { version: APP_VERSION })))),
  };
}

// ---------- sheets used from several screens ----------

export function makeSheets(app) {
  return {
    textSize() {
      const settings = readSettings();
      openSheet(say('textSize'), (close) => {
        const sample = h('p', { class: 'size-sample' }, say('sizeSample'));
        const smaller = button(say('smaller'), () => change(-1));
        const bigger = button(say('bigger'), () => change(1));
        function change(step) {
          settings.size = Math.min(MAX_SIZE, Math.max(1, settings.size + step));
          applySettings(settings);
          smaller.disabled = settings.size === 1;
          bigger.disabled = settings.size === MAX_SIZE;
          window.dispatchEvent(new Event('resize'));
        }
        change(0);
        const papers = h('div', { class: 'row', role: 'radiogroup', 'aria-label': say('paper') },
          Object.keys(WORDS.papers).map((paper) => {
            const input = h('input', { type: 'radio', name: 'paper', id: `paper-${paper}`, checked: settings.paper === paper });
            input.addEventListener('change', () => { settings.paper = paper; applySettings(settings); });
            return h('label', { class: 'pen', for: `paper-${paper}` }, input, h('span', {}, WORDS.papers[paper]));
          }));
        return [h('div', { class: 'row' }, smaller, bigger), sample, h('p', { class: 'label' }, say('paper')), papers,
          h('div', { class: 'row' }, button(say('done'), close, 'main'))];
      });
    },

    storyMore(id, { flush }) {
      openSheet(say('more'), (close) => h('div', { class: 'stack' },
        button(say('howToTalk'), () => { close(); talkSheet(); }),
        button(say('textSize'), () => { close(); this.textSize(); }),
        button(say('earlierVersions'), async () => { close(); await flush(); app.go('versions', { id }); }),
        app.readOnly ? null : button(say('moveStory'), () => { close(); this.moveStory(id, flush); }),
        app.readOnly ? null : button(say('removeStory'), async () => {
          close();
          if (!(await ask(say('removeAsk'), say('removeExplain'), say('removeYes'), say('removeNo')))) return;
          await flush();
          await removeStory(id);
          app.go('contents');
        }),
        button(say('close'), close, 'quiet')));
    },

    async moveStory(id, flush) {
      const [chapters, story] = await Promise.all([listChapters(), getStory(id)]);
      const act = (close, work) => async () => { close(); await flush(); await work(); app.go('write', { id }, { replace: true }); };
      openSheet(say('moveStory'), (close) => h('div', { class: 'stack' },
        button(say('moveUp'), act(close, () => moveStory(id, -1))),
        button(say('moveDown'), act(close, () => moveStory(id, 1))),
        h('p', { class: 'label' }, say('moveToChapter')),
        chapters.filter((c) => c.id !== story.chapterId).map((chapter) => button(chapter.title, act(close, () => moveStoryToChapter(id, chapter.id)))),
        button(say('close'), close, 'quiet')));
    },

    chapterMenu(chapter, isEmpty) {
      if (app.readOnly) return;
      openSheet(chapter.title, (close) => {
        const input = h('input', { type: 'text', dir: 'auto', value: chapter.title, 'aria-label': say('chapterName') });
        const again = () => app.go('contents', {}, { replace: true });
        return h('div', { class: 'stack' },
          h('label', {}, say('renameChapter')), input,
          button(say('save'), async () => { close(); await renameChapter(chapter.id, input.value); again(); }, 'main'),
          button(say('moveUp'), async () => { close(); await moveChapter(chapter.id, -1); again(); }),
          button(say('moveDown'), async () => { close(); await moveChapter(chapter.id, 1); again(); }),
          !chapter.cameWithBook && isEmpty ? button(say('removeChapter'), async () => { close(); await removeChapter(chapter.id); again(); }) : null,
          button(say('close'), close, 'quiet'));
      });
    },

    newChapter() {
      openSheet(say('addChapter'), (close) => {
        const input = h('input', { type: 'text', dir: 'auto', 'aria-label': say('chapterName'), placeholder: say('chapterName') });
        return h('div', { class: 'stack' }, input,
          button(say('save'), async () => {
            if (!input.value.trim()) return;
            close();
            await addChapter(input.value);
            app.go('contents', {}, { replace: true });
          }, 'main'),
          button(say('cancel'), close, 'quiet'));
      });
    },
  };
}

// Every screen except the writing page. Each function returns { screen, place?, leave? }.
// The words come from words.js; the rules come from book.js.

import { WORDS, say, detectDevice, detectSystem, hasHelper } from './words.js';
import { h, button, darkButton, openSheet, ask, tell, when, day, readSettings, applySettings, MAX_SIZE, whereLine, ownTap } from './ui.js';
import { CHAPTERS, FIRST_QUESTION, findQuestion } from './questions.js';
import {
  APP_VERSION, getBook, createBook, saveBook, listChapters, addChapter, renameChapter, moveChapter, removeChapter,
  listStories, getStory, newStory, versionsOf, restoreVersion, removeStory, putBackStory, moveStory,
  moveStoryToChapter, setQuestion, progress, storyLabel, countWords,
} from './book.js';
import { getMeta, setMeta } from './store.js';
import { fromHtml, bringIn, saveCopy } from './bookfile.js';
import { cloud, isSetUp } from './cloud.js';
import { COVERS, DESIGNS, INKS, DRAW_W, DRAW_H, coverOf, inkOnCover, inkOnPaper, strokeShape, strokeWidth, designShapes, titleAtTop } from './cover.js';
import { paragraphsOf, planPages, lineOffset } from './pages.js';
import { updateMessage } from './update.js';
import { driveSection, helperSection, bringBackFromDrive } from './drivescreens.js';

const SVG = 'http://www.w3.org/2000/svg';

// ---------- small shared pieces ----------

function coverSvg(className, ...shapes) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${DRAW_W} ${DRAW_H}`);
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(...shapes);
  return svg;
}

const drawingElement = (drawing, cover) => coverSvg('cover-drawing', ...(drawing?.strokes || []).map((stroke) => strokePath(stroke, cover)));

function strokePath(stroke, cover) {
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', strokeShape(stroke));
  path.setAttribute('stroke-width', String(strokeWidth(stroke)));
  path.setAttribute('stroke', inkOnCover(stroke.ink, cover));
  path.style.setProperty('--on-paper', inkOnPaper(stroke.ink)); // print.css prints covers on white
  return path;
}

function designElement(book, drawn) {
  const shapes = designShapes(book, drawn);
  if (!shapes.length) return null;
  return coverSvg('cover-design', ...shapes.map(({ d, width, transform }) => {
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    if (transform) path.setAttribute('transform', transform);
    if (width) path.setAttribute('stroke-width', String(width));
    else path.setAttribute('class', 'filled');
    return path;
  }));
}

const copyStrokes = (drawing) => (drawing?.strokes || []).map((s) => ({ ...s, points: s.points.map((p) => [...p]) }));

// `surface` is the drawing being made on the drawing page, laid out as the finished cover will be.
function coverView(book, surface = null) {
  const drawing = surface || (book.drawing?.strokes?.length ? drawingElement(book.drawing, book.cover) : null);
  const drawn = Boolean(drawing);
  return h('div', { class: `cover${titleAtTop(book, drawn) ? ' title-at-top' : ''}${surface ? ' drawing-cover' : ''}`, 'data-design': book.coverDesign || 'plain', 'data-cover': book.cover || 'forest' },
    designElement(book, drawn),
    drawing,
    h('div', { class: 'cover-words' },
      h('p', { class: 'cover-title', dir: 'auto' }, book.title || say('defaultTitle')),
      h('span', { class: 'cover-rule', 'aria-hidden': 'true' }),
      book.author ? h('p', { class: 'cover-author', dir: 'auto' }, book.author) : null));
}

// A row of things to choose one of: each shows what it is and says its name.
function choices(className, label, name, options, chosen, onChoose) {
  return h('div', { class: `choices ${className}`, role: 'radiogroup', 'aria-label': label },
    options.map(({ value, text, sample }) => {
      const input = h('input', { type: 'radio', name, id: `${name}-${value}`, value: String(value), checked: value === chosen });
      input.addEventListener('change', () => onChoose(value));
      return h('label', { class: 'choice', for: `${name}-${value}` }, input, sample, h('span', { class: 'choice-name' }, text));
    }));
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

  const colours = choices('cover-colours', say('coverColour'), 'cover',
    Object.keys(COVERS).map((cover) => ({ value: cover, text: WORDS.covers[cover], sample: h('span', { class: 'cloth-sample', 'data-cover': cover }) })),
    draft.cover, (cover) => { draft.cover = cover; redraw(); redrawDesigns(); });
  const designs = h('div', {});
  const redrawDesigns = () => designs.replaceChildren(choices('cover-designs', say('coverDesign'), 'design',
    DESIGNS.map((design) => ({ value: design, text: WORDS.designs[design], sample: h('span', { class: 'cloth-sample', 'data-cover': draft.cover }, designElement({ coverDesign: design })) })),
    draft.coverDesign || 'plain', (design) => { draft.coverDesign = design; redraw(); }));
  redrawDesigns();

  async function keep() {
    const details = { title: title.value.trim() || say('defaultTitle'), author: name.value.trim(), cover: draft.cover, coverDesign: draft.coverDesign || 'plain' };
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
        h('p', { class: 'label' }, say('coverColour')), colours,
        h('p', { class: 'label' }, say('coverDesign')), designs,
        h('div', { class: 'stack' },
          button(say('drawOnCover'), async () => { await keep(); app.go('draw', { fresh }); }),
          fresh ? h('p', { class: 'soft' }, say('coverLater')) : null,
          button(say(fresh ? 'openBook' : 'saveCover'), finish, 'main big')))),
  };
}

export async function drawScreen({ fresh = false }, app) {
  const book = await getBook();
  const strokes = copyStrokes(book.drawing);
  const before = JSON.stringify(strokes);
  let width = 4;
  let ink = 'gold';
  let active = null;
  let pointer = null;

  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${DRAW_W} ${DRAW_H}`);
  svg.setAttribute('class', 'cover-drawing drawing-surface');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', say('drawTitle'));
  const render = () => svg.replaceChildren(...strokes.map((stroke) => strokePath(stroke, book.cover)));
  render();

  const point = (event) => {
    const box = svg.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * DRAW_W;
    const y = ((event.clientY - box.top) / box.height) * DRAW_H;
    // A line may run a little way off the cover, as it would on a real one.
    const keep = (value, size) => Math.round(Math.min(size + 30, Math.max(-30, value)) * 10) / 10;
    return [keep(x, DRAW_W), keep(y, DRAW_H)];
  };
  // One finger draws at a time: a resting palm or a second finger is ignored.
  svg.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (active || event.button > 0) return;
    pointer = event.pointerId;
    svg.setPointerCapture(pointer);
    active = { width, ink, points: [point(event)] };
    strokes.push(active);
    render();
  });
  svg.addEventListener('pointermove', (event) => {
    if (!active || event.pointerId !== pointer) return;
    const between = event.getCoalescedEvents?.() || [];
    for (const step of between.length ? between : [event]) {
      const next = point(step);
      const last = active.points[active.points.length - 1];
      if (Math.abs(next[0] - last[0]) + Math.abs(next[1] - last[1]) >= 1.5) active.points.push(next);
    }
    svg.lastChild.replaceWith(strokePath(active, book.cover));
  });
  const end = (event) => { if (active && event.pointerId === pointer) { active = null; store(); } };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);

  // Every finished stroke is saved at once, like every word.
  let saving = Promise.resolve();
  function store() {
    const drawing = { width: DRAW_W, height: DRAW_H, strokes: copyStrokes({ strokes }) };
    saving = saving.then(() => saveBook({ drawing })).catch((error) => console.error(error));
    return saving;
  }

  const pens = choices('pens', say('penSize'), 'pen',
    [[2, 'penThin'], [4, 'penMedium'], [8, 'penThick']].map(([value, word]) => ({ value, text: say(word), sample: h('span', { class: `pen-sample pen-${value}` }) })),
    width, (value) => { width = value; });
  const inks = choices('inks', say('penColour'), 'ink',
    Object.keys(INKS).map((value) => {
      const sample = h('span', { class: 'ink-sample' });
      sample.style.setProperty('--ink-colour', inkOnCover(value, book.cover));
      return { value, text: value === 'chalk' && coverOf(book.cover).light ? say('chalkOnLight') : WORDS.inks[value], sample };
    }), ink, (value) => { ink = value; });

  return {
    screen: h('main', { class: 'screen centre' },
      h('article', { class: 'paper card drawing-card' },
        h('h1', {}, say('drawTitle')),
        h('p', { class: 'soft' }, say('drawHint')),
        coverView(book, svg),
        h('div', { class: 'drawing-tools' },
        inks,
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
            h('div', { class: 'cover', 'data-cover': book.cover }, drawingElement(earlier.drawing, book.cover)),
            button(say('bringDrawingBack'), async () => {
              close();
              await saving;
              const current = await getBook();
              const kept = current.drawing?.strokes?.length ? [...current.earlierDrawings, { clearedAt: new Date().toISOString(), drawing: current.drawing }] : current.earlierDrawings;
              strokes.length = 0;
              strokes.push(...copyStrokes(earlier.drawing));
              render();
              await saveBook({ earlierDrawings: kept });
              store();
            }, 'small')))),
          h('div', { class: 'row' }, button(say('close'), close, 'main')),
        ]))) : null,
        h('div', { class: 'stack' }, button(say('done'), async () => { await saving; app.go('cover', { fresh }); }, 'main big'))))),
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
      h('div', { class: 'contents-top' }, whereLine(book.title, say('contents')), darkButton()),
      notice,
      updateMessage(),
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

  const paged = !print; // the printer makes its own pages
  const leaf = (...inside) => h('section', { class: 'paper leaf' }, ...inside);
  const bookArea = h('div', { class: 'book' });
  const whereNow = h('span', { dir: 'auto' });
  let places = []; // { leaf, chapter, number } for the line that says where you are

  function storyBlocks(chapter, story, opens) {
    return [
      opens ? h('h2', { dir: 'auto' }, chapter.title) : null,
      story.title.trim() ? h('h3', { dir: 'auto' }, story.title) : null,
      story.questionText ? h('p', { class: 'question', dir: 'auto' }, story.questionText) : null,
      ...paragraphsOf(story.text).map(({ text, pause }) => h('p', { class: pause ? 'words pause' : 'words', dir: 'auto' }, text)),
    ].filter(Boolean);
  }

  const editButton = (story) => h('p', { class: 'edit-story no-print' }, button(say('editStory'), () => app.go('write', { id: story.id }), 'small quiet'));

  function layout(split) {
    const list = shown.flatMap(({ chapter, stories: inChapter }) => inChapter.map((story, index) => {
      const blocks = storyBlocks(chapter, story, index === 0);
      const first = leaf(blocks);
      first.id = `story-${story.id}`;
      first.classList.toggle('opens-chapter', index === 0);
      return { chapter, story, blocks, leaves: [first] };
    }));
    const contents = h('section', { class: 'paper leaf book-contents' }, h('h2', {}, say('contents')));
    bookArea.replaceChildren(
      book.dedication ? h('section', { class: 'paper leaf dedication' },
        h('p', { class: 'dedication-note', dir: 'auto' }, book.dedication),
        book.helperName ? h('p', { class: 'dedication-from', dir: 'auto' }, book.helperName) : null) : '',
      contents, ...list.map((entry) => entry.leaves[0]));

    if (split) {
      // Measure everything first, then move things: much quicker on a long book.
      for (const entry of list) {
        const words = entry.blocks.find((block) => block.classList.contains('words'));
        if (!words) continue;
        const lineHeight = parseFloat(getComputedStyle(words).lineHeight);
        const plan = planPages(entry.blocks.map((block) => {
          const box = block.getBoundingClientRect();
          return { top: box.top, bottom: box.bottom, lines: block.classList.contains('words') ? Math.round(box.height / lineHeight) : 0 };
        }), lineHeight);
        entry.pages = plan.map((page) => page.map(({ block, from, to }) => {
          const whole = entry.blocks[block];
          const last = whole.classList.contains('words') ? Math.round(whole.getBoundingClientRect().height / lineHeight) : 0;
          if (!last || (from === 0 && to === last)) return { whole };
          return { whole, start: from ? lineOffset(whole, from, lineHeight) : 0, end: to === last ? undefined : lineOffset(whole, to, lineHeight) };
        }));
      }
      for (const entry of list) {
        if (!entry.pages) continue;
        const pieces = entry.pages.map((page) => page.map(({ whole, start, end }) => {
          if (start === undefined) return whole;
          const piece = whole.cloneNode(false);
          piece.textContent = whole.textContent.slice(start, end);
          return piece;
        }));
        entry.leaves[0].replaceChildren(...pieces[0]);
        for (const page of pieces.slice(1)) {
          const next = leaf(page);
          entry.leaves[entry.leaves.length - 1].after(next);
          entry.leaves.push(next);
        }
      }
    }

    places = list.flatMap((entry) => entry.leaves.map((element) => ({ leaf: element, chapter: entry.chapter, entry })));
    places.forEach((place, index) => {
      place.number = index + 1;
      if (split) place.leaf.append(h('p', { class: 'page-number' }, String(index + 1)));
    });
    for (const entry of list) {
      const last = entry.leaves[entry.leaves.length - 1];
      last.append(editButton(entry.story));
      if (split) last.append(last.querySelector('.page-number'));
    }
    contents.append(...shown.map(({ chapter }) => h('div', {},
      h('p', { class: 'chapter-name', dir: 'auto' }, chapter.title),
      h('ul', {}, list.filter((entry) => entry.chapter === chapter).map((entry) => h('li', {}, h('a', { href: `#story-${entry.story.id}`, onclick: (event) => {
        event.preventDefault();
        entry.leaves[0].scrollIntoView();
      } }, h('span', { dir: 'auto' }, storyLabel(entry.story)), split ? h('span', { class: 'contents-page', 'aria-label': say('pageMark', { n: places.find((p) => p.entry === entry).number }) }, String(places.find((p) => p.entry === entry).number)) : null)))))));
    showPlace();
  }

  const pageInView = () => {
    const line = window.innerHeight * 0.4;
    return places.findLast?.((place) => place.leaf.getBoundingClientRect().top <= line) || null;
  };
  function showPlace() {
    const place = pageInView();
    whereNow.textContent = place ? `${place.chapter.title} \u203a ${say('wherePage', { n: place.number, of: places.length })}` : say('reading');
  }

  // A new text size or window shape means new pages; stay with the same story.
  function layoutAgain(split = true) {
    if (!bookArea.isConnected) return;
    const place = pageInView();
    const story = place?.entry.story.id;
    const pagesIn = place ? place.entry.leaves.indexOf(place.leaf) / place.entry.leaves.length : 0;
    layout(split);
    const again = places.filter((p) => p.entry.story.id === story);
    if (split && again.length) again[Math.floor(pagesIn * again.length)].leaf.scrollIntoView();
  }
  let shape = '';
  const shapeNow = () => `${window.innerWidth} ${JSON.stringify(readSettings())}`;
  const onResize = () => { if (paged && shapeNow() !== shape) { shape = shapeNow(); layoutAgain(); } };
  const beforePrint = () => layoutAgain(false);
  const afterPrint = () => { if (paged) layoutAgain(true); };

  const nothing = h('article', { class: 'paper leaf' }, h('p', {}, say('nothingToRead')), h('div', { class: 'stack no-print' }, button(say('writeAStory'), () => app.go('questions'))));

  return {
    place: print ? undefined : { name: 'read', params: {} },
    screen: h('main', { class: 'screen read' },
      h('header', { class: 'bar no-print' }, button(say('contents'), () => app.go('contents')), h('span', { class: 'bar-gap' }),
        darkButton(), button(say('textSize'), () => app.sheets.textSize()),
        whereLine(book?.title || say('defaultTitle'), whereNow)),
      h('div', { class: 'book-cover-page' }, coverView(book)),
      shown.length ? bookArea : nothing),
    shown() {
      if (!shown.length) return;
      shape = shapeNow();
      layout(paged);
      window.addEventListener('scroll', showPlace, { passive: true });
      window.addEventListener('resize', onResize);
      window.addEventListener('beforeprint', beforePrint);
      window.addEventListener('afterprint', afterPrint);
      document.fonts?.ready.then(() => { if (paged && document.fonts.size) layoutAgainIfMoved(); });
      if (print) setTimeout(() => window.print(), 400);
    },
    leave() {
      window.removeEventListener('scroll', showPlace);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
    },
  };

  // The book's own letters can arrive just after the first layout.
  function layoutAgainIfMoved() {
    if (bookArea.isConnected && window.scrollY === 0) layout(true); else layoutAgain();
  }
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
          if (step) settings.sizeChosen = true; // from now on their choice wins over the phone's setting
          applySettings(settings);
          smaller.disabled = settings.size === 1;
          bigger.disabled = settings.size === MAX_SIZE;
          window.dispatchEvent(new Event('resize'));
        }
        change(0);
        const papers = choices('papers', say('paper'), 'paper',
          Object.keys(WORDS.papers).map((value) => ({ value, text: WORDS.papers[value], sample: h('span', { class: `paper-sample paper-${value}` }, 'Aa') })),
          settings.paper, (value) => { settings.paper = value; if (value !== 'night') settings.light = value; applySettings(settings); });
        const letters = choices('letters', say('letters'), 'letters',
          Object.keys(WORDS.letterKinds).map((value) => ({ value, text: WORDS.letterKinds[value], sample: h('span', { class: `letter-sample letters-${value}` }, 'Aa') })),
          settings.letters, (value) => { settings.letters = value; applySettings(settings); window.dispatchEvent(new Event('resize')); });
        return [h('div', { class: 'row' }, smaller, bigger), sample,
          h('p', { class: 'label' }, say('letters')), letters,
          h('p', { class: 'label' }, say('paper')), papers,
          h('div', { class: 'row' }, button(say('done'), close, 'main'))];
      });
    },

    storyMore(id, { flush }) {
      openSheet(say('more'), (close) => h('div', { class: 'stack' },
        button(say('howToTalk'), () => { close(); talkSheet(); }),
        darkButton(''),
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

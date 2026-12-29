// The writing page: one story on one sheet of paper.
// The page is an ordinary <textarea>, so every keyboard and dictation tool works.
// Saving rules: docs/PLAN.md sections 6.2 and 6.3.

import { say, detectDevice } from './words.js';
import { h, button, whereLine, openSheet, ownTap } from './ui.js';
import {
  getStory, getBook, writeStory, addVersion, leaveStory, restoreVersion, listStories, listChapters,
  writeDraft, clearDraft, isBigRemoval, newId, deviceId,
} from './book.js';
import { saveCopy } from './bookfile.js';
import { describe, confirmed, nudge, onChange } from './cloud.js';
import { settleClash } from './book.js';
import { PAGE_LINES } from './pages.js';

const SAVE_DELAY = 250;        // ms after the last change
const CHECK_EVERY = 2000;      // ms: catches text put in without the usual events
const TIMED_VERSION = 5 * 60 * 1000;
const BIG_DRAFT = 100000;      // characters

export async function writeScreen({ id }, app) {
  const story = await getStory(id);
  if (!story || story.removedAt) return { redirect: ['contents', {}] };

  const [stories, chapters, book] = await Promise.all([listStories(), listChapters(), getBook()]);
  const index = stories.findIndex((s) => s.id === id);
  const previous = stories[index - 1];
  const next = stories[index + 1];
  const chapter = chapters.find((c) => c.id === story.chapterId);
  const touch = detectDevice() !== 'computer';
  const sitting = newId();
  const device = await deviceId();

  let seen = story.changeCount;                       // the change count this window last saw
  let saved = { title: story.title, text: story.text }; // what storage holds
  let peak = { ...saved };                            // the fullest text since the last kept version
  let lastSeenValue = story.text;
  let lastDraftAt = 0;
  let saveTimer = null;
  let pending = false;
  let queue = Promise.resolve();
  let closed = false;

  const status = h('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
  const notice = h('div', { class: 'notice', hidden: true });
  const title = h('input', {
    class: 'story-title', type: 'text', dir: 'auto', value: story.title,
    placeholder: say('titlePlaceholder'), 'aria-label': say('titleLabel'),
    autocomplete: 'off', enterkeyhint: 'next',
  });
  const page = h('textarea', {
    class: 'story-page', dir: 'auto', rows: '8',
    placeholder: say(touch ? 'pagePlaceholderTouch' : 'pagePlaceholderComputer'),
    'aria-label': say('pageLabel'),
  });
  page.value = story.text;
  if (app.readOnly) { page.readOnly = true; title.readOnly = true; }

  const pageCount = h('span', {}); // "Page 2 of 3"
  const bar = h('header', { class: 'bar' },
    button(say('contents'), () => app.go('contents')),
    h('span', { class: 'bar-gap' }),
    button(say('more'), () => app.sheets.storyMore(id, { flush })),
    whereLine(book.title, chapter ? chapter.title : '',
      say('whereStory', { n: stories.filter((s) => s.chapterId === story.chapterId).findIndex((s) => s.id === id) + 1, of: stories.filter((s) => s.chapterId === story.chapterId).length }),
      pageCount));

  // The status line and notices sit at the top of the story. One that matters (a failed save,
  // "Put it back") must be seen from anywhere in a long story, so it is held in view, just
  // below the buttons, or at the top of what is visible when the keyboard has pushed those away.
  const messages = h('div', { class: 'messages' }, status, notice);
  const slot = h('div', { class: 'messages-slot' }, messages);
  let slotHeight = 0;
  function placeMessages() {
    if (!slot.isConnected) return;
    const view = window.visualViewport;
    const matters = !notice.hidden || status.dataset.kind === 'failed' || app.readOnly;
    const top = Math.max(view?.offsetTop || 0, bar.getBoundingClientRect().bottom);
    const passed = slot.getBoundingClientRect().top < top - 1;
    const hold = matters && passed;
    if (!passed) slotHeight = messages.offsetHeight;
    // Once scrolled past, its place keeps one height, so a new message never moves the words being written.
    slot.style.height = passed ? `${slotHeight}px` : '';
    messages.classList.toggle('held', hold);
    messages.style.top = hold ? `${top}px` : '';
    messages.style.maxHeight = hold ? `${Math.max(80, (view?.offsetTop || 0) + (view?.height || window.innerHeight) - top - 90)}px` : '';
  }

  let shownStatus = '';
  function setStatus(kind) {
    // Redrawing the same line would make a tap on its button miss.
    // A page with no words yet has nothing to send, so it makes no claim about Drive.
    const blank = !story.everWritten && !saved.text.trim() && !saved.title.trim();
    const line = kind === 'saved' ? (blank ? { text: say('savedDevice') } : describe(confirmed(id, seen))) : null;
    const now = JSON.stringify([kind, app.readOnly, line?.text, line?.label]);
    if (now === shownStatus) return;
    shownStatus = now;
    status.dataset.kind = kind;
    status.replaceChildren();
    if (app.readOnly) {
      status.append(say('otherWindow'), ' ', button(say('writeHere'), () => app.takeOver(), 'small'));
    } else if (kind === 'saving') {
      status.append(say('saving'));
    } else if (kind === 'saved') {
      status.append(h('span', { class: 'tick', 'aria-hidden': 'true' }, '✓ '), line.text);
      if (line.action) {
        const act = button(line.label, line.action, 'small');
        act.dataset.ownTap = '1';
        status.append(' ', act);
      }
    } else {
      status.append(say('saveFailed'), ' ', ownTap(button(say('saveCopyNow'), () => saveCopy({ override: { id, title: title.value, text: page.value } }), 'small')));
    }
    placeMessages();
  }

  function showNotice(message, actionLabel, action) {
    notice.replaceChildren(
      h('span', {}, message), ' ',
      actionLabel ? button(actionLabel, async () => { await action(); notice.hidden = true; placeMessages(); }, 'small') : null,
      button(say('close'), () => { notice.hidden = true; placeMessages(); }, 'small quiet'));
    notice.hidden = false;
    placeMessages();
  }

  // The story is one text box, so that typing, talking and undo stay dependable.
  // It is shown as book pages: a slim gap every PAGE_LINES lines, behind the words
  // so it can never cover them, and "Page 2 of 3" in the line above.
  const marks = h('div', { class: 'page-marks', 'aria-hidden': 'true' });
  let pageHeight = 0;
  let pages = 1;

  function layoutPages() {
    const lineHeight = parseFloat(getComputedStyle(page).lineHeight) || 32;
    pageHeight = lineHeight * PAGE_LINES;
    const written = page.value ? page.scrollHeight : 0;
    pages = Math.max(1, Math.ceil((written - lineHeight / 2) / pageHeight));
    marks.replaceChildren();
    for (let n = 2; n <= pages; n += 1) {
      const mark = h('div', { class: 'page-mark' });
      mark.style.top = `${(n - 1) * pageHeight}px`;
      marks.append(mark);
    }
    showPage();
  }

  function showPage() {
    if (!pageHeight) return;
    const top = page.getBoundingClientRect().top;
    const middle = window.innerHeight * 0.4 - top;
    const current = Math.min(pages, Math.max(1, Math.floor(middle / pageHeight) + 1));
    pageCount.textContent = say('wherePage', { n: current, of: pages });
  }

  function grow() {
    if (!CSS.supports('field-sizing', 'content')) {
      const scrollY = window.scrollY;
      page.style.height = 'auto';
      page.style.height = `${page.scrollHeight + 4}px`;
      window.scrollTo(0, scrollY);
    }
    layoutPages();
  }
  const onScroll = () => { showPage(); placeMessages(); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.visualViewport?.addEventListener('scroll', placeMessages);
  window.visualViewport?.addEventListener('resize', placeMessages);
  window.addEventListener('resize', grow);

  function draft(force = false) {
    const nowMs = Date.now();
    if (!force && page.value.length > BIG_DRAFT && nowMs - lastDraftAt < 1000) return;
    lastDraftAt = nowMs;
    writeDraft({ id, chapterId: story.chapterId, title: title.value, text: page.value, count: seen + 1 });
  }

  async function saveNow() {
    pending = false;
    const current = { title: title.value, text: page.value };
    if (current.title === saved.title && current.text === saved.text) { setStatus('saved'); return; }
    const keep = isBigRemoval(peak.text, current.text) ? peak : null;
    try {
      const result = await writeStory(id, current, seen, { keep, sitting });
      if (!result.ok) {
        // Another window wrote this story in between. Its words stand; ours were kept as a version.
        seen = result.story.changeCount;
        saved = { title: result.story.title, text: result.story.text };
        peak = { ...saved };
        title.value = saved.title; page.value = saved.text; lastSeenValue = saved.text;
        grow();
        setStatus('saved');
        return;
      }
      seen = result.story.changeCount;
      saved = current;
      if (keep || current.text.length >= peak.text.length) peak = { ...current };
      if (title.value === current.title && page.value === current.text) {
        clearDraft(id, seen);
        setStatus('saved');
      }
      nudge();
      if (result.keptVersion) {
        const versionNumber = result.keptVersion;
        showNotice(say('bigRemoval'), say('putItBack'), async () => {
          await flush();
          const restored = await restoreVersion(id, versionNumber);
          seen = restored.changeCount;
          saved = { title: restored.title, text: restored.text };
          peak = { ...saved };
          title.value = saved.title; page.value = saved.text; lastSeenValue = saved.text;
          grow();
          setStatus('saved');
        });
      }
    } catch (error) {
      console.error('Save failed', error);
      setStatus('failed');
      if (!closed) { clearTimeout(saveTimer); saveTimer = setTimeout(schedule, 3000, 0); }
    }
  }

  function schedule(delay = SAVE_DELAY) {
    clearTimeout(saveTimer);
    pending = true;
    saveTimer = setTimeout(() => { queue = queue.then(saveNow); }, delay);
  }

  function flush() {
    clearTimeout(saveTimer);
    queue = queue.then(saveNow);
    return queue;
  }

  function changed() {
    if (app.readOnly) return;
    lastSeenValue = page.value;
    // Leaving the field reports a change even when these words are already saved.
    if (page.value === saved.text && title.value === saved.title && !pending && status.dataset.kind === 'saved') return;
    if (status.dataset.kind !== 'failed') setStatus('saving');
    draft();
    grow();
    schedule();
  }

  // Notices about the copy in Drive.
  function driveNotice(what) {
    const versions = () => app.go('versions', { id });
    if (what.kind === 'shrunk') showNotice(say('shrunk'), say('seeVersions'), versions);
    if (what.kind === 'docs-edit') showNotice(say(what.adopted ? 'docsEdit' : 'docsEditKept'), say('seeVersions'), versions);
    if (what.kind === 'folder-remade') showNotice(say('folderRemade'));
  }
  function showClash(other) {
    showNotice(say('clash'), say('seeOther'), () => {
      const settle = (close, use) => async () => {
        close();
        await flush();
        await settleClash(id, use);
        nudge();
        app.go('write', { id }, { replace: true });
      };
      openSheet(say('otherOne'), (close) => [
        other.title ? h('p', { dir: 'auto' }, h('strong', {}, other.title)) : null,
        h('div', { class: 'reading-box', dir: 'auto' }, other.text),
        h('div', { class: 'row' }, button(say('useOther'), settle(close, true)), button(say('keepMine'), settle(close, false), 'main')),
      ]);
    });
  }
  const stopListening = onChange(() => { if (status.dataset.kind === 'saved') setStatus('saved'); });

  title.addEventListener('input', changed);
  page.addEventListener('input', changed);
  title.addEventListener('change', changed);
  page.addEventListener('change', changed);
  title.addEventListener('blur', flush);
  page.addEventListener('blur', flush);
  title.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); page.focus(); } });

  // Dictation tools can change a field without the usual events.
  const checker = setInterval(() => {
    const unsaved = page.value !== saved.text || title.value !== saved.title;
    if (page.value !== lastSeenValue || (unsaved && !pending)) changed();
  }, CHECK_EVERY);

  const versionTimer = setInterval(() => {
    if (saved.text.trim() || saved.title.trim()) {
      addVersion({ storyId: id, title: saved.title, text: saved.text, reason: 'timed', sitting, deviceId: device }).catch(() => {});
    }
  }, TIMED_VERSION);

  const onHide = () => {
    if (app.readOnly) return;
    if (title.value !== saved.title || page.value !== saved.text) draft(true);
    flush();
  };
  const onVisibility = () => { if (document.visibilityState === 'hidden') onHide(); };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onHide);

  if (story.text.trim() || story.title.trim()) {
    addVersion({ storyId: id, title: story.title, text: story.text, reason: 'opened', sitting, deviceId: device }).catch(() => {});
  }

  const screen = h('main', { class: 'screen write' },
    bar,
    slot,
    h('article', { class: 'paper page' },
      h('div', { class: 'ribbon', 'aria-hidden': 'true' }),
      h('p', { class: 'chapter-name', dir: 'auto' }, chapter ? chapter.title : ''),
      story.questionText ? h('p', { class: 'question', dir: 'auto' }, story.questionText) : null,
      app.readOnly ? null : h('p', { class: 'question-pick' }, button(say('differentQuestion'), () => app.go('questions', { forStory: id }), 'small quiet')),
      title,
      h('div', { class: 'page-wrap' }, marks, page)),
    h('nav', { class: 'turn', 'aria-label': 'Stories' },
      previous ? button(say('previousStory'), () => app.go('write', { id: previous.id })) : h('span'),
      button(say('addStory'), () => app.go('questions', { chapterId: story.chapterId }), 'main'),
      next ? button(say('nextStory'), () => app.go('write', { id: next.id })) : h('span')));

  setStatus('saved');
  requestAnimationFrame(() => { grow(); placeMessages(); });
  if (story.otherVersion && !app.readOnly) showClash(story.otherVersion);
  else if (app.pendingNotice && (!app.pendingNotice.id || app.pendingNotice.id === id)) { driveNotice(app.pendingNotice); app.pendingNotice = null; }

  return {
    screen,
    place: { name: 'write', params: { id } },
    openStory: {
      id,
      notice: driveNotice,
      // Words on screen are never changed while a field is in use or a save is unfinished.
      async canSwap() {
        if (document.hasFocus() && (document.activeElement === page || document.activeElement === title)) return false;
        await flush();
        return title.value === saved.title && page.value === saved.text;
      },
    },
    async leave() {
      closed = true;
      stopListening();
      clearInterval(checker);
      clearInterval(versionTimer);
      window.removeEventListener('scroll', onScroll);
      window.visualViewport?.removeEventListener('scroll', placeMessages);
      window.visualViewport?.removeEventListener('resize', placeMessages);
      window.removeEventListener('resize', grow);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onHide);
      if (app.readOnly) return;
      if (document.activeElement === page || document.activeElement === title) document.activeElement.blur();
      await flush();
      if (title.value !== saved.title || page.value !== saved.text) {
        // Storage refused the save. Keep the words in the emergency slot and do not tidy the story away.
        draft(true);
        return;
      }
      const outcome = await leaveStory(id, sitting);
      nudge();
      if (outcome === 'removed-empty') app.flash = { kind: 'emptied', id };
    },
  };
}

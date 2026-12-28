// The writing page: one story on one sheet of paper.
// The page is an ordinary <textarea>, so every keyboard and dictation tool works.
// Saving rules: docs/PLAN.md sections 6.2 and 6.3.

import { say, detectDevice } from './words.js';
import { h, button } from './ui.js';
import {
  getStory, writeStory, addVersion, leaveStory, restoreVersion, listStories, listChapters,
  writeDraft, clearDraft, isBigRemoval, newId, deviceId,
} from './book.js';
import { saveCopy } from './bookfile.js';

const SAVE_DELAY = 250;        // ms after the last change
const CHECK_EVERY = 2000;      // ms: catches text put in without the usual events
const TIMED_VERSION = 5 * 60 * 1000;
const BIG_DRAFT = 100000;      // characters

export async function writeScreen({ id }, app) {
  const story = await getStory(id);
  if (!story || story.removedAt) return { redirect: ['contents', {}] };

  const [stories, chapters] = await Promise.all([listStories(), listChapters()]);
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

  function setStatus(kind) {
    status.dataset.kind = kind;
    status.replaceChildren();
    if (app.readOnly) {
      status.append(say('otherWindow'), ' ', button(say('writeHere'), () => app.takeOver(), 'small'));
    } else if (kind === 'saving') {
      status.append(say('saving'));
    } else if (kind === 'saved') {
      status.append(h('span', { class: 'tick', 'aria-hidden': 'true' }, '✓ '), say('savedDevice'));
    } else {
      status.append(say('saveFailed'), ' ', button(say('saveCopyNow'), () => saveCopy({ override: { id, title: title.value, text: page.value } }), 'small'));
    }
  }

  function showNotice(message, actionLabel, action) {
    notice.replaceChildren(
      h('span', {}, message), ' ',
      actionLabel ? button(actionLabel, async () => { await action(); notice.hidden = true; }, 'small') : null,
      button(say('close'), () => { notice.hidden = true; }, 'small quiet'));
    notice.hidden = false;
  }

  function grow() {
    if (CSS.supports('field-sizing', 'content')) return;
    const scrollY = window.scrollY;
    page.style.height = 'auto';
    page.style.height = `${page.scrollHeight + 4}px`;
    window.scrollTo(0, scrollY);
  }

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
    if (status.dataset.kind !== 'failed') setStatus('saving');
    draft();
    grow();
    schedule();
  }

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
    h('header', { class: 'bar' },
      button(say('contents'), () => app.go('contents')),
      h('span', { class: 'bar-gap' }),
      button(say('textSize'), () => app.sheets.textSize()),
      button(say('more'), () => app.sheets.storyMore(id, { flush }))),
    status,
    notice,
    h('article', { class: 'paper page' },
      h('div', { class: 'ribbon', 'aria-hidden': 'true' }),
      h('p', { class: 'chapter-name', dir: 'auto' }, chapter ? chapter.title : ''),
      story.questionText ? h('p', { class: 'question', dir: 'auto' }, story.questionText) : null,
      app.readOnly ? null : h('p', { class: 'question-pick' }, button(say('differentQuestion'), () => app.go('questions', { forStory: id }), 'small quiet')),
      title,
      page),
    h('nav', { class: 'turn', 'aria-label': 'Stories' },
      previous ? button(say('previousStory'), () => app.go('write', { id: previous.id })) : h('span'),
      button(say('addStory'), () => app.go('questions', { chapterId: story.chapterId }), 'main'),
      next ? button(say('nextStory'), () => app.go('write', { id: next.id })) : h('span')));

  setStatus('saved');
  requestAnimationFrame(grow);

  return {
    screen,
    place: { name: 'write', params: { id } },
    async leave() {
      closed = true;
      clearInterval(checker);
      clearInterval(versionTimer);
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
      if (outcome === 'removed-empty') app.flash = { kind: 'emptied', id };
    },
  };
}

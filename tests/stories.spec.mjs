// Proof that stories are safe on the device. See docs/PLAN.md section 11.
import { test, expect } from '@playwright/test';
import { startBook, skipInstall, storyBox, savedLine, waitSaved, stored, wholeBookFile } from './helpers.mjs';

const LONG = 'The house had a blue door and a lemon tree in the yard. '.repeat(20).trim();
const MIXED = 'नमस्ते दुनिया\nمرحبا بالعالم\n你好，世界\nEmoji 👵🏽📖 and plain English.\n\nA line after a blank line.';

test('first opening leads to a page with a gentle question', async ({ page }) => {
  await startBook(page);
  await expect(page.getByText('What is your earliest memory?')).toBeVisible();
  await expect(page.locator('.chapter-name')).toHaveText('Early years');
});

test('words are kept as they are typed, and the book reopens where it was left', async ({ page }) => {
  await startBook(page);
  await storyBox(page).pressSequentially('I remember the smell of rain on the road.');
  await waitSaved(page);
  await page.reload();
  await expect(storyBox(page)).toHaveValue('I remember the smell of rain on the road.');
});

test('closed mid-sentence after a moment: the words are there', async ({ page, context }) => {
  await startBook(page);
  await storyBox(page).pressSequentially('We lived above the bakery and');
  await page.waitForTimeout(400);
  await page.close();
  const again = await context.newPage();
  await again.goto('/');
  await expect(storyBox(again)).toHaveValue('We lived above the bakery and');
});

test('killed before storage finished: the emergency slot brings the words back', async ({ page, context }) => {
  await startBook(page);
  await storyBox(page).fill('My mother sang while she');
  await page.close(); // no pause at all: the 250 ms save has not run
  const again = await context.newPage();
  await again.goto('/');
  await expect(storyBox(again)).toHaveValue('My mother sang while she');
  const { stories } = await stored(again);
  expect(stories.find((s) => s.text === 'My mother sang while she')).toBeTruthy();
});

test('text put in all at once with no events, the way some dictation tools do it', async ({ page }) => {
  await startBook(page);
  await storyBox(page).evaluate((el, text) => { el.value = text; }, LONG);
  await page.waitForTimeout(3000);
  await waitSaved(page);
  const { stories } = await stored(page);
  expect(stories[0].text).toBe(LONG);
});

test('a whole story replaced in one go: the full version is kept and can be put back', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill(LONG);
  await waitSaved(page);
  await storyBox(page).fill('Oops');
  await expect(page.getByText('A lot of this story was just removed.')).toBeVisible();
  const { versions } = await stored(page);
  expect(versions.some((v) => v.text === LONG)).toBe(true);
  await page.getByRole('button', { name: 'Put it back' }).click();
  await expect(storyBox(page)).toHaveValue(LONG);
  const after = await stored(page);
  expect(after.stories[0].text).toBe(LONG);
  expect(after.versions.some((v) => v.text === 'Oops')).toBe(true); // the short one is kept too
});

test('a story emptied and left is not dropped: it goes to Removed stories with its words', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill(LONG);
  await waitSaved(page);
  await storyBox(page).fill('');
  await page.getByRole('button', { name: 'Contents' }).click();
  await expect(page.getByText('A story was left empty')).toBeVisible();
  await page.getByRole('button', { name: 'Put it back' }).click();
  await expect(storyBox(page)).toHaveValue(LONG);
});

test('a story that never had a word is quietly dropped', async ({ page }) => {
  await startBook(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  await expect(page.getByText('Your stories will be listed here')).toBeVisible();
  const { stories } = await stored(page);
  expect(stories.length).toBe(0);
});

test('removing a story, then putting it back', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill('The summer of the flood.');
  await waitSaved(page);
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: 'Remove this story' }).click();
  await page.getByRole('button', { name: 'Remove it' }).click();
  await expect(page.getByText('Your stories will be listed here')).toBeVisible();
  await page.getByRole('button', { name: 'Keeping it safe' }).click();
  await page.getByRole('button', { name: 'Removed stories' }).click();
  await expect(page.getByText('What is your earliest memory?')).toBeVisible();
  await page.getByRole('button', { name: 'Put it back' }).click();
  await expect(storyBox(page)).toHaveValue('The summer of the flood.');
});

test('bringing back an old version never loses the newer one', async ({ page }) => {
  await startBook(page);
  for (const text of ['First telling.', 'Second telling, longer.', 'Third telling, the longest of all.']) {
    await storyBox(page).fill(text);
    await waitSaved(page);
    await page.getByRole('button', { name: 'Contents' }).click();
    await page.getByRole('button', { name: /^Continue/ }).click();
  }
  const before = await stored(page);
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: 'Earlier versions of this story' }).click();
  await page.getByRole('button', { name: /2 words/ }).first().click();
  await page.getByRole('button', { name: 'Bring this version back' }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(storyBox(page)).toHaveValue('First telling.');
  const after = await stored(page);
  for (const version of before.versions) {
    expect(after.versions.find((v) => v.n === version.n)?.text).toBe(version.text);
  }
  expect(after.versions.some((v) => v.text === 'Third telling, the longest of all.')).toBe(true);
  expect(after.versions.length).toBeGreaterThan(before.versions.length);
});

test('any language and script is kept exactly', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill(MIXED);
  await waitSaved(page);
  await page.reload();
  await expect(storyBox(page)).toHaveValue(MIXED);
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.getByRole('button', { name: 'Read my book' }).click();
  await expect(page.getByText('مرحبا بالعالم')).toBeVisible();
});

test('save a copy, wipe everything, bring it back: every character and version matches', async ({ page, browser }) => {
  await startBook(page, { name: 'Asha Rao', title: 'Rain on the Road' });
  await storyBox(page).fill(MIXED);
  await waitSaved(page);
  await page.getByRole('button', { name: 'Add a new story' }).click();
  await page.getByRole('button', { name: 'Write without a question' }).click();
  await page.getByLabel('Title of this story').fill('A second story');
  await storyBox(page).fill(LONG);
  await waitSaved(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  const before = await stored(page);
  const file = await wholeBookFile(page);

  const fresh = await browser.newContext({ baseURL: 'http://localhost:4173' }); // a clean device
  const other = await fresh.newPage();
  await skipInstall(other);
  await other.goto('/');
  await other.getByRole('button', { name: 'I already have a book and want it back' }).click();
  const chooser = other.waitForEvent('filechooser');
  await other.getByRole('button', { name: 'Choose the file' }).click();
  await (await chooser).setFiles({ name: 'Rain on the Road.html', mimeType: 'text/html', buffer: Buffer.from(file, 'utf8') });
  await other.getByRole('button', { name: 'Close' }).click();
  await expect(other.locator('.book-title')).toHaveText('Rain on the Road');
  const after = await stored(other);
  const pick = (s) => ({ id: s.id, title: s.title, text: s.text, chapterId: s.chapterId, removedAt: s.removedAt });
  const byId = (a, b) => a.id.localeCompare(b.id);
  expect(after.stories.map(pick).sort(byId)).toEqual(before.stories.map(pick).sort(byId));
  const texts = (list) => list.map((v) => `${v.storyId}|${v.title}|${v.text}`).sort();
  expect(texts(after.versions)).toEqual(texts(before.versions));
  await fresh.close();
});

test('bringing in an old copy never pushes newer writing aside', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill('The old telling.');
  await waitSaved(page);
  const oldFile = await wholeBookFile(page);
  await storyBox(page).fill('The new telling, written after the copy was made.');
  await waitSaved(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.getByRole('button', { name: 'Share or print' }).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Choose the file' }).click();
  await (await chooser).setFiles({ name: 'old.html', mimeType: 'text/html', buffer: Buffer.from(oldFile, 'utf8') });
  await page.getByRole('button', { name: 'Add the stories from the other book to this one' }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  const { stories, versions } = await stored(page);
  expect(stories[0].text).toBe('The new telling, written after the copy was made.');
  expect(versions.some((v) => v.text === 'The old telling.')).toBe(true);
});

test('a file that is not a book changes nothing', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill('Still here.');
  await waitSaved(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.getByRole('button', { name: 'Share or print' }).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Choose the file' }).click();
  await (await chooser).setFiles({ name: 'holiday.html', mimeType: 'text/html', buffer: Buffer.from('<html><body>Not a book</body></html>') });
  await expect(page.getByText('That file is not a Family Book copy')).toBeVisible();
  const { stories } = await stored(page);
  expect(stories.map((s) => s.text)).toEqual(['Still here.']);
});

test('a second window on the same device cannot write over the first', async ({ page, context }) => {
  await startBook(page);
  await storyBox(page).fill('Written in the first window.');
  await waitSaved(page);
  const second = await context.newPage();
  await second.goto('/');
  await expect(second.getByText('Your book is open in another window.')).toBeVisible();
  await expect(storyBox(second)).not.toBeEditable();
  await storyBox(page).fill('Written in the first window, and then some more.');
  await waitSaved(page);
  const { stories } = await stored(page);
  expect(stories[0].text).toBe('Written in the first window, and then some more.');
});

test('when the device refuses to save, the book says so, keeps the words, and recovers', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill('Saved before the trouble.');
  await waitSaved(page);
  await page.evaluate(() => {
    window.__put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () { throw new DOMException('Full', 'QuotaExceededError'); };
  });
  await storyBox(page).fill('Saved before the trouble. And this came after.');
  await expect(savedLine(page)).toContainText('This could not be saved');
  await expect(savedLine(page)).not.toContainText('Saved on this');
  await expect(storyBox(page)).toHaveValue('Saved before the trouble. And this came after.');
  await page.evaluate(() => { IDBObjectStore.prototype.put = window.__put; });
  await expect(savedLine(page)).toContainText('Saved on this', { timeout: 10000 });
  const { stories } = await stored(page);
  expect(stories[0].text).toBe('Saved before the trouble. And this came after.');
});

test('the rescue page can save the writing without the app', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill('Words the rescue page must find.');
  await waitSaved(page);
  // Desktop Safari offers a share sheet; this test checks the plain download path.
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); });
  await page.goto('/rescue.html');
  await expect(page.getByText('1 story was found on this device.')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save a copy of my writing' }).click();
  const path = await (await download).path();
  const fs = await import('node:fs/promises');
  expect(await fs.readFile(path, 'utf8')).toContain('Words the rescue page must find.');
});

test('the rescue page does not create an empty book on a clean device', async ({ page }) => {
  await skipInstall(page);
  await page.goto('/rescue.html');
  await expect(page.getByText('No writing was found on this device.')).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Start my book' })).toBeVisible();
  await startBook(page);
  await storyBox(page).fill('It still works.');
  await waitSaved(page);
});

test('a writer who skips Google sends nothing anywhere; only Google\'s sign-in button is fetched', async ({ page }) => {
  const elsewhere = [];
  page.on('request', (request) => { if (!request.url().startsWith('http://localhost:4173/') && !request.url().startsWith('blob:') && !request.url().startsWith('data:')) elsewhere.push(request.url()); });
  await startBook(page);
  await storyBox(page).fill(LONG);
  await waitSaved(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.getByRole('button', { name: 'Read my book' }).click();
  expect(elsewhere.filter((url) => url !== 'https://accounts.google.com/gsi/client')).toEqual([]);
  expect(elsewhere.length).toBeLessThanOrEqual(1);
});

test('drawing on the cover is kept', async ({ page }) => {
  await skipInstall(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my book' }).click();
  await page.getByRole('button', { name: 'Draw on the cover' }).click();
  const surface = page.getByRole('img', { name: 'Draw on your cover' });
  const box = await surface.boundingBox();
  await page.mouse.move(box.x + 40, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 90, { steps: 5 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Open my book' }).click();
  const drawing = await page.evaluate(async () => (await (await import('/js/store.js')).getMeta('book')).drawing);
  expect(drawing.strokes.length).toBe(1);
  expect(drawing.strokes[0].points.length).toBeGreaterThan(2);
});

test('the offline list names every file the app needs', async ({ page }) => {
  const fs = await import('node:fs/promises');
  const sw = await fs.readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const listed = [...sw.matchAll(/'((?:js|css|fonts|icons)\/[^']+|[\w.-]+\.(?:html|webmanifest))'/g)].map((m) => m[1]);
  for (const folder of ['js', 'css', 'icons']) {
    for (const name of await fs.readdir(new URL(`../${folder}/`, import.meta.url))) {
      if (name.startsWith('.')) continue;
      expect(listed, `${folder}/${name} is missing from sw.js`).toContain(`${folder}/${name}`);
    }
  }
  for (const file of listed) {
    const response = await page.request.get(`/${file}`);
    expect(response.status(), file).toBe(200);
  }
});

test('with no internet, the installed book still opens and saves', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'Playwright cannot take WebKit offline with a service worker; proven on a real iPhone instead.');
  await page.addInitScript(() => { try { localStorage.setItem('fb-offline-test', '1'); } catch {} });
  await startBook(page);
  await page.unrouteAll(); // in Firefox, Playwright's request blocking bypasses the service worker
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await storyBox(page).fill('Written with no internet at all.');
  await waitSaved(page);
  await page.reload();
  await expect(storyBox(page)).toHaveValue('Written with no internet at all.');
});

test('a gift link puts the note in the front of the book', async ({ page }) => {
  await skipInstall(page);
  const code = Buffer.from(JSON.stringify({ name: 'Sam', note: 'For you, with love.', email: '' })).toString('base64url');
  await page.goto(`/#gift=${code}`);
  await expect(page.getByText('Sam has given you a book')).toBeVisible();
  await page.getByRole('button', { name: 'Start my book' }).click();
  await page.getByRole('button', { name: 'Open my book' }).click();
  await expect(page.getByText('For you, with love.')).toBeVisible();
});

test('in a browser, the book first asks to be installed', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'A book for your life story' })).toBeVisible();
});

test('a long story shows page numbers, and the top line says where you are', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill(LONG.repeat(6));
  await waitSaved(page);
  await expect(page.locator('.page-mark').first()).toBeAttached();
  await expect(page.getByLabel('Where you are in the book')).toContainText('Early years');
  await expect(page.getByLabel('Where you are in the book')).toContainText('Story 1 of 1');
  await expect(page.getByLabel('Where you are in the book')).toContainText(/Page\s\d+\sof\s\d+/);
});

test('a story replaced by a different one of the same length: the old words are kept', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill(LONG);
  await waitSaved(page);
  const other = 'We crossed the border at night with two bags and a radio. '.repeat(20).slice(0, LONG.length);
  await storyBox(page).fill(other);
  await expect(page.getByText('A lot of this story was just removed.')).toBeVisible();
  expect((await stored(page)).versions.some((v) => v.text === LONG)).toBe(true);
});

// ---------- version 0.3.0: reading pages, covers and drawing ----------

const readBook = async (page) => {
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.getByRole('button', { name: 'Read my book' }).click();
  await expect(page.locator('.leaf').first()).toBeVisible();
};
const wordsOnPages = (page) => page.locator('.leaf .words').evaluateAll((all) => all.map((p) => p.textContent).join(''));

test('a long story is read as separate pages with a gap, and no word is lost or changed', async ({ page }) => {
  // One enormous paragraph, as talking makes; then short ones, other scripts and emoji.
  const story = `${Array.from({ length: 700 }, (_, i) => `word${i}`).join(' ')}\n\n${LONG}\n${'这是一个很长的故事，'.repeat(90)}\n${'👵🏽📖 '.repeat(260)}\n${'مرحبا بالعالم '.repeat(120)}`;
  await startBook(page);
  await storyBox(page).fill(story);
  await waitSaved(page);
  await readBook(page);
  for (const size of [2, 5, 1]) {
    await page.evaluate(async (n) => {
      const ui = await import('/js/ui.js');
      ui.applySettings({ ...ui.readSettings(), size: n });
      window.dispatchEvent(new Event('resize'));
    }, size);
    await expect(page.locator('html')).toHaveAttribute('data-size', String(size));
    expect(await wordsOnPages(page)).toBe(story.split('\n').filter((line) => line.trim()).join(''));
    const boxes = await page.locator('.leaf').evaluateAll((all) => all.map((leaf) => { const b = leaf.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, over: leaf.scrollWidth - leaf.clientWidth, lines: b.height / parseFloat(getComputedStyle(leaf).lineHeight) }; }));
    expect(boxes.length).toBeGreaterThan(4);
    for (let i = 1; i < boxes.length; i += 1) expect(boxes[i].top - boxes[i - 1].bottom).toBeGreaterThanOrEqual(16);
    for (const box of boxes) { expect(box.over).toBeLessThanOrEqual(0); expect(box.lines).toBeLessThan(42); }
  }
  const numbers = await page.locator('.page-number').allTextContents();
  expect(numbers).toEqual(numbers.map((_, i) => String(i + 1)));
  expect((await stored(page)).stories[0].text).toBe(story); // reading never touches the saved words
});

test('each story starts its own page, and the contents page leads to it', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill('The first one.');
  await waitSaved(page);
  await page.getByRole('button', { name: 'Add a new story' }).click();
  await page.getByRole('button', { name: 'Write without a question' }).click();
  await page.getByLabel('Title of this story').fill('The boat');
  await storyBox(page).fill('One.\n\n\n\nTwo, after a long pause.');
  await waitSaved(page);
  await readBook(page);
  await expect(page.locator('.page-number')).toHaveText(['1', '2']);
  await expect(page.locator('.words.pause')).toHaveText(['Two, after a long pause.']);
  await page.getByRole('link', { name: /The boat/ }).click();
  await expect(page.getByRole('heading', { name: 'The boat' })).toBeInViewport();
  await expect(page.locator('.where')).toContainText('of 2');
});

test('printing uses whole paragraphs, not the screen\'s pages', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill(LONG.repeat(6));
  await waitSaved(page);
  await readBook(page);
  expect(await page.locator('.leaf .words').count()).toBeGreaterThan(1);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(page.locator('.leaf .words')).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  expect(await page.locator('.leaf .words').count()).toBeGreaterThan(1);
});

test('cover color, design and drawing inks are kept, also in the saved copy', async ({ page }) => {
  await startBook(page);
  await page.evaluate(async () => {
    const { saveBook } = await import('/js/book.js');
    await saveBook({ drawing: { width: 300, height: 400, strokes: [{ width: 4, points: [[10, 10], [60, 60]] }] } }); // drawn before inks existed
  });
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.locator('.title-button').click();
  await page.getByRole('radio', { name: 'Linen' }).check();
  await page.getByRole('radio', { name: 'Border' }).check();
  await page.getByRole('button', { name: 'Draw on the cover' }).click();
  await page.getByRole('radio', { name: 'Rose' }).check();
  await page.getByRole('radio', { name: 'Thick' }).check();
  const box = await page.locator('.drawing-surface').boundingBox();
  await page.mouse.move(box.x + 40, box.y + 80);
  await page.mouse.down();
  await page.mouse.move(box.x + 140, box.y + 120, { steps: 8 });
  // A palm lands while the finger is drawing: it must neither draw nor end the line.
  await page.locator('.drawing-surface').evaluate((svg) => {
    for (const type of ['pointerdown', 'pointermove', 'pointerup']) svg.dispatchEvent(new PointerEvent(type, { pointerId: 99, clientX: 5, clientY: 5, bubbles: true, pointerType: 'touch' }));
  });
  await page.mouse.move(box.x + 160, box.y + 90, { steps: 4 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.reload();
  const book = await page.evaluate(async () => (await import('/js/store.js')).getMeta('book'));
  expect(book).toMatchObject({ cover: 'linen', coverDesign: 'border' });
  expect(book.drawing.strokes.map((s) => [s.ink, s.width])).toEqual([[undefined, 4], ['rose', 8]]);
  expect(book.drawing.strokes[1].points.length).toBeGreaterThan(8);
  const file = await wholeBookFile(page);
  for (const part of ['#D8C9A8', 'stroke="#6E5010"', 'stroke="#96304A"', 'M30 18H282V382H30Z']) expect(file).toContain(part);
});

test('the cover colors in the styles and in the saved copy are the same', async ({ page }) => {
  await skipInstall(page);
  await page.goto('/');
  const wrong = await page.evaluate(async () => {
    const { COVERS } = await import('/js/cover.js');
    return Object.entries(COVERS).filter(([name, { cloth, title }]) => {
      const box = document.createElement('div');
      box.className = 'cover';
      box.dataset.cover = name;
      document.body.append(box);
      const probe = document.createElement('div');
      probe.style.backgroundColor = cloth;
      probe.style.color = title;
      document.body.append(probe);
      const [a, b] = [getComputedStyle(box), getComputedStyle(probe)];
      return a.backgroundColor !== b.backgroundColor || a.color !== b.color;
    }).map(([name]) => name);
  });
  expect(wrong).toEqual([]);
});

// ---------- version 0.4.0: updating with one tap ----------

// The real files, from an address of their own, so a new version can be put out during the test.
async function release() {
  const { createServer } = await import('node:http');
  const { readFile } = await import('node:fs/promises');
  const site = { version: '9.0.0' };
  const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webmanifest: 'application/manifest+json', ttf: 'font/ttf', png: 'image/png' };
  const server = createServer(async (request, response) => {
    let path = new URL(request.url, 'http://localhost').pathname.slice(1) || 'index.html';
    try {
      let body = await readFile(new URL(`../${path}`, import.meta.url));
      if (path === 'sw.js') body = String(body).replace(/const VERSION = '[^']*'/, `const VERSION = '${site.version}'`);
      if (path === 'js/book.js') body = String(body).replace(/APP_VERSION = '[^']*'/, `APP_VERSION = '${site.version}'`);
      response.writeHead(200, { 'Content-Type': types[path.split('.').pop()] || 'text/plain', 'Cache-Control': 'no-store' });
      response.end(body);
    } catch { response.writeHead(404); response.end(); }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  site.address = `http://localhost:${server.address().port}/`;
  site.close = () => { server.closeAllConnections(); server.close(); };
  return site;
}
const versionOf = (page) => page.evaluate(async () => (await import('/js/book.js')).APP_VERSION);
const lookForUpdate = (page) => page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); });

test('a new version is offered on the contents page only, and one tap switches with every word kept', async ({ browser }) => {
  const site = await release();
  const context = await browser.newContext({ baseURL: site.address });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem('fb-offline-test', '1'));
    await startBook(page);
    await page.unrouteAll();
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await storyBox(page).fill('Before the update.');
    await waitSaved(page);
    await page.getByRole('button', { name: 'Contents' }).click();
    await expect(page.getByRole('button', { name: 'Read my book' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Update now' })).toBeHidden(); // the first copy is not an update

    await page.getByRole('button', { name: /^Continue/ }).click();
    site.version = '9.1.0';
    await lookForUpdate(page);
    await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.ready).waiting));
    await storyBox(page).fill('Before the update. Typed just before it.');
    await expect(page.getByRole('button', { name: 'Update now' })).toHaveCount(0); // never while writing
    expect(await versionOf(page)).toBe('9.0.0');

    await page.getByRole('button', { name: 'Contents' }).click(); // at once, without waiting for the save
    await page.getByRole('button', { name: 'Update now' }).click();
    await expect.poll(() => versionOf(page).catch(() => ''), { timeout: 15000 }).toBe('9.1.0');
    await expect(page.getByRole('button', { name: 'Read my book' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Update now' })).toBeHidden();
    await page.getByRole('button', { name: /^Continue/ }).click();
    await expect(storyBox(page)).toHaveValue('Before the update. Typed just before it.');
  } finally { await context.close(); site.close(); }
});

test('updating in one window never reloads another', async ({ browser }) => {
  const site = await release();
  const context = await browser.newContext({ baseURL: site.address });
  try {
    const writer = await context.newPage();
    await writer.addInitScript(() => localStorage.setItem('fb-offline-test', '1'));
    await startBook(writer);
    await writer.unrouteAll();
    await writer.evaluate(() => navigator.serviceWorker.ready);
    await writer.reload();
    await writer.waitForFunction(() => navigator.serviceWorker.controller !== null);
    const other = await context.newPage();
    await other.goto('/');
    await other.getByRole('button', { name: 'Contents' }).click();
    await writer.evaluate(() => { window.sameWindow = true; });
    site.version = '9.1.0';
    await lookForUpdate(other);
    await other.getByRole('button', { name: 'Update now' }).click();
    await expect.poll(() => versionOf(other).catch(() => ''), { timeout: 15000 }).toBe('9.1.0');
    await storyBox(writer).fill('Still writing here.');
    await waitSaved(writer);
    expect(await writer.evaluate(() => window.sameWindow)).toBe(true);
    await writer.getByRole('button', { name: 'Contents' }).click();
    await writer.getByRole('button', { name: 'Update now' }).click();
    await expect.poll(() => writer.evaluate(() => window.sameWindow === undefined).catch(() => false)).toBe(true);
    await expect(writer.getByRole('button', { name: 'Update now' })).toBeHidden();
  } finally { await context.close(); site.close(); }
});

test('every design shows on the cover, with a drawing and without', async ({ page }) => {
  await startBook(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  await expect(page.locator('.title-button')).toBeVisible();
  for (const drawn of [false, true]) {
    if (drawn) {
      await page.evaluate(async () => {
        await (await import('/js/book.js')).saveBook({ drawing: { width: 300, height: 400, strokes: [{ width: 4, points: [[90, 120], [160, 180]] }] } });
      });
    }
    await page.reload();
    await page.locator('.title-button').click();
    await expect(page.locator('.cover-designs').getByRole('radio').first()).toBeAttached();
    const designs = await page.locator('.cover-designs').getByRole('radio').all();
    expect(designs.length).toBeGreaterThanOrEqual(12);
    const looks = new Set();
    for (const [index, design] of designs.entries()) {
      await design.check();
      const art = page.locator('.cover-preview .cover-design');
      if (index === 0) { await expect(art).toHaveCount(0); continue; }
      const paths = await art.locator('path').evaluateAll((all) => all.map((p) => p.getAttribute('d') + p.getAttribute('transform')));
      expect(paths.join()).not.toMatch(/NaN|undefined/);
      looks.add(paths.join());
    }
    expect(looks.size).toBe(designs.length - 1);
    await page.getByRole('button', { name: 'Contents' }).or(page.getByRole('button', { name: 'Keep this cover' })).or(page.locator('.btn.main.big')).first().click();
    await expect(page.getByRole('button', { name: 'Read my book' })).toBeVisible();
  }
});

test('dark mode is one tap, is remembered, and goes back to the same light paper', async ({ page }) => {
  await startBook(page);
  await page.evaluate(async () => { const ui = await import('/js/ui.js'); ui.applySettings({ ...ui.readSettings(), paper: 'white' }); });
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.getByRole('button', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-paper', 'night');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-paper', 'night');
  await page.getByRole('button', { name: 'Light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-paper', 'white');
  await expect(page.getByRole('button', { name: 'Dark mode' })).toBeVisible();
});

test('the drawing page shows the design and the words exactly where the finished cover has them', async ({ page }) => {
  await startBook(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  // Where each part sits, as a share of the cover, whatever size the cover is.
  const layout = (selector) => page.locator(selector).evaluate((cover) => {
    const box = cover.getBoundingClientRect();
    return ['.cover-title', '.cover-author', '.cover-design'].flatMap((part) => {
      const at = cover.querySelector(part).getBoundingClientRect();
      return [(at.left - box.left) / box.width, (at.top - box.top) / box.height, at.width / box.width, at.height / box.height];
    });
  });
  for (const design of ['Border', 'Flowers', 'Birds']) {
    await page.locator('.title-button').click();
    await page.getByLabel('Your name, as you would like it on the cover').fill('Asha Rao');
    await page.getByRole('radio', { name: design }).check();
    await page.getByRole('button', { name: 'Draw on the cover' }).click();
    const whileDrawing = await layout('.drawing-cover');
    const shapes = await page.locator('.drawing-cover .cover-design path').count();
    // A line that starts on the title is still a line.
    const title = await page.locator('.drawing-cover .cover-title').boundingBox();
    const before = await page.locator('.drawing-surface path').count();
    await page.mouse.move(title.x + title.width / 2, title.y + title.height / 2);
    await page.mouse.down();
    await page.mouse.move(title.x + title.width / 2 + 40, title.y + 40, { steps: 5 });
    await page.mouse.up();
    await expect(page.locator('.drawing-surface path')).toHaveCount(before + 1);
    await page.getByRole('button', { name: 'Done' }).click();
    const finished = await layout('.cover-preview .cover');
    whileDrawing.forEach((value, i) => expect(Math.abs(value - finished[i])).toBeLessThan(0.02));
    expect(await page.locator('.cover-preview .cover-design path').count()).toBe(shapes);
    await page.getByRole('button', { name: 'Done' }).click();
  }
});

test('the design picked while starting a new book is kept when drawing first', async ({ page }) => {
  await skipInstall(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my book' }).click();
  await page.getByRole('radio', { name: 'Plum' }).check();
  await page.getByRole('radio', { name: 'Sunrise' }).check();
  await page.getByRole('button', { name: 'Draw on the cover' }).click();
  await expect(page.locator('.drawing-cover .cover-design')).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('radio', { name: 'Sunrise' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Plum' })).toBeChecked();
});

test('the design picked for a new book is kept without drawing', async ({ page }) => {
  await skipInstall(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my book' }).click();
  await page.getByRole('radio', { name: 'Hills' }).check();
  await page.getByRole('button', { name: 'Open my book' }).click();
  await expect.poll(() => page.evaluate(async () => (await (await import('/js/store.js')).getMeta('book'))?.coverDesign)).toBe('hills');
});

// ---------- comfort on a phone ----------
const inSight = (page, selector) => page.evaluate((s) => {
  const box = document.querySelector(s).getBoundingClientRect();
  return box.height > 0 && box.top >= document.querySelector('.bar').getBoundingClientRect().bottom - 1 && box.bottom <= window.innerHeight;
}, selector);
const farDown = async (page) => { await page.evaluate(() => window.scrollTo(0, 1200)); await page.waitForTimeout(150); };

test('far down a long story, a failed save and "Put it back" stay in sight and nothing jumps', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await startBook(page);
  await storyBox(page).fill('We walked to the market early.\n'.repeat(90));
  await waitSaved(page);
  await farDown(page);
  const textTop = () => storyBox(page).evaluate((el) => el.getBoundingClientRect().top);
  const before = await textTop();
  await page.evaluate(() => { window.realPut = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await storyBox(page).evaluate((el) => { el.value += 'More.'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await expect(page.locator('.status')).toHaveAttribute('data-kind', 'failed');
  expect(await inSight(page, '.status')).toBe(true);
  await expect(page.getByRole('button', { name: 'Save a copy now' })).toBeVisible();
  expect(Math.abs(await textTop() - before)).toBeLessThan(2);
  // Back at the top it returns to its ordinary place.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator('.messages')).not.toHaveClass(/held/);
  await farDown(page);
  await expect(page.locator('.messages')).toHaveClass(/held/);
  // It goes away by itself once saving works again.
  await page.evaluate(() => { IDBObjectStore.prototype.put = window.realPut; });
  await expect(page.locator('.status')).toHaveAttribute('data-kind', 'saved', { timeout: 10000 });
  await expect(page.locator('.messages')).not.toHaveClass(/held/);
  await storyBox(page).evaluate((el) => { el.value = el.value.slice(0, 1200); el.dispatchEvent(new Event('input', { bubbles: true })); });
  await expect(page.locator('.notice')).toContainText('A lot of this story was just removed.');
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(150);
  expect(await inSight(page, '.notice')).toBe(true);
  await page.getByRole('button', { name: 'Put it back' }).click();
  await expect(storyBox(page)).toHaveValue(/More\.$/);
  await expect(page.locator('.notice')).toBeHidden();
});

test('a phone set to large text starts larger, and the writer\'s own choice wins', async ({ page }) => {
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (...args) => (args[1] === '-apple-system-body' ? true : supports(...args));
    const real = window.getComputedStyle.bind(window);
    window.getComputedStyle = (el, ...rest) => (el.tagName === 'SPAN' && el.hidden && el.parentNode === document.body ? { fontSize: localStorage.getItem('test-phone') || '23px' } : real(el, ...rest));
  });
  await startBook(page);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-size', '4');
  await page.evaluate(() => localStorage.setItem('test-phone', '17px'));
  await page.reload();
  await expect(html).toHaveAttribute('data-size', '2'); // nothing was picked, so it still follows the phone
  await page.evaluate(() => localStorage.setItem('test-phone', '28px'));
  await page.reload();
  await expect(html).toHaveAttribute('data-size', '5');
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: 'Text size' }).click();
  for (let i = 0; i < 3; i += 1) await page.getByRole('button', { name: 'Smaller' }).click();
  await expect(html).toHaveAttribute('data-size', '2');
  await page.reload();
  await expect(html).toHaveAttribute('data-size', '2');
  // A size picked in an older version is kept.
  await page.evaluate(() => localStorage.setItem('fb-settings', JSON.stringify({ size: 3, paper: 'white', letters: 'book' })));
  await page.reload();
  await expect(html).toHaveAttribute('data-size', '3');
});

test('controls answer a press and are not selected like text; story words still are', async ({ page }) => {
  await startBook(page);
  await storyBox(page).fill('The lemon tree.');
  await waitSaved(page);
  const select = (locator) => locator.evaluate((el) => { const s = getComputedStyle(el); return s.userSelect || s.webkitUserSelect; });
  expect(await select(page.getByRole('button', { name: 'More' }))).toBe('none');
  expect(await select(storyBox(page))).not.toBe('none');
  await page.getByRole('button', { name: 'Contents' }).click();
  for (const name of ['.story-row', '.chapter-button', '.title-button', '.dark-button']) {
    const control = page.locator(name).first();
    const paint = () => control.evaluate((el) => getComputedStyle(el).backgroundColor);
    const resting = await paint();
    await control.hover();
    await page.mouse.down();
    expect(await paint(), name).not.toBe(resting);
    await page.mouse.move(1, 1); // sliding off cancels the press
    await page.mouse.up();
  }
  await page.getByRole('button', { name: 'Read my book' }).click();
  expect(await select(page.locator('.leaf .words').first())).not.toBe('none');
});

test('Increase Contrast darkens faint words and lines on every paper', async ({ page }) => {
  await startBook(page);
  const colours = () => page.evaluate(() => { const s = getComputedStyle(document.querySelector('.story-title')); return [s.borderBottomColor, getComputedStyle(document.querySelector('.chapter-name')).color]; });
  for (const paper of ['cream', 'white', 'night']) {
    await page.evaluate(async (value) => { const ui = await import('/js/ui.js'); ui.applySettings({ ...ui.readSettings(), paper: value }); }, paper);
    await page.emulateMedia({ contrast: 'no-preference' });
    const usual = await colours();
    await page.emulateMedia({ contrast: 'more' });
    const strong = await colours();
    expect(strong[0]).not.toBe(usual[0]);
    expect(strong[1]).not.toBe(usual[1]);
  }
});

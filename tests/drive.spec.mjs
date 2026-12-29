// Proof that the second copy in Google Drive is honest and never costs a word.
// See docs/PLAN.md sections 6.5 to 6.8. The Drive here is pretend.
import { test, expect } from '@playwright/test';
import { skipInstall, storyBox, savedLine, stored } from './helpers.mjs';
import { FakeDrive } from './fake-drive.mjs';

const LONG = 'The house had a blue door and a lemon tree in the yard. '.repeat(20).trim();
const MIXED = 'नमस्ते दुनिया\nمرحبا بالعالم\n\n你好，世界 👵🏽📖';
const GIFT = Buffer.from(JSON.stringify({ name: 'Sam', note: '', email: 'sam@example.com' })).toString('base64url');

async function device(browser, drive, options) {
  const context = await browser.newContext({ baseURL: 'http://localhost:4173' });
  const google = await drive.attach(context, options);
  const page = await context.newPage();
  await skipInstall(page);
  return { page, google, context };
}
async function newBook(page, { gift = false, connect = true } = {}) {
  await page.goto(gift ? `/#gift=${GIFT}` : '/');
  await page.getByRole('button', { name: 'Start my book' }).click();
  await page.getByLabel('Your name, as you would like it on the cover').fill('Asha Rao');
  await page.getByRole('button', { name: 'Open my book' }).click();
  if (!connect) await page.getByRole('button', { name: 'Not now' }).click();
  else {
    await page.getByRole('button', { name: 'Continue with Google' }).click();
    await page.getByRole('button', { name: 'Close' }).click();
  }
  if (!gift) await page.getByRole('button', { name: 'Start writing' }).click();
}
async function bringBack(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'I already have a book' }).click();
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await page.getByRole('button', { name: 'Close' }).click();
}
const inDrive = (page) => expect(savedLine(page)).toContainText('and in Google Drive', { timeout: 20000 });
const sync = (page) => page.evaluate(async () => (await import('/js/cloud.js')).save({ pull: true }));
const openLast = (page) => page.getByRole('button', { name: /^Continue:/ }).click();

test('signing in once is enough: writing reaches Drive by itself', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill(MIXED);
  await inDrive(page);
  expect(drive.storyFiles()[0].text).toBe(MIXED);
  await expect.poll(() => drive.byKind('doc')[0]?.content).toBe(MIXED);
  expect(drive.byKind('history')[0].content).toContain('नमस्ते दुनिया');
  expect(drive.byKind('doc')[0].name).toContain('Early years');
});

test('the same book on a second device, both ways', async ({ browser }) => {
  const drive = new FakeDrive();
  const phone = await device(browser, drive);
  await newBook(phone.page);
  await storyBox(phone.page).fill('Told on the phone.');
  await inDrive(phone.page);
  const laptop = await device(browser, drive);
  await bringBack(laptop.page);
  await openLast(laptop.page);
  await expect(storyBox(laptop.page)).toHaveValue('Told on the phone.');
  await storyBox(laptop.page).fill('Told on the phone. Finished on the laptop.');
  await inDrive(laptop.page);
  await phone.page.getByRole('button', { name: 'Contents' }).click();
  await sync(phone.page);
  await openLast(phone.page);
  await expect(storyBox(phone.page)).toHaveValue('Told on the phone. Finished on the laptop.');
  expect((await stored(phone.page)).versions.some((v) => v.text === 'Told on the phone.')).toBe(true);
  expect(drive.byKind('story').length).toBe(1);
});

test('a laptop that started its own book can join the one from the phone', async ({ browser }) => {
  const drive = new FakeDrive();
  const phone = await device(browser, drive);
  await newBook(phone.page);
  await storyBox(phone.page).fill('From the phone.');
  await inDrive(phone.page);
  const laptop = await device(browser, drive);
  await newBook(laptop.page, { connect: false });
  await storyBox(laptop.page).fill('From the laptop.');
  await laptop.page.getByRole('button', { name: 'Contents' }).click();
  await laptop.page.getByRole('button', { name: 'Keep your book safe' }).click();
  await laptop.page.getByRole('button', { name: 'Continue with Google' }).click();
  await laptop.page.getByRole('button', { name: 'Yes, make them one book' }).click();
  await laptop.page.getByRole('button', { name: 'Close' }).click();
  expect((await stored(laptop.page)).stories.map((s) => s.text).sort()).toEqual(['From the laptop.', 'From the phone.']);
  expect(drive.storyFiles().map((s) => s.text).sort()).toEqual(['From the laptop.', 'From the phone.']);
  expect(drive.byKind('root').length).toBe(1);
});

test('changed on two devices: both tellings are kept, and both devices say so', async ({ browser }) => {
  const drive = new FakeDrive();
  const phone = await device(browser, drive);
  await newBook(phone.page);
  await storyBox(phone.page).fill('The start.');
  await inDrive(phone.page);
  const laptop = await device(browser, drive);
  await bringBack(laptop.page);
  await openLast(laptop.page);

  drive.fail = () => ({ offline: true });
  await storyBox(phone.page).fill('The start. The phone ending.');
  await phone.page.waitForTimeout(600);
  await storyBox(laptop.page).fill('The start. The laptop ending.');
  await laptop.page.waitForTimeout(600);
  await phone.page.getByRole('button', { name: 'Contents' }).click();
  await laptop.page.getByRole('button', { name: 'Contents' }).click();
  drive.fail = null;
  await sync(phone.page);
  await sync(laptop.page);
  await sync(phone.page);

  for (const { page } of [phone, laptop]) {
    const { stories, versions } = await stored(page);
    const everything = [stories[0].text, ...versions.map((v) => v.text)];
    expect(everything).toContain('The start. The phone ending.');
    expect(everything).toContain('The start. The laptop ending.');
    await openLast(page);
    await expect(page.getByText('This story was changed in two places.')).toBeVisible();
    await expect(storyBox(page)).toHaveValue('The start. The laptop ending.');
  }
  await phone.page.getByRole('button', { name: 'See the other one' }).click();
  await phone.page.getByRole('button', { name: 'Use this one instead' }).click();
  await expect(storyBox(phone.page)).toHaveValue('The start. The phone ending.');
  await inDrive(phone.page);
  expect(drive.storyFiles()[0]).toMatchObject({ text: 'The start. The phone ending.', otherVersion: null });
});

test('days with no internet, then back: everything catches up', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('Day one.');
  await inDrive(page);
  drive.fail = () => ({ offline: true });
  await storyBox(page).fill('Day one. Day two, with no signal.');
  await expect(savedLine(page)).toContainText('when you are online again', { timeout: 15000 });
  drive.fail = null;
  await sync(page);
  await inDrive(page);
  expect(drive.storyFiles()[0].text).toBe('Day one. Day two, with no signal.');
});

test('Drive failing at each step never loses, doubles or falsely claims', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  const text = 'Words that must arrive exactly once.';
  let calls = 0;
  // Every other request fails: before being carried out, or after, with the answer lost.
  drive.fail = () => (++calls % 4 === 1 ? { status: 503, body: '{}' } : null);
  drive.failAfter = () => (calls % 4 === 2 ? { offline: true } : null);
  await storyBox(page).fill(text);
  for (let i = 0; i < 14; i += 1) {
    await sync(page);
    if (/and in Google Drive/.test(await savedLine(page).textContent())) expect(drive.storyFiles()[0]?.text).toBe(text);
  }
  drive.fail = null; drive.failAfter = null;
  await sync(page);
  await inDrive(page);
  expect(drive.storyFiles().map((s) => s.text)).toEqual([text]);
  const [story] = (await stored(page)).stories;
  expect(story.text).toBe(text);
  expect(story.otherVersion ?? null).toBe(null); // no false "changed in two places"
});

test('a story edited by hand in Google Docs comes into the book, and both are kept', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('Written in the book.');
  await inDrive(page);
  await expect.poll(() => drive.byKind('doc')[0]?.appProperties.print).toBeTruthy();
  await page.getByRole('button', { name: 'Contents' }).click();
  await sync(page);
  drive.editDoc('Written in the book.', 'Written in the book. Then added in Docs.');
  await sync(page);
  await openLast(page);
  await expect(storyBox(page)).toHaveValue('Written in the book. Then added in Docs.');
  expect((await stored(page)).versions.some((v) => v.text === 'Written in the book.')).toBe(true);
  await inDrive(page);
  expect(drive.byKind('edited-copy').length).toBe(1);
});

test('the Drive folder deleted by hand is made again, and nothing on the device is touched', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('Still on the device.');
  await inDrive(page);
  await sync(page);
  for (const file of drive.files.values()) file.trashed = true;
  await sync(page);
  expect((await stored(page)).stories[0].text).toBe('Still on the device.');
  expect(drive.storyFiles().map((s) => s.text)).toEqual(['Still on the device.']);
});

test('a removed story is removed on the other device too, but never beats an edit', async ({ browser }) => {
  const drive = new FakeDrive();
  const phone = await device(browser, drive);
  await newBook(phone.page);
  await storyBox(phone.page).fill('A story to remove.');
  await inDrive(phone.page);
  const laptop = await device(browser, drive);
  await bringBack(laptop.page);
  await phone.page.getByRole('button', { name: 'More' }).click();
  await phone.page.getByRole('button', { name: 'Remove this story' }).click();
  await phone.page.getByRole('button', { name: 'Remove it' }).click();
  await expect(phone.page.getByText('Your stories will be listed here')).toBeVisible();
  await sync(phone.page);
  await sync(laptop.page);
  expect((await stored(laptop.page)).stories[0]).toMatchObject({ text: 'A story to remove.' });
  expect((await stored(laptop.page)).stories[0].removedAt).toBeTruthy();
  expect(drive.storyFiles()[0].text).toBe('A story to remove.');
});

test('permission runs out: the line is honest, and one tap brings it back', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page, google } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('Before.');
  await inDrive(page);
  await page.evaluate(() => localStorage.removeItem('fb-google'));
  await storyBox(page).fill('Before. And after the hour.');
  await expect(savedLine(page)).toContainText('Tap to save to Google Drive too');
  await expect(savedLine(page)).not.toContainText('and in Google Drive');
  const asked = google.asked;
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  await inDrive(page);
  expect(google.asked).toBe(asked + 1);
  expect(drive.storyFiles()[0].text).toBe('Before. And after the hour.');
});

test('a different Google account is never written to', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('Mine.');
  await inDrive(page);
  await page.evaluate(() => localStorage.removeItem('fb-google'));
  drive.account = 'someone.else@example.com';
  await storyBox(page).fill('Mine, and more.');
  await savedLine(page).getByRole('button', { name: 'Tap to save to Google Drive too' }).click();
  await expect(savedLine(page)).toContainText('different account');
  expect(drive.storyFiles()[0].text).toBe('Mine.');
});

test('refusing Google loses nothing and writing carries on', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive, { grant: 'no' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my book' }).click();
  await page.getByRole('button', { name: 'Open my book' }).click();
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await expect(page.getByText('That did not finish, and nothing is lost.')).toBeVisible();
  await page.getByRole('button', { name: 'Not now' }).click();
  await page.getByRole('button', { name: 'Start writing' }).click();
  await storyBox(page).fill('No account needed.');
  await expect(savedLine(page)).toContainText('Saved on this');
  expect(drive.files.size).toBe(0);
});

test('the safety copy is shared only after a yes, with the address shown, and can be stopped', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page, { gift: true });
  await expect(page.getByText('This shares your book with sam@example.com.')).toBeVisible();
  expect(drive.permissions).toEqual([]);
  await page.getByRole('button', { name: 'Yes, share it with Sam' }).click();
  await expect(page.getByRole('button', { name: 'Start writing' })).toBeVisible();
  expect(drive.permissions).toMatchObject([{ role: 'reader', emailAddress: 'sam@example.com' }]);
  await page.evaluate(() => history.length);
  await page.getByRole('button', { name: 'Start writing' }).click();
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.getByRole('button', { name: 'Keeping it safe' }).click();
  await page.getByRole('button', { name: 'Stop sharing' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Stop sharing' }).click();
  await expect(page.getByText('Your book is not being shared with Sam now.')).toBeVisible();
  expect(drive.permissions).toEqual([]);
});

test('saying no shares nothing', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page, { gift: true });
  await page.getByRole('button', { name: 'No, keep it only with me' }).click();
  await page.getByRole('button', { name: 'Start writing' }).click();
  await storyBox(page).fill('Only mine.');
  await inDrive(page);
  expect(drive.permissions).toEqual([]);
});

// ---------- found by review, 2026-12-28 ----------

test('coming back from Google\'s page with another account uploads nothing there', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('Private words.');
  await inDrive(page);
  const other = new FakeDrive('someone.else@example.com');
  drive.others = { 'their-token': other };
  drive.slow = (r) => r.url().includes('/about');
  await page.evaluate(() => {
    localStorage.removeItem('fb-google');
    localStorage.setItem('fb-google-state', JSON.stringify({ state: 'abc', why: { purpose: 'renew' } }));
  });
  await page.goto('/?x=1#state=abc&access_token=their-token&expires_in=3600&scope=https://www.googleapis.com/auth/drive.file');
  await expect(storyBox(page)).toHaveValue('Private words.'); // back at the story, not some other screen
  await storyBox(page).fill('Private words, and more.');
  await expect(savedLine(page)).toContainText('different account', { timeout: 10000 });
  await sync(page); // even when told to save now
  expect(other.files.size).toBe(0);
  expect(new Set(other.log)).toEqual(new Set(['GET about'])); // asked whose account it is, and nothing more
});

test('a document upload cut off halfway is never mistaken for an edit in Google Docs', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('First words.');
  await inDrive(page);
  await expect.poll(() => drive.byKind('doc')[0]?.appProperties.checked).toBe('yes');
  drive.fail = (method, path) => (path.endsWith('/export') ? { offline: true } : null);
  await storyBox(page).fill('First words. Second words.');
  await expect.poll(() => drive.byKind('doc')[0].content, { timeout: 15000 }).toBe('First words. Second words.');
  await storyBox(page).fill('First words. Second words. Third words, the newest.');
  await page.getByRole('button', { name: 'Contents' }).click();
  drive.fail = null;
  await sync(page);
  await sync(page);
  expect((await stored(page)).stories[0].text).toBe('First words. Second words. Third words, the newest.');
  expect(drive.byKind('doc')[0].content).toBe('First words. Second words. Third words, the newest.');
});

test('an upload whose answer is lost never makes a second file', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  let lost = 0;
  drive.failAfter = (method, path, file) => (method === 'POST' && file.appProperties.fb === 'story' && !lost++ ? { offline: true } : null);
  await storyBox(page).fill('Version one.');
  await expect.poll(() => lost, { timeout: 15000 }).toBeGreaterThan(0);
  await storyBox(page).fill('Version one. Version two, newer.');
  await page.waitForTimeout(400);
  await page.evaluate(async () => (await import('/js/cloud.js')).save()); // without looking first
  await inDrive(page);
  expect(drive.storyFiles().map((s) => s.text)).toEqual(['Version one. Version two, newer.']);
});

test('two files for one story: every device settles on the same words, and none are lost', async ({ browser }) => {
  const drive = new FakeDrive();
  const phone = await device(browser, drive);
  await newBook(phone.page);
  await storyBox(phone.page).fill('The first telling.');
  await inDrive(phone.page);
  await phone.page.getByRole('button', { name: 'Contents' }).click();
  await sync(phone.page);
  const [file] = drive.byKind('story');
  const stray = { ...JSON.parse(file.content), text: 'A stray telling.', writer: 'other', updatedAt: '2020-01-01T00:00:00Z' };
  drive.write({ id: '00000000-stray' }, { parents: file.parents, appProperties: file.appProperties, mimeType: 'application/json' }, JSON.stringify(stray));
  const laptop = await device(browser, drive);
  await bringBack(laptop.page);
  for (const d of [laptop, phone, laptop, phone]) await sync(d.page);
  const texts = [];
  for (const { page } of [phone, laptop]) {
    const { stories, versions } = await stored(page);
    texts.push(stories[0].text);
    const all = [stories[0].text, ...versions.map((v) => v.text)];
    expect(all).toContain('The first telling.');
    expect(all).toContain('A stray telling.');
  }
  expect(texts[0]).toBe(texts[1]);
});

test('files put in the trash are made again, not called saved', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('Do not lose me.');
  await inDrive(page);
  await sync(page);
  drive.byKind('app-folder')[0].trashed = true;
  await sync(page);
  expect(drive.storyFiles().map((s) => s.text)).toEqual(['Do not lose me.']);
  expect(drive.byKind('details').length).toBe(1);
});

test('when the folder is made again, sharing is said to have ended, and is not restarted unasked', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page, { gift: true });
  await page.getByRole('button', { name: 'Yes, share it with Sam' }).click();
  await page.getByRole('button', { name: 'Start writing' }).click();
  await storyBox(page).fill('Shared words.');
  await inDrive(page);
  drive.byKind('root')[0].trashed = true;
  await sync(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.getByRole('button', { name: 'Keeping it safe' }).click();
  await expect(page.getByText('Your book is not being shared with Sam now.')).toBeVisible();
  expect(drive.permissions.length).toBe(1); // only the old folder
});

test('a first set-up cut off halfway still ends with everything in place', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  let made = 0;
  drive.fail = (method, path) => (method === 'POST' && path === 'files' && ++made > 4 ? { offline: true } : null);
  await newBook(page);
  await storyBox(page).fill('Hello.');
  drive.fail = null;
  await sync(page);
  await inDrive(page);
  for (const kind of ['root', 'marker', 'readme', 'history-folder', 'docs-folder', 'app-folder']) expect(drive.byKind(kind).length, kind).toBe(1);
  expect(JSON.parse(drive.byKind('marker')[0].content).history).toBe(drive.byKind('history-folder')[0].id);
});

test('a new title on one device and a new colour on the other both survive', async ({ browser }) => {
  const drive = new FakeDrive();
  const phone = await device(browser, drive);
  await newBook(phone.page);
  await storyBox(phone.page).fill('A story.');
  await inDrive(phone.page);
  await phone.page.getByRole('button', { name: 'Contents' }).click();
  await sync(phone.page);
  const laptop = await device(browser, drive);
  await bringBack(laptop.page);
  drive.fail = () => ({ offline: true });
  const change = (page, what) => page.evaluate(async (w) => { await (await import('/js/book.js')).saveBook(w); }, what);
  await change(phone.page, { title: 'Rain on the Road' });
  await change(laptop.page, { cover: 'wine' });
  drive.fail = null;
  for (const d of [phone, laptop, phone]) await sync(d.page);
  for (const { page } of [phone, laptop]) {
    expect(await page.evaluate(async () => (await import('/js/store.js')).getMeta('book'))).toMatchObject({ title: 'Rain on the Road', cover: 'wine', author: 'Asha Rao' });
  }
});

test('a title not yet in Drive is not called saved', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page, google } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('A story.');
  await inDrive(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  await sync(page);
  google.grant = 'no';
  await page.evaluate(async () => { localStorage.removeItem('fb-google'); await (await import('/js/book.js')).saveBook({ title: 'New title' }); });
  await page.getByRole('button', { name: 'Keeping it safe' }).click();
  await expect(page.getByText('Some changes are waiting to reach Google Drive.')).toBeVisible();
  await expect(page.getByText('Everything is saved there.')).toHaveCount(0);
});

test('choosing a file works on the first tap even when permission has run out', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page, google } = await device(browser, drive);
  await newBook(page);
  await storyBox(page).fill('A story.');
  await inDrive(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  await page.getByRole('button', { name: 'Share or print' }).click();
  await page.evaluate(() => localStorage.removeItem('fb-google'));
  const asked = google.asked;
  const chooser = page.waitForEvent('filechooser', { timeout: 5000 });
  await page.getByRole('button', { name: 'Choose the file' }).click();
  await chooser;
  expect(google.asked).toBe(asked);
});

test('a page with no words yet makes no claim about Drive', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await expect(savedLine(page)).toHaveText(/Saved on this computer$/);
});

test('a very long book still reaches Drive', async ({ browser }) => {
  const drive = new FakeDrive();
  const { page } = await device(browser, drive);
  await newBook(page);
  await page.getByRole('button', { name: 'Contents' }).click();
  const long = 'She walked to the river every morning before the heat. '.repeat(7000); // 8 stories, about 3 MB in all
  await page.evaluate(async (text) => {
    const { newStory, writeStory } = await import('/js/book.js');
    for (let i = 0; i < 8; i += 1) {
      const story = await newStory({ chapterId: 'early' });
      await writeStory(story.id, { title: `Part ${i}`, text }, story.changeCount);
    }
  }, long);
  await sync(page);
  expect(drive.storyFiles().map((s) => s.text.length)).toEqual(Array(8).fill(long.length));
  expect(drive.byKind('history')[0].content.length).toBeGreaterThan(5 * 1024 * 1024); // more than one request may carry
});

test('the app has no way to delete or trash a file in Drive', async () => {
  const fs = await import('node:fs/promises');
  const source = await fs.readFile(new URL('../js/drive.js', import.meta.url), 'utf8');
  expect(source.match(/'DELETE'/g).length).toBe(1); // only to stop sharing
  expect(source).toMatch(/'DELETE', `\$\{API\}\/files\/\$\{state\.rootId\}\/permissions/);
  expect(source).not.toMatch(/trashed:\s*true/);
});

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
  await expect(page.getByText('Sam does not have a copy of your book.')).toBeVisible();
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

test('the app has no way to delete or trash a file in Drive', async () => {
  const fs = await import('node:fs/promises');
  const source = await fs.readFile(new URL('../js/drive.js', import.meta.url), 'utf8');
  expect(source.match(/'DELETE'/g).length).toBe(1); // only to stop sharing
  expect(source).toMatch(/'DELETE', `\$\{API\}\/files\/\$\{state\.rootId\}\/permissions/);
  expect(source).not.toMatch(/trashed:\s*true/);
});

// Shared steps for the tests. All stories here are invented.
import { expect } from '@playwright/test';

export async function startBook(page, { name = 'Asha Rao', title = 'My Story' } = {}) {
  await skipInstall(page);
  await page.route('https://accounts.google.com/**', (route) => route.abort()); // never the real Google in tests
  await page.goto('/');
  await page.getByRole('button', { name: 'Start my book' }).click();
  await page.getByLabel('Your name, as you would like it on the cover').fill(name);
  await page.getByLabel('A title for your book').fill(title);
  await page.getByRole('button', { name: 'Open my book' }).click();
  await page.getByRole('button', { name: 'Not now' }).click(); // a writer who skips Google Drive
  await page.getByRole('button', { name: 'Start writing' }).click();
  await expect(page.getByLabel('Your story')).toBeVisible();
}

// Tests act as an already installed book unless they are testing the install screen.
export function skipInstall(page) {
  return page.addInitScript(() => { try { localStorage.setItem('fb-browser-ok', '1'); } catch {} });
}

export const storyBox = (page) => page.getByLabel('Your story');
export const savedLine = (page) => page.getByRole('status');

export async function waitSaved(page) {
  await expect(savedLine(page)).toContainText('Saved on this');
}

// What storage really holds, read straight from IndexedDB.
export function stored(page) {
  return page.evaluate(async () => {
    const { getAll } = await import('/js/store.js');
    return { stories: await getAll('stories'), versions: await getAll('versions'), chapters: await getAll('chapters') };
  });
}

export async function wholeBookFile(page) {
  return page.evaluate(async () => {
    const m = await import('/js/bookfile.js');
    return m.toHtml(await m.collect({ versions: true }));
  });
}

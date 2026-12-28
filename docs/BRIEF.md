# Family Book: the brief

Written 2026-12-28 by Home Base from a conversation with David. Lines marked **David** are his words or decisions. Lines marked **Verify** are Home Base's technical understanding, not checked against current documentation. Everything else is a design Home Base proposed and David went along with, so improve it where you have a better answer, and say so.

## Why this exists

This is a gift. David wants his parents to write their life stories. He first thought of buying them blank books, but writing a whole life by hand would be close to impossible. So he wants the feeling of a physical book in a digital form that makes the writing easy.

**David, in his own words:**
- "something that can act as a digital book: i can send it to them, they can write, and the progress will always be saved"
- "very intuitive", "they can just write their stories digitally and have their progress checked, almost like a physical book, just digital"
- "the biggest thing is this: it should be something i can hand off to them. let's say i never code a day in my life ever again. they will still be able to have this and be able to share it no matter what."
- "they can do whatever they want, say whatever they want. they'll never run into problems with the server going down or something like that."
- "it can't be an app store app. this has to be something really easy to use" and "downloadable by literally anything"
- On speech: use the device's own, "like iphone", or a tool such as Wispr Flow
- "if there's a major update that requires a fix, just make sure the app doesn't negate guidelines or anything so i can easily fix it at any point"
- "there should be measures in place for copies so all risk is averted and history can always be there. it can never be negated"
- "make sure everything is the highest quality, that it has the highest attention to detail, and that you're accomplishing the initial purpose"

**The test for every decision:** does this help two parents, who are not technical as far as we know, tell their stories, and keep those stories for the family for decades? If a feature does not, leave it out.

## Who it is for

- Two parents, each with a private book of their own.
- David is not a coder. After the handoff, assume nobody maintains this.
- Later: the wider family, who will read what was written.
- **Unknown, do not assume:** their devices, the languages they will write in, their comfort with technology, whether both have Google accounts, and any date for the gift. Text in any language or script must work, including mixed languages.
- It may be a surprise. Never contact the parents or use their names, accounts or details. Test with invented stories.

## What has been decided

1. **An installable web app.** Open a link, add it to the home screen or install it, tap the icon from then on. iPhone, iPad, Android, Mac and Windows. No app store.
2. **It works offline.** After installing, it opens and accepts writing with no internet and with our website down.
3. **Dictation is the device's own.** We build no speech feature. Each page is a normal text field, so keyboard microphones, Mac and Windows dictation and Wispr Flow work. A small reminder shows how to talk on the device in use.
4. **Stories live with them, not on a server of ours.** Saved on the device as they type, then in the writer's own Google Drive as ordinary documents they can open and edit without the app.
5. **Permanent history across separate accounts.** See "Never losing a word".
6. **Free.** $0 forever, no card on file, no trials, no credits. Hitting a limit may pause something but must never create a bill. Printing a physical copy is an optional cost for later.
7. **Built to be fixed.** Plain web standards, as few outside parts as possible, and instructions that let a stranger or an AI repair it in ten years.
8. **No judging and no filtering** of what they write. No analytics, ads or tracking. No AI features unless David asks.

## What it should feel like

A beautiful, quiet, personal book, not a productivity tool.

- **Opening it** goes straight to the page they left, with a bookmark. No dashboard to get through.
- **A real sense of a book:** cover with their title and name, contents, chapters, pages, page numbers. Page turning should feel lovely but must never get in the way of typing, dictation, selection, zoom or a screen reader. If realism and ease conflict, ease wins.
- **Easy to read and tap:** generous text with an obvious size control, strong contrast, large buttons with words on them and not icons alone, no hidden gestures needed.
- **Never a blank page problem:** gentle questions they can use, skip or ignore, such as "What was your childhood home like?" Group them by parts of life, make them warm and specific, and assume nothing about marriage, religion, country, work, schooling, or whether a memory is happy. They can also write with no question at all, in any order.
- **Progress that encourages:** pages written, chapters started, where they left off. No streaks, guilt, scores or nagging. A life story has no deadline.
- **Photos** with captions: a later stage, but plan the storage for them now.
- **Reading and sharing:** a reading view, and a PDF that looks like a real book and is ready to print. They choose what to share; everything is private by default.
- **Words on screen** are short, warm and plain. No jargon such as "sync", "cache" or "authenticate" where a normal word works. No em dashes or en dashes in text the parents or David will see.

## Never losing a word

This matters more than any feature.

| Copy | Where | When |
|---|---|---|
| 1 | On the device | As they type, including offline and when closed mid-sentence |
| 2 | Their own Google Drive, as normal documents | A few seconds after they pause, while open and online |
| 3 | Dated history in their Drive | A new copy for each day they write. The app never replaces or deletes one |
| 4 | David's Google account, as files **David** owns | Nightly, new copies only, by a small script in his account |
| 5 | Optional: each parent's account keeps the other's | Same method |

Rules:
- Nothing in the app can delete history. Restoring an old version adds it as the newest one.
- Deleted pages go to a trash area and stay recoverable.
- If a chapter suddenly becomes empty or much shorter, keep the full version and point it out calmly.
- Two devices edited at once: keep both versions. Never silently pick a winner.
- Someone may edit the document directly in Google Docs. Decide what happens then, and never overwrite their edit silently.
- Always show the true state: "Saved to Google Drive", or "Saved on this device, waiting to reach Google Drive". Never claim a save that was not confirmed.
- App updates never touch or lose stories. Any change to how stories are stored makes a backup first and can be undone.
- The nightly script emails David if it fails, and also if nothing new has arrived for a while.
- A full export (documents plus one complete file the app can read back in) is always available, with no account needed.
- **Consent:** the parents must know David's account holds a copy, and agree, before copy 4 is turned on. Make this clear in setup and in the guide.

Be honest about the limits. David asked for all risk to be averted. He has been told that zero risk is impossible: files can be deleted by hand in Drive, and writing that has not reached Drive exists only on that device. Never tell him or his parents otherwise.

## Risks to settle in the plan

Check each against current official documentation, and keep the link.

1. **Verify: staying signed in with no server.** Google's browser-only sign-in gives short-lived access (about an hour), and pop-ups can misbehave inside an app installed on an iPhone home screen. This is the biggest threat to "it just works". Compare the real options, including a tiny free sign-in helper that never sees a story. Whatever you choose, writing must work fully if sign-in fails or that helper disappears.
2. **Verify: Google's permission rules.** The narrow `drive.file` permission (only files the app created) should avoid the heavy review. Check what publishing requires, what warning screens a parent would see, and whether "testing" mode forces them to sign in again every 7 days.
3. **Verify: Google may delete sign-in setups unused for about 6 months.** Parents may well take a break that long. Find out what happens and how the app recovers.
4. **Verify: `drive.file` access belongs to one app registration.** If someone later re-hosts the app under a new one, it may not see the old files. There must be a tested way back in, such as importing the complete export.
5. **Verify: the web address is permanent.** Writing saved on a device is tied to the exact address, so choose the final one before anyone writes anything real, and never move it casually.
6. **Verify: iPhone storage.** Safari can clear website data after about a week without use, while home screen apps are treated differently and may not share storage with Safari. Someone who writes in Safari and installs later must not appear to lose their work. Ask for persistent storage, and guide installation before writing.
7. **Verify: who owns copied files.** Files the parents put in a folder David can see still belong to the parents. Copy 4 only counts if the script makes new files David owns. Check time limits, quotas and permission for Google Apps Script.
8. **Verify: free with no card.** Confirm the Drive permission setup needs no billing account, and choose hosting that fits decision 6.
9. **Dictation** can replace a whole field at once, insert text without normal key events, or keep running across a page turn. Autosave, undo and page breaks must survive that.
10. **Very long books:** keep typing instant with hundreds of pages on an old phone.

## The handoff

Finished means David could walk away. It includes:
- A one-page guide for the parents with pictures: install, write, talk, share, and what to do on a new phone.
- A plain guide for David: accounts, what each piece does, how to check that backups are working, and how to restore one.
- `docs/FIX-THIS.md`: how it works, likely future breakages, how to test and release a fix, written for a stranger or an AI.
- The project's keys and access recorded by place, never by secret value, with a second person or account able to take over.
- A spare copy of the app itself in Drive, and tested steps to put it online somewhere else.

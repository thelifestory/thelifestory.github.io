# Family Book: where things stand

Last updated: 2026-12-29

## Now

**Version 0.4.2 is built on this Mac and NOT published (2026-12-29).** David asked for all five phone-comfort changes; publishing needs his separate yes.
- A failed save, "Put it back" and similar messages stay in sight from anywhere in a long story (`placeMessages` in `js/write.js`). Before this they scrolled away.
- Starts with larger words when an iPhone or iPad is set to large text, until the writer picks a size (`startingSize` in `js/ui.js`). Books from before 0.4.2 that still have the usual size follow the phone too.
- Every control shows a press; holding a button no longer selects its words.
- The writing page's top line starts at the chapter on phones; Increase Contrast is respected; the page no longer moves behind a pop-up; shorter title hint.
- Seen working on the iPhone simulator, installed: "Put it back" with the keyboard open, large text, holding More, pop-up dragging, dark mode up to the top edge.
- Not checked: a real iPhone, and a failed save on the simulator (tested in the three browser engines only).
- Skipped on purpose: page swiping, bottom pop-ups, blur, bounce, vibration.

**Version 0.4.1 is LIVE since 2026-12-29.** 0.4.0 went up first; 0.4.1 fixes new books dropping the design picked on the first page.
- Update button (`js/update.js`): when a new version has downloaded, the contents page offers "Update now". Never shown while writing, never reloads another window by itself. If ignored, the new version is used after the book is fully closed. It looks for a new version on opening, and on coming back to the book (at most every 10 minutes).
- Dark mode: one button on the contents and reading pages and in the writing menu. Kept per device; Light mode goes back to the paper they had.
- Cover designs: 15 instead of 3 (`js/cover.js`). Fixed: Corners (now called Leaves) did nothing on a cover with a drawing. Designs now show with a drawing too; ones along the bottom move the title to the top.
- The drawing page shows the design, title and name just where the finished cover has them, so people can draw around them. Cover words now scale with the cover (`--u` in book.css). With a drawing, bottom corner art steps aside for the title.
- A device still on 0.3.0 shows an unknown design as plain; the saved choice itself is a name.
- Not checked: a real iPhone or Windows laptop.

**Version 0.3.0 is LIVE since 2026-12-29 (this replaces the 0.2.0 lines below).** Checked on the live site in Safari's and Chrome's engines: write, reload, read as pages, no errors. Asked for by David: nicer reading pages, spacing, letters, cover colors and drawing. Three research helpers looked at book typography, covers and drawing, and design skills and repos; nothing was installed or copied in.
- Reading: separate sheets with a gap (`js/pages.js`), about 24 lines each, page numbers, page numbers in the contents, each story on its own sheet, the top bar stays and says "Page 2 of 5". Only the display is split; saved words are never touched. Printing uses whole paragraphs.
- Writing: a slim gap between pages behind the words. It cannot be a true gap: the story stays one text box so typing, talking and undo stay safe.
- Letters: Literata kept; "Plain" (the device's own sans letters) is a choice in Text size.
- Covers (`js/cover.js`): 10 colors, 3 designs. Drawing: 8 inks saved by name with a shade for dark and light cloth, smoother lines, and a second finger or palm no longer scrambles a line. No eraser: Undo and Start again cover it.
- Books from before 0.3.0 keep their cover and gold drawing. A device still on 0.2.0 that edits a drawing drops its ink colors, not its shapes.
- Not checked: a real iPhone or Windows laptop, and printing from an iPhone.

**Live at https://thelifestory.github.io/ (version 0.2.0, uploaded 2026-12-29; saves on the device and, once signed in, to the writer's own Google Drive).** Repository: `thelifestory/thelifestory.github.io`. Pages publishes straight from the main branch.

**Version 0.2.0 is live.** It adds saving to the writer's own Google Drive. `js/config.js` now holds the Google client ID (2026-12-29).

**Google setup, 2026-12-29:** project "Family Book" (`family-book-519200`), Drive API on, audience External, web client for `https://thelifestory.github.io`. No card was asked for. The client secret is not used and was not kept. Published ("In production") on 2026-12-29 with `/about/` and `/privacy/` as its links; Google accepted the free github.io address. Google says no verification is needed because no sensitive permission is asked for. Its Branding status says the name "Family Book" is not shown to users; the sign-in window says "thelifestory.github.io" instead. On the live site, the sign-in window opens and asks for an email in Chrome's and Safari's engines. No real sign-in has been tried yet.

New in 0.2.0:
- "Keep your book safe" sign-in, offered right after the cover (David's decision: the account comes first; "Not now" always works).
- Saves by itself to Drive: one exact file per story, one readable Google document per story, the book's title, cover and chapters, and one whole-book history file per device per day.
- The same book on every device signed in to the same account. Changes made in two places keep both. Hand edits in Google Docs come into the book.
- The safety copy with David: one question, shown once, with his address on screen (David's decision, 2026-12-28). He asked about collecting everyone's writing silently; it was declined and he chose the one-tap question.
- `/about/` and `/privacy/` pages for Google, and the nightly script `backup-script/Code.gs` (written, never run).
- The "where am I" line and page numbers inside a story (David's feedback).

**Tests, 2026-12-28:** 53 tests in each of Chrome's, Safari's and Firefox's engines. All pass; one is skipped in Safari's engine (offline, checked on the simulator instead). `npm test` runs all three at once; on a busy Mac Firefox can time out, so run it alone before believing a failure. The Drive tests use a pretend Drive.

**Tests again with the client ID in, 2026-12-29:** Chrome's engine 53 passed; Safari's 52 passed, 1 skipped; Firefox's 52 passed and the offline test failed because the test's own request blocking bypasses the service worker there. With the test corrected it passed 5 out of 5 in Firefox and Chrome.

**Fresh review done.** It found 14 problems, 11 reproduced. All were fixed, and each reproduced one has a test, except that the Google page return is only tested for the wrong-account case.

**Tried on Apple's iPhone simulator (iOS 27.2), version 0.2.0 from this Mac:**
- Installing from Safari works. The real path is: lines button by the address, Share, View More, Add to Home Screen, Add. "Open as Web App" is on by default.
- The gift note reaches the installed book. (The cookie idea in the plan did not work. The icon keeps the gift link instead: `js/manifest.js`.)
- Cover drawing works. Text typed just before a force-close was there on reopening. The book opened with its server switched off.
- Google's sign-in window opens inside the installed app and is not refused; a window can hand its answer back and close itself. Tested with a made-up client id, so a full sign-in is still unproven.
- The simulator did NOT promise to keep storage (`persist` was false). The Drive copy matters.

**Still not proven:** a real Google sign-in and upload, publishing the Google app, how long sign-in lasts, dictation, saving a file and printing on an iPhone, a real iPhone, a Windows laptop, and the nightly script (never run). **Not built:** page turning, full print layout, handoff guides.

**Version 0.1.0 had two faults, fixed in 0.2.0:** wrong iPhone install steps, and replacing a story in one go with another of similar length does not keep the old one.

Changes from the plan: Drive sign-in is offered before writing instead of after; a new day's writing starts a new history file and older files are never brought up to date; when the Google account already holds a different book, the choice is to join them or not now (no second folder); earlier days open in Google Drive, not inside the book.

## What was done to make the plan

1. Read `CLAUDE.md`, `docs/BRIEF.md`, `docs/BUILD-PROMPT.md`.
2. Four research helpers checked the ten risks against official pages on 2026-12-28 (Google sign-in, Google permission rules, iPhone storage and installing, Apps Script and hosting). Links are in section 9 and 7 of the plan. Quotes were read through a page-reading tool that shortens them; the builder should open a page before relying on fine detail.
3. A fresh agent reviewed the plan to break it and reported 24 problems. Each was checked. All were judged real or worth guarding against and were fixed in the plan. The most serious were: one device's normal save being mistaken for a hand edit in Google Docs; a long-unused device quietly winning a clash; two windows on one computer overwriting each other; an emptied story vanishing with its versions; the gift note not reaching the installed iPhone book; a wiped phone looking like a new empty book; signing in to the wrong Google account.

## Not proven yet (needs real devices or a real Google account)

Scheduled in the plan's stages 3 to 5. None of these can be settled by reading.

| Question | Stage |
|---|---|
| Can the app be "published" with Google on a free `github.io` address? If not, permission lapses every 7 days | 3, first task |
| Does Google's sign-in window work inside an iPhone Home Screen app? If not, does the full-page method? | 3 |
| How long does Google keep a parent signed in inside the installed book? | 3, and again after a week |
| Does a published app with only the `drive.file` permission show an "unverified" warning? | 3 |
| Can a Google Cloud project, Drive API and sign-in client be set up with no card? | 3 |
| Does the gift note carry from Safari into the installed iPhone book? | 3 |
| Does the iPhone promise to keep the book's storage (`persist`)? | 3 |
| Do Save a copy, choosing a file, and printing work inside the installed iPhone book? | 3 |
| Do real dictation tools (iPhone, Android, Mac, Windows, Wispr Flow) save every word? | 3 |
| Text to Google Doc and back: are the characters the same, in several scripts? | 3 |
| Can a second sign-in client in the same Google project see the first one's files? | 3 or 4 |
| Does David own the files his script creates, and can a parent's account not remove them? | 5 |
| Does GitHub Pages publish from a branch with Actions switched off? | 3 |

## David's answers (2026-12-28)

Each parent has an iPhone and probably a Windows laptop, not shared. English. Probably have Google accounts. Gift date: 2026-12-29 at the latest. Recorded in plan section 0.1, with a gift-day cut. Also asked for: drawing on the cover with finger or mouse (added to the plan), and one book across all their devices through an account (already the design, through their Google account; now built straight after the gift-day cut).

## Waiting on David

1. A test on his own iPhone: install, sign in, write an invented line, check the Family Book folder in his Drive.
3. Testing on his own iPhone and laptop with practice stories.

## Next

David will test on his own iPhone tonight. First build task: the GitHub address and the Google publish attempt (plan 0.1, tonight's order), in parallel with stage 1.

When David sends "Plan approved. Read docs/BUILD-PROMPT.md and build it.", the builder starts stage 1: the writing experience on this device only, run from David's Mac.

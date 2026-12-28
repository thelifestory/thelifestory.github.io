# Family Book: where things stand

Last updated: 2026-12-28

## Now

**The gift-day version of the book is built and runs on David's Mac. It is not online yet.**

Try it: `node tools/serve.mjs` in this folder, then open http://localhost:4173/ . (Tests: `npm test`.)

Built so far (plan stages 1 and most of 3):
- Install screen, welcome, cover with four colours and drawing by finger or mouse, dedication from a gift link, how it works.
- Writing page (one plain text box per story), 98 questions in 13 chapters, contents, moving and removing stories, renaming and adding chapters, text size and paper colour.
- Saving on the device within a quarter second, the emergency slot, versions, the "a lot was removed" notice, Removed stories, one writer per device.
- Save a copy (one file), Bring a book back from a file, the rescue page.
- A simple scrolling reading view and a basic print layout.
- Works offline once installed (service worker), app icons, the gift link maker at `/gift/`.

Not built yet: Google Drive saving and syncing between devices (stage 4), page turning and the full print layout (stage 2), David's safety copy (stage 5), handoff guides (stage 6).

**Test results, 2026-12-28:** 24 automatic tests, run in Chrome's, Safari's and Firefox's engines: 71 passed, 1 skipped (offline in Safari's engine cannot be simulated; it must be checked on a real iPhone). Covered: closed mid-sentence, killed before the save finished, text put in all at once, a story replaced in one go, an emptied story, remove and put back, bringing back an old version, any script, save a copy then wipe then bring back with every character compared, an old copy never replacing newer writing, a wrong file, two windows, the device refusing to save, the rescue page, nothing sent to other addresses, the cover drawing, offline, the gift note.

**Not yet tried on any real phone.** Not yet reviewed by a fresh agent. Screens were checked by screenshot at phone and laptop size only briefly.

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

1. A permanent name for the address (it becomes `https://<name>.github.io/`), and creating a free GitHub organization with that name.
2. His yes to putting the code online in a public GitHub repository (code only, no stories or names).
3. Then: testing on his iPhone, and the Google setup for Drive.

## Next

David will test on his own iPhone tonight. First build task: the GitHub address and the Google publish attempt (plan 0.1, tonight's order), in parallel with stage 1.

When David sends "Plan approved. Read docs/BUILD-PROMPT.md and build it.", the builder starts stage 1: the writing experience on this device only, run from David's Mac.

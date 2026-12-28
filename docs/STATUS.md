# Family Book: where things stand

Last updated: 2026-12-28

## Now

**The plan is written and waiting for David's approval. Nothing has been built.**

- `docs/PLAN.md` is complete: screens and their words, visual direction, questions, how it is built, storage and saving rules, Google and hosting setup, privacy, the ten risks with links, stages, tests, what is left out, what risk remains.
- Nothing is online. No accounts have been created. No app code exists yet. There is no `experiments/` folder because no experiment was needed for the plan.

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

1. Approval of the plan.
2. One decision: may the parents start writing real stories on gift day, before Google Drive saving exists? (Plan 0.1 says what that risks.)
3. At the online step: a permanent name for the address, and clicking through GitHub setup with step-by-step instructions.

## Next

David will test on his own iPhone tonight. First build task: the GitHub address and the Google publish attempt (plan 0.1, tonight's order), in parallel with stage 1.

When David sends "Plan approved. Read docs/BUILD-PROMPT.md and build it.", the builder starts stage 1: the writing experience on this device only, run from David's Mac.

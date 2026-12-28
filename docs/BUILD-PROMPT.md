# Build prompt (for Opus, after David approves the plan)

You are now building Family Book. The plan is done and David has approved it. Read `CLAUDE.md`, `docs/BRIEF.md`, `docs/PLAN.md` and `docs/STATUS.md` in full before you start, even if you remember them.

**The goal:** a parent taps an icon, sees their own book open at the page they left, and tells a story by typing or talking. Every word is kept. It keeps working if David never touches it again.

**How to build**
- Follow the plan's stages in order. Each ends with something David can open and try.
- Stage 1 is the writing experience, saved on the device only. Do not go online or connect Google until David has tried it and said yes. Nobody writes real stories until Drive saving and history have passed their tests.
- If the plan turns out to be wrong, say what you found, update the plan, and carry on when the fix stays within the brief. Ask David only when it changes what the parents get, costs, privacy, or safety of the stories.
- Keep the work in this one chat. Use helper agents only for independent research or a fresh review.

**Quality bar**
- Use the frontend-design skill before designing screens. It should look like a book someone made with love, not a template. Look at your own screens at phone, tablet and laptop sizes, in portrait and landscape, and keep fixing until they are right.
- Finish the details: first opening, empty pages, very long chapters, long titles, other scripts, large text settings, the phone keyboard covering the page, slow phones, reduced motion, keyboard-only use, screen readers.
- Write every word on screen with care, including errors. An error says what happened, that their writing is safe (only if that is true), and the one thing to do next.

**Prove that stories are safe.** Write automatic tests for these and run them in Chrome's, Safari's and Firefox's engines where possible. A failure here stops everything else:
- Closed or crashed mid-sentence. No internet for days, then back. Drive or sign-in failing halfway through a save. Storage full.
- Two devices editing the same page. A document edited or deleted directly in Google Docs.
- A chapter emptied by accident. Deleting, then restoring. Restoring an old version without losing the newer one.
- An app update while there is unsaved writing. A change to the storage format.
- Export everything, wipe the app, import, and compare every character and photo.
- Text put in all at once, the way dictation tools do it.

Browser engines on a Mac are not real iPhones or Android phones. Installing, dictation, offline use and Google sign-in must also be tried on real devices. Give David a short checklist for that, and record what is confirmed and what is not.

**Before calling any stage done**
1. Run every test and report the real results.
2. Go through it as a parent who has never seen it: install, write, talk, leave, come back, share.
3. Have a fresh agent review it against the brief, looking for ways to lose a word or confuse a parent. Check its findings yourself and fix the real ones.
4. Update `docs/STATUS.md`, commit, and tell David in a few plain sentences what works, what is not proven yet, how to open it and what to try.

The last stage is the handoff in the brief. It is part of the product. Test the restore steps and the "put it online somewhere else" steps by actually doing them.

Start with stage 1 now.

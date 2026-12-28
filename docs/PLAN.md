# Family Book: the plan

Written 2026-12-28 for David (to approve) and for the builder (to follow). Read `docs/BRIEF.md` first. Where this plan differs from the brief, section 0 says so.

Words used here: a **book** has **chapters** (parts of life). A chapter holds **stories**. A story is one piece of writing, started from a question or from nothing. **Pages** and page numbers exist in the reading view and in print, where the book is laid out like a real one.

## 0. The plan in one page

**What a parent gets.** A link. They add it to their Home Screen and tap "My Book". They make a cover, and the book opens on a first gentle question. They type or talk. Every word is saved on the device as they go, with no save button and no sign-in. Later, one button puts a second copy in their own Google Drive as ordinary documents. Each time they come back, the book opens where they left off.

**The main choices.**

| Choice | Reason |
|---|---|
| Plain HTML, CSS and JavaScript files. No framework, no build step, no packages in the app | It will still run, and still be readable, in ten years |
| Each story is one ordinary text box | Every keyboard, language and dictation tool works with it |
| The device is always saved first. Google Drive is a second copy that never blocks writing | Google's sign-in is the weakest link, so nothing important waits on it |
| In Drive: a Google Doc per story for people, an exact data file per story for the app, and one whole-book file per writing day | Stories stay usable without the app, and history is a pile of dated files nothing ever removes |
| The whole-book file is a normal web page that also holds the data | Readable in any browser forever, and the app can load it back |
| No sign-in helper server | One less thing to break, hold keys, or lapse |
| Hosted on GitHub Pages under an organization made for this, at one permanent address | Free with no card, and the address is used for nothing else |
| David's safety copy is a small script in his Google account that makes new files he owns, and emails him monthly | Ownership is beyond doubt, and silence is a visible signal |

**Where this differs from the brief.**
1. Google sign-in cannot be kept alive silently without a server. Permission lasts about an hour and needs a tap to renew. The plan renews on ordinary button taps and never blocks writing (6.8).
2. The app must be "published" with Google, or permission lapses every 7 days. Publishing on a free address may be refused. This is tested first in stage 3 (7.2).
3. David's script creates new files from the history instead of using "make a copy", because Google does not document who owns a copy (6.9).
4. The history file for a day is refreshed during that day, then never touched again (6.5).
5. Stories are plain text: no bold or italics inside a story (section 12).
6. The writing unit is a "story" that grows as long as it needs. Real pages and page numbers appear in the reading view and in print.
7. Copy 5 (each parent holding the other's book) is left out (section 12).
8. Added: a gift link that carries David's name and a note for the dedication page, so nothing personal is in the code (2.1).

**What can only be proven on real devices and accounts** is listed in sections 9 and 11, and scheduled in stages 3 to 5.

### 0.1 David's answers (2026-12-28) and what they change

- **Devices:** each parent has an iPhone and probably a Windows laptop. Nobody shares a device. So each book will live on two devices, which makes the two-device rules (6.6) part of normal use, not an edge case. Windows install is through Edge or Chrome.
- **Language:** English for both. Stories in any language still work.
- **Google accounts:** probably yes.
- **Organising:** there is no AI and nothing is sorted by a machine. Reason: an AI would either cost money for ever or send their stories to a company, and it is one more thing to break. Organising is done by the book's shape instead: picking a question puts the story in that part of life, stories sit in the order written, and they can rename any chapter, add their own, and move a story with plain buttons (2.5, 2.6). They never have to organise anything.
- **Cover:** the title and name are whatever they type. **Added at David's request: they can also draw on the cover** with a finger on the iPhone or a mouse on the laptop: a title in their own handwriting, a sketch, anything. The cover screen (2.3, Screen A, and "change the cover" in 2.6) gains a [Draw on the cover] button that opens the cover as a drawing surface with: [Pen] in the pale gold, three pen widths, [Undo], [Start again], [Done]. "Start again" asks first, and the previous drawing is kept as an earlier version. The drawing is stored as the pen strokes themselves (a list of points, drawn back as SVG), not as a photograph, so it is tiny, stays sharp at any size and in print, travels inside `book.json` and the whole-book file like everything else, and is saved stroke by stroke on the device. Built with standard pointer events, no library. It comes after the gift-day cut unless there is time.
- **"It has to be synced from everything, an account thing":** it is. The account is their own Google account. Signing in with the same Google account on the iPhone and the laptop makes one book appear on both, and writing on one shows up on the other the next time it is opened or brought to the front while online (6.5, 6.6). There is no separate Family Book account, because that would need a server of ours, which would cost money and could go down. Because David has said this is essential, **Google Drive (stage 4) is built straight after the gift-day cut, before page turning and print.** Limits, said plainly: it is not instant like a chat app (seconds to minutes, and it needs a tap about once an hour, 6.8), and it depends on the two unproven Google points in section 13.
- **Hosting:** GitHub serves the app, not David's laptop. The laptop can be off or gone. Installed books also open with no internet at all.
- **Gift date: 2026-12-29 at the latest.** The full plan cannot be built and proven by then, because several proofs need real phones over days. So there is a gift-day cut:

**Tonight's order (David has his iPhone and will test tonight).** The real-phone and real-account proofs take minutes each, not days. The only things that cannot be hurried are the "after a week" and "after a month unopened" checks, and those do not block anything. So:
1. **First, before any Drive code:** David creates the GitHub address and the Google project and tries to publish (7.1, 7.2), about 20 minutes of clicking with exact steps from the builder. This answers the biggest unknown the same evening.
2. In parallel the builder builds the gift-day cut below, with automatic tests.
3. As soon as the app is online: the Google proof page on David's iPhone (stage 3), then Google Drive saving (stage 4), with the automatic tests against a pretend Drive and David checking on his real phone and laptop.
If the proofs pass tonight, Drive saving can be in the gift. If one fails, the gift-day cut is still ready.

**Gift-day cut.** Stages 1 and 3 first, trimmed: the writing page, questions, contents, cover, gift note, saving on the device, versions, Removed stories, Save a copy, the rescue page, a simple scrolling reading view, then online at the permanent address and installable. Page turning, print layout, Google Drive, and David's safety copy follow as updates. Updates arrive by themselves and do not touch what is written, as long as the address never changes, so **the permanent address must be chosen before the gift**.

What this costs, honestly: until Google Drive is added, each parent's writing lives only on the device they wrote it on, the iPhone and the laptop do not see each other's stories, and an iPhone can clear a web app's storage in rare cases. The brief said nobody writes real stories before Drive saving passes its tests. Giving the gift before then breaks that rule, so it is David's decision. If he says yes, the book shows a calm line until Drive exists: "Your writing is kept on this {device} only for now. Tap Save a copy now and then to keep a spare.", and the parents are asked to write on one device until then.

## 1. The three people this is designed for

**A parent.** Gets a link from their child. Is not sure what it is. May be on a phone with large text turned on, may type slowly, may prefer to talk. Might write for a week, stop for three months, and come back. Might get a new phone in two years. Must never see a word disappear, a login wall, or a screen they do not understand.

What this forces:
- Writing never waits for the internet, for Google, or for a sign-in. The page is always there and always saves on the device.
- One thing per screen. Every button has words. Nothing depends on a gesture.
- Google Drive is offered once, in plain words, after they have written something, and after that it looks after itself.
- A new phone is: open the link, install, tap one button, sign in to Google, and the book is back.

**David on handoff day.** Is not a coder. Needs to know it is working without reading code, and needs to be able to walk away.

What this forces:
- One monthly email that says the safety copies are arriving. One page that lists every account and where it lives.
- No server, no database, no paid plan, no card, nothing that expires if ignored, as far as that is possible (section 9 lists what can still expire).

**A stranger (or an AI) fixing it in ten years.** Has the code folder and `docs/FIX-THIS.md`, nothing else.

What this forces:
- Plain HTML, CSS and JavaScript files that run as they are. No build step, no framework, no packages inside the app. Opening the folder shows the whole program.
- The stories never depend on the app. They sit in Google Drive as ordinary Google Docs, and every day's history file is a normal web page that opens in any browser and shows the whole book.
- Moving the app to a new address or a new Google setup has a tested path that needs only a file.

## 2. The experience, screen by screen

Rules for every screen:
- Text on screen is short, warm and plain. No "sync", "cache", "authenticate", "upload", "log in". No em dashes or en dashes.
- `{device}` below means "phone", "tablet" or "computer", chosen by the app.
- `{helper}` is the name in the gift link (for example "David"). If there is none, sentences that use it are left out.
- All words live in one file (`js/words.js`) so they can be corrected or translated in one place.
- Every button is at least 48 px tall, has words, and can be reached with the keyboard. Icons are decoration next to words, never alone.

### 2.1 The gift link (David makes it, stage 3)

A small page at `/gift/` that only David needs. It never sends anything anywhere; it only builds a link.

> **Make a gift link**
> Fill this in once for each person you are giving a book to.
>
> Your name, as they call you: [ ]
> A note for the front of their book (optional): [ ]
> Your email, if they agree to you keeping a safety copy (optional): [ ]
>
> [Make the link]
>
> Send this link to one person. Anyone who opens it gets their own empty book on their own device. Nothing they write is in the link.

The link looks like `https://<address>/#gift=<encoded text>`. The part after `#` is never sent to any server. The note becomes the dedication page of the book. The note is limited to 500 characters so that the gift fits in a cookie (see below).

**Getting the gift into the installed book.** On an iPhone the installed book has its own separate storage and starts from the app's plain address, so a gift read in Safari would be lost. Three layers, in this order:
1. In the browser, the app keeps the `#gift` part in the address (it is not removed until the book is installed and has read it) and also stores the gift in a cookie for the app's own address. WebKit documents that from iOS 17.2 cookies are copied into the Home Screen app when it is added (https://webkit.org/blog/14787/webkit-features-in-safari-17-2/). The installed book reads the cookie on first opening.
2. On Android and computers the installed app shares storage with the browser, so the gift is simply there.
3. If the installed book finds no gift, nothing is asked on the first screens. Keeping it safe has "Someone to keep a safety copy" where a name and email can be typed in, and Help has "I was sent a gift link" with a box to paste it into.

Layer 1 is proven on a real iPhone in stage 3. If it fails, David's guide tells him to use layer 3 with his parents on gift day.

Reason: the gift should feel personal, but no names or emails may be in the public code. The link carries them instead.

### 2.2 Opening the link in a browser (not installed yet)

The app checks where it is running and shows one of these.

**iPhone or iPad, in Safari:**

> **A book for your life story**
> {helper} has given you a book to write in. (or, with no helper: "This is a book for you to write your life story in.")
>
> First, put it on your Home Screen. Then it opens with one tap, works without the internet, and keeps your writing safe on this {device}.
>
> 1. Tap the Share button. (picture of the button, with an arrow pointing to where it is on this screen)
> 2. Scroll down and tap **Add to Home Screen**.
> 3. Tap **Add**.
> 4. Go to your Home Screen and tap **My Book**.
>
> [Show me with pictures]
>
> Cannot find Add to Home Screen? This page may have opened inside another app. Look for **Open in Safari** (often behind a ••• or compass button), or tap [Copy the link], open Safari, and paste it into the address bar.
>
> small link at the bottom: I cannot do this. Let me write here instead.

Chrome, Edge and Firefox on iPhone get the same screen with step 1 worded for that browser's Share button. Which storage a book added from those browsers uses is not documented, so the screen for them begins: "This works best in Safari. [Copy the link]".

"Let me write here instead" shows: "You can write here in Safari, and it will be saved on this {device}. If you add the book to your Home Screen later, it will start empty, and you will need to bring your writing across with Save a copy. It is easier to add it now." [Go back] [Write here anyway]. Choosing to write here sets a flag so the Contents screen keeps a calm line: "You are writing in Safari. To keep your book safest, add it to your Home Screen. [How]"

**iPhone or iPad, inside another app's browser** (the link was tapped inside WhatsApp, Gmail, Messenger and so on, where Add to Home Screen is not offered):

> **One small step first**
> This page needs to open in Safari.
> [Copy the link]
> Then open Safari, tap the address bar, and paste.

**Android (Chrome, Edge, Samsung Internet), Windows or Mac in Chrome or Edge:**

> **A book for your life story**
> (same first lines)
> [Install My Book]
> small link: Not now. Let me write here in the browser.

The button uses the browser's own install prompt. If the browser does not offer one, show written steps for that browser instead (menu, then "Install app" or "Add to Home screen"). On these systems the installed app and the browser share the same saved writing, so "write here" needs no warning.

**Mac in Safari:** steps for File, then Add to Dock. **Firefox on a computer:** "Firefox cannot install this book as an app. You can write here in Firefox, or open this link in Chrome, Edge or Safari to install it." [Write here]

The exact menu names are checked against the current Apple, Google and Microsoft help pages when the screen is built, and on real devices in stage 3.

### 2.3 First opening of the installed book

**Screen A0, new or returning.** Shown whenever the device holds no book, which includes a new phone and a phone whose storage was cleared.

> **Welcome**
> [Start my book]
> [I already have a book and want it back]

Both buttons are the same size. The second leads to 2.12.

**Screen A, the cover is made.**

> **This book is yours**
> Your name, as you would like it on the cover: [ ]
> A title for your book: [My Story]
> The colour of the cover: (four cloth swatches with names: Forest, Wine, Midnight, Charcoal)
>
> You can change all of this later.
> [Open my book]

Name may be left empty. A live picture of the cover updates as they type.

**Screen B, the dedication** (only when the gift link had a note). A book page with the note in italics and "{helper}" under it. [Turn the page]

**Screen C, how it works.**

> **How this book works**
> Pick a question, or write whatever you like, in any order.
> Type, or just talk. (on phones and tablets: "Type, or tap the microphone on your keyboard and just talk.")
> Everything is kept as you go. There is no save button.
> There is no right way to do this, and no hurry.
>
> [Start writing]

"Start writing" opens a first story in the chapter "Early years" with the question "What is your earliest memory?". It also asks the browser to keep this site's storage (see 6.2). Nothing about Google appears yet.

### 2.4 Opening it any other time

Straight to the story they last had open, scrolled to where they were, with a ribbon bookmark at the top of the page. No splash, no dashboard, no sign-in. If the last thing open was the reading view, it opens there at the same page.

If Google Drive is connected and the device is online, the app checks Drive quietly in the background (section 6). The page is usable from the first moment.

### 2.5 The writing page

One story on one sheet of paper that grows as they write.

```
[Contents]                         [Text size]  [More]
------------------------------------------------------
            ribbon
            EARLY YEARS                       (chapter, small capitals)
   What is your earliest memory?              (the question, italic)
   [A different question]

   Give this story a title (if you like)      (title field)

   Start anywhere. Type, or tap the microphone
   on your keyboard and talk.                 (the page itself; on a computer:
                                               "Start anywhere. Type, or talk.")

------------------------------------------------------
 ✓ Saved on this phone and in Google Drive    (true state, always visible)
 [Previous story]   [Add a new story]   [Next story]
```

Details the builder must keep:
- The page is one ordinary `<textarea>` and the title is one ordinary `<input>`. No custom editor. This is what makes every keyboard, dictation tool, spell checker, screen reader and input method work (brief decision 3, risk 9).
- The textarea grows with the text; the whole screen scrolls, not a box inside it. When the on-screen keyboard is open, the line being typed stays visible above it, and the bottom buttons move out of the way.
- `dir="auto"` and no forced language, so any script and right to left text work. Spell check is left on and follows the device.
- Nothing moves, pops up or steals focus while they are typing or dictating. Messages wait until they pause.
- **A different question** opens 2.7. Picking one changes the question on this story if nothing is written yet; otherwise it starts a new story.
- **Add a new story** opens 2.7.
- **Previous story / Next story** go through the book in order. Before leaving, the page is saved and the field is released, which ends any dictation cleanly.
- A story that has **never** had any title or text is quietly dropped when they leave it. A story that once had text and is now empty is not dropped: it goes to Removed stories with its versions, and the "A lot of this story was just removed" notice is shown on the next screen if they left before seeing it.

**Text size** opens a small sheet:

> **Text size**
> [A smaller] (sample line of text) [A bigger]
> Paper: [Cream] [White] [Night]
> [Done]

Five sizes. The choice is remembered on the device and also applies to the reading view.

**More** opens:

> [How to talk instead of typing]
> [Earlier versions of this story]
> [Move this story]
> [Remove this story]
> [Close]

**Move this story:** "Move up", "Move down", "Move to another chapter" (a list of chapters). No dragging.

**Remove this story:**

> **Remove this story from your book?**
> It is not thrown away. You can put it back any time from Removed stories.
> [Remove it] [Keep it]

**The status line** always tells the truth. Exactly one of:

| Situation | Words |
|---|---|
| Typing, not yet on the device | Saving… |
| On the device, Drive not connected | Saved on this {device} |
| On the device and confirmed by Drive | Saved on this {device} and in Google Drive |
| Offline | Saved on this {device}. It will go to Google Drive when you are online again. |
| Online, but Google's hourly permission has run out | Saved on this {device}. [Tap to save to Google Drive too] |
| Drive needs a sign-in | Saved on this {device}. Google Drive needs you to sign in again. [Sign in] |
| Signed in to a different Google account than the book's | Saved on this {device}. Your book is kept in a…@gmail.com, but you signed in as b…@gmail.com. [Sign in as a…@gmail.com] |
| Google says the app's registration no longer exists (section 9, risk 3) | Saved on this {device}. Saving to Google Drive has stopped and needs {helper}'s help. Please tell {helper}. [Save a copy] |
| The book is open in another window on this device | (the page is read only) Your book is open in another window. [Write here instead] |
| Drive refused or failed for another reason | Saved on this {device}. Google Drive could not be reached just now. It will try again. |
| The device could not save | This could not be saved on this {device}. Please keep the book open. [Save a copy now] |

"In Google Drive" is shown only after Google has answered that the save succeeded for the exact text on screen.

**Calm notices** (a single line above the page, never a pop-up, each with one button and a small "Close"):

| When | Words |
|---|---|
| A large part of the story was removed in one go | A lot of this story was just removed. The full version is kept. [Put it back] |
| The same story was changed on another device | This story was changed in two places. This is the newer one. The other is kept. [See the other one] |
| The story was edited in Google Docs | You changed this story in Google Docs on {date}. Those changes are now in your book. The version from before is kept. [See it] |
| Storage is nearly full | This {device} is almost out of space, so new writing may not be saved. [What to do] |
| A newer version of the app is ready | (never shown while writing; see 5.4) |

### 2.6 Contents

Reached with [Contents]. Looks like a contents page of a book.

```
                     My Story
                   by Asha Rao                 (invented example name)

   [Continue: "The house on the hill"]         (largest button)

   You have written 12 stories, about 31 pages.

   WHERE I COME FROM
     How I got my name ........................ 3
     My grandmother's kitchen ................. 5
     [Add a story here]
   EARLY YEARS
     The house on the hill .................... 9
     [Add a story here]
   GROWING UP                                   (not started: lighter text)
     [Add a story here]
   ...
   [Add a chapter]

   [Read my book]   [Share or print]   [Keeping it safe]   [Help]
```

- Tapping a story opens it for writing. Each story row shows its title, or its question, or its first words.
- Tapping a chapter name offers "Rename this chapter", "Move up", "Move down". Chapters that came with the book can be renamed but not removed; an empty chapter is simply left out of the reading view and the printed book. A chapter they added can be removed once it is empty.
- The progress line counts stories with text, and estimates pages at 250 words each (or 1,500 characters for scripts without spaces). No streaks, dates, targets or percentages.
- Changing the name, title or cover colour: tap the title at the top.
- Until Google Drive is connected, one quiet line sits under the progress line once they have written at least one story: "Your writing is kept on this {device} only. [Keep a second copy in Google Drive]". It is a line, not a pop-up, and it stays until done.

### 2.7 Picking a question

> **What would you like to write about?**
> [Write without a question]
>
> EARLY YEARS
>   What is your earliest memory?                 (written)
>   Describe the home you first remember...
>   ...
> (other chapters, each closed until tapped, with the chapter they came from open)

A question already used shows "(written)" and opens that story. Tapping an unused question starts a new story in that chapter with the question at the top. "Write without a question" asks only "Which chapter does this belong in?" with the list of chapters and "I will decide later" (goes to the chapter "More stories").

### 2.8 Reading the book

Reached with [Read my book]. This is where it looks most like a real book: cover, title page, dedication, contents with page numbers, then each chapter starting on a new page, with page numbers at the foot.

```
[Contents]                                [Text size]
              (the page, or two pages side by side on a wide screen)
[Previous page]         page 14 of 86          [Next page]
```

- Pages turn with the two buttons, with the left and right arrow keys, with Page Up and Page Down, and (as an extra, never required) with a sideways swipe. Selecting and copying text works. Pinch zoom works.
- Each story has a small [Edit this story] button under its title. It opens the writing page at that story.
- Removed stories and empty chapters are not shown.
- A screen reader gets the book as normal headings and paragraphs in reading order, and the page buttons are announced as buttons.

### 2.9 Share or print

> **Share or print**
> Everything in your book is private until you choose to share it.
>
> **Make a book to print or send**
> Choose what goes in: (a tick list of chapters, all ticked)
> [Make the book]
> This opens your {device}'s print screen, where you can print it or keep it as a PDF file to send. (followed by one line for the device in use, written and checked on that device in stage 3; on a computer: "Choose Save as PDF.")
>
> **Save a copy of my whole book**
> One file with everything in it. Keep it anywhere, or send it to someone you trust. It opens in any web browser, and this app can read it back in.
> [Save a copy]
>
> **Bring a book back from a file**
> [Choose the file]

If the book has no stories yet, this screen and the reading view say: "There is nothing to read yet. Your stories will appear here as you write them." [Write a story]

"Make the book" builds the print layout (section 3.6) and opens the system print screen. A short helper line under the button is specific to the device (for example on iPhone: "On the print screen, tap the Share button at the top, then Save to Files"). These lines are checked on real devices in stage 2 and 3.

"Save a copy" uses the device's share sheet where it can share a file, otherwise a normal download. The file is named `My Story - Asha Rao - 2026-12-28.html`.

### 2.10 Keeping it safe

One screen that shows, in plain words, where the writing is right now.

> **Keeping it safe**
>
> **On this {device}**
> All 12 stories are saved here.
>
> **In your Google Drive**
> (not connected) Your writing is not in Google Drive yet. [Keep a second copy in Google Drive]
> (connected) Connected as a…@gmail.com. Everything is saved there. Last checked today at 3:42 pm. [Open my Google Drive folder]
> (connected, behind) 2 stories are waiting to reach Google Drive. [Try now]
> (needs sign in) Google Drive needs you to sign in again. Your writing is safe on this {device} meanwhile. [Sign in]
>
> **A copy with {helper}** (shown only when the gift link had an email)
> (off) {helper} would like to keep a safety copy of your book in case anything ever happens to your {device} or your Google account. [Read about this]
> (on) {helper} keeps a safety copy. Turned on 3 January 2027. [Stop sharing]
>
> **More**
> [Save a copy of my whole book]
> [Earlier days of my book]
> [Removed stories]
> [Moving to a new phone or computer]

**Keep a second copy in Google Drive** shows first:

> **A second copy in your own Google Drive**
> Your book will also be saved in your own Google account, in a folder called Family Book. Only you can see it. You can open the stories there as normal documents.
> You will be asked to sign in to Google and allow this book to save files there. It can only see the files it makes itself. It cannot see anything else in your Drive.
> Have your Google password ready. Google may ask for it here even if you are signed in elsewhere on this {device}.
> [Continue to Google]   [Not now]

Then Google's own screens (section 7 says exactly what they show). On return the app always looks in that Google account for an existing Family Book before making a folder:
- None found: it makes the folder. "Done. Your book is now also kept in your Google Drive."
- This same book found: it joins up with it (section 6.6).
- A different book found: "Your Google Drive already has a book: My Story, 12 stories, last changed 3 March. [Add its stories to this book] [Keep this book separate]". Adding follows the rule in 2.12. Separate makes a second folder named with this book's title.

The Google account's email is recorded as the book's account. Later sign-ins suggest that account to Google, and a different account is never used silently (see the status line table).

If they cancel or it fails: "That did not finish, and nothing is lost. Your writing is still safe on this {device}. You can try again any time." [Try again] [Close]

**Read about this** (consent for David's copy, section 8.3):

> **A safety copy with {helper}**
> This shares your book with: **{helper's full email address}**. If that is not {helper}'s address, tap No and tell {helper}.
> If you say yes:
> - {helper} will be able to open and read your book in Google Drive.
> - Every night, a copy of each day's writing is also saved in {helper}'s own Google account, so that it survives even if your account is lost.
> - You can stop this at any time on this screen. Copies {helper} already has will stay with {helper}.
>
> If you say no, nothing is shared, and your book stays only with you.
>
> [Yes, share a safety copy with {helper}]   [No, keep it only with me]

The "on" state always shows the full email address. Saying yes needs Google Drive to be connected and online; otherwise: "This needs Google Drive. [Keep a second copy in Google Drive]" or "This needs the internet. Try again when you are online." If Google refuses the sharing: "That did not work, and nothing was shared. Please try again later."

**Stop sharing:** "Stop sharing with {helper}? New writing will no longer be copied. Copies {helper} already has will stay with {helper}." [Stop sharing] [Keep sharing]. Sharing is only shown as stopped after Google confirms it. Offline or signed out: "Sharing can only be stopped while online and signed in to Google. It is still on. [Sign in]".

### 2.11 Earlier versions and removed stories

**Earlier versions of this story** (from More on a story):

> **Earlier versions**
> Today, 4:10 pm · 412 words (this is what is in your book now)
> Today, 3:55 pm · 388 words
> Tuesday 3 March, 9:12 am · 120 words · from your other phone
> ...

Tapping one shows it, read only, with: [Bring this version back] and [Close]. Bringing one back shows: "Done. This is now the story in your book. The version you had a moment ago is kept here too."

**Earlier days of my book** (from Keeping it safe, needs Drive; offline it says "This list is kept in Google Drive, so it needs the internet."): a list of dates on which the book was saved to history. Tapping a date opens that day's whole book, read only, in the reading view, with a line at the top: "This is your book as it was on 3 March 2027." Each story there has [Bring this story back]. Nothing is replaced; it is added as the newest version.

**Removed stories:**

> **Removed stories**
> Nothing here is thrown away.
> The summer of the flood · removed 3 March · [Put it back] [Read it]

There is no "delete forever" anywhere in the app.

### 2.12 A new phone, or getting a book back

From Screen A ("I already have a book and want it back") or from Keeping it safe:

> **Get your book back**
> **From Google Drive** (best)
> If your book was saved to Google Drive, sign in with the same Google account and it will come back as it was.
> [Sign in to Google]
>
> **From a file**
> If you have a copy of your book as a file, choose it here.
> [Choose the file]

After sign-in: "Looking for your book…" then either "Found it. My Story by Asha Rao, 12 stories, last changed 3 March. [Open my book]" or "There is no book in this Google account yet. Did you use a different account? [Try another account] [Start a new book]".

While a book is coming back: "Bringing your book back. 7 of 12 stories so far. Please keep this open." If it is interrupted, nothing half-finished is shown as a book: the app keeps what it has fetched, says "That stopped before it finished. Nothing is lost. [Carry on]", and continues from where it stopped.

If a book already exists on this device and another is found in Drive or in a file, nothing is merged silently: "This {device} already has a book with writing in it. [Add the stories from the other book to this one] [Cancel]". **Adding never replaces anything on the device.** A story the device does not have is added. A story the device already has keeps the device's text, and the incoming text, if different, is kept as a version of it marked with where it came from. An old Save a copy file can therefore never push newer writing aside.

**Moving to a new phone or computer** (the instructions page):

> 1. On the old {device}, open Keeping it safe and check it says everything is saved in Google Drive.
> 2. On the new one, open the link {helper} sent you (it is also here: `https://<address>`), and add the book to the Home Screen.
> 3. Tap "I already have a book and want it back" and sign in to Google.
> No Google Drive? Use Save a copy on the old one, send the file to yourself, and choose it on the new one.

### 2.13 Help

> **Help**
> [How to talk instead of typing]
> [Make the text bigger]
> [Where is my writing kept?]            (opens Keeping it safe)
> [I have a new phone]                   (opens 2.12)
> [Something looks wrong]
>
> This is Family Book, version 1.0 (2027-01-10).

**How to talk instead of typing** shows only the lines for the device in use:

- iPhone and iPad: "Tap the page so the keyboard appears. Tap the microphone at the bottom of the keyboard and talk. Tap it again when you have finished. No microphone? Open Settings, then General, then Keyboard, and turn on Enable Dictation."
- Android: "Tap the page so the keyboard appears. Tap the microphone on the keyboard and talk."
- Mac: "Click on the page. Choose Edit, then Start Dictation, from the menu at the top of the screen."
- Windows: "Click on the page. Hold the Windows key and press H."
- All: "If you use another talking tool, such as Wispr Flow, it works here too. Click on the page first."

The builder checks each line against the maker's current help page and on a real device before it ships (stage 3 checklist).

**Something looks wrong:**

> Your writing is kept on this {device} even when something else goes wrong.
> 1. [Save a copy of my whole book] Do this first. It gives you a file with everything in it.
> 2. Close the book and open it again.
> 3. If it is still wrong, tell {helper} what you see on the screen.

If the app itself fails to start (a script error, a damaged update), a tiny fallback page that does not depend on the rest of the app shows: "The book could not open properly. Your writing is still on this {device}. [Save a copy of my writing]". It reads the stories straight from storage and saves them as a file (section 5.5).

### 2.14 Words for when things go wrong

Every error says what happened, whether the writing is safe (only when true), and one thing to do.

| What happened | Words |
|---|---|
| Google sign-in was cancelled or failed | That did not finish, and nothing is lost. Your writing is still safe on this {device}. [Try again] |
| Google says the Drive is full | Your Google Drive is full, so new writing is being kept on this {device} only. Free some space in Google Drive, and it will catch up by itself. |
| The Drive folder was deleted by hand | Your Family Book folder in Google Drive was missing, so it has been made again from the stories on this {device}. The older History files that were in it are not on this {device}. If you removed the folder by mistake, look in the Trash in Google Drive. |
| The file chosen for import is not a book | That file is not a Family Book copy, so nothing was changed. Look for a file with your book's title in its name. |
| The file is a book but damaged | Part of that file could not be read, so nothing was changed. If you have another copy, try that one. |
| Device storage refused a save | This could not be saved on this {device}. Please keep the book open. [Save a copy now] |
| The browser is too old to run the book | This {device}'s browser is too old for the book. Please update it, or open the link on another device. Nothing has been lost. |

## 3. Visual direction

The builder uses the frontend-design skill before drawing screens (build prompt). This section fixes the direction so the result is one book, not a template.

### 3.1 The idea

A cloth-bound book on a quiet desk. Cream paper, dark warm ink, one ribbon. Everything on screen is either the book or a plainly labelled button beside it. No cards, gradients, badges, avatars, toasts or tab bars.

### 3.2 Type

- **One typeface family for everything: Literata** (variable, weights 400 to 700, with italics). It was drawn for long reading on screens and is under the SIL Open Font License, so the files can live in this project forever. The files are served from the app itself (`fonts/`), never from a font service, so they work offline and cannot disappear. The builder confirms the licence file and commits it next to the fonts.
- Other scripts: the font stack continues `"Noto Serif", "Iowan Old Style", "Palatino Linotype", Georgia, serif`, then the system's own fonts, so any script the device can show is shown. No script is ever blocked or replaced by boxes because of our font.
- Story text: 20 px on phones and 21 px on larger screens at the middle setting, line height 1.6, never more than about 66 characters per line. Five sizes: 17, 20, 23, 27, 32 px. Whether the device's own large text setting reaches a web app differs by system and is tested on real devices in stage 3; the app's own five sizes are what is promised.
- Questions: italic. Chapter names: small capitals, letter-spaced. Buttons: Literata 600 at 18 px or more.
- Page numbers: old-style figures, centred at the foot.

### 3.3 Colour

| Use | Cream (default) | White | Night |
|---|---|---|---|
| Paper | #F6F0E2 | #FFFFFF | #1C1A17 |
| Ink | #26211B | #1A1A1A | #E9E2D3 |
| Soft ink (hints, chapter names) | #5E5446 | #555555 | #B3A996 |
| Rule lines | #D9CFBA | #DDDDDD | #3A362F |

Cover cloth: Forest #2F4A3C, Wine #6B2737, Midnight #23314F, Charcoal #33312E. Cover lettering: #E8D9A8 (a flat, pale gold; no shine effect). Ribbon: #9B2D30. The desk behind the book on large screens is the cover colour, darkened.

The builder checks every text and background pair for a contrast ratio of at least 7 to 1 for story text and 4.5 to 1 for everything else, and adjusts these values if any pair fails. The hex values above are a starting point, not measured results.

### 3.4 Paper and the book

- Paper has a very light grain made with CSS only (no image file needed), a thin darker edge, and a soft shadow where pages stack. Subtle enough that it does not get in the way of reading.
- The cover shows cloth texture (CSS), the title, a short rule, and the name, all centred, in the pale gold.
- The ribbon bookmark hangs from the top of the page they last wrote on, in both the writing page and the reading view.
- Buttons look like quiet labels on the desk or the page margin: ink text, a thin rule border, paper background. The one main action on a screen is filled with the cover colour.

### 3.5 Page turning

- **Reading view:** pages slide sideways with a soft shadow on the moving edge, about a quarter of a second. No 3D page curl: it is fragile, it makes text hard to select, and it ages badly. With "reduce motion" on, pages change instantly.
- **Writing page:** moving between stories is a short fade. Nothing moves while the keyboard is open.
- Page turning never captures taps on the text. It is driven by the buttons and keys; the swipe is an extra.

### 3.6 From phone to laptop

| Width | Writing | Reading |
|---|---|---|
| Phone, portrait (under 600 px) | The paper fills the screen with 20 px margins. Top buttons in one row. Bottom row: Previous, Add, Next. | One page at a time. |
| Phone landscape, small tablet (600 to 1000 px) | One page, centred, 40 px margins, desk showing at the sides. | One page, centred. |
| Large tablet landscape, laptop, desktop (over 1000 px) | One page, centred, at most 42 rem wide, with the desk around it. The chapter and question sit in a wider top margin. | Two pages side by side, like an open book, with a soft fold in the middle. |

Safe areas (the notch and the home bar on phones) are respected. Landscape on a phone with the keyboard open shows only the text and the status line.

**Print and PDF layout:** page size follows the printer setting, with a default of 6 by 9 inches declared in the print styles, 0.75 inch margins (0.9 inch on the binding side), 11.5 pt Literata, chapter openings on a new right-hand page, page numbers at the foot, title page, dedication and contents at the front. Contents page numbers in print are a stage 2 item: browsers differ in what print CSS they support, so the builder tests what Chrome, Safari and Firefox do and chooses the richest layout that works in all three, falling back to a contents list without page numbers if needed. Print uses black on white regardless of the paper setting.

## 4. The story questions

Thirteen chapters. Every question is optional. None assumes marriage, religion, a country, a kind of work, schooling, or that a memory is a happy one. The first question in each chapter is the easiest one to answer. They live in `js/questions.js`, each with a permanent id, so that wording can be improved later without breaking stories already written from them.

### Where I come from
1. What do you know about how you got your name?
2. Who were the people who raised you? Describe each of them as you remember them.
3. What do you know about your grandparents, or the oldest relatives you knew?
4. What stories were told in your family about the time before you were born?
5. Where did your family come from, as far back as you know?
6. What did the adults around you do to keep the household going?
7. Was there a relative who fascinated you, or frightened you, or made you laugh?
8. What do you wish you had asked the older people in your family while you could?

### Early years
1. What is your earliest memory?
2. Describe the home you first remember. Walk through it room by room.
3. Who lived there with you, and where did everyone sleep?
4. What did you eat as a small child? Who cooked, and what did the kitchen smell like?
5. What were you afraid of when you were little?
6. What games did you play, and who did you play them with?
7. What sounds do you remember from outside your window?
8. Was there an object you treasured as a child? What became of it?
9. What were you like as a small child, as far as you remember or were told?

### Growing up
1. How did you spend your days when you were about ten years old?
2. Who was your closest friend while you were growing up? What did you do together?
3. Who taught you the things that mattered most, in a classroom or anywhere else?
4. What were you good at? What did you struggle with?
5. What trouble did you get into?
6. What did you want to become when you grew up?
7. What was happening in the world around you, and how much of it reached you?
8. What were the rules in your home, and what happened when they were broken?
9. What is a day from those years that you can still see clearly?

### Becoming an adult
1. When did you first feel like an adult?
2. Tell the story of leaving the home you grew up in, if you did.
3. What was the first money you earned, and what did you do with it?
4. What was a decision from those years that shaped everything after it?
5. Who helped you find your way when you were young?
6. What did you believe about life then that you see differently now?
7. Was there a road you did not take? What do you imagine was down it?
8. What were you most proud of in those years? What were you most unsure about?

### Work and what I made
1. What kinds of work have you done in your life, paid or unpaid?
2. Describe an ordinary working day from the time you remember best.
3. Who did you work beside? Who do you still think about?
4. What is something you made, built, grew, fixed or kept going that you are proud of?
5. What was the hardest work you ever did?
6. What did your work teach you about people?
7. Was there a time you wanted to give up? What happened?
8. If you could have done any work at all, what would it have been?

### The people I have loved
1. Who has known you the longest? Tell a story about the two of you.
2. Who were the great friends of your life? How did you meet each one?
3. Tell the story of someone you loved. How did it begin?
4. Who made you laugh more than anyone else?
5. Who was kind to you at a moment when it mattered?
6. Is there someone you lost touch with and still think about?
7. Who do you miss?
8. What have you learned about how to love someone well?

### Home and family
1. Describe a home you made as an adult. What did you love about it?
2. How did each of your children come into your life? What do you remember about those days?
3. What was each of your children like when they were small?
4. What did an ordinary evening look like in your home when the house was full?
5. What did you most want to give the people you cared for?
6. What was hard about those years that nobody saw?
7. What traditions did you keep, change or start?
8. What moments from family life do you return to most often?
9. What do you hope your family remembers about growing up with you?

### Places and journeys
1. Where have you lived? List the places, and say a little about each.
2. Tell the story of a move that changed your life.
3. Is there a place that feels most like home? What makes it so?
4. Describe a journey you will never forget.
5. Was there a time you arrived somewhere and knew nobody? What was that like?
6. What place do you wish you could see one more time?
7. What did you leave behind when you moved, and what did you carry with you?
8. Where were you happiest? Where were you most yourself?

### Hard times
These are here for when you want them. Skip any of them, or all of them.
1. What was a hard time that you came through? How did you get through it?
2. Who have you lost, and what would you like remembered about them?
3. Was there a time when money, health or safety was uncertain? What do you remember of it?
4. What is something you had to forgive, or are still trying to?
5. Is there something you regret, or would do differently?
6. What helped you when things were at their worst?
7. What did the hard times change in you?

### Everyday joys
1. What food tastes like home to you? How is it made?
2. What music, songs or stories have stayed with you all your life?
3. What did you do for pleasure at different ages?
4. What days of the year have mattered most to you, and how were they kept?
5. What makes you laugh?
6. Describe a perfect ordinary day.
7. What small things do you do that your family would recognise anywhere?
8. What is something you know how to do that you would like to pass on? Explain it here.

### What I believe
1. What matters most to you, now that you have lived this long?
2. What were you taught to believe as a child, and what do you believe now?
3. What has given you strength or comfort over the years?
4. What do you think makes a good life?
5. When did you change your mind about something important?
6. What are you most grateful for?
7. What have you learned about money, work, friendship or time that you wish you had known sooner?
8. What do you still wonder about?

### For the family
1. What do you want your family to know about you that they may not know?
2. Is there a story about each of your children that you want them to have in your words?
3. What do you hope for the people who come after you?
4. What advice would you give to someone in the family who is just starting out?
5. Is there something you have always meant to say to someone? Say it here.
6. What family stories, recipes, sayings or names should not be forgotten?
7. How would you like to be remembered?
8. What are you looking forward to?

### More stories
For anything that does not fit anywhere else. No questions here: just [Write a story].

Notes for the builder:
- "Home and family" and "For the family" mention children because the book is a gift from a child to a parent. Every such question still reads sensibly for someone with one child, many, adopted or step children.
- The "Hard times" introduction line is shown in the question picker under the chapter name.
- A native speaker should review any translation. Do not machine translate these and ship them unreviewed.

## 5. How it is built

### 5.1 The shape

A folder of plain files, served as they are:

```
index.html            the one page of the app
rescue.html           tiny stand-alone page that can save the writing if the app cannot start
app.webmanifest       name, icons, colours (makes it installable)
sw.js                 service worker: keeps the app's own files on the device for offline use
css/                  book.css, print.css
js/                   small ES modules, no framework:
  words.js            every word shown on screen
  questions.js        the questions in section 4
  store.js            reading and writing the device's storage (IndexedDB)
  book.js             the rules: stories, chapters, versions, removing, merging
  bookfile.js         making and reading the "whole book" file
  write.js            the writing page
  contents.js         contents, question picker, settings screens
  read.js             reading view and page turning
  google.js           Google sign-in and Drive calls (stage 4)
  keep.js             the save queue: device first, then Drive
  app.js              start-up and moving between screens
fonts/                Literata files and licence
icons/                app icons
gift/index.html       the gift link maker
about/, privacy/      two short public pages Google asks for (section 7.2)
backup-script/Code.gs David's nightly safety copy script (stage 5)
tests/                automatic tests
tools/serve.mjs       30-line local web server for trying it on the Mac
docs/                 brief, plan, status, guides, FIX-THIS
```

**No build step and no packages inside the app.** What is in the folder is what runs. Reason: in ten years, package tools and frameworks will have changed, but browsers still run plain HTML, CSS and JavaScript from 2015. This is the single biggest choice for "lasts with nobody maintaining it".

### 5.2 Outside parts, and why each will last

| Part | What it is for | Why this one | If it disappears |
|---|---|---|---|
| The browser on their device | Runs the app, stores the writing (IndexedDB), prints | Nothing to install, every device has one | Not a realistic failure |
| GitHub Pages | Serves the app's files at one permanent address | Free for public repositories with no payment details on a free account. Running since 2008. Plain files, no build | The installed app keeps working offline from its own stored files. Re-host using the tested steps (stage 6) |
| Google Drive API with the `drive.file` permission | Second copy of the stories in the writer's own Drive | The parents own the files as normal Google Docs. Free tier, narrowest permission | Writing continues on the device. Save a copy and Bring back from a file still work |
| Google Identity Services script (loaded from Google only when signing in) | Getting permission to save to Drive | It is Google's supported way for a browser-only app, so Google keeps it working | Same as above |
| Google Apps Script in David's account | Nightly safety copy and emails | Free, runs inside Google with no server, about 100 lines | Copies 1 to 3 still exist. The monthly email stops arriving, which is the signal |
| Playwright (tests only, on David's Mac) | Runs the automatic tests in Chrome's, Safari's and Firefox's engines | The standard tool for this. Never shipped to the parents | The app is unaffected. Tests would need a replacement |

Nothing else. No analytics, error reporting, fonts service, CDN, database or server of ours.

**Rejected: a small sign-in helper server** (for example a Cloudflare Worker holding Google's client secret, so the app could stay signed in for months). Reasons: it would hold keys that can read the stories' files, it is one more account that can lapse, Google still ends such sign-ins after six months without use, and the design below keeps every promise without it. If real-phone testing shows the sign-in is unbearable, this can be added later without changing how stories are stored.

### 5.3 The data on the device

One IndexedDB database, `family-book`, with a schema version number.

| Store | One record is | Fields |
|---|---|---|
| `meta` | a named value | the book (id, title, author name, cover colour, dedication, helper name, helper email), settings (text size, paper), device id and a friendly device name, where they left off, Drive state, schema version |
| `chapters` | a chapter | id, title, order, cameWithBook, removedAt |
| `stories` | a story | id, chapterId, questionId, questionText, title, text, order, createdAt, updatedAt, deviceId, removedAt, changeCount, and what Drive last confirmed (file ids, revision, changeCount sent) |
| `versions` | one kept version of one story | storyId, title, text, savedAt, deviceId, reason |
| `photos` | (stage 7) one photo | id, storyId, image data, caption, order |
| `safety` | a full copy made before any storage change | date, schema version, the whole book file |

Ids are random (`crypto.randomUUID()`), so two devices can never create the same one. `questionText` is copied into the story when it is created, so later rewording of a question never changes an existing story.

### 5.4 Updates to the app

- The service worker keeps a complete, versioned copy of the app's files. A new version downloads quietly in the background and is used the **next time the book is opened**. The app never reloads itself while it is open, so an update cannot interrupt writing.
- Stories are in IndexedDB, which app updates do not touch.
- If a new version changes how stories are stored: before anything else it writes a whole-book file into the `safety` store, then converts, then checks that the number of stories and the total number of characters are unchanged. If the check fails it puts the old data back and keeps running on the old layout. Safety copies are never removed.
- The whole-book file format has a version number, and the app keeps the code to read every older version forever.

### 5.5 The rescue page

`rescue.html` has no dependencies and its own small inline script. It opens the database read-only, shows a count of stories, and saves a whole-book file. `index.html` shows a link to it if the main script fails to start within a few seconds or throws while starting. Reason: priority 1 must not depend on the whole app being healthy.

## 6. Storing, saving, versions, merging, backing up, restoring

### 6.1 The copies

| Copy | Where | When | Who owns it |
|---|---|---|---|
| 1 | The device (IndexedDB, plus a small emergency slot in localStorage) | On every change, within a quarter of a second | Whoever holds the device |
| 2 | Their Google Drive: one Google Doc per story, and one exact data file per story | About 3 seconds after they pause, when online and Google has given permission | The parent |
| 3 | Their Google Drive, `History` folder: one whole-book file per device per day they write | Same moments as copy 2, at most every 10 minutes, and when the book is next opened | The parent |
| 4 | David's Google Drive: new files made from copy 3 | Nightly, by David's script, only after the parent has agreed | David |
| Extra | Any file made with Save a copy | When they choose | Whoever holds the file |

Copy 5 from the brief (each parent keeping the other's) is left out: see section 12.

### 6.2 Saving on the device (copy 1)

0. **One writer per device.** The app takes a Web Lock named `family-book-writer` when it opens. A second window or tab on the same device (possible on computers and Android, where the browser and the installed app share storage) cannot get it, opens read only, and says "Your book is open in another window. [Write here instead]". Tapping that asks the first window to save and hand over. In addition, every write of a story happens inside one transaction that first reads the stored change count and refuses to write if it is not the one this window last saw; a refused write keeps the window's text as a version and reloads the story. The builder confirms Web Locks support in all three engines and, where missing, uses a BroadcastChannel handshake for the same rule.
1. Every `input` event on the title or the page schedules a save 250 ms later, and writes the current title, text, story id and change count to a localStorage slot (`fb-draft`), which is synchronous. For stories under 100,000 characters this happens on every `input`; above that, at most once a second. The slot covers the case where the app is killed before the IndexedDB write finishes. The 2 second check in step 2 writes the slot too. The slot is cleared each time IndexedDB confirms a save of that same change count, so a stale slot cannot be replayed later.
2. The save is also forced when the field loses focus, when the app is hidden or closed (`visibilitychange`, `pagehide`), before moving to another story, and every 2 seconds if the field's content differs from what was last saved. The 2 second check exists because dictation tools can change a field without the usual events (risk 9).
3. The IndexedDB write uses a transaction with `durability: "strict"` where the browser supports it. The status line changes to "Saved on this {device}" only when the transaction reports it completed.
4. On start-up, if the slot is not empty and holds a higher change count for its story than IndexedDB does, the slot's text is written to IndexedDB first and the previous text is kept as a version. In any other case the slot's text, if it differs from the story, is kept as a version and the slot is cleared. The change count only ever goes up: every local edit, and every time text from Drive, Google Docs, an import or a restored version is applied, adds one.
5. The app only ever reads the field's whole value. It never rebuilds text from key presses, so text inserted all at once is treated like any other change.
6. On first writing, the app calls `navigator.storage.persist()`, which asks the browser not to clear this site's storage. Browsers decide this themselves (section 9, risk 6). The result is recorded and shown in Help under "Something looks wrong" as either "This {device} has promised to keep your writing" or "This {device} may clear stored writing if it runs very low on space. Keeping a copy in Google Drive protects you."

### 6.3 Versions (on the device)

A version is a full copy of a story's title and text. One is added:
- when a story is opened and its text differs from the newest version,
- every 5 minutes while it is being changed. Within one sitting these timed versions roll: the newest timed version replaces the previous timed one from the same sitting, so a sitting leaves at most its starting version, its latest state, and any "before a big removal" versions,
- when they leave the story,
- **before** any single change that removes more than 200 characters or more than a third of the story (this catches select-all-and-delete, and dictation replacing a whole field),
- whenever text arrives from another device, from Google Docs, from an import, or from bringing a version back (the text being replaced is kept first).

Apart from the rolling timed version inside a single sitting, versions are never removed or thinned, and an identical version is never stored twice. Sizes: an ordinary story of 1,000 words is about 6 KB a version, so hundreds of sittings cost a few megabytes. A single 50,000 word story costs about 300 KB a version, so the builder measures a heavy case (200 sittings on such a story) in stage 1 and reports the storage used. If that proves too heavy, the answer is to store older versions compressed with the browser's built-in `CompressionStream`, not to drop any.

**The shrink rule applies to incoming text too.** When text from another device, Google Docs or an import replaces a story's text and is much shorter (same thresholds), the same notice is shown.

**Shrink rule:** when the "before a big removal" version is taken, the calm notice "A lot of this story was just removed. The full version is kept. [Put it back]" appears once they pause. Putting it back adds the full text as the newest version; the short one is kept too.

**Undo:** the textarea's own undo keeps working because the app never rewrites the field's value while it has focus.

### 6.4 The whole-book file

One format serves Save a copy, the daily history, David's copies and getting a book back.

- It is a single `.html` file. Opened in any browser it shows the whole book, readable, with its own small built-in styles. No internet, app or account is needed to read it.
- Inside it, in a `<script type="application/json" id="family-book-data">` block, is the complete data: format name and version, the date, the book details, every chapter, every story including removed ones, and (in Save a copy) every kept version and every photo.
- The daily history files hold the current text of everything and the removed stories, but not the pile of older versions, to keep them small.
- Reading it back in never runs anything from the file. The app reads the file as text, finds the data block, parses it as JSON and checks its shape. A file that fails the check changes nothing.

Reason: one format means the restore path is exercised every day, and a web page is the most durable readable format there is.

### 6.5 Saving to Google Drive (copies 2 and 3)

**The folder in their Drive:**

```
Family Book/
  Read me first                  a Google Doc that explains this folder in plain words
  My stories/                    one Google Doc per story, named "Early years - The house on the hill"
    Edited in Google Docs/       copies kept before the app replaced a hand-edited Doc
  History/                       "Book 2027-03-03.html", one per day they wrote
  For the app (please leave)/    book.json and one story-<id>.json per story
  Photos/                        (stage 7)
```

Every file and folder carries hidden labels (`appProperties`: kind, book id, story id). The app finds things by these labels, never by name or place, so renaming or moving something by hand does not confuse it.

**Why both a Doc and a data file per story.** The Doc is for people: brief decision 4 says they must be able to open and edit stories without the app. The data file is for the app: it is exact, and Drive gives it a revision id the app can use to notice changes from another device. Converting text to a Google Doc and back may not return identical characters (unproven until tested with a real account), so the Doc is never the app's only source.

The Doc's body is the story text only, uploaded as plain text. The title is the Doc's name and the question is in the Doc's description. Reason: when someone edits the Doc by hand, its text can be taken back as the story with no guessing.

**The save queue** (`keep.js`). A story is "waiting" when its change count is higher than the one Drive last confirmed. About 3 seconds after typing pauses (and at least every 30 seconds during non-stop typing), if online and a Google permission is in hand, for each waiting story in order:

1. Ask Drive for the data file's current revision id. If it differs from the one this device last saw, another device changed it: run 6.6 first.
2. Upload the data file (create it the first time, with an id requested from Drive in advance so that a retry cannot make a duplicate).
3. Upload the Doc, and in the same request set a hidden label on it holding a fingerprint (SHA-256) of the text just written, with all runs of white space collapsed. If the Doc's "last changed" time is not the one this device recorded, export the Doc and fingerprint it the same way. Only if that fingerprint differs from the label was the Doc edited by hand: run 6.7 first. A Doc that another device of theirs wrote, or that is simply behind its data file, matches its own label and is just overwritten. Docs cannot be given an id in advance, so before creating one the app searches for an existing Doc with this story's label.
4. Record what Drive confirmed. Only now may the status line say "and in Google Drive", and only if the text on screen is still the text that was sent.
5. If `book.json` (titles, chapter order, cover) changed, upload it the same way.
6. If 10 minutes have passed since this device's history file was last written and something has changed, write it.

Before step 1 of any run, the app checks which Google account the permission belongs to (one small request, once per permission). If it is not the book's recorded account, nothing is sent and the status line says so.

**History files:** `History/Book 2027-03-03 (Asha's iPhone).html`. Each device writes its own file for each day it writes, so two devices can never overwrite each other's day. "Day" is the device's local date when that file was first created; the app remembers the file it is currently filling and its date. That file is refreshed during its day. When the device's date has moved on, the app brings that last file up to date one final time (the previous sitting may have ended before its last refresh), then never writes it again and starts a new one. A device only ever writes the one file it is currently filling, so a wrong clock or a change of time zone can produce an oddly dated file but can never reopen or replace an older one. Nothing can be uploaded reliably at the moment a book is closed, so nothing depends on that. This is a small, deliberate softening of "never replaces one" in the brief: a device refreshes its own current day's file; everything older is untouched forever.

The root folder and the History folder also carry a public label (`properties`: `familyBook` = `root` or `history`) and the root holds a small file, `Family Book folder (please leave).json`, with the book id and the History folder's id. David's script, which cannot see the app's hidden labels, finds books by these and not by folder names.

**The app never deletes or trashes anything in Drive.** Removing a story sets `removedAt` in its data file and renames its Doc with "(removed)" at the front.

**Reading from Drive.** On opening the book and whenever it comes back to the front, if online and a permission is in hand, the app asks Drive which of its files changed since the last check and handles each by 6.6 or 6.7.

### 6.6 The same story changed on two devices

Nothing is ever merged by guessing, and nothing is dropped.

| This device | Drive (from the other device) | What happens |
|---|---|---|
| No unsent change | Changed | The Drive text becomes the story here. The text that was here is kept as a version first. No notice. |
| Unsent change | Changed, and the texts are identical | Nothing to do. |
| Unsent change | Changed, texts differ | **A real clash.** Both texts are kept as versions on this device. The one with the later "last written" time becomes the story; the other becomes "the other one". The data file sent to Drive then carries both: the story text, and an `otherVersion` block with the other text, its device name and its time. Because the clash travels inside the data file, **every** device shows the notice "This story was changed in two places. This is the newer one. The other is kept. [See the other one]" until someone on any device opens the other one and taps either [Use this one instead] or [Keep the one I have]. Until then the other text also appears in every history file. |
| Story is open and has focus | Changed | The clash is recorded, but the text on screen is not swapped while the field has focus. The swap, if the other one is newer, happens when they leave the story, with the notice. |
| Removed here | Edited there (or the reverse) | The story is kept, not removed, with the edited text. Removal never beats an edit. |
| Title, chapter or order differ | | Each of these has its own change counter in the data file; the higher counter wins, and equal counters with different values keep this device's value and raise the counter. The previous title is in the versions. A story whose chapter no longer exists goes to "More stories". |

A stale device (say a tablet with one unsent edit from months ago) therefore cannot quietly win: its old text has the earlier time, so it becomes "the other one", and the notice appears everywhere. Device clocks are used only to choose which of two kept texts is on top. If a clock is wrong the wrong one may be on top, but both are one tap apart on every device and nothing is lost.

When Drive text is applied to this device (row 1), the shrink rule of 6.3 applies.

### 6.7 A story edited by hand in Google Docs

When a Doc's "last changed" time is not the one the app recorded:

1. Export the Doc as plain text. Tidy line endings and trailing space. If it matches the story ignoring spacing differences, just record the new time and stop.
2. Otherwise save the exported text as a version marked "from Google Docs".
3. If this device has no unsent change to that story: the Google Docs text becomes the story (the old text is already a version) and the notice "You changed this story in Google Docs on {date}. Those changes are now in your book. The version from before is kept. [See it]" appears.
4. If this device has an unsent change: this device's text stays, with the notice from 6.6 worded "in Google Docs".
5. Before the app next replaces that Doc's content, it makes a copy of the hand-edited Doc into `My stories/Edited in Google Docs/`. This protects anything the app cannot hold, such as bold text or a pasted picture.

The app keeps plain text only. This is stated in the "Read me first" Doc: "You can edit these documents. The words will appear in your book. Pictures and styling added here stay in Google Docs only."

### 6.8 Staying signed in to Google

What Google allows a browser-only app (section 9, risk 1): permission lasts about an hour, there is no long-lived renewal without a server, and getting a new one needs a tap from the user and opens a small Google window that closes by itself when the person is still signed in to Google.

So:
- **Writing never needs it.** Everything in sections 2 and 6.2 to 6.4 works with no permission at all.
- **First time:** the "Keep a second copy in Google Drive" button. Google shows its sign-in and consent screens once.
- **After that:** when the hour is up and there is something waiting, the app renews on the next tap of any of its own buttons (Contents, Next story, Previous story, Add a new story, Text size, More). The small Google window opens and closes by itself. It is never opened while a text field has focus, and never without a tap.
- If a parent opens the book, types, and closes it without touching a button, that writing waits on the device. The status line says so truthfully. If writing has been waiting for more than a day, the status line itself becomes the button: "Saved on this {device}. [Tap to save to Google Drive too]".
- If Google needs a full sign-in again (they signed out, changed password, or a long time passed), the same tap shows Google's sign-in screen. If they close it, nothing is lost and the status line keeps the [Sign in] button.
- The permission is kept on the device only until it expires and is never sent anywhere except to Google.

`google.js` hides all of this behind one function, `getPermission({ userTapped })`, with two ways of asking Google: the pop-up window (Google's supported method) and a full-page trip to Google and back. **The pop-up is the method. The full-page trip is used only on a device type where the stage 3 proof shows the pop-up does not work** (the candidate is the iPhone Home Screen app). Which one a device uses is decided by that proof and written into the code as a plain rule, not detected by guesswork.

### 6.9 David's safety copy (copy 4)

`backup-script/Code.gs`, pasted once into script.google.com in David's account, with a nightly timer.

Each night it:
1. Finds every Family Book shared with David, by the public label and the small marker file described in 6.5 (falling back to the folder names if neither is found). If a folder is shared but no history can be found in it, that is reported in the next email as "shared, but no history found", never passed over in silence.
2. For each history file there that has not changed in the last 6 hours and that David does not already hold: reads its contents and **creates a new file** in `Family Book safety copies/<owner's name>/` in David's Drive. It creates a fresh file from the contents instead of using Drive's "make a copy", because a file the script creates is David's without any doubt (section 9, risk 7). If David already holds a file of that name but the parent's is newer, it adds another one with the time in its name. It never changes or deletes anything on either side.
3. Stops after 4 minutes and carries on the next night (Google allows 6 minutes per run).
4. Emails David:
   - at once, if anything fails: "Family Book safety copy had a problem last night: <what>. Your parents' own copies are not affected."
   - once, if nothing new has arrived from a book for 60 days: "Nothing new has arrived from <name>'s book for 60 days. This may just mean a break from writing. If they have been writing, open Keeping it safe on their {device} together."
   - on the 1st of every month: "Family Book safety copies are working. <name>: 41 days of writing held, newest from 3 March. To keep Google's permission alive, open Family Book on your own phone once in a while and check it says saved in Google Drive."

The monthly email is the health signal. If it stops arriving, something is wrong with the script, and David's guide says exactly what to click.

### 6.10 Getting a book back

| Situation | Path |
|---|---|
| New phone, same Google account | 2.12, From Google Drive. The app lists its own files, reads `book.json` and every story data file, and rebuilds the book. Versions from the old device are not in Drive, but every writing day is in History. |
| Old device lost, never connected to Drive | Only a Save a copy file can help. Said plainly in the parents' guide and in Keeping it safe. |
| A story was damaged or removed | Earlier versions, Removed stories, or Earlier days of my book. |
| Their Drive folder was deleted by hand | The app rebuilds it from the device. If the device is gone too: Google Drive's own trash for 30 days, then David's copies. |
| Their Google account is gone | David's copies: open the newest history file in a browser to read it, or use Bring a book back from a file. |
| The app has moved to a new address | Same Google setup, new address added to it: sign in and it comes back. Otherwise, by file. |
| The Google setup itself is lost | By file only: download the newest History file from Drive by hand, then Bring a book back from a file (risk 4). |

### 6.11 What happens in each failure

| Failure | Result | What the person sees |
|---|---|---|
| App closed or killed mid-sentence | At most the last quarter second is missing, and the localStorage slot usually has that too | Their text, on reopening |
| Phone battery dies mid-save | IndexedDB transactions are all-or-nothing; the previous state remains | Their text up to the last completed save |
| No internet for days | Everything saved on the device; queue waits | "Saved on this phone. It will go to Google Drive when you are online again." |
| Sign-in or Drive fails halfway through a save | The data file is sent before the Doc, and each step is recorded only when confirmed, so the queue repeats the unfinished step. Uploads are safe to repeat | "Google Drive could not be reached just now. It will try again." |
| Google permission expired | Queue waits for the next button tap | Truthful status; a button after one day |
| Device storage full | The save fails loudly, never silently. Text stays in the field and in memory; the app retries every few seconds | The storage notice with [Save a copy now] |
| Browser clears the site's storage | Copy 1 is gone. If Drive was connected, 2.12 restores it | The first-opening screen with "I already have a book and want it back" |
| The Home Screen icon is removed on an iPhone | Treat as storage cleared (not confirmed by Apple either way) | Same as above |
| Google Drive is full | Queue waits | The Drive-is-full message |
| A Drive file is deleted by hand | Rebuilt from the device at the next save | The folder-was-missing message when the whole folder is gone, otherwise nothing |
| Two devices at once | 6.6 | The calm notice, on every device |
| Two windows on one device | 6.2 step 0: only one can write | "Your book is open in another window." |
| Signed in to the wrong Google account | Nothing is sent to it | The different-account status line |
| Google has deleted the app's registration | Queue stops; device copy and Save a copy unaffected | "needs {helper}'s help" |
| App update while writing is unsent | Updates apply at next opening and do not touch storage; the queue continues | Nothing |
| Storage layout change goes wrong | Old data restored from the `safety` store | Nothing, or the rescue page in the worst case |
| The website is down or gone | Installed copies keep opening and saving, including to Drive (Drive calls go to Google, not to our site) | Nothing |
| The app's own files are cleared by the system after long disuse while offline | The book cannot open until it is online once. Stories are not affected | The system's own "cannot open" page. Open it once with internet |

## 7. Google setup, hosting, and proof that it is free

### 7.1 Hosting and the permanent address

- **GitHub Pages, from a GitHub organization made only for this**, in a public repository named `<name>.github.io`. The address is `https://<name>.github.io/`. David chooses `<name>` once (stage 3). It appears on Google's consent screen, so it should read well, for example a family word plus "book".
- Why an organization and not David's own account: the address then belongs to nothing else. Any other site at the same address could read the book's storage, so the address must be used for this alone. An organization can also have a second owner, which the handoff needs.
- Published straight from the main branch with an empty `.nojekyll` file, so there is nothing to build. GitHub's pages disagree on whether GitHub Actions must stay switched on for this; the builder tests it and writes down the answer in `docs/FIX-THIS.md`.
- The repository is public (required for free Pages). It contains only code. No story, name or email is ever in it.
- **The address is permanent.** Writing on a device is tied to the exact address (section 9, risk 5). The final address must be live before stage 4, and nobody writes a real story until stage 4 is done. Stage 1 and 2 run on David's Mac only.
- GitHub Pages cannot send custom security headers, so the app's content security policy is set with a `<meta>` tag in `index.html`.

Free with no card, from GitHub's own pages:
- GitHub Free includes "GitHub Pages in public repositories", for personal accounts and organizations: https://docs.github.com/en/get-started/learning-about-github/githubs-plans
- "Free Accounts are not required to provide payment information.": https://docs.github.com/en/site-policy/github-terms/github-terms-of-service
- Limits (1 GB site, 100 GB a month soft limit) are far above this app's needs (a few megabytes): https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

GitHub promises nothing about how long an address lasts; its terms allow it to end the service. That is why the installed app works offline, and why the re-hosting steps are tested (stage 6).

### 7.2 Google setup (done once by David in stage 3 and 4, with exact click-by-click steps from the builder)

1. A Google Cloud project named "Family Book", owned by David's Google account. **No billing account is added.** If any screen asks for a card, stop and tell the builder.
2. Turn on the Google Drive API.
3. Google Auth Platform: audience **External**. Fill in the app name, David's email as contact, and the home page (`/about/`) and privacy page (`/privacy/`) on the permanent address. Add the one permission: `drive.file`.
4. Prove ownership of the address in Google Search Console (a small file the builder adds to the site).
5. Create one OAuth client of type "Web application" with the permanent address as its authorized JavaScript origin (and as redirect address, for the full-page method).
6. **Publish the app** ("In production"). See the warning below.
7. Add a second owner to the project (handoff, stage 6).

What the facts are, with sources:
- `drive.file` is in Google's non-sensitive group. It lets the app "Create new Drive files, or modify existing files, that you open with an app": https://developers.google.com/workspace/drive/api/guides/api-specific-auth . The consent screen describes it as "See, edit, create, and delete only the specific Google Drive files you use with this app": https://developers.google.com/identity/protocols/oauth2/scopes
- "If your app utilizes only non-sensitive scopes, it is not mandatory for your app to complete the app verification process.": https://support.google.com/cloud/answer/13463073
- In Testing status, "Authorizations by a test user will expire seven days from the time of consent", and `drive.file` is not exempt: https://support.google.com/cloud/answer/15549945 . **So the app must be published, not left in Testing.** This confirms the brief's worry in risk 2.
- Without brand verification, "only your application domain will be visible to users" on the consent screen: https://support.google.com/cloud/answer/15549049 . That is acceptable: the parents see the address David told them about.
- The Drive API's standard tier is "Enabled by default at no cost for all new and existing Cloud projects" and "Usage on this tier never produces charges on a Google Cloud bill.": https://developers.google.com/workspace/drive/api/guides/limits . This app's use (a few requests a minute at most) is thousands of times below the limits there.

**Warning, not settled by documents.** Reports on Google's own developer forum from late 2026 (unofficial, unanswered by Google) say the Publish button can stay disabled until the Branding section is complete, and one says a `github.io` address was refused as a domain: https://discuss.google.dev/t/google-oauth-domain-not-found-for-verified-github-pages-domain/404025 . This can only be settled by trying it with a real Google account. It is therefore the **first task of stage 3**, before any Drive code is written. What happens next:

- If publishing works: continue as planned.
- If Google refuses the `github.io` address: the builder stops and tells David. The honest choices then are to stay in Testing, where each parent taps through a Google screen about once a week to keep the Drive copy going (writing itself is never affected), or to buy a web address (about the cost of a domain each year, which breaks the "free" rule and so is David's decision alone). The plan does not pretend this risk away.

### 7.3 What a parent sees from Google

Once, when they tap "Continue to Google": Google's account chooser, then a consent screen naming the app's address and the one permission. Whether a "Google hasn't verified this app" warning also appears for a published app with only this permission is **not stated in Google's documents**; the documented cases for that warning are sensitive and restricted permissions. Proven in stage 3 with a real account. If a warning does appear, the parents' guide shows the two taps to get past it.

## 8. Privacy and security

### 8.1 Where the words can be

Only: the device, the parent's own Google Drive, files the parent makes with Save a copy, and (only after consent) David's Drive. Nowhere else. There is no server of ours, so there is nothing of ours to break into, subpoena or leak.

### 8.2 Protections

- No analytics, tracking, ads, error reporting or third-party scripts. The only outside script is Google's sign-in script, loaded only at the moment of signing in.
- A strict content security policy: scripts only from the app itself and `accounts.google.com`; network calls only to the app's address and Google's API addresses.
- Story text is only ever put on screen as text, never as HTML, so nothing written or imported can run as code.
- The app asks Google for the single narrowest Drive permission. It cannot see the rest of their Drive, their email or their contacts.
- The gift link keeps David's name, note and email after the `#`, which browsers do not send to servers.
- The code is public; the stories never are. No names, emails or stories go into the repository. Tests use invented stories.
- There is no passcode inside the app. Whoever can unlock the device can read the book, the same as a paper book in a drawer. The parents' guide says so. (A passcode that can be forgotten is a way to lose a book, so it is left out on purpose.)
- "Private by default": nothing is shared with anyone unless the parent sends a file, prints, shares from Google Drive themselves, or says yes to David's copy.

### 8.3 The parents agreeing to David's copy

- Copy 4 is off until the parent reads the screen in 2.10 and taps "Yes, share a safety copy with {helper}". The screen says plainly that David will be able to read the book.
- Saying yes does one thing: it gives David's email "viewer" access to their Family Book folder, through Google's normal sharing, which Google also reports to David by email. David's script can only copy from folders shared this way.
- The date of consent is stored and shown. "Stop sharing" removes David's access at once. The screen says that copies David already holds stay with him.
- The parents' guide repeats this in one paragraph. David's guide tells him not to turn anything on for them or tap yes on their behalf.
- A parent can say no and still have copies 1 to 3 and Save a copy.

### 8.4 What cannot be promised

- Files in Google Drive can be deleted by hand by whoever owns them.
- Writing that has not reached Drive exists only on that device.
- Google can change its rules or close an account. Google may delete an account not used for two years (https://support.google.com/accounts/answer/12418290).
- Zero risk is not possible. Several separate copies owned by separate people is what makes a loss very unlikely.

## 9. The ten risks, settled

Checked on 2026-12-28 against the pages linked. Quotes were read through a page-reading tool that shortens them, so each is a fragment of the page; the builder should open the page before relying on fine detail.

**1. Staying signed in with no server. Confirmed, and worse than the brief said.**
- Google's browser-only method gives short-lived permission with no renewal token: "By design, access tokens have a short lifetime... obtain a new token by calling requestAccessToken() from a user-driven event such as a button press." and "only the dialog UX is supported" (a pop-up): https://developers.google.com/identity/oauth2/web/guides/use-token-model . The example lifetime is 3600 seconds.
- Long-lived sign-in needs a server: the code method "Requires backend platform: Yes": https://developers.google.com/identity/oauth2/web/guides/choose-authorization-model . No Google page says a browser can do it alone.
- The older full-page method still exists but is marked "provided only for legacy support and troubleshooting": https://developers.google.com/identity/protocols/oauth2/javascript-implicit-flow . No removal date is given.
- iPhone Home Screen apps: "links outside the scope will open in Safari View Controller", and the statement that sign-in pop-ups stay inside the app was made about the Mac: https://developer.apple.com/videos/play/wwdc2023/10120/ . Nothing official says whether Google's pop-up or a trip to Google and back works inside an iPhone Home Screen app.
- **Decision:** section 6.8. Writing never depends on sign-in; renewal rides on ordinary button taps; no helper server.
- **Only a real iPhone and Google account can prove:** that the pop-up opens and returns inside the Home Screen app; if not, that the full-page trip returns to the app; how long Google keeps the person signed in inside the app (days or months); that Google does not refuse the Home Screen app as an "embedded" browser.

**2. Google's permission rules. Mostly confirmed; one new danger.** See 7.2. `drive.file` avoids the heavy review. Testing mode does force a new consent every 7 days, so the app must be published. New danger: publishing with a `github.io` address may be refused (unofficial reports). Proven only by trying, first thing in stage 3.

**3. Google deleting unused sign-in setups. Confirmed.** "OAuth 2.0 clients that have been inactive for six months are automatically deleted." A warning email comes 30 days before, and "You can restore deleted clients within 30 days of the deletion.": https://support.google.com/cloud/answer/15549257 . Any permission request by anyone counts as activity, and so does any settings change.
- What happens: writing continues; the Drive copy waits; the status line says Google Drive could not be reached.
- Prevention: David's monthly email reminds him to open his own copy of the app now and then, which counts as use. Two owners on the project both get Google's warnings (who receives them is not stated by Google; assumed to be project owners).
- Recovery: restore the client within 30 days; after that, create a new client in the same project (see 4). The new client has a new id, which is one line in `js/google.js`, so **this recovery needs someone able to change that line and upload it** (David following `docs/FIX-THIS.md`, or anyone helping him). The app recognises Google's "deleted client" answer and tells the parent to tell {helper}, instead of retrying forever.

**4. `drive.file` belongs to one app registration. Not officially settled.** Google's pages point to the project, not the individual client, as "the app" (the Picker's app id is "Your Cloud project number": https://developers.google.com/workspace/drive/picker/guides/web-picker ), but no page says a new client in the same project can see the old files. Stage 4 tests this with a real account. The way back in that needs no Google permission at all is the whole-book file: download the newest History file from Drive by hand and use Bring a book back from a file. This path is tested in stage 4 and rehearsed in stage 6.

**5. The address is permanent. Confirmed.** Browser storage is separated by exact address (this is how the web works; MDN: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria ). Decision: 7.1. No real writing before the final address is live.

**6. iPhone storage. Confirmed, with corrections.**
- Safari deletes "all of a website's script-writable storage after seven days of Safari use without user interaction on the site". The days counted are days Safari is used, and Home Screen apps are separate: "We do not expect the first-party in such a web application to have its website data deleted.": https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
- "the website data of home screen web applications is kept isolated from Safari": https://webkit.org/tracking-prevention/ . So writing done in Safari does not appear in the installed app. Decision: 2.2 guides installation before writing on iPhone and iPad.
- Even installed, storage is "best effort" unless the browser grants persistence, and can be cleared "when the system is under storage pressure". Safari "grants a request based on heuristics like whether the website is opened as a Home Screen Web App": https://webkit.org/blog/14403/updates-to-storage-policy/ . There is no written guarantee. Decision: ask for persistence, show the answer, and treat the Drive copy as essential, not optional.
- Since iOS 26, "By default, every website added to the Home Screen opens as a web app.": https://webkit.org/blog/17333/webkit-features-in-safari-26-0/ . Apple's current steps are: Page Menu button, Share, Add to Home Screen, "Turn on Open as Web App", Add: https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios . The install screen's words (2.2) must match the parents' iOS version; the builder writes them for the current and the previous layout and checks on a real phone.
- **Not confirmed anywhere official:** whether removing the icon deletes the writing (assume yes), and whether an iPhone backup or transfer to a new iPhone carries the writing (assume no).
- WebKit wrote in 2018 that it "will remove unused service worker registrations after a period of a few weeks": https://webkit.org/blog/8090/workers-at-your-service/ . Whether this still applies to Home Screen apps is not confirmed. Effect if it does: after a long break, the first opening needs internet. Stories are not affected.

**7. Who owns copied files. Changed.** Google's developer pages do not state who owns a copy. So the script does not copy: it reads each history file and creates a new file, which belongs to the account that created it. Limits for a personal account: "Script runtime 6 min / execution", "Triggers total runtime 90 min / day", "Email recipients per day 100": https://developers.google.com/apps-script/guides/services/quotas . The nightly job needs seconds. David authorizes his own script once and will see an "unverified" screen for it, which is normal for a personal script: https://developers.google.com/apps-script/guides/client-verification . What makes Google switch a timer off is not documented, which is why the monthly email exists. Stage 5 tests with real accounts that the new files show David as owner and that the parent's account cannot remove them.

**8. Free with no card. Confirmed as far as documents go.** GitHub: 7.1. Drive API: 7.2. No Google page says "no credit card" in those words for creating a project, so it is proven in stage 3 by doing it, with the rule: if a card is asked for, stop.

**9. Dictation. Design settled; proof needs devices.** Apple: "you can dictate text anywhere you can type it": https://support.apple.com/guide/iphone/dictate-text-iph2c0651d2/ios . The web standard defines no special signal for dictation, and an open WebKit report says iPhone dictation "doesn't trigger composition events": https://bugs.webkit.org/show_bug.cgi?id=261764 . Decision: 6.2 and 6.3. Save on the `input` event, also compare the field every 2 seconds, never depend on key or composition events, never rewrite a focused field, take a version before any large removal, and release the field before changing story. Automatic tests set a field's text all at once and in large replacements. Real dictation on iPhone, Android, Mac, Windows and Wispr Flow is on the stage 3 checklist.

**10. Very long books. Settled by design.** Only one story is ever in the editor, so typing cost depends on that story's length, not the book's. Contents shows titles only. The reading view lays out one chapter at a time. Tests: a book of 600 stories and a single story of 50,000 words, typed into with the browser slowed down 6 times; each keystroke must be handled in under 50 ms. An old real phone is on the stage 3 checklist.

## 10. Stages

Every stage ends with: all tests run and reported, a walk-through as a parent, a fresh review agent, `docs/STATUS.md` updated, a commit, and a few plain sentences to David (build prompt). **Nobody writes a real story until stage 4 is done.**

### Stage 1: Writing, on this device only
Built: cover, how-it-works, writing page, question picker, contents, text size and paper, saving on the device, versions, earlier versions screen, removing and putting back, the shrink rule, Save a copy and Bring back from a file, the rescue page, the questions.
David tries: on his Mac, `node tools/serve.mjs`, open the address it prints, make a book, write and dictate three practice stories, close the tab mid-sentence, reopen.
Done when:
- the automatic tests for sections 6.2 to 6.4 pass in Chrome's, Safari's and Firefox's engines (list in section 11),
- David closes the browser mid-word and finds the word there,
- David can use it with no explanation.

### Stage 2: The book
Built: reading view with pages and page turning, the phone, tablet and laptop layouts, print and PDF layout, choosing chapters to include, all empty and error states, keyboard-only use, screen reader labels, reduced motion.
David tries: read the practice book, turn pages, make a PDF, look at it at phone and laptop widths.
Done when: a 300 page practice book reads and prints correctly in all three engines; screenshots at phone, tablet and laptop sizes in both directions have been reviewed by the builder; an automatic accessibility check finds no serious problems; mixed-script and right to left practice text displays and prints correctly.

### Stage 3: Online, installable, offline, and the Google proof
Needs David (builder gives click-by-click steps, never asks for a password): choose the permanent name; create the free GitHub organization and repository; approve the first upload; create the Google Cloud project and try to publish (7.2).
Built: service worker and offline use, install screens for each device, gift link maker, about and privacy pages, and a throwaway page in `experiments/google-proof/` that tests on David's own phone and Google account: publishing status, what Google's screens show, the pop-up inside the Home Screen app, the full-page trip, renewing after an hour, a text to Doc to text round trip in several scripts, and whether a second client in the same project sees the first one's files.
David tries: install on his own phone and computer, turn on aeroplane mode and write, dictate, run the proof page, go through the real-device checklist.
Done when: the app installs and opens offline on every device type David can reach; every proof question has a written answer in `docs/STATUS.md`; the sign-in method per device type is fixed; the install screens match what the real devices show. Practice stories only.

### Stage 4: Google Drive
Built: sections 6.5 to 6.8 and 6.10, Keeping it safe, Earlier days of my book, getting a book back on a new device.
David tries: connect his own Google account, write, look at the Docs and History in his Drive, edit a Doc by hand, open the book on a second device, wipe one device and get the book back.
Done when: the automatic tests for Drive (against a pretend Drive that can be made to fail on command) pass in all three engines; the real-account checklist passes; a book is restored on a clean device from Drive and, separately, from a History file downloaded by hand, and compared character by character. After this, real stories may begin.

### Stage 5: David's safety copy
Built: the consent screens, sharing and stop sharing, `Code.gs`, the three emails.
David tries: with a second practice Google account standing in for a parent, say yes, wait for the nightly run (or run it by hand), see the files and the email.
Done when: the new files show David as owner; the practice parent account cannot remove them; stop sharing ends new copies; a forced failure produces the failure email; the monthly email arrives.

### Stage 6: Handoff
Built: the parents' one-page guide with pictures; David's guide; `docs/FIX-THIS.md`; the list of accounts and where each key lives (never the secret values); a second owner on the GitHub organization and the Google project; a zip of the whole app saved in David's Drive.
Done when: David restores a book using only his guide; the builder puts the app online at a different free address using only `docs/FIX-THIS.md` and brings a book into it from a file; a fresh agent given only the repository can explain how to fix a broken sign-in.

### Stage 7, later: Photos
Photos with captions inside stories, stored on the device in the `photos` store, in Drive under `Photos/`, inside Save a copy files, and copied by David's script. Planned for in the storage layout now; built only when David asks.

## 11. How each promise will be tested

Automatic tests run with Playwright in Chromium, WebKit and Firefox, plus Node's built-in test runner for the rules in `book.js` and `bookfile.js`. Drive is replaced by a pretend Drive inside the tests that can refuse, stall, fail halfway or return changed files on command.

| Promise | Test |
|---|---|
| Closed or crashed mid-sentence | Type, kill the page without warning after 300 ms, reopen, compare. Repeat killing before the IndexedDB write, to prove the localStorage slot |
| No internet for days, then back | Go offline, write in several stories, advance the clock, go online, check the pretend Drive holds every character |
| Drive or sign-in failing halfway | Fail each step of 6.5 in turn; check nothing is lost or duplicated, and the status line never says "in Google Drive" early |
| Storage full | Make saves fail with the browser's "quota" error; check the notice, that the text stays in the field, and that saving resumes |
| Two devices on one story | Two browser contexts, same pretend Drive, each row of the table in 6.6 |
| A Doc edited or deleted in Google Docs | Change and remove files in the pretend Drive; check 6.7 and the rebuild |
| A chapter emptied by accident | Select all and delete, and a whole-field replacement; check the full version exists and the notice appears |
| Removing, then putting back | Remove, check Removed stories, put back, compare |
| Bringing back an old version without losing the newer one | Bring back version 2 of 5; check there are now 6 and none changed |
| An app update with unsent writing | Serve a new version while writing is queued; check the page does not reload and nothing is lost |
| A change to the storage layout | Start from a saved old-layout database, upgrade, compare every character; then force the upgrade to fail and check the old data is back |
| Export, wipe, import | Save a copy, clear all storage, bring it back, compare every story, version and (stage 7) photo byte for byte |
| Text put in all at once | Set the field's value in one step with and without events; check it is saved and versioned |
| Any language or script | Practice stories in several scripts, right to left text, mixed lines and emoji through save, Drive, export, import, reading and print |
| Very long books | Section 9, risk 10 |
| Never claims a save that did not happen | In every failure test above, record every status line shown and check each claim against the pretend Drive at that instant |
| Nothing in the app deletes | Search the code in a test: no Drive delete or trash call exists, and no code removes from `versions` or `safety` |
| No tracking, nothing sent elsewhere | Record every network request in a full run; only the app's address and Google's are allowed |
| Free | The accounts page in David's guide lists each service with the date it was confirmed to have no card on file |

**Real devices (David, with a checklist from the builder, results recorded in STATUS):** install on each device type, including from a link tapped inside WhatsApp and inside Gmail; the gift note arriving in the installed book; inside the installed iPhone book: Save a copy producing a file, Choose the file opening the picker, Make the book opening the print screen, and the rescue page saving a file (each has a share-sheet fallback if the direct way fails); open with aeroplane mode on; dictate with the keyboard microphone, Mac and Windows dictation, and Wispr Flow if David has it; large system text; the keyboard covering the page; connect Google inside the installed app; come back after an hour and after a week; leave it unopened for a month and open it; restore on a second device. Browser engines on a Mac are not real phones, and these cannot be proven any other way.

## 12. Left out on purpose

| Left out | Why |
|---|---|
| Our own server, accounts or database | Nothing of ours to go down, pay for or leak |
| A sign-in helper | Section 5.2 |
| Bold, italics, headings inside stories | Plain text survives every tool and every decade. The book's design supplies the beauty |
| Building our own speech feature | Brief decision 3 |
| AI help, suggestions, summaries | Brief decision 8 |
| Streaks, reminders, notifications | The brief: no nagging |
| Two books on one device | Each installed app holds one book. Two parents sharing one tablet would need separate browser profiles. If they share a device, David should say so before stage 1 and the cover screen gains a "whose book" step |
| Copy 5 (each parent holds the other's book) | It would mean a script in each parent's account for them to set up and watch. Copy 4 already puts every book in a second account. Can be added with the same script |
| Editing by two people at the same time | One writer per book |
| A passcode | Section 8.2 |
| "Delete forever" | The brief: nothing in the app deletes. Something truly unwanted can be removed by hand in Google Drive, and the guide says how |
| Sharing links to a live online book | Sharing is by PDF or file, so nothing private is ever published by accident |
| Ordering a printed book from inside the app | The PDF is print-ready; where to print is a later choice and a cost |
| Translated screens | English first. All words are in one file so a reviewed translation can be added. The stories themselves can be in any language from day one |
| Photos | Stage 7 |

## 13. Risk that remains

Said plainly, for David:

1. **Google sign-in on an iPhone Home Screen app is unproven** until stage 3. The worst realistic outcome is that the Drive copy needs a deliberate tap more often than hoped. Writing is never blocked.
2. **Google may refuse to publish the app on a free address** (7.2). The worst outcome is a weekly Google screen for each parent, or the yearly cost of a web address if David chooses that.
3. **The Drive copy only moves when a button is tapped after the hourly permission runs out.** A parent who only ever types and closes will build up writing that is on the device alone, until they tap the status line. The app says so truthfully, but it relies on them noticing.
4. **Writing not yet in Drive exists only on that device.** A phone lost in that window loses that writing.
5. **An iPhone can clear a web app's storage** under severe space pressure, or when the icon is removed. The Drive copy is the protection.
6. **Google's rules can change**, and Google deletes unused setups after six months and unused accounts after two years. The monthly email and the second owner are the defence, and both need a human to read an email.
7. **Files can be deleted by hand** in Drive by their owner. David's copies survive a parent's mistake, and the parents' copies survive David's.
8. **GitHub could end free hosting** or remove the address. Installed copies keep working; moving is rehearsed in stage 6.
9. **The safety copy lets David read the books.** That is what the parents are asked to agree to.
10. **One repair needs a person who can edit a line of code:** if Google deletes the app's registration after six months without use and the 30 day restore window is missed. Until it is repaired, books keep saving on the device and Save a copy still works.
11. **Two devices with wrong clocks** can put the older of two clashing versions on top. Both are kept and shown; nothing is lost.

## 14. The handoff documents (stage 6)

- `docs/guide-for-parents.pdf`: one page with pictures: install, write, talk, read and share, new phone, and two sentences on where the writing is kept and who can see it.
- `docs/guide-for-david.md`: every account (GitHub organization, Google project, Apps Script) by name and where to find it, never a secret value; how to read the monthly email; how to check a safety copy opens; how to restore; what to do for each Google or GitHub warning email; who the second owner is.
- `docs/FIX-THIS.md`: how the app works in two pages; the storage layout and file format; how to run it and its tests; how to release a change; the likely breakages in order (Google sign-in changes, Google removing the full-page method, GitHub Pages changes, a browser storage change) with where in the code each lives; how to move to a new address; how to move to a new Google setup.
- A zip of the app in David's Drive, refreshed at each release.


You are planning Family Book, a gift from David to his parents: a digital book they install from a link, where they write or speak their life stories, and where nothing they write is ever lost. You plan it; Opus builds it afterwards in this same chat.

Start by reading CLAUDE.md, docs/BRIEF.md and docs/BUILD-PROMPT.md in full. The brief has David's own words, what is decided, what is still unknown, and ten risks that need real answers. The heart of it: his parents must be able to use this easily, own their stories, and keep going even if David never codes again.

Your job in this step is the plan only. Do not build the app yet. Small throwaway experiments are fine when they settle a question that reading cannot; keep them in experiments/.

1. Settle the ten risks in the brief using current official documentation. Several of Home Base's notes are marked "Verify" because they were not checked. Correct any that are wrong and keep the links. Say plainly what can only be proven on a real phone or with a real Google account. Start with staying signed in to Google on an iPhone, because it is the likeliest thing to break the "just tap and write" promise.

2. Think through the whole experience as a parent: receiving the link, installing, the first minute, writing, talking, getting stuck, coming back after three months, changing phones, reading it back, sharing it, printing it. Then think through it as David on handoff day, and as a stranger fixing it in ten years. Let those three people drive the design.

3. Write docs/PLAN.md, detailed enough that the builder does not have to guess:
   - the experience, screen by screen, with the actual words on each screen
   - the visual direction: type, color, paper, page turning, and how it adapts from phone to laptop
   - the story questions, written out in full and grouped by parts of life
   - how it is built, what each outside part is for, and why that choice will last
   - exactly how writing is stored, saved, versioned, merged, backed up and restored, including what happens in each failure
   - Google setup, permissions, hosting, and proof that it is free with no card
   - privacy and security, including the parents agreeing to David's copy
   - stages, each with something David can try and a clear test for done. Stage 1 is the writing experience on the device only
   - how each promise in the brief will be tested
   - what is left out on purpose, and what risk remains

   Choose, and give the reason in a line or two. Do not leave the builder a menu of options. Prefer the simplest design that keeps the promises.

4. Have one fresh agent read the brief and the plan and try to break it: ways to lose a word, places a parent would get stuck, and things that would fail after five years with no maintenance. Check what it finds and improve the plan.

5. Write docs/STATUS.md. Then stop and tell David, in plain words and under 300 words: what his parents will experience, the main choices you made, anything that differs from what he was told, what risk remains, and only the questions that truly need his answer (such as which devices and languages his parents use, whether they have Google accounts, and any gift date). Give a sensible default for each, so that not knowing does not block the start.

End by telling David that if he is happy with the plan, he should do these two things here:
   - type /model opus and press Enter
   - then send: Plan approved. Read docs/BUILD-PROMPT.md and build it.

Do not start building until he sends that.

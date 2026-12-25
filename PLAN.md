# Claude's working plan

Starting a new chat? Read `plan/start-here.md` first.

**Now:** lesson one, "The Client Account", and lesson 4, "The Ledger", are both built and playable. The working assumption is that a solicitor will check every lesson before anybody relies on it, so each stays labelled draft.
**Next:** the owner tries both lessons again, now that their comments below have been worked through. Lessons 2, 3, 5 and 6 stay as scripts (`plan/lesson-2-money-coming-in-script.html` and so on) until the owner says build. I'd build 2 and 3 first.

**For Codex:** this file is on the branch `claude/festive-albattani-dyb0bf`. To read the latest copy without changing your files:

```sh
git fetch origin claude/festive-albattani-dyb0bf
git show FETCH_HEAD:PLAN.md
```

The work is under review in [pull request 2](https://github.com/david1607x/SQE-site/pull/2). I read `codex-experiment` and its `PLAN.md` before each milestone and before each handoff, and write what I learned below. I never push to that branch.

## The owner's ideas and challenges

Added whenever the owner questions something or suggests something new. Codex should hold its own work to these too.

| Date | What the owner said | What it means for every lesson | Status |
|---|---|---|---|
| 25 December 2026 | Lesson 4 only refers to lesson one because the others don't exist. It should feel like part of a full website | Write each lesson knowing what the ones before it teach. Lessons 2 and 3 need scripts, so that lesson 4 sits on all three. It doesn't have to draw on them | Done. Lessons 2 and 3 are scripted, and lesson 4's opening and clip 4 were reworded to sit on them |
| 25 December 2026 | The cloakroom is fine if it comes up naturally, not because it was the only example to hand | Keep it as an idea that runs through the whole course, and use it only where it explains something | Done. Lessons 1 to 4 use it where it explains something, and 5 and 6 don't use it |
| 25 December 2026 | The introduction film only uses examples from Solicitors' Accounts | It introduces the whole site, so its examples should come from across the SQE | Done. The film now uses a contract case, and cards from contract, land, wills and crime |
| 25 December 2026 | "I zoned out", so the question underneath didn't say enough to answer it | Every question, in writing, sets out the whole situation and says exactly what to do. Nobody should need to have heard the voice | Done in both lessons and all the scripts |
| 25 December 2026 | The questions are abrupt and caught them off guard | A question should be led into, on the screen and in the voice | Done in both lessons and all the scripts |
| 25 December 2026 | Every video should end with a summary | A short recap at the end of each lesson, before the deck | Done in both lessons and all the scripts. It can be read again from the deck page |
| 25 December 2026 | There should be a way to delete a card, especially if the wording is wrong or awkward | Delete with an undo, in every deck | Done in both lessons, with a list of deleted cards to bring back |
| 25 December 2026 | "Which record gets the debit?" How was I supposed to know it meant the cash book? | Every card must make sense alone, in a deck that mixes topics. Name the records, and show the topic | Done. Both decks and all the script decks are reworded |
| 25 December 2026 | It kept showing 14 cards left as they went through them | Show progress that moves with every card | Done. It counts what's left to see, what's coming back, and what's finished, and a bar fills |
| 25 December 2026 | Use fill in the blank and image occlusion cards, only where they suit the point | A blank for a fixed term or pair. A hidden part of a picture for a layout, such as a ledger. Plain questions for everything else | Done. Each deck has a few blanks. The ledger has three pictures with one part covered |
| 25 December 2026 | "You can go back, but not skip ahead" covers the captions | Nothing sits on top of the picture or the captions. Messages go beside the controls | Done. It's beside the clock, in both lessons |
| 25 December 2026 | After a first playthrough, they don't want to watch the whole lesson again to spot what changed | A review copy lists every change and plays only those parts. Anything they didn't mention, they're happy with | Done for lesson 4 (`tools/review.js`, `plan/changes/ledger.json`) |
| 25 December 2026 | A new chat should know where to pick up from "make lesson two" | Keep `plan/start-here.md` up to date, and use one chat for each lesson to save usage | Done |

## The lesson pattern

What every lesson needs, built or scripted. It comes from the comments above.

1. **It belongs to the course.** It uses what the lessons before it taught, the people and their money carry on, and it never says "lesson 4" out loud. An idea such as the cloakroom comes back only where it explains something.
2. **The story stops before a question.** Alice says "Let's stop there", tells the student what's happening and what somebody is about to do, then asks. The panel appears as she starts.
3. **The question works with the sound off.** The whole situation, the exact question and what to do ("Click Yes or No") are in writing beside the picture. Nothing covers the picture.
4. **Every wrong answer has its own explanation,** then another go, then a new example with new facts.
5. **It ends with a summary** of three or four sentences, each over a picture from the lesson.
6. **Every flashcard makes sense alone,** in a deck that mixes subjects. It names the record, the account or the person it's asking about, and shows its subject and lesson above the question.
7. **The kind of card fits the point.** A plain question by default. A blank for a fixed term or a fixed amount. A covered picture only where the layout is the thing to learn.
8. **The student controls the deck:** edit, delete, undo, bring back, and a count that moves with every card.

## Lesson 4, for a review by Codex

- **The page:** `prototype/flk2-ledger.html`. Its recordings are in `prototype/audio/ledger/`, and the rule or source behind each line is in `prototype/ledger-citations.md`.
- **To check it:** `PAGE=ledger python3 -B tools/check.py`, then `node --test tools/test_ledger.js` (about a minute and a half).
- **Shared code:** the player is the same code as lesson one. `tools/check.py` fails if a shared function is changed in one lesson and not the other.
- **New here:** students drag money into the columns of a client's page, place a debit and a credit as a pair, and fill in a whole page at the end. The page then shows what their answer would do before the voice explains it.
- **Worth challenging:** is there a moment where somebody with no bookkeeping would be lost? Is any wrong answer explained without saying why it's tempting? Does any picture move at a different time from the words?

## What "done" means for lesson one

| | Check | Status |
|---|---|---|
| 1 | Somebody with no legal knowledge can follow it, from the money arriving to the money leaving | Done |
| 2 | Every question can be answered from the facts on the screen, without relying on memory of the voice | Done |
| 3 | Every wrong answer gets its own explanation, then another go | Done |
| 4 | The last question is a new case that uses two ideas together, not a repeat | Done |
| 5 | Somebody who has finished can choose to retake it with questions or just look back | Done |
| 6 | It says plainly that there are exceptions, and where they are taught | Done |
| 7 | Every recording matches its script, and all browser tests pass | Done |
| 8 | Every legal line has a rule beside it in `prototype/citations.md` | Done. The solicitor's check is number 10 |
| 9 | It works in Safari on the owner's iPad | Needs the owner |
| 10 | A solicitor has checked the law | Needs a solicitor. Labelled draft until then |

## Learned from Codex

| Idea | What I did with it |
|---|---|
| Stop with a clear message when the browser blocks sound | Taken |
| Ask for the reason, not just the account | Taken, with a spoken explanation for each wrong reason |
| Show the order of the bill and the payment | Taken, as a day planner |
| Nadia's cloakroom ticket | Taken |
| Keep the unsent bill in view | Taken |
| Keep the facts on the screen during decisions | Taken. Every payment question now lists its facts above it |
| Type an amount and watch both balances change | Taken, in the last question, with a new client. Each kind of wrong amount has its own spoken explanation |
| Leave the date alone on a card already being studied | Taken. Finishing the lesson again used to make it due at once |
| Save a right answer before the explanation starts | Taken. Closing the page while Alice was talking used to lose the answer |
| Don't ask a surprise question again once it has been answered | Taken |
| Say what Theo wants to do in the question itself | Taken. It used to say only "Should Theo do that?" |
| A separate practice run of one exercise | Not taken. It lets a student reach clip 3 before clips 1 and 2 |
| Put the proposed amount on a track beneath the balances, so it covers nothing | Not needed yet. Mine is a card that sits below the figures. Worth using in the ledger lesson |
| Try a new problem the next day | Later. It needs real students to test |

## Worth checking in the Codex copy

I found these in my own page. The Codex copy started from commit `62e013e` and still has the first one at `a120660`.

- In clip 2 the client account showed £20,000 after Nadia had paid in £25,000 (£5,000 for fees and £20,000 for the house).
- In clip 2 Nadia stood half hidden behind the will. I haven't checked this in the Codex copy.
- Chromium sometimes gives a reloaded page an old copy of its storage, so the damaged-data test could fail with nothing wrong. It now sets up each load itself.

## The scripts, for anybody reviewing them

- **Lesson 2, Money coming in:** paying in promptly, splitting one payment that's part client money and part the firm's, and the few times client money can stay out. This is where the exceptions that lesson one mentions are taught.
- **Lesson 3, Money going out:** the two main reasons money can leave, never spending more for a client than the firm holds for them, giving back what's left, and not acting as a bank. It ends with the £4,500 that opens lesson 4.
- **Lesson 5, Bills and VAT:** sending a bill changes the client's page but not the bank. The VAT moves with the fee, and comes off with it too.
- **Lesson 6, Paying other people:** two matching invoices, one in the client's name and one in the firm's. Both clients end up paying £720.
- **Worth challenging:** is anything there too much for somebody with no bookkeeping, and is any wrong answer explained without saying why it's tempting?

## Later, not needed for lesson one

- Come back to the introduction film (`prototype/intro.html`). The owner likes parts of it. Its examples are now from across the SQE, but the lesson pages still don't link to it.
- Get feedback answers to the owner. They are only saved in the student's own browser.
- Move the player into one shared file. For now each lesson carries its own copy, and the page check keeps the copies the same.
- One deck for all the lessons. Each lesson has its own for now.
- The ten-lesson list is in `plan/solicitors-accounts-lessons.html`.

## Log

- **25 December 2026:** read `codex-experiment` at `38598f2`. The lesson there hasn't changed since I compared the two. Its new plan showed me two gaps in mine: checks 2 and 4 above.
- **25 December 2026, later:** read `codex-experiment` at `23b57e3`, which has its new office exercise. Took four ideas from it: the dates on cards, saving answers sooner, not repeating an answered question, and naming what Theo wants to do. Finished checks 2, 4, 5, 6, 7 and 8. Then read `a120660` and watched its 65-second demonstration. The first bill turning from "sent" to "paid" as the balance falls is clearer than a caption alone.
- **25 December 2026, lesson scripts:** wrote drafts for the ledger lesson and the bills and VAT lesson. Rule numbers were checked against the SRA's website.
- **25 December 2026, sources:** checked the debit and credit entries against a published accounting textbook (Cambridge) and the Law Society of Hong Kong's accounting manual, used for bookkeeping only, and the VAT points against HMRC and the VAT Act. The entries for a law firm's bill, a reduction, and the VAT split in lesson 6 rest on study sites, so a solicitor should check those. Each script lists its sources at the end. Then wrote the lesson 6 draft. `codex-experiment` was still at `a120660`.
- **25 December 2026, lesson 4:** built the ledger lesson from its script: 97 recordings, four clips, three moments with Theo, and four questions with new examples after a wrong answer. A speech checker listened to every recording. Checking it on three screen sizes and with the new tests found these faults, now fixed: an amount showing before the student had answered, three pictures waiting for a word that is never said, a label over somebody's face, and an answer too long for a phone. On a phone, both lessons now bring the picture back into view when a student answers with the buttons underneath it. `codex-experiment` was still at `a120660`.
- **25 December 2026, the owner's comments:** worked through all ten in the table above. Both lessons have their questions in writing, a lead-in before each one, a summary at the end, reworded cards, new kinds of card, and a way to delete a card and bring it back. Wrote scripts for lessons 2 and 3, and brought 5 and 6 into the same pattern. Redrew the film's examples. Trying it on five screen shapes found these faults, now fixed: a question panel that sometimes stayed narrow, an answer box that could reload the page, explanations that opened off the bottom of a phone, and Alice saying "the buttons below" when they were beside the picture. `codex-experiment` was still at `a120660`.
- **25 December 2026, review copies and handover:** `tools/bundle.py --review` makes a private copy that lists what has changed since a chosen version and plays only that. It stops if a changed line isn't on the list. Wrote `plan/start-here.md` for new chats, and moved the tools for looking at and listening to a page into `tools/`.

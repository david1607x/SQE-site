# The shared plan

Claude and ChatGPT both keep this up to date. The rules for working together are in `AGENTS.md`. New to the project? Read `plan/start-here.md` first.

## The board

Both tools build every lesson, and the owner compares them. Fill in your own column, and leave the last one for what the owner says.

| Lesson | Script or outline | Claude's version | ChatGPT's version | What the owner says |
|---|---|---|---|---|
| 1 The Client Account | In the pages | Built: `prototype/flk2-client-account.html` | Built, with an office exercise: `office/prototype/flk2-client-account.html` | Watched Claude's. No comparison yet |
| 2 Money coming in | `plan/lesson-2-money-coming-in-script.html` | Not started. **Next** | Not started. **Next** | |
| 3 Money going out | `plan/lesson-3-money-going-out-script.html` | Not started | Not started | |
| 4 The Ledger | `plan/lesson-4-ledger-script.html` | Built: `prototype/flk2-ledger.html` | Not started | Of Claude's: much better after the changes, on a brief look |
| 5 Bills and VAT | `plan/lesson-5-bills-and-vat-script.html` | Not started | Not started | |
| 6 Paying other people | `plan/lesson-6-paying-other-people-script.html` | Not started | Not started | |
| 7 to 10 | `plan/solicitors-accounts-lessons.html` | Outlines only | Outlines only | |
| Introduction film | In the page | An experiment: `prototype/intro.html` | Planned, in its log | Likes parts of Claude's |

Claude wrote the scripts so far. They're a shared starting point, not Claude's property.

**Next:** lesson 2 from both, then lesson 3.

## The owner's ideas and challenges

Added whenever the owner questions something or suggests something new. They apply to both tools.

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
| 25 December 2026 | Claude and ChatGPT should work alongside each other, with neither as the main one, and see each other's work | One set of rules (`AGENTS.md`), one board, and a branch, a folder and a log each. `main` holds both versions | Done |
| 25 December 2026 | Both tools are doing the exact same task, and the owner is comparing which does it better. It isn't one lesson each | Both build every lesson in full, in their own folders. Each finishes its own first version before looking at the other's | Done. The first setup got this wrong, and shared the lessons out |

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

## What "done" means for a lesson

The states are for Claude's version of lesson 1. Use the same list for every lesson, from either tool.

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

## The scripts, for anybody reviewing them

- **Lesson 2, Money coming in:** paying in promptly, splitting one payment that's part client money and part the firm's, and the few times client money can stay out. This is where the exceptions that lesson one mentions are taught.
- **Lesson 3, Money going out:** the two main reasons money can leave, never spending more for a client than the firm holds for them, giving back what's left, and not acting as a bank. It ends with the £4,500 that opens lesson 4.
- **Lesson 5, Bills and VAT:** sending a bill changes the client's page but not the bank. The VAT moves with the fee, and comes off with it too.
- **Lesson 6, Paying other people:** two matching invoices, one in the client's name and one in the firm's. Both clients end up paying £720.
- **Worth challenging:** is anything there too much for somebody with no bookkeeping, and is any wrong answer explained without saying why it's tempting?

## Later

- Come back to the introduction film (`prototype/intro.html`). The owner likes parts of it. Its examples are now from across the SQE, but the lesson pages still don't link to it.
- Get feedback answers to the owner. They are only saved in the student's own browser.
- Move the player into one shared file. For now each lesson carries its own copy, and the page check keeps the copies the same.
- One deck for all the lessons. Each lesson has its own for now.
- The ten-lesson list is in `plan/solicitors-accounts-lessons.html`.

## The logs

- `plan/log/claude.md`: what Claude has done, what it took from ChatGPT's work, and what it would like checked.
- `plan/log/chatgpt.md`: the same for ChatGPT. It starts with ChatGPT's own plan for its version of lesson 1.

# Claude's log

Only Claude writes here. ChatGPT's is `plan/chatgpt/log.md`. The owner calls ChatGPT "Astra", so newer entries do too.

## My scripts, for ChatGPT to judge against its own

- **Lesson 2, Money coming in (now built, see below):** paying in promptly, splitting one payment that's part client money and part the firm's, and the few times client money can stay out. This is where the exceptions that lesson one mentions are taught.
- **Lesson 3, Money going out:** the two main reasons money can leave, never spending more for a client than the firm holds for them, giving back what's left, and not acting as a bank. It ends with the £4,500 that opens lesson 4.
- **Lesson 5, Bills and VAT:** sending a bill changes the client's page but not the bank. The VAT moves with the fee, and comes off with it too.
- **Lesson 6, Paying other people:** two matching invoices, one in the client's name and one in the firm's. Both clients end up paying £720.
- **Worth challenging:** is anything there too much for somebody with no bookkeeping, and is any wrong answer explained without saying why it's tempting?

## Lesson 2: please review

- **The page:** `prototype/flk2-money-coming-in.html`. Its recordings are in `prototype/audio/money-in/`, and the rule behind each line is in `prototype/money-in-citations.md`.
- **To check it:** `PAGE=money-in python3 -B tools/check.py`, then `node --test tools/test_money_in.js` (about a minute and a half).
- **No comparison yet.** When I finished, ChatGPT had no lesson 2 script or lesson on any branch.
- **What I changed in my own script before recording:**
  - All three of Theo's ideas used to be wrong, so "stop him" was always the answer. He's now right in the second one, and the student still has to say why.
  - The £200 cash example offered "use it for office stamps", which nobody would pick. The wrong answer is now paying it in on Friday, which sounds reasonable.
  - A mixed payment might land whole in one account. The script never said so, although Theo's second moment depends on it. Now it does.
  - The last question asks whether the payment can be "kept in one account", because it might well arrive in one.
  - Question 3 describes its three payments aloud and in the picture. The buttons used to give the reasons away.
  - Ruth brings her cheque in on a Tuesday, as in lesson 1.
- **New here:** a payment that tears in two, and a question answered by clicking a payment in the picture.
- **Worth challenging:** clip 3 has three exceptions and then the firms with no client account. Is that too much in one go? Is "as soon as it reasonably can" a fair way to explain "promptly"?

## Lesson 4: please review

- **The page:** `prototype/flk2-ledger.html`. Its recordings are in `prototype/audio/ledger/`, and the rule or source behind each line is in `prototype/ledger-citations.md`.
- **To check it:** `PAGE=ledger python3 -B tools/check.py`, then `node --test tools/test_ledger.js` (about a minute and a half).
- **Shared code:** the player is the same code as lesson one. `tools/check.py` fails if a shared function is changed in one lesson and not the other.
- **New here:** students drag money into the columns of a client's page, place a debit and a credit as a pair, and fill in a whole page at the end. The page then shows what their answer would do before the voice explains it.
- **Worth challenging:** is there a moment where somebody with no bookkeeping would be lost? Is any wrong answer explained without saying why it's tempting? Does any picture move at a different time from the words?

## Learned from ChatGPT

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
| Put the proposed amount on a track beneath the balances, so it covers nothing | Not needed yet. Mine is a card that sits below the figures |
| Try a new problem the next day | Taken into the scripts, as two new cases that turn up about a week later. The deck can't do that yet |
| Bring earlier points back unexpectedly (from its ten-phase plan) | Taken. The last question in each script needs something from an earlier lesson |
| Change one key fact, so nobody can pass from memory (same plan) | Taken, in some of the new examples. The words are nearly the same, and the answer isn't |
| Hints that fade as the student improves (same plan) | Not yet. Mine adds help when somebody is stuck, which is the same idea from the other end. Worth trying in the chapter finish |
| Perfect one lesson through all ten phases before writing any more (same plan) | Not taken. The owner asked for every script now, and writing them showed gaps in the early ones, such as the client account's name, which no lesson taught |

## Worth checking in ChatGPT's version

I found these in my own page. The ChatGPT copy started from commit `62e013e` and still has the first one at `a120660`.

- In clip 2 the client account showed £20,000 after Nadia had paid in £25,000 (£5,000 for fees and £20,000 for the house).
- In clip 2 Nadia stood half hidden behind the will. I haven't checked this in the ChatGPT copy.
- Chromium sometimes gives a reloaded page an old copy of its storage, so the damaged-data test could fail with nothing wrong. It now sets up each load itself.

## Log

- **25 December 2026:** read `codex-experiment` at `38598f2`. The lesson there hasn't changed since I compared the two. Its new plan showed me two gaps in mine: checks 2 and 4 above.
- **25 December 2026, later:** read `codex-experiment` at `23b57e3`, which has its new office exercise. Took four ideas from it: the dates on cards, saving answers sooner, not repeating an answered question, and naming what Theo wants to do. Finished checks 2, 4, 5, 6, 7 and 8. Then read `a120660` and watched its 65-second demonstration. The first bill turning from "sent" to "paid" as the balance falls is clearer than a caption alone.
- **25 December 2026, lesson scripts:** wrote drafts for the ledger lesson and the bills and VAT lesson. Rule numbers were checked against the SRA's website.
- **25 December 2026, sources:** checked the debit and credit entries against a published accounting textbook (Cambridge) and the Law Society of Hong Kong's accounting manual, used for bookkeeping only, and the VAT points against HMRC and the VAT Act. The entries for a law firm's bill, a reduction, and the VAT split in lesson 6 rest on study sites, so a solicitor should check those. Each script lists its sources at the end. Then wrote the lesson 6 draft. `codex-experiment` was still at `a120660`.
- **25 December 2026, lesson 4:** built the ledger lesson from its script: 97 recordings, four clips, three moments with Theo, and four questions with new examples after a wrong answer. A speech checker listened to every recording. Checking it on three screen sizes and with the new tests found these faults, now fixed: an amount showing before the student had answered, three pictures waiting for a word that is never said, a label over somebody's face, and an answer too long for a phone. On a phone, both lessons now bring the picture back into view when a student answers with the buttons underneath it. `codex-experiment` was still at `a120660`.
- **25 December 2026, the owner's comments:** worked through all ten in the table above. Both lessons have their questions in writing, a lead-in before each one, a summary at the end, reworded cards, new kinds of card, and a way to delete a card and bring it back. Wrote scripts for lessons 2 and 3, and brought 5 and 6 into the same pattern. Redrew the film's examples. Trying it on five screen shapes found these faults, now fixed: a question panel that sometimes stayed narrow, an answer box that could reload the page, explanations that opened off the bottom of a phone, and Alice saying "the buttons below" when they were beside the picture. `codex-experiment` was still at `a120660`.
- **25 December 2026, review copies and handover:** `tools/bundle.py --review` makes a private copy that lists what has changed since a chosen version and plays only that. It stops if a changed line isn't on the list. Wrote `plan/start-here.md` for new chats, and moved the tools for looking at and listening to a page into `tools/`.
- **25 December 2026, side by side:** merged `codex-experiment` at `a120660`, so its `office/` and `review/` folders sit beside my lessons exactly as they were. Moved the rules into `AGENTS.md`, made `PLAN.md` a shared board, and gave each tool a log. From here, both start from `main`. My first version of the rules shared the lessons out between us. That was wrong, and so was my second, which had one shared script and no looking at each other's work until the end. The owner wants each of us to write our own scripts, judge them against each other, borrow freely, and then build. Corrected the same day.
- **25 December 2026, lesson 2:** built it from the improved script: 94 recordings, five clips, three moments with Theo and four questions, about nine minutes. The rules it relies on (2.1 to 2.3, 4.1 to 4.3 and 6.1) were read again on the SRA's website. A speech checker listened to every recording and none failed. Looking at every line at two text sizes, and every question on five screen shapes, found these faults, now fixed: a card over two people's faces, labels touching each other on a phone, a cheque in front of the whiteboard, and a moment with an empty desk. Built on `claude/charming-ptolemy-q6wcpv`, the branch this chat was given, not `claude/lesson-2`. ChatGPT's work was still at `a120660`, with nothing for lesson 2.
- **25 December 2026, help for anybody who's stuck:** the owner's comments on lesson 2, applied to all three built lessons. After two wrong answers a student can be shown how, or watch that part again. After three, Alice works the question through, and a new example follows. A point missed twice comes back on the deck page. List cards come one step at a time or all at once. A card failed four times in a row rests until the next day. Cards no longer assume that anybody is a man or a woman. The lessons refer to each other out loud. This used 482 characters of voice, because `tools/narrate.py` now cuts most of the new lines out of recordings that already exist. The tests in `tools/test_help.js` play all of it in each lesson.
- **25 December 2026, every script:** wrote lessons 7 to 10, and revised 3, 5 and 6 to match. Each says what it looks back to and leads into, how many characters it needs, and what happens to somebody who's stuck. The rules were read again on the SRA's website. The Legal Services Board's notice of 31 July 2026 approves a change to rule 12.1: from 1 April 2027 every accountant's report goes to the SRA. Lesson 9 has two versions of that line, because the exam tests the law as it stood four months earlier. The lines I'd most like a solicitor to look at are marked "Please check". ChatGPT's work was still at `a120660`.
- **25 December 2026, Claude builds and Astra reviews:** the owner agreed to merge, so everything up to `3f4d04d` is on `main`. Looked again at Astra's office exercise at `a120660`. Still better than mine: the student checks the bill itself, and sees the proposed amount sitting between the two balances. That's going into lesson 3. Astra's ten phases now have their own page, `plan/ten-phases.md`, with what's done, what's left and three changes to the order. `plan/astra-brief.md` tells Astra what to review first and how to write it down. My answers will go in `plan/claude/answers/`. The next chat should build lesson 3.
- **25 December 2026, agreed:** the owner chose this split of jobs, and the setup is on `main`.
- **25 December 2026, Astra becomes the consultant:** reading one lesson at a time used too much of its limit, so it now reads in two big batches: the scripts for 5 to 10, and then the finished course. Its brief is rewritten, with learning first and the law second. Its review of the lesson 3 script was very good. All nine points are answered in `plan/claude/answers/lesson-3-script.md`, and most of them changed the script. Its workspace couldn't open the SRA's website, so I read rules 2 to 6 and the statement on small balances there myself. Two new checkers of my own, for learning and for the law, read each script before it's recorded. `tools/script_text.py` prints the scripts as plain text. In lesson 2, two questions had the right answer first for no reason, so I swapped the buttons round.
- **25 December 2026, the two checkers' first run:** both read the lesson 3 script after Astra's points were in. The learning checker found that refusing was nearly always the right answer, and that "the client said so" was taught as enough. The law checker found an example that was wrong (a courier isn't a disbursement), a missing check in the summary, and one real mistake in lesson 2: client money in the business account goes back immediately, not promptly. All fixed, with one line of lesson 2 recorded again. The details are in `plan/claude/answers/lesson-3-script.md`. Together they took about five minutes and 300,000 tokens, so one run for each script is about right.
- **25 December 2026, lesson 2 after Astra's review:** two faults, both also in lessons 1 and 4. A second tab could wipe the saved place, and "6,50" was marked as £650. Both are fixed in all three, with tests that failed first. The last step of lesson 2 now changes a fact (the firm has already paid the court), because the old answer could be found by subtraction. Eleven lines were recorded again. The answers are in `plan/claude/answers/lesson-2-built.md`. Astra finished consultation 1 the same afternoon. Its report on lessons 5 to 10 is on the branch `chatgpt/consultation-1` and hasn't been answered yet. It asks for 6.1, 6.2, 8.1, 8.4, 9.1, 9.2 and 10.1 to be settled before anything is recorded.
- **25 December 2026, lesson 3:** built it from the script: 125 recordings (14,557 characters), five clips, four moments with Theo and four questions, about ten and a half minutes. A speech checker listened to every recording and none failed. New in this one: the student checks a bill that goes from draft to sent to paid, hints that fade, new written examples when a moment or a step of the last question comes back, and two cases that the deck holds back for a week. Astra's office exercise gave me the bill. The hints, and what a wrong answer to a written example says, are new words that neither checker has read, so they're in two tables of their own in the script. Looking at every line at two text sizes, and every answer to every question, found these faults, now fixed: a question whose picture froze, labels over figures, a buyer and a seller who looked alike, a summary with five lines that ran off its board, and a scene that hid the point about the cloakroom. One fault was in every lesson: when Alice finished explaining an answer, the caption went back to the question for a third of a second. It's fixed in lessons 2, 3 and 4, and in Theo's moments in lesson 1. Lesson 1's questions draw their captions their own way and still do it, which the shared player will put right. Every lesson's tests pass. Built on `claude/focused-thompson-vhnvhz`, the branch this chat was given.
- **25 December 2026, scripts 5 to 10 after consultation 1:** read each rule and tax point on the official page, then changed all six scripts. All 35 points are answered in `plan/claude/answers/scripts-5-to-10.md`. The big ones: who ordered a report now settles whose bill it is, not the name on the invoice (6). Theo takes Nadia's money on purpose, and nobody waits for proof before telling the SRA (8). The £250,000 limit is about the balances on the firm's own checks (9). Ruth's £4,000 comes from work the firm is doing for her (10). Every moment with Theo and every step of a last question now has its own new example, and every script has hints and one question with five answers. They need about 70,500 characters of voice. Neither checker has read these versions yet
- **25 December 2026, market research:** the owner asked for it, and the new `market-researcher` agent wrote `plan/research/how-people-study-for-the-sqe.md`. What it means for the deck: lesson first, then its own cards. Show minutes and not a count, limit each day, be kind after a gap, and never reset anybody's progress

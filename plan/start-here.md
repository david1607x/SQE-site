# Start here

Read [the next steps](../PLAN.md#next-steps-for-claude) on the board first, and look at the latest Claude branch before repeating work that hasn't reached `main` yet.

For a new chat with no memory of this project. The owner might open with only "make lesson six". This says what that means, how they like to work, and how to do it without wasting their usage limit.

**If you're Astra (ChatGPT),** read `plan/astra-brief.md` instead. The rest of this page is for whoever is building.

## What "make lesson six" means

Claude builds, Astra is consulted twice, and the owner decides. `AGENTS.md` has the steps. The same goes for any other lesson.

1. Run `git fetch`. Make a branch from `main` named after you and the job, such as `claude/lesson-6`.
2. **Look for reviews.** Astra's are in `plan/chatgpt/reviews/`, on `main` or on a branch that starts with `chatgpt/`. Answer any that haven't been answered in `plan/claude/answers/`, and make the changes you agree with. If there aren't any, carry on.
3. **The script.** All ten are written, in `plan/claude/`. Before recording, run the two checkers in `.claude/agents/` on it, side by side, and make the changes you agree with. The owner asked for them. Note what they found in your log. If a checker isn't offered as an agent type, give a general one the file to follow. Lessons 1 to 5 are built, and the owner hasn't watched 3 or 5 yet. Astra's report on lessons 5 to 10 has been answered, and the scripts have been changed. Astra also reviewed lesson 6 by itself, on the branch `chatgpt/review-lesson-6`. Check it against the script before the checkers read it. The checkers read each new version just before it's recorded. The shared player, the deck and the home page are finished, and "How the site fits together" below explains them.
4. **The phases.** Look in `plan/ten-phases.md` for anything that belongs in this lesson. From lesson 6 on, that includes about five exam-style questions, written before the checkers read the script. After lesson 6 comes a different job, the practice questions, progress and notes, as `plan/claude/friends-ideas.md` describes. Lesson 7 waits for it.
5. **Build it,** all the way to a page the owner can open on their iPad.

Asking for the lesson is the go-ahead for all of this, so don't ask the owner to approve the script first. They may not have read it, because they like their first look to teach them.

## Read these, and not much else

1. `AGENTS.md`, which loads by itself.
2. In `PLAN.md`: the board, "The owner's ideas and challenges" and "The lesson pattern".
3. `plan/ten-phases.md`, for what's next and why.
4. The end of `plan/claude/log.md`, and any new review from Astra.
5. The script for the lesson.

Don't read a whole lesson page. Each one is 200 to 250 KB. Search for the part you need, using the map below.

## What the owner wants

- **It has to teach.** Assume the student knows no law and no bookkeeping. Explain more than feels necessary, in everyday words. Every picture should make the point clearer, and move when the voice says it.
- **Nothing tacky.** No decoration, no overlapping objects, nothing covering the captions. Characters are never stick figures.
- **Questions come as a surprise,** so nothing on the bar shows where they are. Each one is led into, set out in full in writing, and says whether to click, drag or type.
- **Every wrong answer gets its own explanation.** No open questions, and nobody marks their own answer.
- **No skipping ahead** the first time. No "Next" buttons in a lesson.
- **Nobody is assumed to be a man.** Flashcards say "they" and "the client". Men and women in the stories are fine.
- **Nobody gets stuck.** How that works is number 4 in the lesson pattern in `PLAN.md`.
- **Students never see rule numbers.** They go in the citations file.
- **British spelling,** and a British way of putting things. Nothing condescending.
- **Names in use:** Leo (the solicitor), Theo (the trainee), Nadia, Omar, Ruth, Grace and Ben. The scripts add Helen (a partner, and in charge of the accounts rules) from lesson 3, and Arthur in lesson 10. The owner hasn't said anything about those two yet. They turned down Sam and Priya.
- **Voices:** Alice teaches. Theo is Ned. Both are set in `tools/`. Recording costs the owner money, so record only lines that are new or changed.

## Working with the owner

- They test on an iPad in Safari. Nothing here can test Safari, so say so once and move on.
- Send documents as PDF or plain text, not Markdown.
- Work on the assumption that a solicitor will check everything. Keep the draft label on the page, and don't bring it up in chat.
- When they question something or suggest something, add a row to the ideas table in `PLAN.md`. Do it even if it's only about one lesson.
- They want an honest opinion, a clear recommendation, and short replies.
- **They watch a lesson all the way through once.** Anything they don't mention, they're happy with, so leave it alone. After that, never ask them to watch it all again. Make a review copy that plays only what changed (see below).

## Keeping their usage down

- One chat for each lesson. When a lesson is finished, suggest a new chat for the next one.
- Before finishing, bring the board, your log and this file up to date, so the next chat starts with everything it needs. Then ask the owner whether to merge into `main`, because a new chat starts from there.
- Collect their comments and do them in one go.
- Change only what's needed. `tools/narrate.py` records only lines whose words have changed.
- **How words are said:** `said()` in `tools/narrate.py` spells out amounts, dates, CR, DR and VAT for the voice. Add to it when a word comes out wrong, and check that word on its own with the speech checker.
- **Recordings nobody hears any more:** the lines for "Have another go" and "Let's work through this one together" are still in lessons 1 to 5, because the recordings are numbered in order. Don't write them into new lessons.
- **Voice credit:** the owner added more on 25 December 2026. There were 132,764 characters, none of them used, and the count resets on 25 January 2027. Lesson 3 used 14,557 of them, and lesson 5 about 15,700, which was more than its script said. So about 102,000 are left. Lessons 6 to 10 come to about 60,000 by their scripts, and might use a third more. So there's room for all of them, with some left for second takes. Still get the words right first. Recorded once and reused for free: "Let's work through this one together", "We'll come back to this one at the end", the first line of the summary, and the lines that say how to answer.
- **The helper agents** are in `.claude/agents/`. The two checkers are the only ones to start without being asked, once each for a script. The market researcher runs when the owner asks for research, and writes in `plan/research/`. In the chat where an agent was first written, it may not be offered as a type, so give a general one the file to follow. Don't reread files you have already read.

## How the site fits together

**Claude designs the look, with the owner.** `plan/design-brief.md` starts with what they've said about it.

Everything is plain files in `prototype/`, with nothing to build. Open `prototype/index.html` in a browser and it works.

| File | What's in it |
|---|---|
| `index.html`, `shared/home.js` | The home page: today's flashcards, a panel for each lesson, points to try again and every card. "Your plan" is on it too, at `#plan`: progress through the course, minutes a day and days off |
| `shared/topics.js` | The picture on each lesson's panel, a small one and a wide one. It shows what the lesson is about |
| `shared/site.css`, `shared/theme.js` | How everything looks, and the dark mode button. Use the colours named at the top of `site.css`, so both modes work |
| `flk2-*.html` | One lesson each: its words, scenes and questions, and nothing else |
| `cards/*.js` | One lesson's flashcards. The only copy of their wording. Never change or reuse an `id`, because that's what somebody's saved progress is filed under |
| `shared/base.js` | Small helpers, and saving |
| `shared/draw.js` | Every character, place and ledger page that more than one lesson uses. When a second lesson wants a drawing, move it here |
| `shared/page.js` | The parts of the page that every lesson has |
| `shared/deck.js` | The cards: when each one is due, showing them, grading, editing, deleting. Lessons and the home page both use it |
| `shared/player.js`, `shared/after.js` | The film, the questions, the help, the saved place, and what comes after the lesson |

Fix a fault in the shared file and every lesson has the fix. The files share one set of names, so `tools/check.py` stops if a page uses the same name twice. A shared file changes every lesson, so run every lesson's tests after touching one.

`index.html#...` isn't used, but a lesson can be opened at a clip (`flk2-ledger.html#clip-3`) or at a point somebody got wrong (`#try-2`).

## Building a lesson

This is how Claude's lessons are built. Astra's own version of lesson 1 has its page and tools in `office/`.

1. **Set up:** `sh tools/setup.sh`.
2. **Copy the closest page.** `prototype/flk2-bills-and-vat.html` is the newest, and the closest to lesson 6: bills with VAT, a credit note, both halves of the client's page, the pages for fees and VAT, the four entries when a bill is paid, and dragging an amount to one of four places. `prototype/flk2-money-going-out.html` has questions in several steps, a bill to check, hints, new examples for Theo's moments, and cards that wait a week. `prototype/flk2-money-coming-in.html` has the two accounts, a payment that splits, Theo's whiteboard and drawer, and clicking a payment in the picture. Dragging a payment to an account is in `prototype/flk2-client-account.html`. `prototype/flk2-ledger.html` has the client's page, the cash book, and typing an amount.
3. **Name it** in `tools/which.py`: a line in `FILES` and one in `SEARCH`. Then `PAGE=yourname` points every tool at it.
4. **Change only what belongs to the lesson:**
   - `LESSON`: its key, the question it asks, and the note about what comes next
   - the scenes, `MIDS` and its pictures, and the clip functions `ch1` to `ch5`
   - `CAPS` (every spoken line), `RECAP` (answers and explanations), `KEYS` (short captions), `CHS` (clip titles)
   - `QS` (questions), `BREATH` (pauses), `TIP` (the lines that say how to answer), `SOUNDS`, `START`
   - for the help: `work` on each question (the recording that works it through), and `pose` (the picture while it's worked through)
   - `nudge` on a question is its hint. The player decides who sees it. `again` on a moment or on a step of the last question is the written example that comes back later. `btns` on a moment changes its two buttons, for when "Stop him" would be unclear
   - its flashcards, in a new file in `cards/`. `clip` is where a card comes from. `list` is `"set"` or `"steps"`, with one item on each line of the answer. `needs` is the mistake that adds an extra card, and `later` holds a card back for some days. A question with five answers has `options`, each with its reason, and `a`, the right one counting from 0. It's marked by itself. A wrong answer brings it back the next day, and a right one in a week
   - **a card with figures in it changes each time.** Write names in the words, such as `{fee}`, and give the figures to choose from in `sums`, with the written one first. `work` works out the rest. `ask` is the amount the student types, and `slips` says what each likely mistake is. `also` is a second version with the deciding fact changed. "Cards that change" in `shared/deck.js` explains it. Add each sum to `WORKED` in `tools/test_cards.js`, which works it out again on its own and tries every set of figures

   Then add the cards file to `prototype/index.html`, and the lesson's picture to `prototype/shared/topics.js`, and the lesson appears on the home page by itself. The home page's panels are in one row on a wide screen, so with more than about six lessons they need a second row. The home page has the lessons in the order of `no`.
5. **Write the citations file** beside the page: one row for each spoken line, with the words matching exactly.
6. **Record:** `PAGE=yourname python3 -B tools/narrate.py`. It doesn't pay twice. A line that another lesson already has is copied. A line that's the end of another one is cut out of it, which is how the `work` lines are made: they're the right answer without "That's right". In Claude's environment the key is added on the way out, so no file or command holds it. Never ask for it in chat, and never print it. If your environment has no key, build everything else and leave the recording for one that has.
7. **Listen:** `PAGE=yourname /tmp/listen/bin/python -B tools/listen.py`. Wrong amounts and "dollars" fail.
8. **Check:** `PAGE=yourname python3 -B tools/check.py`. Real words it doesn't know go in `tools/allowed-words.txt`.
9. **Look at it.** `node tools/look.js` takes a picture of every question on each screen size. Look at every clip too: check that nothing overlaps, and that each picture moves with the words.
10. **Test it.** Copy `tools/test_bills.js`, which covers the most, and change the answers. Add the lesson to `tools/test_help.js`, which checks that nobody can get stuck. Run a few tests at a time with `ONLY="pattern"`, because a full set takes two or three minutes. Playing a whole lesson through is the slowest one, so give it a run of its own. `node --test tools/test_home.js` covers the home page and the shared deck.

## Showing it to the owner

- **The whole site is one page,** called "SQE revision": https://claude.ai/artifact/E92skpuLHdMiRsVakeH6KP. **The owner made it public on 26 December 2026,** and their friends use it. A change reaches them straight away and reloads the page for anybody who has it open. So test everything first, and save changes up. `python3 tools/site.py FOLDER` makes the copy to send. Send at most 60 MB at a time, so do it in two goes, and update that page instead of making another. Everything somebody saves there stays with that page.
- **A private copy to look at first:** "New look", https://claude.ai/artifact/G777amKCNyEyWpaae9rJpQ. Only the owner can open it. `python3 tools/site.py FOLDER --sample` makes it, with three lessons marked as watched so there are flashcards to see. Never send a `--sample` copy to the public page.
- The single pages from before, "The Client Account", "Money Coming In", "Money Going Out", "The Ledger", "Review: The Ledger" and "How this works", still open. They don't share a deck, so give the owner the one link. `PAGE=yourname python3 -B tools/bundle.py COPY.html` still makes one file with the sound inside, for a review copy or an email. `node tools/hear.js COPY.html` checks that it makes a sound.
- Keep the storage names and the card ids the same when you update a lesson, or they lose their place and their cards.

## The review copy: showing only what changed

1. In `plan/changes/yourname.json`, set `since` to the commit the owner last watched, and list each change with what to play. `plan/changes/ledger.json` is an example, and the top of `tools/review.js` lists what can be played.
2. `PAGE=yourname python3 -B tools/bundle.py COPY.html --review`. It stops if a spoken line has changed and isn't on the list.
3. `PAGE=yourname node --test tools/test_review.js` plays every change to its end.
4. Show it the same way as the lesson. In Claude, update the artifact called "Review: ...". Once the owner has watched the changes, start a new list from that version.

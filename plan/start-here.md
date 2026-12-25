# Start here

Read [the next steps](../PLAN.md#next-steps-for-claude) on the board first, and look at the latest Claude branch before repeating work that hasn't reached `main` yet.

For a new chat with no memory of this project. The owner might open with only "make lesson five". This says what that means, how they like to work, and how to do it without wasting their usage limit.

**If you're Astra (ChatGPT),** read `plan/astra-brief.md` instead. The rest of this page is for whoever is building.

## What "make lesson five" means

Claude builds, Astra is consulted twice, and the owner decides. `AGENTS.md` has the steps. The same goes for any other lesson.

1. Run `git fetch`. Make a branch from `main` named after you and the job, such as `claude/lesson-5`.
2. **Look for reviews.** Astra's are in `plan/chatgpt/reviews/`, on `main` or on a branch that starts with `chatgpt/`. Answer any that haven't been answered in `plan/claude/answers/`, and make the changes you agree with. If there aren't any, carry on.
3. **The script.** All ten are written, in `plan/claude/`. Before recording, run the two checkers in `.claude/agents/` on it, side by side, and make the changes you agree with. The owner asked for them. Note what they found in your log. If a checker isn't offered as an agent type, give a general one the file to follow. Lessons 1 to 4 are built. For lessons 5 to 10, first make the changes from Astra's report, `plan/chatgpt/reviews/scripts-5-to-10.md`. It's finished, and hasn't been answered yet. The shared player and deck, job 7 in `plan/ten-phases.md`, also come before lesson 5.
4. **The phases.** Look in `plan/ten-phases.md` for anything that belongs in this lesson.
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
- **Voice credit:** the owner added more on 25 December 2026. There were 132,764 characters, none of them used, and the count resets on 25 January 2027. Lesson 3 used 14,557 of them. Each script says how much it needs, and lessons 5 to 10 come to about 65,000 altogether. So there's room for all of them, with some left for second takes. Still get the words right first. Recorded once and reused for free: "Let's work through this one together", "We'll come back to this one at the end", the first line of the summary, and the lines that say how to answer.
- **The helper agents** are in `.claude/agents/`. The two checkers are the only ones to start without being asked, once each for a script. The market researcher runs when the owner asks for research, and writes in `plan/research/`. In the chat where an agent was first written, it may not be offered as a type, so give a general one the file to follow. Don't reread files you have already read.

## Building a lesson

This is how Claude's lessons are built. Astra's own version of lesson 1 has its page and tools in `office/`.

1. **Set up:** `sh tools/setup.sh`.
2. **Copy the closest page.** `prototype/flk2-money-going-out.html` is the newest, and has everything the scripts now ask for: questions in several steps, a bill to check, hints, new examples for Theo's moments, and cards that wait a week. `prototype/flk2-money-coming-in.html` has the two accounts, a payment that splits, Theo's whiteboard and drawer, and clicking a payment in the picture. Dragging a payment to an account is in `prototype/flk2-client-account.html`. For 5 and 6 it's `prototype/flk2-ledger.html`, which has the client's page, the cash book, and typing an amount.
3. **Name it** in `tools/which.py`: a line in `FILES`, one in `LESSONS`, and one in `SEARCH`. Then `PAGE=yourname` points every tool at it.
4. **Change only what belongs to the lesson:**
   - the title, `brand`, heading and introduction at the top, and the note about the next lesson on the deck page
   - the scenes, `MIDS` and its pictures, and the clip functions `ch1` to `ch5`
   - `CAPS` (every spoken line), `RECAP` (answers and explanations), `KEYS` (short captions), `CHS` (clip titles)
   - `QS` (questions), `BEAT` (pauses), `TIP` (which line says "click" or "drag"), `SOUNDS`, `COVER`
   - `POINTS`, `CORE`, `EXTRA` and `TOPIC` (flashcards), and the three storage names that start with `flk2-`
   - for the help: `work` on each question (the recording that works it through), `TIP.how` and `TIP.later` (the two shared lines), and `pose` (the picture while it's worked through)
   - `nudge` on a question is its hint. The player decides who sees it. `again` on a moment or on a step of the last question is the written example that comes back from the deck page. `CASES` are the cards that wait a week. `btns` on a moment changes its two buttons, for when "Stop him" would be unclear
   - in `CORE`, the fourth item is the clip a card comes from. A fifth, `"set"` or `"steps"`, makes it a list, with one item on each line of the answer

   The player is shared. `tools/check.py` fails if a shared function differs between lessons, so fix it in every page.
5. **Write the citations file** beside the page: one row for each spoken line, with the words matching exactly.
6. **Record:** `PAGE=yourname python3 -B tools/narrate.py`. It doesn't pay twice. A line that another lesson already has is copied. A line that's the end of another one is cut out of it, which is how the `work` lines are made: they're the right answer without "That's right". In Claude's environment the key is added on the way out, so no file or command holds it. Never ask for it in chat, and never print it. If your environment has no key, build everything else and leave the recording for one that has.
7. **Listen:** `PAGE=yourname /tmp/listen/bin/python -B tools/listen.py`. Wrong amounts and "dollars" fail.
8. **Check:** `PAGE=yourname python3 -B tools/check.py`. Real words it doesn't know go in `tools/allowed-words.txt`.
9. **Look at it.** `node tools/look.js` takes a picture of every question on each screen size. Look at every clip too: check that nothing overlaps, and that each picture moves with the words.
10. **Test it.** Copy `tools/test_money_out.js`, which covers the most, and change the answers. Add the lesson to `tools/test_help.js`, which checks that nobody can get stuck. Run one lesson's tests at a time, because the timing checks fail when the machine is busy. Run a few tests at a time with `ONLY="pattern"`, because the full set takes over a minute.

## Showing it to the owner

- `PAGE=yourname python3 -B tools/bundle.py COPY.html` makes one file with the sound inside. `node tools/hear.js COPY.html` checks that it makes a sound.
- Put it up as a private artifact, and give them the link. Before making a new one, list the artifacts. "The Client Account", "Money Coming In", "Money Going Out", "The Ledger", "Review: The Ledger" and "How this works" (the film) already exist, so update those instead of making copies.
- Keep the storage names and the card ids the same when you update a lesson, or they lose their place and their cards.

## The review copy: showing only what changed

1. In `plan/changes/yourname.json`, set `since` to the commit the owner last watched, and list each change with what to play. `plan/changes/ledger.json` is an example, and the top of `tools/review.js` lists what can be played.
2. `PAGE=yourname python3 -B tools/bundle.py COPY.html --review`. It stops if a spoken line has changed and isn't on the list.
3. `PAGE=yourname node --test tools/test_review.js` plays every change to its end.
4. Show it the same way as the lesson. In Claude, update the artifact called "Review: ...". Once the owner has watched the changes, start a new list from that version.

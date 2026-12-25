# Start here

For a new chat, in Claude or ChatGPT, with no memory of this project. The owner might open with only "make lesson two". This says what that means, how they like to work, and how to do it without wasting their usage limit.

## What "make lesson two" means

Build it, all the way to a page the owner can open on their iPad. The script is already written: `plan/lesson-2-money-coming-in-script.html`. The same goes for lesson 3, 5 or 6. Asking for the lesson is the go-ahead for that script, so don't ask them to approve it first. They may not have read it, because they like their first look to teach them.

**The owner asks Claude and ChatGPT for the same lesson, and compares the two.** So build your own full version, whatever the other one has done. Finish it before you look at theirs. `AGENTS.md` has the details, and the board in `PLAN.md` shows how far each of you has got.

Run `git fetch`, make a branch from `main` named after you and the job (`claude/lesson-2` or `chatgpt/lesson-2`), and push it.

## Read these, and not much else

1. `AGENTS.md`, which loads by itself.
2. In `PLAN.md`: the board, "The owner's ideas and challenges" and "The lesson pattern".
3. Your own log in `plan/log/`. Leave the other tool's log and its version of this lesson until yours is finished.
4. The script for the lesson you're building.

Don't read a whole lesson page. Each one is about 200 KB. Search for the part you need, using the map below.

## What the owner wants

- **It has to teach.** Assume the student knows no law and no bookkeeping. Explain more than feels necessary, in everyday words. Every picture should make the point clearer, and move when the voice says it.
- **Nothing tacky.** No decoration, no overlapping objects, nothing covering the captions. Characters are never stick figures.
- **Questions come as a surprise,** so nothing on the bar shows where they are. Each one is led into, set out in full in writing, and says whether to click, drag or type.
- **Every wrong answer gets its own explanation.** No open questions, and nobody marks their own answer.
- **No skipping ahead** the first time. No "Next" buttons in a lesson.
- **Students never see rule numbers.** They go in the citations file.
- **British spelling,** and a British way of putting things. Nothing condescending.
- **Names in use:** Leo (the solicitor), Theo (the trainee), Nadia, Omar, Ruth, Grace and Ben. The owner turned down Sam and Priya.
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
- Don't start helper agents, and don't reread files you have already read.

## Building a lesson

This is how Claude's lessons are built. ChatGPT has its own page and tools in `office/`, and can work in its own way, as long as the lesson follows the pattern in `PLAN.md`.

1. **Set up:** `sh tools/setup.sh`.
2. **Copy the closest page.** For lessons 2 and 3 that's `prototype/flk2-client-account.html`, which already has the two accounts, the cloakroom, the house, and dragging a payment to an account. For 5 and 6 it's `prototype/flk2-ledger.html`, which has the client's page, the cash book, and typing an amount.
3. **Name it** in `tools/which.py`: a line in `FILES`, one in `LESSONS`, and one in `SEARCH`. Then `PAGE=yourname` points every tool at it.
4. **Change only what belongs to the lesson:**
   - the title, `brand`, heading and introduction at the top, and the note about the next lesson on the deck page
   - the scenes, `MIDS` and its pictures, and the clip functions `ch1` to `ch5`
   - `CAPS` (every spoken line), `RECAP` (answers and explanations), `KEYS` (short captions), `CHS` (clip titles)
   - `QS` (questions), `BEAT` (pauses), `TIP` (which line says "click" or "drag"), `SOUNDS`, `COVER`
   - `POINTS`, `CORE`, `EXTRA` and `TOPIC` (flashcards), and the three storage names that start with `flk2-`

   The player is shared. `tools/check.py` fails if a shared function differs between lessons, so fix it in every page.
5. **Write the citations file** beside the page: one row for each spoken line, with the words matching exactly.
6. **Record:** `PAGE=yourname python3 -B tools/narrate.py`. In Claude's environment the key is added on the way out, so no file or command holds it. Never ask for it in chat, and never print it. If your environment has no key, build everything else and leave the recording for one that has.
7. **Listen:** `PAGE=yourname /tmp/listen/bin/python -B tools/listen.py`. Wrong amounts and "dollars" fail.
8. **Check:** `PAGE=yourname python3 -B tools/check.py`. Real words it doesn't know go in `tools/allowed-words.txt`.
9. **Look at it.** `node tools/look.js` takes a picture of every question on each screen size. Look at every clip too: check that nothing overlaps, and that each picture moves with the words.
10. **Test it.** Copy `tools/test_ledger.js` and change the answers. Run a few tests at a time with `ONLY="pattern"`, because the full set takes over a minute.

## Showing it to the owner

- `PAGE=yourname python3 -B tools/bundle.py COPY.html` makes one file with the sound inside. `node tools/hear.js COPY.html` checks that it makes a sound.
- **Claude:** put it up as a private artifact, and give them the link. Before making a new one, list the artifacts. "The Client Account", "The Ledger", "Review: The Ledger" and "How this works" (the film) already exist, so update those instead of making copies.
- **ChatGPT:** give them the single file, or whatever way of opening it on an iPad works for you.
- Keep the storage names and the card ids the same when you update a lesson, or they lose their place and their cards.

## The review copy: showing only what changed

1. In `plan/changes/yourname.json`, set `since` to the commit the owner last watched, and list each change with what to play. `plan/changes/ledger.json` is an example, and the top of `tools/review.js` lists what can be played.
2. `PAGE=yourname python3 -B tools/bundle.py COPY.html --review`. It stops if a spoken line has changed and isn't on the list.
3. `PAGE=yourname node --test tools/test_review.js` plays every change to its end.
4. Show it the same way as the lesson. In Claude, update the artifact called "Review: ...". Once the owner has watched the changes, start a new list from that version.

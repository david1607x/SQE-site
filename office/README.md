# The office experiment

Draft for evaluation. Requires a qualified solicitor's review.

This folder starts from a copy of the lesson, its recordings, citations, checks and tests at Claude's commit `62e013e`. The original Codex lesson stays in the repository's top-level `prototype` folder. This copy has independent progress, review, speed and feedback storage. See [the shared plan](../PLAN.md).

From this folder run a local server with the following command.

```sh
python3 -m http.server 19432 --bind 127.0.0.1 --directory prototype
```

Open [the lesson](http://127.0.0.1:19432/flk2-client-account.html). Keep the server running during tests. The checks use Node, Playwright, Chromium and Python with Hunspell and its British English dictionary.

```sh
python3 -B tools/check.py
LESSON_URL=http://127.0.0.1:19432/flk2-client-account.html CHROMIUM_PATH=/usr/bin/chromium node --test tools/test_lesson.js
python3 -B tools/bundle.py /path/to/new-output.html
```

Omit CHROMIUM_PATH to use the browser installed by Playwright. Bundling packages the recorded audio with the lesson. The checks use the existing transcription report. Generating paid recordings requires prior approval. No credentials are needed for playback, bundling or tests.

## Try the exercise

Tap **Try Nadia’s transfer** on the full lesson, or open [the case directly](http://127.0.0.1:19432/flk2-client-account.html#case) and press Play. Try the whole balance, the previous invoice and the sum left over. Choose a reason after entering the correct amount. The short practice run has its own temporary state and leaves the full lesson and its deck untouched. The same exercise in clip 3 counts towards the revision deck.

The example includes two distinct bills for £1,200, one for Grace and one for Nadia, because the existing voices already use those figures. The file tabs identify whose bill is on screen. [Draft source notes](prototype/citations.md) give the assumptions and authorities.

For a single HTML file that opens on the ungraded transfer for new students, use the following command from this folder.

```sh
python3 -B tools/bundle.py --case /path/to/Nadias-Transfer.html
```

The Full lesson button opens the four clips in the same file. Returning students with saved lesson progress resume in the main player. The practice attempt itself is temporary. A local browser with JavaScript and audio support is required. File viewers can restrict playback, interactivity or storage.

## Compare the two teaching approaches

1. Give one student the first comparison version and another the office version. Keep sound settings and screen size the same. Ask each to finish the lesson without prompting.
2. Note where they needed help and which answers they gave before a hint. Ask why they chose the account. Keep the student’s words.
3. The next day, give both students an unseen example with a different bill and payment order. Check the reasoning separately from the arithmetic. Use the same question for both groups.
4. Check whether the student can explain whose money remains after the payment. Time on the page alone cannot show whether they understood it.

This is a suggested test design. There are no student results yet.

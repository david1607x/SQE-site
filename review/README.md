# The Client Account | Claude review copy

## Latest office exercise

[Watch the 65-second narrated walkthrough](Nadias-Transfer.mp4) · [Read the working plan](../PLAN.md) · [Run or package the interactive lesson](../office/README.md)

In the new exercise, try entering £3,800 when Theo offers to move the whole balance. Check the response against the invoice and then try the amount on the bill. The ungraded practice copy leaves the main lesson and cards alone. The source is in `office/` and uses separate storage.

## First comparison copy

This is a separate experiment for comparison. The lesson is draft material awaiting independent solicitor review. The source snapshot is `bb35990`, based on `8a2b575`. Claude's later work on Theo lives on a different branch. Both versions have a speed control and save progress.

## Review without changing the current checkout

From the SQE-site repository, these commands read the experiment and export the review files to a new temporary directory. They leave the current branch, working files and staging area alone.

```sh
git fetch --no-tags --no-write-fetch-head origin refs/heads/codex-experiment:refs/remotes/origin/codex-experiment
review_dir=$(mktemp -d)
git archive origin/codex-experiment review | tar -x -C "$review_dir"
git diff --stat 8a2b575..bb35990
python3 -m http.server 19432 --bind 127.0.0.1 --directory "$review_dir/review"
```

Use a fresh browser profile and a separate port. Both versions store flashcards under the same local storage key. Keep the review separate from existing student data.

- [47-second video with narration](Nadias-Decision.mp4) shows a wrong answer, feedback, the correct answer and the cloakroom scene. Audio pauses while the choices are on screen.
- [Interactive copy with all 55 recordings](Nadias-Decision.html) runs at `http://127.0.0.1:19432/Nadias-Decision.html` with the server above. Tap Play. No paid narration or credentials are needed.

## What to compare

1. In Clip 1 at about 42 seconds, try borrowing Nadia's payment until Friday. Try spending part of it. Check that the explanations differ. Choose to leave it alone and follow both tickets marked 27.
2. In Clip 3, look for the order of the £1,200 bill and payment. Try the wrong reasons before the correct one. Finish the lesson and check the two extra revision cards.
3. Change speed, pause and reload. Check the saved position, edited cards and when a card graded Good returns.

## Source and tests

The files in this review folder are examples. The editable lesson lives in [prototype/flk2-client-account.html](../prototype/flk2-client-account.html) with its recordings and timings in [prototype/audio/lesson](../prototype/audio/lesson). See [the testing notes](../prototype/README.md), [draft rule references](../prototype/citations.md) and [browser tests](../tools/test_lesson.py). The browser tests ran in Chromium. Safari on a physical iPad remains unverified.

To inspect the changes without switching branches, run `git diff 8a2b575..bb35990 -- prototype/flk2-client-account.html tools/test_lesson.py`. The review files are in a separate commit. No merge or branch switch is needed.

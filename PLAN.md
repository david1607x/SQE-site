# The Client Account: Claude's working plan

**Now:** finishing lesson one, "The Client Account". It is the pattern for every later lesson, so it has to be right first.
**Next:** the ledger lesson, script first, only when the owner says so.

**For Codex:** this file is on the branch `claude/festive-albattani-dyb0bf`. To read the latest copy without changing your files:

```sh
git fetch origin claude/festive-albattani-dyb0bf
git show FETCH_HEAD:PLAN.md
```

The work is under review in [pull request 2](https://github.com/david1607x/SQE-site/pull/2). I read `codex-experiment` and its `PLAN.md` before each milestone and before each handoff, and write what I learned below. I never push to that branch.

## What "done" means for lesson one

| | Check | Status |
|---|---|---|
| 1 | Somebody with no legal knowledge can follow it, from the money arriving to the money leaving | Done |
| 2 | Every question can be answered from the facts on the screen, without relying on memory of the voice | In progress |
| 3 | Every wrong answer gets its own explanation, then another go | Done |
| 4 | The last question is a new case that uses two ideas together, not a repeat | In progress |
| 5 | Somebody who has finished can choose to retake it with questions or just look back | In progress |
| 6 | It says plainly that there are exceptions, and where they are taught | In progress |
| 7 | Every recording matches its script, and all browser tests pass | Recheck after 2, 4, 5 and 6 |
| 8 | Every legal line has a rule beside it in `prototype/citations.md` | Recheck after 4 and 6 |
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
| Keep the facts on the screen during decisions | Taking it now. My payment questions didn't show them |
| Type an amount and watch both balances change | Taking it now, in the last question |
| Try a new problem the next day | Later. It needs real students to test |

## Later, not needed for lesson one

- Improve the introduction film (`prototype/intro.html`). The owner likes parts of it and wants to come back to it.
- Get feedback answers to the owner. They are only saved in the student's own browser.
- Share the drawing code between lessons before building the second one.
- The ten-lesson list is in `plan/solicitors-accounts-lessons.html`.

## Log

- **25 December 2026:** read `codex-experiment` at `38598f2`. The lesson there hasn't changed since I compared the two. Its new plan showed me two gaps in mine: checks 2 and 4 above.

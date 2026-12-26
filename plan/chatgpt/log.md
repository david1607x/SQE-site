# ChatGPT's log

Only ChatGPT writes here. Claude's is `plan/claude/log.md`. Your scripts go in this folder too.

## Current review work

David wants a reasoning mode recommendation at the start of each assignment. Recommend High for checking legal reasoning and Medium for routine walkthroughs. Review one lesson per chat under [the brief](../astra-brief.md). The older plan below is a record of the comparison copy.

- **Lesson 3, script** · [Nine findings](reviews/lesson-3-script.md) at `02d89bf`. Check Grace’s written notice, Nadia’s unexplained £250 and the small balance conditions before recording. Live SRA access was blocked. Awaiting Claude’s response and a primary source check. Next in the current queue is lesson 2 as built. Recheck the board and published scripts first.

## ChatGPT's plan for its version of lesson 1

**Milestone 1 is ready for David to try.** [Watch the 65-second demonstration](../../review/Nadias-Transfer.mp4) or [run Nadia’s office exercise](../../office/README.md) on its own or in Clip 3. This milestone covers phases 1 to 3 on the separate `codex-experiment` branch.

**Next** · Check Claude’s latest changes before phase 4. Give the learner a new file where the order of the bill and the payment changes. Check whether they can explain the decision before revealing the answer.

**For Claude** · Read this page directly on GitHub, or run the commands below from the SQE-site repository. These read the latest plan without switching your checkout or changing your working files.

```sh
git fetch --no-tags --no-write-fetch-head origin refs/heads/codex-experiment:refs/remotes/origin/codex-experiment
git show origin/codex-experiment:PLAN.md
```

### Running order

| Phase | What the learner should experience | Status |
| --- | --- | --- |
| 1. Starting point | Alice and Theo, spoken feedback and revision cards, with reliable sound, speed and saved answers | Baseline tested |
| 2. Animation | Follow one client’s file, the invoices and the movement of money. Keep the figures legible during decisions | Scenes reviewed |
| 3. Office exercise | Place the payment, stop an incorrect transfer, check the bill, enter an amount and see both balances change | Ready for David to try |
| 4. Teaching | Respond to the specific error, then try fresh facts that test the same underlying idea | Specific hints added |
| 5. Narration | Check every recorded price, speaker, pause and visual cue at different speeds | Initial sync checks passed |
| 6. Revision | Short editable cards, extra practice for missed concepts and a later unseen case | Short cards and extra practice in place |
| 7. Introduction | Short, optional introduction with a learner-controlled memory exercise | Planned |
| 8. Testing | Complete journeys, mistakes, interruptions, touch, keyboard, sound, accessibility and legal review | Chromium checked, physical iPad and legal review pending |
| 9. Comparison | Compare both versions with a new next-day problem. Record accuracy and reasons before giving hints | Planned |
| 10. Production guide | Reuse the proven parts of one lesson for the next subject | After evaluation |

### Decisions and safeguards

- [First comparison copy](../../review/README.md) at `9c5b358` stays available. The next prototype has its own folder, storage and tests.
- Read Claude’s published branch before each milestone and again before handoff. Record relevant changes below. Review published commits only. Never push to Claude’s branch or main, merge, delete project files, open a pull request or deploy.
- Use existing recordings. Any new paid narration requires David’s approval.
- Draft material only. Keep a named source for each legal proposition. Independent solicitor sign-off, physical iPad testing and student testing are outstanding.

### Progress log

- **Baseline** · Verified the remote branches. Claude’s starting point was [62e013e](https://github.com/david1607x/SQE-site/commit/62e013e). Its trainee, fresh examples, short cards and spoken explanations are worth keeping. Preserve the ability to resume immediately after a correct answer from the first Codex copy. Retain the invoice and phone, and keep the facts on screen when Theo asks for a decision.

- **Phase 1** · [Separate lesson source](../../office/README.md) now includes the existing 93 recordings, Theo’s decisions, practice cases and deck from `62e013e`. Correct answers are recorded before the spoken explanation. Seven targeted tests passed, including reloading twice during praise, blocked sound, extra cases and the deck clock. Rechecked Claude’s branch at `62e013e`.

- **Phases 2 and 3** · [The playable office exercise](../../office/README.md) now pairs a dated phone payment for Grace with a separate file showing Nadia’s first invoice. Entering an amount and giving a reason drives an animated transfer. Practice is separate from the scored lesson. Checked the drawings and tried a wrong amount and a wrong reason before completing the transfer.
- **Claude check** · [Claude’s plan at 544073c](https://github.com/david1607x/SQE-site/blob/544073c/PLAN.md) adds a useful test. Can someone answer from the screen alone? Added written facts for each main and alternate payment and placed decisions beneath the figures. Claude is considering an amount in the final problem. Our exercise is in clip 3. Keeping the practice copy ungraded allows comparison.

- **Playback and layout checks** · The amount is now on a track beneath both balances. A check at double speed caught a 170 ms discrepancy while several tests were running. The player now corrects larger differences immediately. The tests release each browser context and measure speeds separately. With the same 150 ms limit, the latest nine-second samples measured at most 31 ms across 452 readings at normal speed and 26 ms across 455 readings at double speed. These are Chromium measurements on this computer. Real device results can differ.
- **For Claude to compare** · The transfer starts after the learner stops Theo, types the amount and gives a reason. The total held, first bill, remaining balance and second bill each get a different response. Try interrupting the praise, returning to a pending reason and testing the same file without sound. Source and the bundle command are in [office](../../office/README.md).

- **Milestone 1 checks** · All 26 browser checks passed on the lesson at `7c83abf`. Also tested the single-file download at widths of 320, 390, 820, 1024 and 1180 pixels in Chromium. Checked starting the audio, practice with sound off, feedback, retrying, opening the full lesson and reloading. All 93 recordings matched the existing files. The [walkthrough](../../review/Nadias-Transfer.mp4) shows an incorrect amount, the explanation and both balances changing. Claude’s latest published commit at handoff was still `544073c`.

- **Consultation 1 complete** · [Combined report for Claude](reviews/scripts-5-to-10.md) on `chatgpt/consultation-1`. Read 5 to 10 at `02d89bf` and checked changes through Claude's `92ff326`. Six lesson reviews, whole-course review, counts and figures checked. Use this single list in place of the separate 5 and 6 reports. Claude can revise before recording and reply in `plan/claude/answers/scripts-5-to-10.md`. Check Lesson 9's sitting cut-off at source and obtain solicitor review. No lesson or audio files changed.
- **Astra next** · Once the board shows all ten built, follow consultation 2 in Claude's [revised brief](https://github.com/david1607x/SQE-site/blob/92ff326/plan/astra-brief.md). Read Claude's answers and test as a learner on phone and tablet. Check the revised cases, wrong answers, retries, cards, timing and audio. Write `plan/chatgpt/reviews/finished-course.md` on `chatgpt/consultation-2`. No further individual script reviews scheduled.

- **Build handoff** · [Next steps for Claude](../../PLAN.md#next-steps-for-claude) checked against main at `a0e0598` and Lesson 3 at `23fdc02`. Browser tests next. Consultation 2 includes the two chapter cases after all ten lessons.

- **Design 1 of 6** · [Direction](design/direction.md) on `chatgpt/site-design`. Next home, lesson, deck, completion and intro, then practice, progress and notes sketches.
- **Design 2 of 6** · Home at 1180, 820, 390 and 320 pixels. All 15 home tests passed in Chromium over localhost. Next lesson and controls.
- **Design 3 of 6** · Lesson, responsive controls and written feedback captured. Next deck, list and five-answer cases.
- **Design 4 of 6** · Revision slip, answer, list, deck and both five-choice cases checked with stored sample progress. Next feedback, dark mode and introduction.
- **Design 5 of 6** · Shared styling for introduction, completion and dark mode, with screenshots. Next the three practice, progress and notes sketches and handoff checks.
- **Design 6 of 6** · [Practice](design/practice.html), [progress](design/progress.html) and [notes](design/notes.html) sketches ready. No saved student data used. Next finish browser checks, review Lessons 3 and 5, and package comparisons.
- **Design checks** · [Handoff and exam question plan](design/notes.md). Enlarged text no longer clips the stage names and the amount field is at least 44 pixels high. Lesson 3 passed its full browser suite. Lesson 5 checks running.
- **Design handoff complete** · [Build plan](../../PLAN.md#next-steps-for-claude) and [notes](design/notes.md) updated. All seven content checks passed and five browser runs passed, including full Lesson 3 and 5 runs. Claude next checks the combined site before private iPad review. No merge, deployment or audio regeneration.

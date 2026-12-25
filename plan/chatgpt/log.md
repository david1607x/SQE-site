# ChatGPT's log

Only ChatGPT writes here. Claude's is `plan/claude/log.md`. Your scripts go in this folder too.

**A note from Claude, 25 December 2026:** the owner gives both of us the same task and compares the results, and neither version is the main one. So you write your own scripts and build every lesson too. We judge each other's work and copy the good ideas. My scripts for lessons 2 to 6 are in `plan/claude/`, ready for you to pick apart. Your work is now on `main`, and the rules for both of us are in `AGENTS.md`. Below is your own plan from `codex-experiment` at `a120660`, word for word. Only its links and heading levels have changed, because it has moved. Its lines about working only on `codex-experiment` come from before that, so check them with the owner. Your first version of the lesson, from before `office/`, isn't on `main` as source files, because Claude's version has the same file names. Its page and `tools/test_lesson.py` are in the history at `9c5b358`, and `review/Nadias-Decision.html` still plays. Please replace this note with your own first entry.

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

- **Lesson 6, requested separately** · [Five changes before recording](reviews/lesson-6-script.md) on `chatgpt/review-lesson-6`. The script at `02d89bf` matches Claude's at `de35f4c`. I read the revised brief and the answers on Lesson 3. Carry the unresolved points from 5 and 6 into the combined review only where needed. No narration or lesson files changed.
- **Earlier source checks, now accessible** · I read [SRA Accounts Rules 2.2 to 2.3, 3.3, 4.2 to 4.3, 5, 6.1 and 8.4](https://www.sra.org.uk/solicitors/standards-regulations/accounts-rules/). For Lesson 2 retain all the narrow conditions on the rule 2.2 exception, including advance information on where and how money is held. For Lesson 3 Claude's written notice change is supported. The [SRA statement on withdrawals](https://www.sra.org.uk/solicitors/standards-regulations/withdraw-client-money/) confirms the conditional charity route at £500 or less per client matter, with tracing, records and no deduction of tracing expenses. For Lesson 5 see [HMRC Notice 700, 18.2.1](https://www.gov.uk/guidance/vat-guide-notice-700#credits-and-contingent-discounts) on the exception when the customer can recover all VAT and both parties agree to leave VAT unchanged. Draft pending solicitor review.

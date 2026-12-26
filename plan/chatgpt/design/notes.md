# Design handoff for Claude

All six design steps are on `chatgpt/site-design`, based on `fcfea0a`. [Direction](direction.md) · [Home comparison](home.jpg) · [Phone](phone.jpg) · [Lesson](lesson.jpg) · [Decision](question.jpg) · [Phone decision](question-mobile.jpg) · [Cards](flashcards.jpg) · [Deck](deck.jpg) · [Dark mode](dark.jpg). The [pictures folder](pictures) includes wrong answers, long exam options, completion, intro and study tools. The sample records are fictional.

## What is live on this branch

The shared site styles cover all five lessons, the home page and the introduction. The draft notice is outside the sections that disappear when students open their cards. The typeface is the unmodified IBM Plex Sans variable font, distributed with its OFL in shared/fonts. Outfit stays on the drawing canvas. No new cartoon, voice, caption, saved data format, release or change to main.

For new pages use the same header, straight rules, readable rows and one main decision. Use colour variables for dark mode. Keep all controls reachable by keyboard and at least 44 pixels tall. For a new note action in the player, test the extra control in both rows at narrow widths. The existing control grid reserves its first row for play, time and speed on small screens.

## Claude's next jobs

1. Fetch this branch and run the full suite on the combined build before sharing it privately with the owner. Keep the public site untouched until authorised. Check actual iPad Safari with the keyboard open on the [Lesson 3 amount](pictures/flk2-money-going-out-ask.jpg) and drag or tap on [Lesson 5](pictures/flk2-bills-and-vat-ask.jpg). Collect the owner's comments on both together. The timed surprises and the original player behaviour stay in place.
2. The shared site packager copies the local font directory. For a separate single-file lesson, the existing bundle tool inlines the CSS but leaves its font URL relative. Inline the font and licence there if exact typography matters. The standalone copies I prepared include both. The site falls back to Arial or the system sans if the font fails.
3. Continue Lesson 6 and review the question plan below with the learning and law checkers. Then implement practice, progress and notes together. No further design decision is required to start that work. The three samples are separate from production and have no access to the student's saved records. Keep the final course review scheduled after the chapter cases.

**Wording** · No label changes required. In future testing, try “Review cards” in place of “Deck” if new users hesitate there. Keep “Today” as the home link.

## Study tools

- [Practice](practice.html) uses the two existing Lesson 5 cases. It explains both the attempted and correct answers. A retry cannot improve the first-attempt score. In production, offer mixed or topic practice and a return to the exact clip after answering. Avoid a topic hint on mixed questions.
- [Progress](progress.html) uses sample data. The ticks and crosses show different first attempts, ordered oldest to newest. No readiness percentage. Store a stable question ID, version, topic, first choice, result and date. Keep repeat attempts available for revision, separate from this count. A question seen first as a delayed card must count only once across both places. Do not infer old results from minutes studied.
- [My notes](notes.html) demonstrates search, adding a temporary note, a preview and copying the full notebook. It forgets changes on leaving the page. Production needs durable saving, a recoverable export and a link back to the paused moment. Let the learner edit the question and answer before adding a card. A timestamp should refer to a clip and line where possible so a re-recording does not send the student to the wrong place.

## Exam questions from Lesson 6

Keep the proposed five per lesson as a writing target. Give each a different decision. In the script I found the delayed five-option comparison. I did not find a complete separate bank of five for Lesson 6. The following is a proposed mix, subject to the usual legal checks.

| Decision | Evidence the student sees | Error the explanation should address |
|---|---|---|
| Identify the supply | Instructions, report recipient and liability, with the invoice name hidden | Inferring VAT treatment from the heading alone. Use [HMRC VAT Notice 700, 25.1](https://www.gov.uk/guidance/vat-guide-notice-700#introduction-and-conditions-for-vat-disbursements) |
| Check funds | An authorised £600 payment, £450 held for that client and £9,000 for others | Using the pooled balance. The student's £150 gap is the central issue under [SRA rule 5.3](https://www.sra.org.uk/solicitors/standards-regulations/accounts-rules/) |
| Post the report | A £240 invoice to the firm and full input VAT recovery | Treating £240 as the net cost or charging £200 twice. [VATA 1994 ss 24 to 26](https://www.legislation.gov.uk/ukpga/1994/23/section/24) |
| Distinguish the payment from later reimbursement | An unpaid purchase by the firm versus an authorised payment already made for a client | Applying the wrong transfer test. [SRA guidance on costs](https://www.sra.org.uk/solicitors/guidance/taking-money-for-your-firms-costs/) |
| Compare total cost | Existing £680 and £720 case a week later | Assuming equal cost even when the expert charged no VAT. [HMRC on recharges](https://www.gov.uk/guidance/vat-costs-or-disbursements-passed-to-customers) |

**One edit before recording or publishing the last question.** It stands alone a week later. Give the first client direct receipt and use of a separate report, specify the exact separately itemised reimbursement and make clear the qualifying disbursement conditions are met. The comparative totals then test just the intended distinction. Make clear the comparison is the cost to private clients. Keep this delayed case out of earlier practice or reserve a fresh parallel question so recognition cannot masquerade as learning.

**Lessons 3 and 5.** Keep the distinction between money in the bank and money held for Ben. In the owner's first watch, notice whether the £9,000 and £2,500 are distinguishable before the voice helps. In Lesson 5, see whether the student can place the £240 without relying on the position of the right button. The two current five-choice cards both concern reductions. When filling the remaining three slots, use issuing a bill, settling it and a shortfall instead of three more credit notes.

## Verification on the design branch

The seven content checks passed for home, intro and lessons 1 to 5. Browser tests used Playwright with the installed Chromium over localhost because the cloud browser blocked direct file URLs. The runner used a local launch and URL adapter outside the repository. No tests were edited. The full site still needs Claude's combined release run.

Checked 320, 390, 640, 820, 1024 and 1180 pixel layouts for home, intro, lesson 3 and lesson 5, including enlarged question text. Fixed clipped stage names and a 41 pixel amount input. Checked light and dark text colours in representative states. The visible feedback includes words or symbols. The small-screen checks used Chromium emulation. Actual Safari, VoiceOver and human listening are still outstanding.

The sample tools passed navigation, answer, retry, search and add-note checks. Verify clipboard permissions in the eventual host and keep the manual fallback. First-attempt counters are local to the demonstration. The progress graph is independent sample data.

| Browser run | Node tests passed, including parent tests |
|---|---:|
| Home | 15 |
| Lesson 1, question, surprise and closing selection | 10 |
| Introduction | 11 |
| Lesson 3 | 25 |
| Lesson 5 | 24 |

The suites ran during design work. The final small CSS changes to tap targets, stage wrapping and card highlights were checked separately with layout and contrast checks. Both single-lesson downloads played audio in Chromium. Sampled starting levels peaked at 0.61 and 0.81 respectively. This confirms signal, not pronunciation.

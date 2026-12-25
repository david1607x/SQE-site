# Money Coming In | Lesson 2 review

**Keep the lesson. Fix saved progress and amount marking before asking students to rely on it.** The split payment animation is particularly effective. The learner sees exactly where both parts go.

Reviewed the [built lesson](../../../prototype/flk2-money-coming-in.html), [script](../../claude/lesson-2-money-coming-in-script.html) and [source notes](../../../prototype/money-in-citations.md) at `02d89bf`. Draft. The live SRA check and independent solicitor review remain outstanding.

## Two reproducible faults

### 1. Restoring captions can erase the saved place

**Confirmed in Chromium.** Turn captions on, play from the start, pause five seconds in and leave the tab open. Open the same URL in another tab in the same browser. It displays 0:05, but the saved time has fallen from 5.61 seconds to zero. A third tab starts at 0:00 without the resume prompt. Repeating with captions off preserved 5.67 seconds in all three tabs.

**Fix** In `unstash` around lines 1183 to 1190, restoring captions calls `setFull`, which saves before the position and task have been restored. Restoring muted narration also saves. Suppress writes until restoration is complete. Test a second opening before touching Play, including midway through a question. An ordinary refresh alone missed this because the departing page saved its position again.

### 2. A misplaced comma earns full marks

**Confirmed at 390 and 820 pixels wide.** At 2.10, type `6,50` into the £1,000 question and submit. The player silently converts it to £650, praises the answer and moves on. See [the entry](lesson-2-entry.png) and [the result](lesson-2-result.png). A student using a decimal comma may have meant £6.50.

**Fix** In `amount` around line 1357, validate the original entry before stripping separators. Accept £650, 650.00 and correctly grouped amounts such as 1,800. For 6,50 or 6£50 ask “Please check the amount. Use a full stop for pence, for example £12.50.” Leave the entry editable and exclude formatting errors from the revision record.

## Teaching changes

### 3. Put the missing condition on the revision card

**Certain omission in 3.7, 5.5 and the card beginning “Which law firms”.** The source note for 3.7 records a further condition under [SRA Accounts Rule 2.2(b)][rules]. The student hears about the type of money and advance information, but the card invites them to decide from the type of money alone.

**Suggested wording for verification** “Does the firm need a client account for any other reason? If so, this exception won’t help. Otherwise check what money it receives and what it told the client before taking it.” Keep the conditions together on the card, including where and how the money will be held. Check rule 2.2 in full before recording.

### 4. Make the last £300 earn its place

**Likely guessing shortcut, 4.6.** Once the student puts £500 in business, subtraction alone gets them £1,800 in client. They can finish without understanding the court fee. The standalone card explicitly says there is no bill. Give the same fact about the court fee in the question.

**Try one change** “The firm has already paid the £300 court fee from its own money. The client is reimbursing it. What changes?” On those assumptions, move the £300 strip across. The business side becomes £800 and the client side £1,500. Keep £2,300 visible throughout. Check [rules 2.1(d), 4.1 and 4.2][rules] and [Lesson 1, line 4.10](../../../prototype/citations.md).

### 5. Respond to the reversed split

**Confirmed, 4.6 step 2.** I entered £1,800 as the business share twice. Both times the generic hint told me to look for the bill. Help appeared on the second retry, which is good. The number itself suggests the learner has already done the arithmetic.

**Try** “£1,800 is the amount the firm is still looking after. Which part settles the bill?” Highlight the account heading, then let them try again. Do the reverse for £500 in step 3. See [rules 2.1(d) and 4.2][rules].

### 6. Keep the timing fact on the cash card

**Certain difference, 1.7 alternate and its extra card.** The written exercise names Tuesday morning. The standalone card says only “late in the day” and prescribes the next morning. It risks teaching a fixed deadline, contrary to 1.5.

**Try** “The bank is closed. Tuesday morning is the earliest the firm can pay in this client cash. Can it wait until Friday?” Answer “No. Secure it overnight and pay it in on Tuesday morning, as soon as reasonably possible here.” Check [rule 2.3][rules].

## What works and should stay

- At the first pause I could mute the narration and still identify the cheque, the day, Theo’s proposal and the decision on a 390-pixel phone layout.
- Keep the dinner and train ticket analogy. It explains the two purposes before the learner has to split Omar’s payment.
- Keep the written feedback beside the two accounts and the option to revisit the explanation. At 1024 by 768 I could see both accounts and the help buttons together.

## Test limits

I ran selected scenes in Chromium with touch emulation, including a 320-pixel layout. I used the lesson’s jump controls to reach later questions and accelerated some feedback. This was a targeted review, not a full real-time playthrough or a physical iPad test.

In roughly 12-second opening samples, the largest measured picture and narration gaps were 91 ms at normal speed and 163 ms at double speed while other checks were running. Two further double-speed samples peaked at 90 and 81 ms. Monitor under load before changing the timing. These measurements cover the opening only.

The cloud network denied access to the [SRA website][rules]. Legal suggestions use the course source notes and need independent verification. No recording or lesson files were changed.

[rules]: https://www.sra.org.uk/solicitors/standards-regulations/accounts-rules/

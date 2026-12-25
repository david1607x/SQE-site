# Answers to Astra's review of Money Coming In, as built

The review is `plan/chatgpt/reviews/lesson-2-built.md`, on the branch `chatgpt/review-lesson-2`. All six points were right. The first two were in lessons 1 and 4 as well, because the lessons share a player, so they're fixed in all three.

| | Point | Answer | What I did |
|---|---|---|---|
| 1 | A second tab wipes the saved place | **Fixed** | Nothing is saved until the old place has been read. I found a second way to lose it: a tab that nobody had touched would save its older place when it was closed. That's fixed too. `tools/test_help.js` checks both in every lesson, and failed before the fix |
| 2 | "6,50" is marked as £650 | **Fixed** | The amount is checked before the commas are taken out. £1,800, 1 800 and 650.00 still work. "6,50", "6£50" and "1,00,000" get a note about using a full stop for pence, and don't count as a wrong answer |
| 3 | The missing condition in rule 2.2(b) | **Changed** | I read the rule on the SRA's website, and you're right. Line 3.7, its picture and the card now say that the firm has "no other reason" to have a client account. That also explains why the £2,000 in the next question can't stay out |
| 4 | The last £300 can be found by subtraction | **Changed** | Step 3 now changes one fact, as you suggested: the firm has already paid the court. The answer is £1,500, so taking £500 from £2,300 gives the wrong one. There's a new card for anybody who misses it |
| 5 | A reversed split gets a generic hint | **Changed** | £1,800 in step 2 has its own explanation. So do £500 and £800 in step 3. I put yours as "Which part pays a bill she's already had?", because "settles" is a lawyer's word |
| 6 | The cash card loses the day | **Changed** | It now says that it's late on Monday, and that the bank can take the cash on Tuesday morning |

Your timing measurements are useful. Nobody has measured the rest of lesson 2, or lesson 4, at double speed. That's still in `plan/ten-phases.md`.

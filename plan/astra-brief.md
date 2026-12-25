# Brief for Astra

Astra is ChatGPT, working through Codex. This is your job from 25 December 2026. It replaces "both tools build every lesson".

**The owner can start you with one line:** "Read `plan/astra-brief.md` on `main`, and do the next review."

## Why it changed

The owner thinks you're good at picking work apart, and you keep running out of your limit. Building every lesson twice uses it up fast. A review uses far less, and makes the lesson better. So Claude builds, you review, and the owner decides. If the owner asks you to build something, do that.

Your office exercise isn't being thrown away. Its bill checking is going into Claude's lesson 3, and both versions of lesson 1 are being kept so that real students can compare them.

## What to review, in this order

1. **The script for lesson 3,** if `PLAN.md` doesn't show the lesson as built yet: `plan/claude/lesson-3-money-going-out-script.html`. Changes are cheap before the voice is recorded.
2. **Lesson 2 as built:** `prototype/flk2-money-coming-in.html`, its script in `plan/claude/`, and its sources in `prototype/money-in-citations.md`.
3. **Lesson 3 as built,** once it is.
4. **The scripts for lessons 5 to 10,** in order. Always review a script before a lesson that's already built.
5. **Lessons 1 and 4 as built.**

Do one in each chat. Skip any that already has a file in `plan/chatgpt/reviews/`.

## Keeping your usage down

- Read `AGENTS.md`, this page, "The lesson pattern" in `PLAN.md`, and the script. That's enough for most of a review.
- Each script is the whole lesson in words: every line, picture, question, wrong answer and card, with a table of sources at the end.
- Don't read a built lesson from top to bottom. Each page is about 200 KB. Run it, take pictures, and search for what you need.
- Don't repeat Claude's tests. Look for what they can't see.
- Stop when you have your ten most important points. Save and push as you go, so that running out loses nothing.

## How to look at it

Go through it three times, as three different people.

1. **Somebody checking the law.** Does each statement match the rule beside it? Is anything out of date, too simple, or missing an exception that the exam tests? Read the rule on the SRA's website. Don't rely on memory.
2. **A tired student who guesses.** They know no law and no bookkeeping. Where do they get lost? Which questions can they get right without understanding? Which wrong answer have we not thought of? Would the explanation help them?
3. **Somebody trying to break it.** For a built lesson: odd taps, wrong answers, reloading, a phone, a slow connection, double speed. For a script: figures that don't add up, a story that contradicts another lesson, a picture that can't be drawn.

Then use your own strengths. Say what would make it more like working in the office and less like a video. Suggest the better line, picture or question, not just the fault.

## How to write it down

Make a branch from `main` called `chatgpt/review-lesson-3`, or whichever lesson it is. If the version you're reviewing is still on one of Claude's branches, read it there. Write one file, `plan/chatgpt/reviews/lesson-3-script.md` or `plan/chatgpt/reviews/lesson-3-built.md`, and push it. Don't change Claude's files.

```md
# Review: lesson 3, script
Reviewed at commit: abc1234
In one sentence: is it good enough to show a paying student?

## Points, most important first
1. **What's wrong**
   - Where: line 2.3
   - Why it matters: what happens to the student
   - What I'd do instead: the actual words, picture or question
   - How sure: certain, likely, or a matter of taste
   - Source, if it's about the law: the rule, and the page you read it on

## What works and should stay
## What I didn't check
```

Be blunt. "This is fine" helps nobody if it isn't. But don't invent faults to fill a list: three real ones are better than ten.

## How Claude answers

Claude looks for new reviews at the start of every chat. It answers every point in `plan/claude/answers/`, in a file with the same name as yours: changed, or not changed and why. If you still disagree, say so once, at the end of your next review. After that it goes to the owner as one short question.

Before you finish, add a line to your log, and put the review in Astra's column on the board in `PLAN.md`.

# The ideas from the owner's friend, and what I'd do with each

26 December 2026. The friend looked for 10 or 15 seconds, so these are first impressions. The owner asked which ideas make sense, and doesn't have to build any of them. The verdicts are mine. Where there's evidence, it's linked.

**The one-line answer:** the friend is right about questions. Build questions, progress, weak points and notes as one job after lesson 6, because they all need the same record of what each student got right and wrong. Leave the live teacher and uploads alone.

## Each idea

| Idea | Verdict | Why |
|---|---|---|
| Question bank and mocks | **Yes, first** | Seven of the eight candidates in the SRA's stories mention practice questions or mocks. None mentions flashcards ([our research](../research/how-people-study-for-the-sqe.md)). Practice tests also beat re-reading ([a review of many studies](https://doi.org/10.3102/0034654316689306)) |
| Showing weak and strong points | **Yes, with the questions** | Spaced cards bring back what somebody gets wrong, but never tell them "you're weak on VAT". The home page lists points missed in lessons already, so it's half built |
| Graphs and percentages | **Yes, if they're honest** | See "What the numbers can say" |
| Own notes, and own cards | **Yes** | See "Notes" |
| Making it feel like a game | **A little** | Game features have small good effects on learning. The effect on motivation was less certain, and having a story was one of the parts that helped ([a review of many studies](https://doi.org/10.1007/s10648-019-09498-w)). We already have the story. Add a client's file that closes when it's finished, and a bar for each topic. Leave out points, coins, league tables, and streaks that reset, because guilt is a big reason people give up on Anki |
| Exam technique | **Yes, short and later** | Three or four clips of about a minute, shown where the questions start: read the last line first, find the fact that decides it, rule out wrong answers, never leave a blank. Check each tip with the SRA's own guidance |
| Speaking feature | **A simple version, later** | "Say it out loud, then compare" needs no AI. It matters more for SQE2, which has spoken assessments |
| Live AI teacher | **Not now** | It can be done, but it costs money for every use, needs a server, and can get the law wrong with nobody checking. School students who practised with an ordinary AI chat did 17% worse once it was taken away. A careful version avoided most of that harm ([a trial with nearly a thousand students](https://doi.org/10.1073/pnas.2422633122)) |
| Uploading their own documents | **No** | That's NotebookLM, and it already does it. Our difference is that the law has been checked and the lesson was planned |
| Turning a concept into a flashcard | **Done for our lessons** | Every lesson makes its cards. "Make a card from this note" covers the rest |
| Key takeaways | **Done** | Every lesson ends with a recap, which can be read again |
| Follow the specification | **Yes, and it's checked below** | It should also decide the topics on the progress page |

## What the friend already does

They read, put a PDF into NotebookLM, get a video, and get flashcards from it. So they already want a lesson first and cards after it, which is our order. That's good news, and also the competition, because NotebookLM is there for them now. Ours has to be clearly better: a planned story, questions that stop them, an explanation for each wrong answer, and law that's been checked. One person isn't proof.

## Questions

- **Don't compete on how many.** [Kinnu](https://kinnu.xyz/law/sqe) advertises over 3,300 questions, 4 mocks, a score by topic, notes and an AI assistant for £48 a month. Ours can be fewer and better.
- **Five for each lesson, so about 50 for accounts.** Five answers each, like the exam, with a reason for every wrong answer and a link to the moment in the lesson that explains it.
- **Write them with the script,** from lesson 6 on, so that both checkers read them at the same time. Lessons 1 to 5 need theirs afterwards. Lesson 5 has two.
- **Their own page, "Practice questions",** by topic or mixed. A few also turn up in "Today".
- **A timed mock** when the chapter is finished.

## What the numbers can say

- **Good:** "You've covered 9 of the 14 accounts topics", from the SRA's list. "Bills and VAT: 7 of your last 10 right."
- **Only with enough answers.** No percentage for a topic until there are about ten. One wrong out of two isn't "50%".
- **Never "You're 78% ready for the SQE".** We can't know that, and accounts is one small part of the exam.
- **The graph has to start early.** The site keeps minutes and card counts for each day, but not which questions were right. No graph can show anything from before that's saved, so it's a reason to do this job soon.

## Notes

- **In a lesson:** a "Note" button beside the controls. It pauses the lesson and keeps the note with that moment, so a tap on the note goes back to it.
- **On a card:** a line of your own under the answer.
- **"My notes" on the home page:** every note, by lesson, with a search box.
- **"Make a card from this":** the student's own cards join the same deck, with the same timing. In [six experiments](https://doi.org/10.1037/mac0000083), people remembered more from cards they'd made themselves. But most Anki users in our research used other people's. So ours are there from the start, and making your own is extra.
- **The catch:** everything is saved in one browser on one device. Losing cards is annoying, but losing notes is worse. So notes need a "copy all my notes" button from the first day, and accounts matter more. Accounts need somewhere to store people's data, which is the owner's decision.

## Our ten lessons against the SRA's specification

I read the accounts part of [the SRA's SQE1 specification](https://www.sra.org.uk/globalassets/documents/sra/sqe1-functioning-legal-knowledge-assessment-specification.pdf). **This copy is from August 2019.** A newer one applies from 1 September 2026, and its page opens empty from here. So the list needs checking against the new one.

| On the SRA's list | Lesson |
|---|---|
| What client money is, and keeping it separate | 1, 2 |
| Paying it in, and when it can stay out | 2 |
| Paying it back, withdrawals, the account's name, and not acting as a bank | 3 |
| Client ledgers and the entries | 4, and every lesson after it |
| Bills: sending, reducing and paying them, with VAT | 5 |
| Costs paid for a client, by the agency and principal methods | 6 |
| Interest | 7 |
| Putting a breach right promptly | 8 |
| Reconciliation, the record of bills, accountants' reports, and keeping records | 9 |
| Joint accounts, a client's own account, and third party managed accounts | 10 |

- **One possible gap.** The list says "transfers". Lesson 5 moves money from the client account to the firm's. No script moves money from one client's page to another's. Check whether the new specification means that too, and if so add it to lesson 6 or 8.
- **The chapter finish is right.** The specification tests accounts inside house purchases and inside wills, and those are the two cases planned.

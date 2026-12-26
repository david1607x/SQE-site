# The notes library

What the owner asked for on 26 December 2026, and how I'd build it. Nothing here is built yet.

## What they want

- A library of notes, laid out like RemNote or Notion. A folder for Solicitors Accounts has a page for each lesson.
- A lesson's page shows all of its flashcards as notes, and they can be edited there.
- Typing `question -> answer` turns a line into a flashcard. There are also signs for backward, two-way and list cards.
- Students add their own cards to a lesson's page. So the flashcards live in their folders.
- Perhaps the same page opens beside the video.
- They asked whether people should also have their own folders, free notes, and cards that belong to no lesson. I said yes, after the lesson pages, and that the store should be built for it from the start.

## The signs

| Typed | What it makes |
|---|---|
| `question -> answer` | A card asked forwards |
| `question <- answer` | The same, asked backwards: the answer shows, and they say the question |
| `term <-> meaning` | Two cards, one each way. Each has its own timing |
| `question ->` with `-` lines under it | A list, remembered in any order and shown all at once |
| `question ->` with `1.` lines under it | Steps, shown one at a time |
| `The [bill] comes first` | A missing word |
| Anything else | A plain note |

There's a row of buttons for the same things, because `->` is slow to type on a phone. A line that has become a card gets a small mark that shows which kind it is.

## How it fits what's there

- The deck already has forward cards, lists, steps and missing words. Backward and two-way cards are new, and only for the student's own cards, because our questions don't make sense backwards.
- Each note, card and folder gets an id that never changes, so editing a line keeps its timing.
- A lesson's own cards stay in `prototype/cards/`. The page only keeps what the student changed. "Restore original wording" still works.
- A card whose figures change shows its first figures in the notes. Once the student rewords it, it stays as they wrote it.
- A lesson's page fills in when the lesson is finished, like the deck does now. Notes can be written there before that.
- Their own cards join the same daily flashcards. A cards-only folder works the same way as a lesson's.
- Deleting asks first, or can be undone.

## In this order

1. The store, the folder page and the lesson pages, with editing.
2. The signs and the buttons, and their own cards in the daily flashcards.
3. Notes beside the video, or under it on a phone. A note remembers its moment in the lesson.
4. Their own folders and free notes.
5. "Save a copy" and "Load a copy", from step 1 on if possible.

## The catch

Everything is saved in one browser on one device. A note written on a phone won't be on the iPad, and clearing the browser deletes it. Safari also deletes what a site has saved after seven days of using Safari without opening that site ([Apple's WebKit team](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)). A site added to the home screen is treated separately. So this already affects flashcard progress, not just notes. "Save a copy" covers the start. Notes that people rely on need accounts, which need somewhere to keep people's data. That's the owner's decision, and `AGENTS.md` rules out hosted storage for now.

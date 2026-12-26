# Design brief for Astra

**This brief was for Astra, and its design is set aside.** The owner found it too tame, and asked Claude to do the look with them instead, on 26 December 2026. What they've said since:

- It shouldn't look like a library's or the government's website, or like an AI made it. It also shouldn't look childlike. Few colours, and the cartoons bring the rest.
- Say very little. No descriptions, no advice nobody asked for, and nothing that needs a lesson to make sense, such as a character's name.
- Anything that can be tapped looks like it, and each lesson is on the home page once.
- Flashcard buttons show when the card comes back.
- The buttons say how the student found the card: Forgot, Hard, OK or Easy.
- Nobody's mouth moves unless we can hear them, and nothing covers a face.
- The flashcards matter as much as the videos, so they come first and are just as big.
- A picture shows what the lesson is about, not just who's in it.
- There's a button for dark mode.

**What's built:** the owner chose the panels from `plan/claude/looks/options.html`. One blue in several shades, white or near-black pages, square corners, no shadows, and heavy narrow headings. Everything is in `prototype/shared/site.css`, and the panels' pictures are in `prototype/shared/topics.js`.

The rest of this page is the original brief. The parts about what must stay still hold.

**The owner starts you with one line:** "Read `plan/design-brief.md` on `main`, and do the design."

They'll be asleep while you work. Don't stop to ask which direction they prefer. Pick the one you believe in, build it, and show them. They don't mind if you reach your limit, so work in the order below and push after every step.

## What the site is

A revision site for the SQE, the exam people take to become solicitors in England and Wales. The students are adults, and many work full time. Somebody opens it on an iPad or a phone, tired, with ten minutes. They do a few flashcards, or watch a cartoon lesson that stops to ask them things. It has to feel worth trusting with an exam, and not like homework.

## What's wrong with it now

There are nine pictures in `plan/design/now/`. Numbers 2, 5, 7 and 8 tell you most of it. (In 5 and 6 the speed menu is empty only because the lesson was sped up for the picture.)

- Every section is the same white box, with round corners and a soft shadow, on pale blue-grey. The most important thing on a page looks like the least important.
- Every button is a pill, and there are a lot of them. The lesson page has seven under the picture, and they spill onto a second row.
- One friendly rounded font does every job.
- Too much of the text is small and grey.
- Nothing about it belongs to law, money or this story. Swap the words, and it could be a budgeting app.
- The home page is one long stack of boxes, and it gets longer with every lesson.
- The cartoon is warm: wood, brass, bookshelves. The page around it is cold, so they look like two different products.
- `site.css` is an old style sheet with newer ones on top. Start it again if that's easier.

That's Claude's list, and Claude's taste is the thing being replaced. Disagree with any of it.

## What we want

- **One clear idea that belongs to this subject,** carried through type, colour, spacing and shape. Somebody should be able to recognise the site from a screenshot with the name covered.
- **A page that knows what matters.** On the home page, that's what to do today. In a lesson, it's the picture and the question.
- **Calm, and quick to read.** The owner doesn't want anything tacky, and no decoration that has no job.
- **Avoid the usual signs of an AI design:** a row of matching rounded cards, purple or blue gradients, glass effects, emoji as icons, a small label in capitals over every heading, pills for everything. Avoid the newer set as well: a cream page, a fancy serif heading and a terracotta button.

## What you can change

Work on a branch from `main` called `chatgpt/site-design`. On that branch, these are yours, even though they're in Claude's folder. Claude won't touch them until your design is in.

| File | What's in it |
|---|---|
| `prototype/shared/site.css` | Nearly all of the look. Start here |
| `prototype/index.html` | The home page |
| `prototype/shared/page.js` | The page around every lesson, and the flashcard |
| `prototype/shared/home.js`, `deck.js`, `after.js`, `player.js` | Only the bits of HTML inside them, and only if the style sheet can't do it |
| `prototype/intro.html` | The page around the introduction film. It has its own styles. Do it last |

Five lessons share these files, so one change reaches all of them.

## What has to stay

- **The cartoons, the voices and the captions.** Leave `draw.js`, the `flk2-*.html` files, `cards/` and `audio/` alone. The cartoons are drawn with the font Outfit, so leave the `<link id="font">` line in each page, even if the site itself uses another font.
- **Every `id` and every class name.** The scripts and more than 150 tests use them. Add as many as you like, but don't rename or remove any.
- **The words.** If a label doesn't fit your design, list the change you want in your notes. Some of the wording took a few rounds with the owner.
- **How a lesson works:**
  - On a wide screen the question sits beside the picture. On a tall one it goes underneath. Both can be seen at once.
  - Nothing covers the picture or the captions.
  - Nothing shows where the next question is, because they're meant to be a surprise.
  - There's no "Next" button, and nobody can skip ahead the first time.
- **Amber means the client's money and teal means the firm's.** The cartoons teach that, so don't use either colour for anything else.
- **Right and wrong are never shown by colour alone.**
- **Everybody can use it.** Text at 4.5 to 1 contrast or better, things to tap at least 44 pixels high, a clear outline for keyboard users, text that still fits when it's enlarged, and no movement for people who've turned it off. Light and dark both work.
- **The draft label stays on every page.** It can be quiet.
- **Plain files, with nothing to build.** No frameworks, icon libraries or stock pictures. If you choose a font, it needs a licence that lets us share it. Put the font files and the licence in `prototype/shared/fonts/`, because a font from another website might not load on the shared page.
- **No em-dashes anywhere,** including comments and commit messages. British spelling.

## The order to work in

Push after each step, so that whatever you've finished is safe.

1. **The direction.** Half a page in `plan/chatgpt/design/direction.md`: the idea, the fonts, the colours, the shapes, and what you turned down. Don't spend long on it.
2. **The home page,** on an iPad on its side, an iPad upright, and a phone. If you only finish one page, make it this one.
3. **The lesson page:** before it starts, playing, asking a question, and after a wrong answer. Tidy the controls under the picture.
4. **The flashcard and the deck:** the question, the answer, the four buttons, a list card, and a question with five answers.
5. **The page after a session,** then dark mode, then the introduction.
6. **If there's room, sketch what's coming.** Three plain pages in `plan/chatgpt/design/`: practice questions, progress by topic with weak points, and "My notes". `plan/claude/friends-ideas.md` says what they're for and which numbers are honest. They don't need to work. Claude will build them to match.

After steps 2, 3 and 4, put before and after pictures in `plan/chatgpt/design/`. The owner will look at those first.

## Trying it

Open `prototype/index.html` in a browser. There's nothing to install. To see the home page as somebody who's been using it, finish a lesson first, or copy `finished` and `deck` from the top of `tools/test_home.js`.

```sh
PAGE=home python3 -B tools/check.py
node --test tools/test_home.js
ONLY='^(question|surprise|closing)' node --test tools/test_lesson.js
```

If those won't run in your workspace, don't spend your limit on it. Say so, and Claude will run everything. **Don't change a test to make it pass.** If a test is only checking the old look, say which one, and Claude will look at it.

## When you finish, or run out

Write `plan/chatgpt/design/notes.md`: what's done, what isn't, wording you'd change, and anything Claude should know. Add a line to your log.

Then Claude runs every test on every lesson, fixes what broke without changing your design, and gives the owner a link to try on their iPad. It goes into `main` when they say so. After that, new pages follow your style, and if Claude wants to change the look, it asks you or the owner.

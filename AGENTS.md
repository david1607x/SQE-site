# Working in this repository

Standing rules for everybody who works here. Astra (ChatGPT) reads this file by itself, and Claude reads it through `CLAUDE.md`. Change a rule here, not in a copy.

## Who does what

**Claude builds the lessons. Astra reviews them. The owner decides.** Astra is ChatGPT, working through Codex. This has been the way since 25 December 2026. Before that, both tools built every lesson, and some older notes still say so.

For every lesson:

1. **Claude writes the script, builds the lesson and tests it,** following the lesson pattern in `PLAN.md` and the order in `plan/ten-phases.md`.
2. **Astra reviews it,** as `plan/astra-brief.md` describes. A script is best reviewed before its voice is recorded. Each review is a file in `plan/chatgpt/reviews/`.
3. **Claude answers every point** in a file with the same name in `plan/claude/answers/`: changed, or not changed and why. Be fair: if Astra is right, say so and change it.
4. **If they still disagree,** it goes to the owner as one short question.

Nobody waits. Astra has a usage limit, so Claude carries on and picks up the reviews when they arrive.

**If the owner asks Astra to build something,** or asks for both versions of a lesson, Astra builds its own in its own folders. The two are then compared, and each borrows the other's best ideas.

- **To read each other's latest work,** run `git fetch`, then look at `main` and at the other's branches with `git branch -r`. You don't need permission.
- **Your own folders.** Claude's scripts, answers and log are in `plan/claude/`, and its lessons and tools are in `prototype/` and `tools/`. Astra's reviews, scripts and log are in `plan/chatgpt/`, and its lessons and tools are in `office/` and `review/`. `PLAN.md`, this file, and the pages directly inside `plan/` are shared.
- **Start from `main`,** on a branch named after you and the job: `claude/lesson-3` and `chatgpt/review-lesson-3`.
- **Never change the other tool's files,** branches or log. Copy ideas into your own.
- **Work goes into `main` when the owner says so.**
- **Before you finish,** update your column on the board, your log, and `plan/start-here.md` or `plan/ten-phases.md` if something in them has changed.

"Make lesson three" means step 1 for lesson 3, as `plan/start-here.md` describes. "Do the next review" means step 2. The owner doesn't need to explain the project again.

## Lessons

- Lessons are code-drawn cartoons on a 1280x720 canvas. Characters are our own flat-shaded designs with big heads, moving arms and blinking eyes, not stick figures. Pick each character to suit the scene.
- Faceless means no presenter or real person on screen. Cartoon characters with faces are fine.
- No real brands means no logos or brand art in the cartoons. Naming real organisations in text, such as course providers in a feedback dropdown, is fine.

## Legal content

- Every legal statement needs a citation to a named rule or case.
- Nothing is marked approved until a solicitor signs off. Until then, content stays labelled as draft.

## Security

- Never write or print any API key, in code, files, commits, logs or chat output.

## Writing style

- No em-dashes in any text: code, comments, captions, copy, commit messages or docs.

## Storage

- Keep all work as plain files in the repo. No external databases, hosted storage or build-only artefacts as the source of truth.

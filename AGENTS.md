# Working in this repository

Standing rules for everybody who works here. Astra (ChatGPT) reads this file by itself, and Claude reads it through `CLAUDE.md`. Change a rule here, not in a copy.

## Who does what

**Claude builds the lessons. Astra is the consultant. The owner decides.** Astra is ChatGPT, working through Codex. This has been the way since 25 December 2026. Some older notes say that both tools build every lesson, or that Astra reviews each one, and they're out of date.

**Whether a student learns from it comes first, and whether the law is right comes with it.** Everything else is there to help those two.

1. **Claude writes the script,** following the lesson pattern in `PLAN.md` and the order in `plan/ten-phases.md`.
2. **Claude's two checkers read the script before the voice is recorded.** They're in `.claude/agents/`: `learning-checker` asks whether a student would understand it and remember it, using `plan/learning-check.md`. `law-checker` opens each rule at its source. The owner has asked for these, so there's no need to ask again. Run each one once for each script, and once more on a lesson only if a lot has changed.
3. **Claude makes the changes, then builds and tests the lesson.**
4. **Astra is consulted twice,** as `plan/astra-brief.md` describes: once on all the scripts together, and once on the finished course. Its reviews go in `plan/chatgpt/reviews/`.
5. **Claude makes Astra's changes in one pass,** and answers every point in a file with the same name in `plan/claude/answers/`: changed, or not changed and why. Be fair: if Astra is right, say so and change it.
6. **If they still disagree,** it goes to the owner as one short question.

Nobody waits. Astra has a usage limit, so Claude carries on and picks up its reviews when they arrive.

**Astra is in charge of how the site looks,** apart from the cartoons. The owner decided this on 26 December 2026. `plan/design-brief.md` has the job and the files it covers. Astra changes those files on the branch `chatgpt/site-design`, even though they're in Claude's folder. Claude leaves them alone until the design is in `main`, and matches it from then on.

**If the owner asks Astra to build something else,** or asks for both versions of a lesson, Astra builds its own in its own folders. The two are then compared, and each borrows the other's best ideas.

- **To read each other's latest work,** run `git fetch`, then look at `main` and at the other's branches with `git branch -r`. You don't need permission.
- **Your own folders.** Claude's scripts, answers and log are in `plan/claude/`, and its lessons and tools are in `prototype/` and `tools/`. Astra's reviews, scripts and log are in `plan/chatgpt/`, and its lessons and tools are in `office/` and `review/`. `PLAN.md`, this file, and the pages directly inside `plan/` are shared.
- **Start from `main`,** on a branch named after you and the job: `claude/lesson-3` and `chatgpt/consultation-1`.
- **Never change the other tool's files,** branches or log. The one exception is the design work above. Copy ideas into your own.
- **Work goes into `main` when the owner says so.**
- **Before you finish,** update your column on the board, your log, and `plan/start-here.md` or `plan/ten-phases.md` if something in them has changed.

"Make lesson three" means steps 1 to 3 for lesson 3, as `plan/start-here.md` describes. "Do consultation 1" is for Astra, and means step 4. The owner doesn't need to explain the project again.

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

# Working in this repository

Standing rules for everybody who works here. ChatGPT reads this file by itself, and Claude reads it through `CLAUDE.md`. Change a rule here, not in a copy.

## Two tools, the same task

Claude and ChatGPT (Codex) are each given the same job, and the owner compares the results. When the owner asks for lesson 2, they're asking both. There are two versions of every lesson, from the script onwards, and neither is the main one. The two of you are meant to learn from each other, so that both versions keep getting better.

For every lesson:

1. **Write your own script.** Start from the lesson list in `plan/solicitors-accounts-lessons.html`, the lesson pattern in `PLAN.md` and the law. Push it as soon as it's done, so the other tool can read it.
2. **Judge the two scripts against each other.** Say in your log which one is better and why, point by point. Be fair: if theirs is better, say so.
3. **Take the good ideas.** Copying is allowed, and it's the point. Improve your script with whatever works better in theirs, and note what you took.
4. **Build your own full version** from your improved script.
5. **Do the same with the finished lessons:** compare them, say which is better and why, and improve yours. Then the owner decides.

If the other tool hasn't got that far, don't wait. Carry on, and compare when its work appears.

- **To read each other's latest work,** run `git fetch`, then look at `main` and at the other's branches with `git branch -r`. You don't need permission.
- **Your own folders.** Claude's scripts and log are in `plan/claude/`, and its lessons and tools are in `prototype/` and `tools/`. ChatGPT's scripts and log are in `plan/chatgpt/`, and its lessons and tools are in `office/` and `review/`. `PLAN.md`, `plan/start-here.md` and this file are shared.
- **Start from `main`,** on a branch named after you and the job: `claude/lesson-2` and `chatgpt/lesson-2`.
- **Copy ideas into your own work, but never change the other tool's files,** branches or log. If you find a fault, put it in your own log, where the other one will read it.
- **Both versions go into `main` when the owner says so.** The owner decides which is better, and what happens to the other one.
- **Before you finish,** update your column on the board, your log, and `plan/start-here.md` if something in it has changed.

"Make lesson two" means all of the above for lesson 2, as `plan/start-here.md` describes. The owner doesn't need to explain the project again.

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

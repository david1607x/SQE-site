# Working in this repository

Standing rules for everybody who works here. ChatGPT reads this file by itself, and Claude reads it through `CLAUDE.md`. Change a rule here, not in a copy.

## Two tools, side by side

Claude and ChatGPT (Codex) both work on this project for the same owner. Neither is in charge, and neither one's version is the main one. The `main` branch holds everything the owner has accepted from either.

- **Start from `main`.** Fetch first, then read `plan/start-here.md` and the board in `PLAN.md`.
- **One branch for each piece of work,** named after the tool and the job: `claude/lesson-2`, `chatgpt/lesson-3`. Push it as soon as you start. That's how the other one knows it's taken.
- **Look before you start.** `git branch -r` shows what the other tool is doing. If it's already working on that lesson, pick another, unless the owner has asked for two versions to compare.
- **Read each other's work** before you start and before you finish, on `main` and on the other's branches. Take what's better, and say so in your log.
- **Only write to your own branches and your own log.** Never push to the other tool's branch, or rewrite its history. If you find a fault in its work, put it in your log. Fix it yourself only when the owner asks, or when it's on `main` and nobody is working on it.
- **Merge into `main` only when the owner says so.** Don't delete or replace the other tool's version of anything without asking.
- **Before you finish,** update your row on the board, your log in `plan/log/`, and `plan/start-here.md` if something in it has changed.

"Make lesson two" means build it from its script in `plan/`, as `plan/start-here.md` describes. The owner doesn't need to explain the project again.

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

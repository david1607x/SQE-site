# Working in this repository

Standing rules for everybody who works here. ChatGPT reads this file by itself, and Claude reads it through `CLAUDE.md`. Change a rule here, not in a copy.

## Two tools, the same task

Claude and ChatGPT (Codex) are each given the same job, and the owner compares the results to see which one does it better. When the owner asks for lesson 2, they're asking both. So there are two versions of every lesson, and neither is the main one.

- **Always build your own full version,** even if the other tool has started or finished the same lesson. Never skip a job because the other one has done it, and never build half of one.
- **Finish your first version before you look at the other tool's version of that lesson.** Otherwise the owner is comparing two copies of one idea. Both start from the same script in `plan/`. Keep its facts, its sums and its law, and teach them in the way you think works best.
- **Then read theirs, and make yours better.** Take what works, and say in your log what you took. The owner wants you to see each other's work and learn from it.
- **Keep to your own folder.** Claude's lessons, recordings and tools are in `prototype/` and `tools/`. ChatGPT's are in `office/` and `review/`. `plan/`, `PLAN.md` and this file are shared.
- **Start from `main`,** on a branch named after you and the job: `claude/lesson-2` and `chatgpt/lesson-2`. Fetch first, then read `plan/start-here.md` and `PLAN.md`.
- **Only write to your own branches, your own folder and your own log.** Never change, delete or push over the other tool's work. If you find a fault in it, put it in your log.
- **Both versions go into `main`, side by side, when the owner says so.** The owner decides which is better, and what happens to the other one.
- **Before you finish,** update your column on the board, your log in `plan/log/`, and `plan/start-here.md` if something in it has changed. Be honest in your log about what isn't working.

"Make lesson two" means build your own version of it from its script in `plan/`, as `plan/start-here.md` describes. The owner doesn't need to explain the project again.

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

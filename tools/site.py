#!/usr/bin/env python3
"""Make a copy of the whole site in a folder, for sharing as one private page.

Usage: python3 tools/site.py FOLDER [--sample]
--sample is for a private copy that somebody only wants to look at: tools/sample.js marks a few lessons as watched, so there are flashcards to see. Never use it for the real site.
The lessons, the home page and the introduction, exactly as they are in prototype/. The recordings are packed into one
file for each clip, and a few for the answers, because sharing hundreds of small files is slow. The first clip loads before the page does, so the
first press of play has its sound ready. The others load while the student watches. Don't edit the copy.
"""
import base64
import html
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys

sys.dont_write_bytecode = True
from which import AUDIO, FILES, ROOT

ABOUT = ("Draft revision site for solicitor exams. A home page shows today's flashcards, by how many minutes they take, and the next lesson. "
         "Lessons are narrated cartoons of about ten minutes that stop to ask questions. The flashcards then come back at growing gaps (spaced repetition).")


def pack(name, page, out):
    """Put a lesson's recordings in one file for each clip, and make its page load them."""
    groups = {}
    for f in sorted((AUDIO.parent / name).glob("*.mp3")):
        clip = re.match(r"c(\d+)-|recap-(\d+)", f.stem)
        # What Alice says about the answers goes in packs of twenty lines.
        groups.setdefault(clip[1] or f"answers-{int(clip[2]) // 20 + 1}" if clip else "1", {})[f.stem] = "data:audio/mpeg;base64," + base64.b64encode(f.read_bytes()).decode()
    tags = ""
    for key, sounds in sorted(groups.items()):
        file = out / "audio" / f"{name}-{key}.js"
        file.write_text(f"window.LESSON_AUDIO=Object.assign(window.LESSON_AUDIO||{{}},{json.dumps(sounds)});\n")
        tags += f'<script src="audio/{file.name}"{"" if key == "1" else " async"}></script>\n'
    assert page.count("<body>") == 1 or name == "intro"
    return page.replace("<body>\n", "<body>\n" + tags, 1) if "<body>\n" in page else page.replace("<script>", tags + "<script>", 1)


def main():
    args = [a for a in sys.argv[1:] if a != "--sample"]
    if len(args) != 1:
        sys.exit(__doc__)
    out, sample = pathlib.Path(args[0]), "--sample" in sys.argv
    if out.exists() and any(out.iterdir()):
        sys.exit(f"{out} isn't empty. Choose a new folder.")
    for name in FILES:
        if name != "intro":
            run = subprocess.run([sys.executable, "-B", ROOT / "tools" / "check.py"], env={**os.environ, "PAGE": name}, capture_output=True, text=True)
            if run.returncode:
                sys.exit(f"{name}: {run.stdout}{run.stderr}")
    (out / "audio").mkdir(parents=True)
    for folder in ("shared", "cards"):
        shutil.copytree(ROOT / "prototype" / folder, out / folder)
    for name, (file, _) in FILES.items():
        page = (ROOT / "prototype" / file).read_text()
        if name == "home":
            page = page.replace("</title>", f'</title>\n<meta name="claude:search" content="{html.escape(ABOUT)}">', 1)
            if sample:
                shutil.copy(ROOT / "tools" / "sample.js", out / "shared" / "sample.js")
                page = page.replace("<body>\n", '<body>\n<script src="shared/sample.js"></script>\n', 1)
        else:
            page = pack(name, page, out)
        (out / file).write_text(page)
    files = sorted(f for f in out.rglob("*") if f.is_file())
    print(f"Wrote {len(files)} files, {sum(f.stat().st_size for f in files) / 1e6:.0f} MB")
    for f in files:
        print(f"{f.stat().st_size / 1e6:6.1f}  {f.relative_to(out)}")


if __name__ == "__main__":
    main()

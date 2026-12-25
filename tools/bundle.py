#!/usr/bin/env python3
"""Make a single-file copy of the lesson with the narration built in, for sharing.

Usage: python3 tools/bundle.py OUTPUT.html [--review]
With --review it makes the owner's review copy instead: nothing is locked, and a list
from plan/changes/ plays only what has changed. It stops if a changed line isn't on that list. The page and audio files in prototype/ stay the source; do not edit the copy.
"""
import base64
import html
import json
import pathlib
import sys

review = "--review" in sys.argv
if len(sys.argv) != 2 + review:
    sys.exit(__doc__)
sys.dont_write_bytecode = True
from check import require
require()
from which import AUDIO, NAME, PAGE, ROOT, SEARCH
audio = {
    f.stem: "data:audio/mpeg;base64," + base64.b64encode(f.read_bytes()).decode()
    for f in sorted(AUDIO.glob("*.mp3"))
}
page = PAGE.read_text()
assert page.count("<script>") == 1
page = page.replace("<script>", f"<script>window.LESSON_AUDIO={json.dumps(audio)};</script>\n<script>")
about = SEARCH[NAME]
if review:
    from changes import add_review
    page = add_review(page)
    about = "A private review copy of a draft lesson. It lists what has changed and plays only those parts."
page = page.replace("</title>", f'</title>\n<meta name="claude:search" content="{html.escape(about)}">', 1)
pathlib.Path(sys.argv[1]).write_text(page)
print(f"Wrote {sys.argv[1]} with {len(audio)} recordings")

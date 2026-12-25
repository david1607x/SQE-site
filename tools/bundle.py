#!/usr/bin/env python3
"""Make a single-file copy of the lesson with the narration built in, for sharing.

Usage: python3 tools/bundle.py OUTPUT.html
The page and audio files in prototype/ stay the source; do not edit the copy.
"""
import base64
import json
import pathlib
import sys

if len(sys.argv) != 2:
    sys.exit(__doc__)
sys.dont_write_bytecode = True
from check import require
require()
proto = pathlib.Path(__file__).resolve().parent.parent / "prototype"
audio = {
    f.stem: "data:audio/mpeg;base64," + base64.b64encode(f.read_bytes()).decode()
    for f in sorted((proto / "audio" / "lesson").glob("*.mp3"))
}
page = (proto / "flk2-client-account.html").read_text()
assert page.count("<script>") == 1
page = page.replace("<script>", f"<script>window.LESSON_AUDIO={json.dumps(audio)};</script>\n<script>")
pathlib.Path(sys.argv[1]).write_text(page)
print(f"Wrote {sys.argv[1]} with {len(audio)} recordings")

#!/usr/bin/env python3
"""Make a single-file copy of the lesson with the narration built in, for sharing.

Usage: python3 tools/bundle.py [--case] OUTPUT.html
Pass --case to open the transfer exercise first. The full lesson remains available.
The page and audio files in prototype/ stay the source; do not edit the copy.
"""
import argparse
import base64
import json
import pathlib
import sys

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--case", action="store_true", help="Open the ungraded transfer exercise first")
parser.add_argument("output", type=pathlib.Path)
args = parser.parse_args()
sys.dont_write_bytecode = True
from check import require
require()
from which import AUDIO, PAGE
audio = {
    f.stem: "data:audio/mpeg;base64," + base64.b64encode(f.read_bytes()).decode()
    for f in sorted(AUDIO.glob("*.mp3"))
}
page = PAGE.read_text()
assert page.count("<script>") == 1
page = page.replace("<script>", f"<script>window.LESSON_AUDIO={json.dumps(audio)};</script>\n<script>")
if args.case:
    assert '<html lang="en-GB">' in page
    page = page.replace('<html lang="en-GB">', '<html lang="en-GB" data-case>', 1)
args.output.write_text(page)
print(f"Wrote {args.output} with {len(audio)} recordings")

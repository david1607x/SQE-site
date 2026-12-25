"""Which page the tools work on: the lesson, or the introduction if PAGE=intro is set.

For example: PAGE=intro python3 tools/narrate.py
"""
import os
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAME = os.environ.get("PAGE", "lesson")
FILES = {"lesson": ("flk2-client-account.html", "citations.md"), "intro": ("intro.html", "intro-sources.md")}
PAGE, NOTES = (ROOT / "prototype" / f for f in FILES[NAME])
AUDIO = ROOT / "prototype" / "audio" / NAME

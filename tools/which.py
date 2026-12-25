"""Which page the tools work on. The first lesson, unless PAGE names another one.

For example: PAGE=ledger python3 tools/narrate.py
"""
import os
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAME = os.environ.get("PAGE", "lesson")
FILES = {"lesson": ("flk2-client-account.html", "citations.md"), "intro": ("intro.html", "intro-sources.md"),
         "ledger": ("flk2-ledger.html", "ledger-citations.md")}
PAGE, NOTES = (ROOT / "prototype" / f for f in FILES[NAME])
AUDIO = ROOT / "prototype" / "audio" / NAME
# The lessons share one player, so tools/check.py keeps the code they share the same.
LESSONS = [ROOT / "prototype" / FILES[n][0] for n in ("lesson", "ledger")]

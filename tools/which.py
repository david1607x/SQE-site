"""Which page the tools work on. The first lesson, unless PAGE names another one.

For example: PAGE=ledger python3 tools/narrate.py
"""
import os
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAME = os.environ.get("PAGE", "lesson")
FILES = {"home": ("index.html", "citations.md"), "lesson": ("flk2-client-account.html", "citations.md"), "intro": ("intro.html", "intro-sources.md"),
         "ledger": ("flk2-ledger.html", "ledger-citations.md"),
         "money-in": ("flk2-money-coming-in.html", "money-in-citations.md"),
         "money-out": ("flk2-money-going-out.html", "money-out-citations.md"),
         "bills": ("flk2-bills-and-vat.html", "bills-citations.md")}
PAGE, NOTES = (ROOT / "prototype" / f for f in FILES[NAME])
AUDIO = ROOT / "prototype" / "audio" / NAME


def parts(page=PAGE):
    """The files a page loads from this folder: the shared player and deck, and its flashcards."""
    return [page.parent / src for src in re.findall(r'<script src="([^"]+)"', page.read_text())]


# What each shared copy says about itself, so its owner can find it again. tools/bundle.py adds it to the page.
SEARCH = {
    "lesson": "Draft animated lesson on when money counts as client money, for solicitor exam revision. Watch narrated cartoon clips, "
              "decide whether a trainee is about to make a mistake, then review the points as spaced repetition flashcards.",
    "money-in": "Draft animated lesson on paying client money in promptly, splitting mixed payments, and when it can stay out of the client account, for "
                "solicitor exam revision. Watch narrated cartoon clips, answer questions, then review the points as spaced repetition flashcards.",
    "money-out": "Draft animated lesson on when a law firm can pay client money out, what it does with money that's left over, and why it can't act as a "
                 "bank, for solicitor exam revision. Watch narrated cartoon clips, answer questions, then review the points as spaced repetition flashcards.",
    "ledger": "Draft animated lesson on how a law firm keeps track of each client's money, for solicitor exam revision. Watch narrated "
              "cartoon clips, drag payments into the columns of a client ledger, then review the points as spaced repetition flashcards.",
    "bills": "Draft animated lesson on what a law firm writes down when it sends a bill with VAT, when the money moves, and when something comes off the "
             "bill, for solicitor exam revision. Watch narrated cartoon clips, answer questions, then review the points as spaced repetition flashcards.",
    "intro": "A short narrated cartoon that introduces a revision site: how a lesson works, why we forget, and why flashcards come back at "
             "growing gaps (spaced repetition and the forgetting curve). The viewer presses play, and can skip any part or the whole film.",
}

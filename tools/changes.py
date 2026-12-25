"""Build the owner's review copy of a lesson. Used by tools/bundle.py --review.

plan/changes/NAME.json lists what has changed since the commit in "since", which is the version the owner last
watched. The old wording is read from that commit, and this stops if a spoken line has changed and isn't on the list.
"""
import json
import re
import subprocess
import sys

from which import NAME, PAGE, ROOT


def caps(page):
    """Every spoken line of every clip, as {"1-1": words}."""
    table = page[page.index("CAPS=["):page.index("RECAP=[")] if "RECAP=[" in page else page[page.index("CAPS=["):]
    found, clip, n = {}, 0, 0
    for row in re.finditer(r'(\[)?\[0,0,"((?:[^"\\\\]|\\\\.)*)"', table):
        if row[1]:
            clip, n = clip + 1, 0
        n += 1
        found[f"{clip}-{n}"] = json.loads(f'"{row[2]}"')
    return found


def add_review(page):
    todo = json.loads((ROOT / "plan" / "changes" / f"{NAME}.json").read_text())
    git = subprocess.run(["git", "show", f"{todo['since']}:{PAGE.relative_to(ROOT)}"], cwd=ROOT, capture_output=True, text=True, check=True)
    old, new = caps(git.stdout), caps(PAGE.read_text())
    last = {k.split("-")[0]: k for k in new}
    covered = set()
    for item in (i for g in todo["groups"] for i in g["items"]):
        play = item["play"]
        if "lines" in play:
            clip, a = play["lines"][0].split("-")
            b = play["lines"][-1].split("-")[1]
            keys = [f"{clip}-{n}" for n in range(int(a), int(b) + 1)]
            covered.update(keys)
            item["was"] = [[old.get(k, ""), new[k]] for k in keys if old.get(k) != new[k]]
        elif "question" in play:
            covered.add(last[str(play["question"] + 1)])
        elif "clip" in play:
            covered.update(k for k in new if k.startswith(f"{play['clip']}-"))
    missed = [f"{k}: {t}" for k, t in new.items() if old.get(k) != t and k not in covered]
    if missed:
        sys.exit("These lines have changed but aren't in plan/changes:\n" + "\n".join(missed))
    code = (ROOT / "tools" / "review.js").read_text().replace("</", "<\\/")
    mark = "/* frame access for automated checks */"
    assert page.count(mark) == 1 and page.count("</style>") == 1
    page = page.replace(mark, f"(function(){{\nvar REVIEW={json.dumps(todo)};\n{code}}})();\n{mark}")
    page = page.replace("</style>", (ROOT / "tools" / "review.css").read_text() + "</style>")
    # The review copy keeps its own place and its own deck.
    page = page.replace("<script>", f'<script>window.SAVE_AS="review-{NAME}";</script>\n<script>', 1)
    return page.replace("<title>", "<title>Review: ", 1)

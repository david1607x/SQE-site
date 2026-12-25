#!/usr/bin/env python3
"""Print lesson scripts as plain text, so that reading them costs about a third less.

Usage: python3 tools/script_text.py 5 6 7      these lessons, one after another
       python3 tools/script_text.py 5 --no-law  without the solicitor's table at the end
"""
import glob, html, re, sys
from pathlib import Path

HOME = Path(__file__).resolve().parent.parent / "plan" / "claude"
MARKS = [('<p class="step">', "<p>  "), ('<div class="a ok"><b>', "<p>  RIGHT: "), ('<div class="a no"><b>', "<p>  WRONG: "), ('</b><span>', ": "),
         ('<span class="see">', " [SEE: "), ('<p class="see">', "<p>[SEE: "), ("<li>", "- "), ("</td>", " | ")]


def text(page, law=True):
    s = page[page.index("<h1>"):]
    if not law and '<div class="sol">' in s:
        s = s[:s.index('<div class="sol">')]
    s = re.sub(r'(<(?:span|p) class="see">[^<]*)', r"\1]", s)
    for a, b in MARKS:
        s = s.replace(a, b)
    s = re.sub(r"</(p|tr|li|h\d|div|table)>", "\n", s)
    s = html.unescape(re.sub(r"<[^>]+>", " ", s))
    lines = [re.sub(r"\s+", " ", x).strip(" |") for x in s.split("\n")]
    return "\n".join(x for x in lines if x and x != "What you hear What you see")


if __name__ == "__main__":
    want = [a for a in sys.argv[1:] if a.isdigit()]
    if not want:
        sys.exit(__doc__)
    for n in want:
        found = glob.glob(str(HOME / f"lesson-{n}-*-script.html"))
        if not found:
            sys.exit(f"There's no script for lesson {n} in plan/claude/")
        print("=" * 60 + "\n" + text(open(found[0]).read(), "--no-law" not in sys.argv) + "\n")

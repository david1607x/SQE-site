#!/usr/bin/env python3
"""Check everything a student reads or hears in the lesson. Run before sharing it.

Looks for: misspelt words, repeated words, em-dashes, rule numbers on screen or
in the voice, recordings that do not match their caption, and captions with no
row in citations.md, and two functions with one name (the second silently replaces the
first). It also checks that tools/listen.py has heard every recording
and that each one says the right words, numbers and currency, and that code
shared by two lessons is the same in both, so a fix in one is not forgotten in the other. tools/narrate.py and tools/bundle.py stop if this fails.

Needs hunspell with British English: apt-get install hunspell hunspell-en-gb
Names and legal terms that are correct go in tools/allowed-words.txt.
"""
import html
import json
import re
import subprocess
import sys

sys.dont_write_bytecode = True
from which import AUDIO, LESSONS, NOTES as CITES, PAGE, ROOT

ALLOWED = ROOT / "tools" / "allowed-words.txt"
# The British dictionary also accepts "organize", so American spellings are looked for by name.
AMERICAN = re.compile(r"\b((?!size|prize|seize|capsize)\w+(?:iz|yz)(?:e|es|ed|er|ing|ation|ations)|(?:col|fav|hon|lab|neighb|behavi)or\w*|"
                      r"cent(?:er|ers|ered)|theaters?|defense|offense|license[sd]?|catalog|program|gray|judgment|fulfill|enroll|"
                      r"toward|gotten|attorneys?|canceled|traveled|labeled|modeled|learned)\b", re.I)
CODE = re.compile(r"rgba?\(|[{}=;]|^[#.\[]|^[a-z0-9-]+( [a-z0-9-]+)?$|https?:|\.mp3|^\w+:|\w\.\w+\(|^\d+px|^M?\d|Segoe|^sev |png|^Dk$|^Arrow|^\\s*ok$")


def student_text():
    """Every piece of wording in the page: the markup, and the strings the script shows."""
    page = PAGE.read_text()
    body = re.sub(r"<style>.*?</style>", " ", page, flags=re.S)
    markup = re.sub(r"<script>.*?</script>", " ", body, flags=re.S)
    markup = re.sub(r"<!--.*?-->", " ", markup, flags=re.S)
    found = [html.unescape(t).strip() for t in re.split(r"<[^>]+>", markup)]
    script = "\n".join(re.findall(r"<script>(.*?)</script>", body, re.S))
    script = re.sub(r"/\*.*?\*/", " ", script, flags=re.S)
    for quoted in re.findall(r'"((?:[^"\\\n]|\\.)*)"', script):
        text = json.loads(f'"{quoted}"') if "\\'" not in quoted else quoted
        text = html.unescape(re.sub(r"<[^>]*>?", " ", text)).replace("*", "").strip()
        if text and not CODE.search(text):
            found.append(text)
    return [t for t in found if re.search(r"[A-Za-z]{2}", t)]


def spelling(texts):
    allowed = set(ALLOWED.read_text().split())
    try:
        run = subprocess.run(["hunspell", "-d", "en_GB", "-l"], input="\n".join(texts),
                             capture_output=True, text=True, check=True)
    except (OSError, subprocess.CalledProcessError) as err:
        sys.exit(f"Spelling was not checked, so this stops here: {err}")
    return sorted({w for w in run.stdout.split() if w not in allowed and not re.fullmatch(r"\d+(px|x)", w)})


# These do the same job in each lesson but are meant to be written differently.
OWN = {"question", "mid", "ch1", "ch2", "ch3", "ch4", "ch5", "drawFrame", "openQ", "begin", "showTask", "amount", "closeQ", "lay", "pose"}


def functions(page):
    """The code of every function in a page, by name."""
    parts = re.split(r"^(?=function |var |/\*|\(function|\$\(|\}\)|[\w.$]+(?:\(|=))", page.read_text(), flags=re.M)
    return {m[1]: p.strip() for p in parts if (m := re.match(r"function (\w+)\(", p))}


def drift():
    """Shared functions that are no longer the same in every lesson."""
    here = functions(PAGE)
    for other in LESSONS:
        if PAGE in LESSONS and other != PAGE:
            there = functions(other)
            yield from (f"{n}() is different in {other.name}. Change both, or add it to OWN in tools/check.py"
                        for n in here if n in there and n not in OWN and here[n] != there[n])


def problems(audio=True):
    from narrate import captions
    from listen import HEARD, compare, fingerprint
    heard = json.loads(HEARD.read_text()) if HEARD.exists() else {}
    texts, lines = student_text(), list(captions())
    texts += [text for _, text in lines]
    out = [f"Unknown word: {w}" for w in spelling(texts)]
    cites = CITES.read_text()
    for t in dict.fromkeys(texts):
        if re.search(r"\b(\w+) \1\b", t, re.I):
            out.append(f"Repeated word: {t}")
        if re.search(r"[$\u20ac]\d|\bdollars?\b|\beuros?\b", t, re.I):
            out.append(f"Wrong currency: {t}")
        for w in AMERICAN.findall(t):
            out.append(f"American spelling: {w}: {t}")
        if "\u2014" in t:
            out.append(f"Em-dash: {t}")
        if re.search(r"\brules? \d|\bAccounts Rules\b", t, re.I):
            out.append(f"Rule reference shown: {t}")
    named = re.findall(r"^(?:function |var )(\w+)", PAGE.read_text(), re.M)
    out += [f"Two things in the page are both called {n}" for n in sorted(set(named)) if named.count(n) > 1]
    out += drift()
    for name, text in lines:
        if f"| {text} |" not in cites:
            out.append(f"No matching row in {CITES.name}: {name}: {text}")
        if audio:
            timing = AUDIO / f"{name}.timing.json"
            if not timing.exists() or not (AUDIO / f"{name}.mp3").exists():
                out.append(f"Not recorded: {name}")
            elif json.loads(timing.read_text())["text"] != text:
                out.append(f"Recording does not match its caption: {name}")
            elif heard.get(name, {}).get("sha256") != fingerprint(name):
                out.append(f"Nobody has listened to this recording yet, run tools/listen.py: {name}")
            elif not compare(text, heard[name]["heard"])[0]:
                out.append(f"The voice says something else: {name}: {heard[name]['heard']}")
    return out


def require(audio=True):
    """Stop the calling tool if the lesson has a problem."""
    found = problems(audio)
    if found:
        sys.exit("Lesson check failed:\n  " + "\n  ".join(found))


if __name__ == "__main__":
    sys.dont_write_bytecode = True
    require()
    print("Lesson check passed")

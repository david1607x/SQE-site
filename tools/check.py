#!/usr/bin/env python3
"""Check everything a student reads or hears in the lesson. Run before sharing it.

Looks for: misspelt words, repeated words, em-dashes, rule numbers on screen or
in the voice, recordings that do not match their caption, and captions with no
row in citations.md, and two functions with one name (the second silently replaces the
first), in the page or in the shared files it loads. It also checks that tools/listen.py
has heard every recording and that each one says the right words, numbers and currency.
tools/narrate.py and tools/bundle.py stop if this fails.

Needs hunspell with British English: apt-get install hunspell hunspell-en-gb
Names and legal terms that are correct go in tools/allowed-words.txt.
"""
import html
import json
import re
import subprocess
import sys

sys.dont_write_bytecode = True
from which import AUDIO, NAME, NOTES as CITES, PAGE, ROOT, parts

ALLOWED = ROOT / "tools" / "allowed-words.txt"
# The British dictionary also accepts "organize", so American spellings are looked for by name.
AMERICAN = re.compile(r"\b((?!size|prize|seize|capsize)\w+(?:iz|yz)(?:e|es|ed|er|ing|ation|ations)|(?:col|fav|hon|lab|neighb|behavi)or\w*|"
                      r"cent(?:er|ers|ered)|theaters?|defense|offense|license[sd]?|catalog|program|gray|judgment|fulfill|enroll|"
                      r"toward|gotten|attorneys?|canceled|traveled|labeled|modeled|learned)\b", re.I)
CODE = re.compile(r"^currentColor$|^DOMContentLoaded$|^\(prefers-|minmax\(|rgba?\(|[{}=;]|^[#.\[]|^[a-z0-9-]+( [a-z0-9-]+)?$|https?:|\.html$|\.mp3|^\w+:|\w\.\w+\(|^\d+px|^M?\d|Segoe|^sev |png|^Dk$|^Arrow|^\\s*ok$")


def student_text():
    """Every piece of wording in the page and the files it loads: the markup, and the strings the script shows."""
    page = PAGE.read_text()
    body = re.sub(r"<style>.*?</style>", " ", page, flags=re.S)
    markup = re.sub(r"<script\b.*?</script>", " ", body, flags=re.S)
    script = "\n".join([*re.findall(r"<script>(.*?)</script>", body, re.S), *(f.read_text() for f in parts())])
    # The shared page's markup is kept in backticks.
    markup += " ".join(re.sub(r"\$\{(?:[^{}]|\{[^{}]*\})*\}", " ", t) for t in re.findall(r"`([^`]*)`", script))
    script = re.sub(r"`[^`]*`", '""', script)
    markup = re.sub(r"<!--.*?-->", " ", markup, flags=re.S)
    found = [html.unescape(t).strip() for t in re.split(r"<[^>]+>", markup)]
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


def clashes():
    """Names that two of the page's files both use. The second would silently replace the first."""
    owner = {}
    for file in [*parts(), PAGE]:
        for name in re.findall(r"^(?:function |var )(\w+)", file.read_text(), re.M):
            if name in owner:
                yield f"{name} is in both {owner[name]} and {file.name}. Give one of them another name"
            owner[name] = file.name


def cards():
    """Flashcards need an id of their own, and a clip that exists."""
    for file in parts():
        if file.parent.name == "cards":
            ids = re.findall(r'^  \{id:"([^"]+)"', file.read_text(), re.M)
            yield from (f"Two cards in {file.name} are both called {i}" for i in sorted(set(ids)) if ids.count(i) > 1)
            if not ids:
                yield f"No cards found in {file.name}"


def problems(audio=True):
    from narrate import captions
    from listen import HEARD, compare, fingerprint
    heard = json.loads(HEARD.read_text()) if HEARD.exists() else {}
    # The home page has cards from every lesson, and nothing spoken.
    texts, lines = student_text(), [] if NAME == "home" else list(captions())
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
    out += clashes()
    out += cards()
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

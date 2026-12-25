#!/usr/bin/env python3
"""Check everything a student reads or hears in the lesson. Run before sharing it.

Looks for: misspelt words, repeated words, em-dashes, rule numbers on screen or
in the voice, recordings that do not match their caption, and captions with no
row in citations.md. tools/narrate.py and tools/bundle.py stop if this fails.

Needs hunspell with British English: apt-get install hunspell hunspell-en-gb
Names and legal terms that are correct go in tools/allowed-words.txt.
"""
import hashlib
import html
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "prototype" / "flk2-client-account.html"
CITES = ROOT / "prototype" / "citations.md"
AUDIO = ROOT / "prototype" / "audio" / "lesson"
ALLOWED = ROOT / "tools" / "allowed-words.txt"
CODE = re.compile(r"rgba?\(|[{}=;]|^[#.\[]|^[a-z0-9-]+( [a-z0-9-]+)?$|https?:|\.mp3|^\w+:|\w\.\w+\(|^\d+px|^M?\d|Segoe|^sev |png|^Dk$|^\\s*ok$")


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
    return sorted({w for w in run.stdout.split() if w not in allowed and not re.fullmatch(r"\d+px", w)})


def problems(audio=True):
    from narrate import captions, spoken
    sterling = json.loads((AUDIO / "sterling.json").read_text()) if audio else {}
    texts, lines = student_text(), list(captions())
    texts += [text for _, text in lines]
    out = [f"Unknown word: {w}" for w in spelling(texts)]
    cites = CITES.read_text()
    for t in dict.fromkeys(texts):
        if re.search(r"\b(\w+) \1\b", t, re.I):
            out.append(f"Repeated word: {t}")
        if "\u2014" in t:
            out.append(f"Em-dash: {t}")
        if re.search(r"\brules? \d|\bAccounts Rules\b", t, re.I):
            out.append(f"Rule reference shown: {t}")
    for name, text in lines:
        if f"| {text} |" not in cites:
            out.append(f"No matching row in citations.md: {name}: {text}")
        if audio:
            timing = AUDIO / f"{name}.timing.json"
            if not timing.exists() or not (AUDIO / f"{name}.mp3").exists():
                out.append(f"Not recorded: {name}")
            elif json.loads(timing.read_text())["text"] != text:
                out.append(f"Recording does not match its caption: {name}")
            elif "£" in text:
                # The transcription must belong to this exact recording.
                record = sterling.get(name, {})
                digest = hashlib.sha256((AUDIO / f"{name}.mp3").read_bytes()).hexdigest()
                heard = record.get("heard", "").lower()
                expected = spoken(text)
                actual = json.loads(timing.read_text())
                if digest != record.get("sha256") or actual.get("spoken") != expected:
                    out.append(f"Check the spoken amounts again: {name}")
                amounts = re.findall(r"£[0-9,]*[0-9]", text)
                prices = [spoken(amount) for amount in amounts]
                if re.search(r"\b(dollars?|euros?)\b", heard) or any(
                    heard.count(price) != prices.count(price) for price in prices
                ):
                    out.append(f"Wrong amount or currency in transcript: {name}")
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

#!/usr/bin/env python3
"""Make the narration, with character timing, for every line in the lesson.

Alice teaches. Theo, the trainee, has the second voice: the lines marked 1 in the
CAPS table. Amounts are sent to the voice in words ("five thousand pounds"), because it read
"£5,000" as dollars. So are dates ("the third of March"), and CR, DR and VAT are
spelt out: sent as VAT, the letters came out rushed or as "vat". tools/listen.py then checks what each recording really says.

The captions are read from the lesson page, so the wording lives in one place.
A line is only sent again if its wording or voice has changed. A line that has
moved keeps its old recording under its new name. A line that is the end of
another line in the same voice is cut out of that recording, and a line another
lesson already has is copied, so neither costs anything.
No API key appears here: the session's network proxy adds the xi-api-key header.
"""
import base64
import json
import re
import subprocess
import sys
import urllib.error
import urllib.request

sys.dont_write_bytecode = True
from tts import MODEL_ID, VOICE_ID, VOICE_SETTINGS
from which import AUDIO as OUT, PAGE

THEO = "fNYuJl2dBlX9V7NxmjnV"  # Ned, a relaxed young southern English voice, chosen by ear. Needs a paid plan.
THEO_MODEL = "eleven_v4"  # livelier than the older model Alice uses
THEO_SETTINGS = {"stability": 0.5, "similarity_boost": 0.75}


def captions():
    """Yield (file name, text) for the CAPS and RECAP tables in the page."""
    return ((name, text) for name, text, _ in lines())


def lines():
    """Yield (file name, text, whether Theo says it)."""
    page = PAGE.read_text()
    block = re.search(r"var CAPS=\[\n(.*?)\]\];\n", page, re.S).group(1)
    clip, line = 1, 0
    for row in block.splitlines():
        if row.startswith(" [["):
            line = 0
        line += 1
        yield f"c{clip}-{line}", re.search(r'"(.*)"', row).group(1), bool(re.search(r'",1\]', row))
        if row.rstrip(",").endswith("]]"):
            clip += 1
    recaps = json.loads(re.search(r"var RECAP=(\[.*?\]);", page, re.S).group(1))
    for number, text in enumerate(recaps, 1):
        yield f"recap-{number}", text, False


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def in_words(n):
    """A whole number below a million, in British English."""
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + (" " + ONES[n % 10] if n % 10 else "")
    if n < 1000:
        return ONES[n // 100] + " hundred" + (" and " + in_words(n % 100) if n % 100 else "")
    rest = n % 1000
    return in_words(n // 1000) + " thousand" + ((" and " if rest < 100 else " ") + in_words(rest) if rest else "")


MONTHS = "January February March April May June July August September October November December".split()
ORDINAL = {1: "first", 2: "second", 3: "third", 5: "fifth", 8: "eighth", 9: "ninth", 12: "twelfth", 20: "twentieth", 30: "thirtieth"}


def ordinal(n):
    """A day of the month: 3 becomes third, and 14 becomes fourteenth."""
    if n in ORDINAL:
        return ORDINAL[n]
    return TENS[n // 10] + " " + ordinal(n % 10) if n > 20 else ONES[n] + "th"


def said(text):
    """How each word of a caption is spoken: £5,000 becomes five thousand pounds."""
    words, out = text.split(), []
    for i, word in enumerate(words):
        if word.isdigit() and re.sub(r"\W", "", "".join(words[i + 1:i + 2])) in MONTHS:
            word = f"the {ordinal(int(word))} of"
        word = re.sub(r"\b([CD])R\b", r"\1 R", word)
        word = re.sub(r"\bVAT\b", "V A T", word)
        out.append(re.sub(r"£([\d,]*\d)", lambda m: in_words(int(m[1].replace(",", ""))) + " pounds", word))
    return out


def spoken(text):
    return " ".join(said(text))


def key(line):
    """What makes two recordings the same: the words, the voice and its settings."""
    return json.dumps([line["text"], line.get("spoken", line["text"]), line["voice_id"], line["model_id"],
                       line["voice_settings"]], sort_keys=True)


def cut(wanted, have):
    """The end of a recording we already have, if that is all this line is. Needs ffmpeg."""
    for sound, old in have:
        same = all(old[k] == wanted[k] for k in ("voice_id", "model_id", "voice_settings"))
        if not (same and old["text"].endswith(" " + wanted["text"]) and old.get("spoken", old["text"]).endswith(" " + wanted["spoken"])):
            continue
        was = old["alignment"]
        first = len(was["characters"]) - len(wanted["spoken"])
        if "".join(was["characters"][first:]) != wanted["spoken"]:
            continue
        # Half way through the breath before the first word, so no word is clipped.
        starts, ends = was["character_start_times_seconds"], was["character_end_times_seconds"]
        begin = max(starts[first] - 0.12, (starts[first - 1] + starts[first]) / 2)
        out = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-ss", f"{begin:.3f}", "-af", "afade=t=in:st=%.3f:d=0.03" % begin,
                              "-c:a", "libmp3lame", "-b:a", "128k", "-f", "mp3", "pipe:1"], input=sound, capture_output=True, check=True).stdout
        return out, {**wanted, "alignment": {
            "characters": was["characters"][first:],
            "character_start_times_seconds": [round(t - begin, 3) for t in starts[first:]],
            "character_end_times_seconds": [round(t - begin, 3) for t in ends[first:]]}}
    return None


def main():
    from check import require
    require(audio=False)
    OUT.mkdir(parents=True, exist_ok=True)
    have = {}
    # Every lesson's recordings, with this lesson's own last, so that its own are preferred.
    for path in sorted(OUT.parent.glob("*/*.timing.json"), key=lambda p: (p.parent == OUT, p)):
        mp3 = path.with_name(path.name.replace(".timing.json", ".mp3"))
        if mp3.exists():
            old = json.loads(path.read_text())
            have[key(old)] = (mp3.read_bytes(), old)
    for name, text, theo in lines():
        voice, model, settings = (THEO, THEO_MODEL, THEO_SETTINGS) if theo else (VOICE_ID, MODEL_ID, VOICE_SETTINGS)
        wanted = {"status": "draft", "text": text, "spoken": spoken(text), "voice_id": voice,
                  "model_id": model, "voice_settings": settings}
        audio, timing = OUT / f"{name}.mp3", OUT / f"{name}.timing.json"
        if key(wanted) in have:
            sound, old = have[key(wanted)]
            audio.write_bytes(sound)
            timing.write_text(json.dumps(old, indent=1) + "\n")
            continue
        part = cut(wanted, have.values())
        if part:
            audio.write_bytes(part[0])
            timing.write_text(json.dumps(part[1], indent=1) + "\n")
            print(name, "cut from a recording we already have")
            continue
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps",
            data=json.dumps({"text": spoken(text), "model_id": model,
                             "voice_settings": settings}).encode(),
            headers={"Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = json.load(resp)
        except urllib.error.HTTPError as err:
            sys.exit(f"{name}: HTTP {err.code}: {err.read().decode(errors='replace')[:400]}")
        audio.write_bytes(base64.b64decode(data["audio_base64"]))
        wanted["alignment"] = data["alignment"]
        timing.write_text(json.dumps(wanted, indent=1) + "\n")
        have[key(wanted)] = (audio.read_bytes(), wanted)  # so a later line can be cut out of this one
        print(name, "saved")
    write_lengths()
    in_use = {name for name, _ in captions()}
    for old in OUT.iterdir():
        if old.name.split(".")[0] not in in_use | {"heard"}:
            print("No line uses", old.name)


def word_starts(name, text):
    """When each word of a caption starts, and when the line ends, in seconds."""
    align = json.loads((OUT / f"{name}.timing.json").read_text())["alignment"]
    chars, starts = align["characters"], align["character_start_times_seconds"]
    heard = [round(starts[i], 2) for i, c in enumerate(chars)
             if not c.isspace() and (i == 0 or chars[i - 1].isspace())]
    words, at = [], 0
    for word in said(text):
        words.append(heard[at])
        at += len(word.split())
    if at != len(heard):
        sys.exit(f"{name}: the timing does not match the words")
    return words, round(align["character_end_times_seconds"][-1], 2)


def write_lengths():
    """Put the spoken timing in the page, so the pictures keep time with the voice."""
    clips, words = {}, {}
    for name, text in captions():
        words[name], end = word_starts(name, text)
        if name.startswith("c"):
            clips.setdefault(name.split("-")[0], []).append(end)
        else:
            words[name].append(end)
    page = PAGE.read_text()
    for table, value in (("LEN", list(clips.values())), ("WORDS", words)):
        text = json.dumps(value, separators=(",", ":"))
        page, count = re.subn(rf"var {table}=.*;\n", f"var {table}={text};\n", page)
        if count != 1:
            sys.exit(f"Could not find the {table} table in the page")
    PAGE.write_text(page)


if __name__ == "__main__":
    main()

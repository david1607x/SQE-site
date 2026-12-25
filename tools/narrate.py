#!/usr/bin/env python3
"""Make the narration, with character timing, for every line in the lesson.

Alice teaches. George, the second voice, asks what a beginner would be wondering.
His lines are the ones that end in ",1]" in the CAPS table.

The captions are read from the lesson page, so the wording lives in one place.
A caption is only sent again if its wording or the voice settings have changed.
No API key appears here: the session's network proxy adds the xi-api-key header.
"""
import base64
import json
import pathlib
import re
import sys
import urllib.error
import urllib.request

sys.dont_write_bytecode = True
from tts import MODEL_ID, VOICE_ID, VOICE_SETTINGS

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "prototype" / "flk2-client-account.html"
OUT = ROOT / "prototype" / "audio" / "lesson"
GEORGE = "JBFqnCBsd6RMkjVDRZzb"  # a preset British voice
GEORGE_SETTINGS = {"stability": 0.45, "similarity_boost": 0.75, "speed": 0.98}


def captions():
    """Yield (file name, text) for every spoken line."""
    return [(name, text) for name, text, _ in lines()]


def lines():
    """Yield (file name, text, is second voice) for the CAPS and RECAP tables in the page."""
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
    recaps = json.loads(re.search(r"var RECAP=(\[.*?\]);", page).group(1))
    for number, text in enumerate(recaps, 1):
        yield f"recap-{number}", text, False


# Expand currency before speech synthesis, keeping one animation cue per
# printed word even where a price spans several spoken words.
POUNDS = {
    "300": "three hundred",
    "450": "four hundred and fifty",
    "800": "eight hundred",
    "1,200": "one thousand two hundred",
    "5,000": "five thousand",
    "20,000": "twenty thousand",
    "80,000": "eighty thousand",
}


def spoken(text):
    def amount(match):
        number = match[1]
        if number not in POUNDS:
            raise ValueError(f"Add a spoken form for £{number} before recording")
        return POUNDS[number] + " pounds"

    return re.sub(r"£([0-9,]*[0-9])", amount, text)


def main():
    from check import require
    require(audio=False)
    OUT.mkdir(parents=True, exist_ok=True)
    for name, text, second in lines():
        voice, settings = (GEORGE, GEORGE_SETTINGS) if second else (VOICE_ID, VOICE_SETTINGS)
        wanted = {"status": "draft", "text": text, "voice_id": voice,
                  "model_id": MODEL_ID, "voice_settings": settings}
        if "£" in text:
            wanted["spoken"] = spoken(text)
        audio, timing = OUT / f"{name}.mp3", OUT / f"{name}.timing.json"
        if audio.exists() and timing.exists():
            old = json.loads(timing.read_text())
            if all(old.get(k) == v for k, v in wanted.items()):
                continue
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps",
            data=json.dumps({"text": spoken(text), "model_id": MODEL_ID,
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
        print(name, "saved")
    write_lengths()
    used = {name for name, _ in captions()}
    for old in OUT.iterdir():
        if old.name.split(".")[0] not in used:
            print("No line uses", old.name)


def word_starts(name):
    """When each word of a line starts, and when the line ends, in seconds."""
    meta = json.loads((OUT / f"{name}.timing.json").read_text())
    align = meta["alignment"]
    chars, starts = align["characters"], align["character_start_times_seconds"]
    words = [round(starts[i], 2) for i, c in enumerate(chars)
             if not c.isspace() and (i == 0 or chars[i - 1].isspace())]
    offsets = []
    index = 0
    for token in meta["text"].split():
        offsets.append(words[index])
        index += len(spoken(token).split())
    if index != len(words):
        raise ValueError(f"Recording and caption timings disagree for {name}")
    return offsets, round(align["character_end_times_seconds"][-1], 2)


def write_lengths():
    """Put the spoken timing in the page, so the pictures keep time with the voice."""
    clips, words = {}, {}
    for name, _ in captions():
        words[name], end = word_starts(name)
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

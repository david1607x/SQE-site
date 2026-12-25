#!/usr/bin/env python3
"""Make Alice's narration, with character timing, for every caption in the lesson.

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


def captions():
    """Yield (clip number, caption number, text) from the CAPS table in the page."""
    block = re.search(r"var CAPS=\[\n(.*?)\]\];\n", PAGE.read_text(), re.S).group(1)
    clip, line = 1, 0
    for row in block.splitlines():
        if row.startswith(" [["):
            line = 0
        line += 1
        yield clip, line, re.search(r'"(.*)"', row).group(1)
        if row.rstrip(",").endswith("]]"):
            clip += 1


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for clip, line, text in captions():
        name = f"c{clip}-{line}"
        # A lone lower case "a" tends to be read as the article, so say the letter.
        spoken = re.sub(r"^Route ([a-d])\.", lambda m: f"Route {m[1].upper()}.", text)
        wanted = {"status": "draft", "text": spoken, "voice_id": VOICE_ID,
                  "model_id": MODEL_ID, "voice_settings": VOICE_SETTINGS}
        audio, timing = OUT / f"{name}.mp3", OUT / f"{name}.timing.json"
        if audio.exists() and timing.exists():
            old = json.loads(timing.read_text())
            if all(old.get(k) == v for k, v in wanted.items()):
                continue
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps",
            data=json.dumps({"text": spoken, "model_id": MODEL_ID,
                             "voice_settings": VOICE_SETTINGS}).encode(),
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


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Send one sentence to ElevenLabs and save the audio and character timing.

No API key appears here: the session's network proxy adds the xi-api-key header.
"""
import base64
import json
import pathlib
import sys
import urllib.error
import urllib.request

# Draft content: not yet checked by a qualified solicitor.
TEXT = "Client money must be kept separate from money belonging to the firm."
CITE = "SRA Accounts Rules 2019, rule 4.1"
VOICE_ID = "Xb7hH8MSUJpSbSDYk0k2"  # Alice, a preset British voice
MODEL_ID = "eleven_multilingual_v2"
# A bit steadier and slower than default, for a calmer read.
VOICE_SETTINGS = {"stability": 0.6, "similarity_boost": 0.75, "speed": 0.95}
OUT = pathlib.Path(__file__).resolve().parent.parent / "prototype" / "audio"


def main():
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps",
        data=json.dumps(
            {"text": TEXT, "model_id": MODEL_ID, "voice_settings": VOICE_SETTINGS}
        ).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.load(resp)
    except urllib.error.HTTPError as err:
        sys.exit(f"HTTP {err.code}: {err.read().decode(errors='replace')[:600]}")

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "rule-4-1.mp3").write_bytes(base64.b64decode(data["audio_base64"]))
    timing = {
        "status": "draft",
        "text": TEXT,
        "cite": CITE,
        "voice_id": VOICE_ID,
        "model_id": MODEL_ID,
        "voice_settings": VOICE_SETTINGS,
        "alignment": data["alignment"],
        "normalized_alignment": data.get("normalized_alignment"),
    }
    (OUT / "rule-4-1.timing.json").write_text(json.dumps(timing, indent=1) + "\n")
    print(f"Saved audio and timing to {OUT}")


if __name__ == "__main__":
    main()

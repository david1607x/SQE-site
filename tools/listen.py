#!/usr/bin/env python3
"""Listen to every recording and check that it says what the script says.

A speech recogniser turns each recording back into words, with digits and
currency signs switched off, so "dollars" can never pass for "pounds". Any
difference in a number or a currency fails. So does any line that is less than
90% the same. Smaller differences are printed, to be listened to by a person.

Results are kept in prototype/audio/lesson/heard.json with a fingerprint of each
recording. tools/check.py refuses a lesson with a recording not listed there.

Needs ffmpeg and: pip install faster-whisper numpy
"""
import concurrent.futures
import difflib
import hashlib
import json
import re
import subprocess
import sys

sys.dont_write_bytecode = True
from narrate import OUT, captions, in_words, spoken

HEARD = OUT / "heard.json"
AMOUNTS = set("""zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen
 sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million
 pound pounds dollar dollars euro euros cent cents percent pence penny""".split())


def fingerprint(name):
    return hashlib.sha256((OUT / f"{name}.mp3").read_bytes()).hexdigest()


def words(text):
    text = re.sub(r"(\d+)%", lambda m: in_words(int(m[1])) + " percent", text).replace("per cent", "percent")
    return re.findall(r"[a-z]+", text.lower().replace("'", "").replace("\u2019", ""))


def compare(text, heard):
    """Return (passed, differences) for a line and what was heard."""
    want, got = words(spoken(text)), words(heard)
    match = difflib.SequenceMatcher(None, "".join(want), "".join(got), autojunk=False).ratio()
    amounts = [w for w in want if w in AMOUNTS] == [w for w in got if w in AMOUNTS]
    return amounts and match >= 0.9, "" if "".join(want) == "".join(got) else f"{match:.0%} the same"


def listen(names):
    import numpy
    from faster_whisper import WhisperModel
    model = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=2)
    skip = [-1] + [i for t, i in model.hf_tokenizer.get_vocab().items()
                   if re.search(r"[0-9$\u00a3\u20ac]", t) and not t.startswith("<|")]
    out = {}
    for name in names:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(OUT / f"{name}.mp3"), "-ar", "16000", "-ac", "1",
                              "-f", "s16le", "-"], capture_output=True, check=True).stdout
        sound = numpy.frombuffer(raw, numpy.int16).astype(numpy.float32) / 32768
        parts, _ = model.transcribe(sound, language="en", suppress_tokens=skip, beam_size=5)
        out[name] = " ".join(p.text.strip() for p in parts)
    return out


def main():
    lines = dict(captions())
    known = json.loads(HEARD.read_text()) if HEARD.exists() else {}
    known = {v["sha256"]: v for v in known.values()}
    known = {n: known[fingerprint(n)] for n in lines if fingerprint(n) in known}
    todo = [n for n in lines if n not in known]
    with concurrent.futures.ProcessPoolExecutor(2) as pool:
        for part in pool.map(listen, [todo[0::2], todo[1::2]]) if todo else []:
            for name, heard in part.items():
                known[name] = {"sha256": fingerprint(name), "heard": heard}
    HEARD.write_text(json.dumps({n: known[n] for n in lines}, indent=1) + "\n")
    failed = 0
    for name, text in lines.items():
        passed, note = compare(text, known[name]["heard"])
        failed += not passed
        if note:
            print("PASS" if passed else "FAIL", name, note, "\n  script:", spoken(text), "\n  heard: ", known[name]["heard"])
    print(f"Listened to {len(todo)} new recordings. {failed} of {len(lines)} failed.")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()

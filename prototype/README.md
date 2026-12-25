# The Client Account

This is a draft lesson for testing. It needs independent solicitor review.
The Phase 1 experiment starts from commit `8a2b575`. The comparison version
uses two voices. This experiment changes playback recovery and card scheduling.

## Run locally

From the repository root, run

```sh
python3 -m http.server 18421 --bind 127.0.0.1 --directory prototype
```

Open `http://127.0.0.1:18421/flk2-client-account.html`. The recordings are
already included. No narration key or external account is needed.

Progress is local to this browser, profile and site address. Use a separate
browser profile or port for a comparison copy so it has its own data.
Clearing site data removes progress. Opening a downloaded HTML file directly
can also restrict browser storage.

## Sound and speed

Tap Play to start narration. If the browser requires permission, tap Enable
sound. Use captions continues the lesson without sound. The Speed menu
adjusts the narration, animation and spoken feedback from 0.75× to 2×.
The browser remembers the selected speed alongside lesson progress.

When sharing a single file, use the bundle command below. The source page
expects its recordings in the adjacent `audio/lesson` directory.

## Behaviour to check

- Pause or switch away during playback. Reopen the lesson and press Play
  to resume. Playback position is saved about once per second and on pause.
- Interrupt a checkpoint. Completed answers and attempts count immediately,
  even if you close the page during an explanation. A partially typed answer
  is not saved. You return to the next unanswered task or clip.
- Reopen during review. The deck shows the remaining due cards. Saved edits
  and grades are retained. A card graded Good on its first view waits ten
  minutes. Leave the deck open to see it become available.
- Retake lesson resets answers and attempts. It keeps existing cards and
  review dates. Feedback is saved in this browser only.

## Automated checks

From the repository root, use Python 3 with Playwright and Chromium for
browser tests. The content and bundle tools require Hunspell and the British
English dictionary (`hunspell` and `hunspell-en-gb` on Debian).

```sh
python3 -m pip install playwright
# If chromium is not already on PATH
python3 -m playwright install chromium
python3 -B tools/test_lesson.py
python3 -B tools/check.py
```

The tests use a temporary local server and isolated browser profiles. They
advance a simulated clock for scheduling checks. The full journey seeks
through the teaching sections and waits for actual checkpoint recordings.
Tablet-sized Chromium tests do not cover Safari's audio, keyboard or tab
suspension behaviour. Verify those on an iPad before release.

To produce a standalone copy with recorded audio, run
`python3 -B tools/bundle.py /path/to/lesson.html` with a new output path
outside the checkout. Edit the source HTML and audio in this directory.

## Sterling recordings and the bill decision

Clip 3 pauses after the client pays £1,200. The student must identify the
decisive fact before the account is revealed. Missing this question adds a
targeted revision card. The later £800 exercise still tests the same idea
with different facts.

The corrected money recordings and their timing files come from project
commit `9b04c42`. The matching entries from that revision's speech recognition
report are in `audio/lesson/sterling.json`. The checker compares the audio
fingerprint, spoken script and transcribed prices. It does not transcribe
new audio or establish that the law is correct. If a money recording changes,
listen to it and obtain a new independent transcription before updating the
report. Never substitute the intended script for a transcript.

Keep prices as figures in the captions. The narration tool expands each price
for speech and maps the expanded words back to one on-screen cue. Use
`python3 -B -c "import sys; sys.path.insert(0, 'tools'); import narrate; narrate.write_lengths()"`
to refresh timings locally from the existing files. Running the full narrator
can incur charges and requires separate approval.

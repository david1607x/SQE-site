#!/bin/sh
# Get a new machine ready to check and record lessons. Takes well under a minute. Safe to run again.
# After it, use /tmp/listen/bin/python for tools/listen.py, and python3 for everything else.
set -e
command -v hunspell >/dev/null && command -v ffmpeg >/dev/null || { apt-get update -qq; apt-get install -y -qq hunspell hunspell-en-gb ffmpeg; }
[ -x /tmp/listen/bin/python ] || python3 -m venv /tmp/listen
/tmp/listen/bin/pip -q install faster-whisper numpy
echo "Ready"

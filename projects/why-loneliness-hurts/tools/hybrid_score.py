"""Compose the score for the apartment short. Run from the film folder."""
import json
from pathlib import Path

import numpy as np
from scipy.io import wavfile


PROJECT = Path(__file__).resolve().parents[1] / 'hybrid'
SCRIPT = json.loads((PROJECT / 'script.json').read_text(encoding='utf-8'))
TIMINGS = PROJECT / 'data/lines.json'
CUES = json.loads(TIMINGS.read_text(encoding='utf-8'))['lines'] if TIMINGS.exists() else SCRIPT['lines']
SR = 48000
T = np.arange(SCRIPT['duration'] * SR) / SR
TAU = 2 * np.pi
score = np.zeros(len(T))


def note(start, seconds, midi, gain, pad=False):
    left = round(start * SR)
    t = T[:min(round(seconds * SR), len(T) - left)]
    hz = 440 * 2 ** ((midi - 69) / 12)
    if pad:
        envelope = np.sin(np.pi * t / seconds) ** 1.7
        tone = np.sin(TAU * hz * t + .11 * np.sin(TAU * .43 * t))
        tone += .12 * np.sin(TAU * hz * 2 * t)
    else:
        envelope = np.minimum(1, t * 70) * np.exp(-2.45 * t)
        envelope *= np.clip((seconds - t) * 2, 0, 1)
        tone = np.sin(TAU * hz * t) + .27 * np.sin(TAU * hz * 2.01 * t)
        tone += .10 * np.sin(TAU * hz * 3.02 * t)
    score[left:left + len(t)] += gain * envelope * tone


answer = CUES[10]['start']
for start in np.arange(0, answer, 4.8):
    chord = (38, 45, 53) if round(start / 4.8) % 2 == 0 else (34, 41, 50)
    for i, pitch in enumerate(chord):
        note(start, min(6.1, answer - start + 1.3), pitch, .042 - i * .009, pad=True)
    for offset, pitch in ((.32, 65), (1.46, 62), (3.51, 57)):
        if start + offset < answer - .9:
            note(start + offset, 2.3, pitch, .056)

for i, pitch in enumerate((41, 48, 57, 64, 67)):
    note(answer + .25, 60 - answer - .25, pitch, .043 - i * .004, pad=True)
for portion, pitch in ((.07, 60), (.22, 64), (.37, 69), (.55, 67), (.71, 64), (.84, 60)):
    note(answer + (60 - answer) * portion, 2.8, pitch, .078)

score *= np.clip(T * 3, 0, 1) * np.clip((60 - T) * 1.1, 0, 1)
assert np.isfinite(score).all() and 0 < np.abs(score).max() < 1
dst = PROJECT / SCRIPT['music']
dst.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(dst, SR, (score * 32767).astype(np.int16))
print(dst)

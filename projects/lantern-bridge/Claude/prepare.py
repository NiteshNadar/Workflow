"""Join the narration timing to the script, then stage the browser exporter and mix."""
from pathlib import Path
import json
import os
import re
import shutil
import subprocess

import numpy as np

PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT.parents[1]
RAW = PROJECT / 'Raw'
WEB = PROJECT / 'web'

def run(*cmd, **kwargs):
    return subprocess.run(cmd, check=True, **kwargs)

def clean(word):
    return re.sub(r"[^a-z0-9']", '', word.lower())

observed = json.loads((RAW / 'recognized.json').read_text(encoding='utf-8'))
script = (PROJECT / 'script.txt').read_text(encoding='utf-8').split()
assert len(observed) == len(script)
for word, text in zip(observed, script):
    assert clean(word['w']) == clean(text) or (clean(word['w']), clean(text)) == ('jumps', 'jams'), (word, text)
    word['w'] = text
assert all(a['s'] <= a['e'] <= b['s'] for a, b in zip(observed, observed[1:]))
(RAW / 'words.json').write_text(json.dumps(observed, indent=2), encoding='utf-8')
(WEB / 'timing.js').write_text('export const words = ' + json.dumps(observed) + ';\n', encoding='utf-8')

for name in ('export.html', 'export_page.js', 'textures.js'):
    shutil.copyfile(ROOT / 'blender' / 'web' / name, WEB / name)
(WEB / 'lib').mkdir(exist_ok=True)
shutil.copyfile(ROOT / 'engine' / 'web' / 'lib' / 'three.module.js', WEB / 'lib' / 'three.module.js')
run('python', str(ROOT / 'tools' / 'build_toon.py'), str(PROJECT), env=os.environ | {'PYTHONUTF8': '1'})
run('python', str(ROOT / 'tools' / 'captions.py'), str(RAW / 'words.json'), str(RAW / 'captions.ass'))

RATE = 48000
length = round((observed[-1]['e'] + 0.31) * RATE)

def pcm(p, *opts):
    data = run('ffmpeg', '-v', 'error', '-i', str(p), *opts, '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-', capture_output=True).stdout
    return np.frombuffer(data, np.float32).reshape(-1, 2).copy()

def rms(x):
    return max(1e-6, float(np.sqrt(np.mean(x * x))))

audio = RAW / 'audio'
voice = pcm(RAW / 'voice.wav', '-af', 'highpass=f=72,acompressor=threshold=0.14:ratio=3:attack=12:release=90:makeup=1.3')
speech_rms = rms(voice)
mix = np.zeros((length, 2), np.float32)
mix[:min(length, len(voice))] = voice[:length]

music = pcm(audio / 'music.mp3', '-ss', '1.1', '-t', str(length / RATE))
music *= speech_rms * 0.1 / rms(music)
env = np.ones(len(music), np.float32)
env[:24000] = np.linspace(0.0, 1.0, 24000)
env[-20000:] *= np.linspace(1.0, 0.0, 20000)
music *= env[:, None]
mix[:len(music)] += music

water = pcm(audio / 'water.wav')
water = np.tile(water, (1 + length // len(water), 1))[:length]
mix += water * (speech_rms * 0.051 / rms(water))

cue_sheet = [
    (0.06, 'whoosh', 0.52), (1.2, 'splash', 0.75), (2.32, 'bell', 0.5), (3.8, 'whoosh', 0.44),
    (5.9, 'hit', 0.69), (7.18, 'water', 0.43), (8.58, 'winch', 0.60), (9.49, 'creak', 0.64),
    (10.94, 'crack', 1), (11.90, 'hit', 0.62), (13.15, 'whoosh', 0.5), (15.02, 'drop', 0.67),
    (16.23, 'laugh', 0.62), (19.20, 'bell', 0.42), (20.78, 'tick', 0.40), (22.0, 'splash', 0.53),
    (23.22, 'whoosh', 0.52), (24.88, 'hit', 0.49), (25.44, 'splash', 0.84), (27.7, 'tick', 0.50),
    (29.36, 'creak', 0.55), (30.45, 'drop', 0.56), (31.42, 'bell', 0.55), (32.68, 'splash', 0.78),
    (34.41, 'creak', 0.60), (35.62, 'whoosh', 0.45), (37.50, 'tick', 0.49), (38.88, 'whoosh', 0.70),
    (40.08, 'tick', 0.69), (41.09, 'bell', 0.51), (42.15, 'winch', 0.51), (43.36, 'tick', 0.63),
    (44.39, 'bell', 0.60), (45.86, 'tick', 0.60), (47.28, 'whoosh', 0.65), (48.43, 'hit', 0.53),
    (50.01, 'winch', 0.64), (50.45, 'creak', 0.79), (51.68, 'winch', 0.87), (52.65, 'hit', 0.68),
    (53.15, 'creak', 0.87), (53.99, 'splash', 0.60), (54.48, 'whoosh', 0.75), (55.47, 'splash', 0.69),
    (56.16, 'cheer', 0.75), (57.2, 'whoosh', 0.50), (58.66, 'bell', 0.73), (60.28, 'tick', 0.40),
    (61.12, 'bell', 0.50),
]

effects = {name: pcm(audio / (name + '.wav'), '-t', '1.7') for _, name, _ in cue_sheet}
ref_peak = np.percentile(np.abs(voice), 98)
for t, name, strength in cue_sheet:
    start = round(t * RATE)
    sample = effects[name][:length - start].copy()
    sample *= (0.251 * ref_peak * strength) / max(1e-6, np.max(np.abs(sample)))
    sample[-2400:] *= np.linspace(1.0, 0.0, min(2400, len(sample)))[:, None]
    mix[start:start + len(sample)] += sample

normalizer = 'loudnorm=I=-14:TP=-2:LRA=7'
ff = ('ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', '-')
measure = run(*ff, '-af', normalizer + ':print_format=json', '-f', 'null', '-', input=mix.tobytes(), capture_output=True)
stats = json.loads(re.search(r'\{[^{}]+\}', measure.stderr.decode(errors='replace'), re.S)[0])
for output, name in (('I', 'i'), ('TP', 'tp'), ('LRA', 'lra'), ('thresh', 'thresh')):
    normalizer += f":measured_{output}={stats['input_' + name]}"
normalizer += f":offset={stats['target_offset']}:linear=true"
run(*ff, '-loglevel', 'error', '-y', '-af', normalizer, '-ar', str(RATE), '-c:a', 'pcm_s16le', str(RAW / 'mix.wav'), input=mix.tobytes())
print(f'{len(observed)} timed words, {len(cue_sheet)} sound cues, {length / RATE:.2f}s mix')

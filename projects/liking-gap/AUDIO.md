# Sound and caption verification

## Narration
- Original take: Windows System.Speech / SAPI, one local take; ElevenLabs unavailable. No paid voice credits used.
- Silence-tightened mono narration: `Raw/tight.wav`, 51.611938 seconds. Copied to the project's Voiceovers folder.
- Voice treatment: 72 Hz high-pass, 3:1 compressor, 0.13 amplitude threshold, 10 ms attack, 90 ms release, 1.25 makeup.
- The final audible speech segment ends at 50.935 seconds (FFmpeg silence detector at -35 dB, 0.12 seconds). The render timeline is locked to 51.911938 seconds, so the ending reaction holds approximately 0.98 seconds after detectable speech rather than 0.3 seconds.
- No human voice approval is claimed.

## Word alignment
A locally cached faster-whisper base.en model supplied 147 recognized tokens. Its PyAV file decoder was incompatible with the installed dependency version, so FFmpeg decoded the source to 16 kHz mono float PCM and passed the NumPy samples directly to the recognizer. The transcript was compared against all 148 script tokens. Corrected the recognition of “tea stall” (merged) and “replayed” (misheard as “replied”). Word timings use ASR-derived relative positions within the already locked silence-detected phrase windows. These are machine-derived estimates, not human-auditioned timestamp validation.

- Raw/recognized.json: unmodified ASR output.
- Raw/words.json: spelling-corrected, reconciled alignments.
- Raw/captions.ass: 148 word events, Lilita One white letterforms with black stroke, y=1250/1920, pop animation.
- Raw/captions.srt: matching source word timestamps.
- Raw/phrases.json: original detected phrase boundaries, unchanged for animation sync.

## Music log and audio rights

| Video | Music | Provenance |
| --- | --- | --- |
| lantern-bridge | Scheming Weasel (slower version) | Kevin MacLeod, CC BY 4.0, per existing project README |
| liking-gap | Campus Curiosity | Original algorithmic composition made for this project in prepare_audio.py; no third-party audio samples |

The original composition is not downloaded, a deliberate substitution under limited connectivity. Its playful plucked bass/mallet harmony shifts to a brighter chord progression near 35 seconds. The bed measures exactly 20.00 dB below the compressed voice by full-stem RMS. A 0.6-second end fade prevents a music tail after the timeline.

The 41 timed sound effects use the existing Mixkit assets documented in the lantern-bridge README under the [Mixkit Sound Effects Free License](https://mixkit.co/license/#sfxFree). Cue starts and narrative intents are listed in Raw/audio-cues.csv. Each cue's initial scaling is -12 dB relative to the 98th percentile voice peak; mixed overlapping cues may differ. Cue density is 7.9 per 10 seconds. No previously used music is reused.

## Master measurement

FFprobe duration: 51.911938 seconds, 48 kHz stereo PCM WAV.
FFmpeg loudnorm readback:
- Integrated: -13.98 LUFS
- True peak: -2.00 dBTP
- Loudness range: 2.20 LU
- Threshold: -24.37 LUFS

Two-pass normalization was used. The readback confirms the -14 LUFS / -2 dBTP target within 0.02 LU. These measurements are from the WAV master prior to AAC encoding, not from the final MP4.

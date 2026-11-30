# Eleven-step production status — 28 November 2026

## Cinema revision

The article contains two clips. The 60.6-second production demo starts with a tabletop button in focus, then shifts focus to the person behind it. Around 14 seconds a doorway frames a character entrance. Around 40 seconds the view pulls out to show an entire building and uses a warm window to guide attention. The 64.9-second jar example moves between prop close-ups, wide sets, crowd reactions and an interior mechanism view, with distinct daylight, sunset and night lighting.

The cinema revision uses those techniques on the existing campus story. The chair and book drive the close-ups and callbacks. The camera changes height, distance and focus across 31 spoken beats. Maya walks and sits, gestures interpolate between pose shapes, and dialogue uses mouth poses. The Blender sets add wood grain, fabric surfaces, practical pendant lights, plants, window trim, and an animated comparison graphic.

| Motion preview check | Draft | Cinema revision | Article production demo |
|---|---:|---:|---:|
| Interval between measured composition changes | 10.38 s | 1.73 s | 1.55 s |
| Average moving area | 34.77% | 49.66% | 38.99% |
| Mandatory checks passed | 6 of 7 | 7 of 7 | 7 of 7 |

The native 30 fps Blender preview, frame plan, and contact sheet are in `Raw/cinema/`. The revision uses the existing narration, captions and mix. [Article and embedded videos](https://x.com/caesarscales/status/2125199782557991411)

## Original draft record

The title and script were chosen from the preceding psychology idea shortlist.
Sol 6.2 handled text, voice, timing, audio, captions and finishing. Astra handled original character design, Three.js camera planning, 3D assets, Blender scene construction and render tests.

| README step | Status | Evidence |
|---|---|---|
| 1 Script | Complete | script.txt, PRODUCTION.md, research linked; 148 words |
| 2 Voice | Draft complete with substitution | Raw/voice.wav, Raw/tight.wav; local SAPI voice; no paid ElevenLabs generation |
| 3 Word timing | Complete, estimated machine alignment | Raw/words.json, Raw/phrases.json; 148 words checked |
| 4 Characters | Draft complete | Raw/cast-sheet.png; Maya, Dev, Ira; locked renderer |
| 5 Frame plan | Complete for draft | Raw/frame-plan.json, Raw/timeline.json; 31 compositions |
| 6 3D world | Draft Blender scene built | Raw/campus-v3.blend; stall, campus walk, research pavilion |
| 7 Render | Test completed; full Blender render pending | Raw/blender-colorcheck-0368.png; native preview Raw/visual-proxy-v3.mp4 |
| 8 Sound | Draft mixed and measured | Raw/mix.wav, Raw/audio-cues.csv, AUDIO.md |
| 9 Captions | Complete | Raw/captions.ass, Raw/captions.srt |
| 10 Finish | Draft complete | Rendered/liking-gap-draft.mp4; 540x960, 30 fps, 51.912s, H.264 + AAC |
| 11 One-click | Draft render script prepared | RENDER-DRAFT.bat, Claude/render-draft.ps1; production release pending validation |

## Motion gate
The 270x480 native proxy was tested using tools/study/qa_motion.py. Result: six of seven mandatory criteria passed.
- Anything moving 100%; local movement 100%.
- Dead frames 0%; longest dead stretch 0.00 seconds.
- Average moving area 34.77% (target >=30%).
- Hard cuts 0 (target <=2).
- Composition change every 10.38 seconds (target <=2.2 seconds): FAIL.
- Midpoints: all 31 in Raw/shot-contact-v3.jpg reviewed. Some background signs cross the frame edge. More set detail, stronger action-led compositions and a complete Blender motion proxy are required before production delivery.

## Audio gate
- Integrated loudness -13.98 LUFS, true peak -2.00 dBTP.
- 41 licensed Mixkit cue placements; fresh original composition 20 dB under voice.
- Exceptions: local speech voice, original generated score instead of a downloaded music track, no human voice approval, last detectable speech to end approximately 0.98 seconds.
- Audio cue timing has not been verified shot-by-shot against the Blender render.

## Render status
The tested Blender still verifies an actual local Blender render. A full Blender MP4 has not been generated. The small native preview is a complete, watchable draft with the narration, score, effects and captions. The draft render command is included for continuing on the PC. Do not treat it as a passed release gate. No existing project or render was overwritten.

# The Lantern That Opened a Bridge

An original 2.5D fictional short about a paper lantern, a jammed drawbridge, and the last ferry of the night.

## Reference and production

The example opens with the story prop already in motion, pulls out to establish the stakes, and alternates between character reactions and close-ups of the prop. A brief explanation near the end reveals the mechanism before the final payoff. The lighting moves between blue night exteriors and warm practical lights. Captions follow the spoken words. [Reference video](https://x.com/Polycar98842411/status/2125528032819454098)

1. The original script starts with the lantern release, then shows the jam, the failed crank, the rope trick, and the ferry passing under the bridge.
2. ElevenLabs generated one take with Rouell. FFmpeg tightened the start and set the delivery rate before alignment.
3. Local faster-whisper produced word timestamps. The captions use the script spelling and punctuation.
4. The five original cast members use the kit’s Canvas renderer. Blender places their pose cards in the scene.
5. Three.js plans the lens, camera movement, actor position, and prop state for each of the 1,861 frames. The plan has 32 compositions aligned to spoken cues.
6. Blender builds the canal, waterfront, drawbridge, ferry, and workshop from 3D geometry. The water, reflections, lantern and gears move on the timeline.
7. Blender EEVEE renders on the PC’s GPU.
8. The mix uses a music bed, canal ambience and 49 timed sound effects. The WAV master measures −14 LUFS integrated and −2 dBTP.
9. Lilita One captions follow 179 spoken words.
10. FFmpeg assembles the images, applies a soft highlight glow, burns in captions and adds the audio mix.
11. `RENDER.bat` runs the production stages from the existing narration and word-timing files. Render filenames are versioned.

[Production article](https://x.com/caesarscales/status/2125199782557991411)

## Verification

The finished MP4 is 62.03 seconds long at 720 × 1280 and 30 fps. The whole file decoded successfully. The final audio measures −14 LUFS integrated and −2 dBTP. The kit’s motion checks passed on both the full-length preview and the encoded MP4.

## Audio credits

Music is “Scheming Weasel (slower version)” by Kevin MacLeod (incompetech.com), mixed under narration and faded at the end. [Track and attribution](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100084) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Sound effects are from Mixkit, including water, wood, bell, gear, whoosh, laughter and applause. [Mixkit Sound Effects Free License](https://mixkit.co/license/#sfxFree)

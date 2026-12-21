# TOI reference: second, deeper analysis (21 Dec 2026)

Two reference videos: "no one had ever seen your face" (19:48) and "grandma training you" (19:59). 720p, 25 fps.
Method: scene-cut detection, one frame per shot, before/after pairs at 129 + 158 cuts, optical-flow camera tracking per shot (124 + 147 shots), whisper (French) for pace, pitch/loudness/spectrum measurements.
Limits: I cannot hear audio. Voice and SFX findings are numbers (pitch, pace, loudness, spectrum), not listening. Camera numbers come from feature tracking on flat cartoon frames, so they are rough.

## Characters
- Heads: big pale-lavender spheres/ovals, thick dark-purple outline, flat shading. Eyes sit at mid-height, heavy half-lids, thin brows, tiny mouth. No lashes, no big shiny eyes.
- Hair is a solid cap that covers the top of the head (bowl cut, bun, grey bun + round glasses), not a thin cap on a bald forehead.
- Expression comes from lids + brows + mouth, and from swapping in wide round eyes for shock.
- Bodies: tube sleeves, simple hoodie/pyjama, short legs. Hands: BIG white gloves, 4 fingers, shown in extreme close-up in about 1 shot in 3 (finger poke, wristwatch with a number, phone, puppet, rope, baton).
- Props carry the story: lock icon on the baby, watch with "3,5", phone screen as a frame inside the frame, rabbit toy.
- Side characters: same recipe, one strong identifier each (glasses, hat + moustache, doctor cap).

## Scenes / sets
- Real 3D-looking rooms with warm/cool grading per scene: blue night hospital, warm nursery, orange playroom, sunny village with a well.
- Top-down map shots and aerial town shots appear as insert shots. Backgrounds are blurred (depth of field).
- Each scene has its own colour mood; ours uses one soft lavender look everywhere.

## Camera (measured)
- Mean shot length 2.3 s (median 2.1 s), 90% of shots between 1 and 3.9 s. Ours: mean 3.7 s.
- Almost no handheld shake: about 0.06 px/frame (our earlier notes said "handheld wobble", that was wrong). Moves are smooth.
- Hospital video: 45% of shots static, 23% slow push-in, 16% pull-out. Grandma video: 50% push-in at about 3.8%/s, 28% static.
- 17% of shots have a pan, about 20-30% have slight roll/tilt (more than 1 degree over the shot).
- Speed profile: gentle ease-in (first quarter about 70% of average speed), nearly constant after, short ease-out. Ours used strong smoothstep at both ends.
- Shot types used: wide establishing, medium two-shot, over-shoulder, extreme close-up of hands/props, POV through a phone screen, high top-down into a crib, low angle, aerial/map.

## Transitions (from before/after pairs)
- Almost all hard cuts, timed to the sentence. Fast zoom through an object appears only now and then.
- No fades between shots. A cut happens about every phrase.

## Voice and sound (numbers)
- Pace: about 229 French words/min, sentences about 1.9 s long, almost no pause between sentences (whisper finds zero-length gaps). Ours: 149 words/min overall, 0.3 s gaps.
- Pitch: median 195 Hz, per-sentence range about 10 semitones (p90 17), most sentences fall at the end (74%).
- Loudness -16 LUFS integrated, loudness range only 5 LU (very even), mono voice (stereo side energy -34 dB), most energy 250-1000 Hz (warm, close mic), little above 4 kHz.
- Sound density: about 250 onsets/min, so foley/pops/whooshes under the voice almost constantly. Music is quiet and constant.
- Ours: our narrator's pitch range is similar, so the gap is not pitch; it is pace, tight cutting, voice texture (TTS artifacts), and lack of constant light foley.

## What we change (engine v3)
1. Cut every phrase: target mean shot 2.3 s, about 1/3 of shots are hand/prop/phone insert shots.
2. Faces: eyes higher, heavy lids, no lashes, hair cap covering the top, face decal must receive shadows (the bright patch on our faces is the decal ignoring shadow).
3. Camera: remove random wobble, use constant slow push-in with short ease-in, add small roll, POV-phone and top-down shots.
4. Scene colour moods per scene.
5. Narration: about 10% faster, pauses under 0.15 s, constant low foley.

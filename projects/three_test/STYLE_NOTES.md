# 3D story style notes (from the user's reference videos, seen as frames)

Reference: a French "What if..." channel, two videos (20 min and 13 min, 720p, 25 fps).
Goal: same smooth look, our own girl main character (Mia), English narration for women/girl audience.

## Characters
- Head = one big smooth sphere (about 1/3 of the body height). The FACE IS A FLAT DRAWING on the sphere
  (half-lidded eyes, thick brows, tiny mouth, small blush), not modelled.
- Thick dark-purple outline around everything (head, body, hands, props).
- Body = simple capsule: hoodie/clothes with 1-2 fold lines, thin legs, sneakers.
- Hands = white gloves with 4 fingers, always acting (pointing, hugging, holding phone).
- Side characters = same recipe, different hair cap/colour/glasses.
- Expression changes by swapping the face drawing (star eyes, droopy lids, smile, shocked).
- Hair = a coloured cap on the sphere with a few strand lines.

## Sets and light
- Fully 3D rooms with real depth: bedroom, hospital, pool, school bus, kitchen. Props are simple but many.
- Warm key light + cool fill, soft shadows, light rays through windows, dust/bokeh in the air.
- Depth of field: foreground blurred, background soft. Colour is saturated but not neon.
- Night scenes: deep blue/purple with warm lamps.

## Camera
- Always moving: slow push-in, slight handheld wobble, low angles, over-shoulder, wide-angle close-ups.
- Cuts every 2-5 s, with an insert shot of a prop (lock, stopwatch, washing machine, cake).
- Establishing shot at the start of each scene, then medium, then close-up of the face.

## Story and sound
- Second person: "What if you ..." the hero is the viewer. One impossible rule, then escalation, a twist, an emotional end.
- Gag or reaction every 5-8 s. Warm, calm narrator voice. Soft piano music, light foley (steps, cloth, clicks).
- On-screen text only for one key sentence (serif, gold, on a prop).

## Plan for our version (three.js, headless render in the cloud)
- Mia: sphere head with the user's own expression sheet (assets/head0-7 in projects/girl_test) as face textures.
- Needed upgrades over three_test: face decal swaps + blinking, hands with fingers, outlines in purple,
  DoF and bloom post-processing, light rays, 3 real sets, handheld camera, shot list with insert shots,
  Kokoro voice + foley + music mix, loudnorm -14 LUFS, 1080p 30 fps.
- Speed measured: about 0.1-0.2 s per frame at 1080p without post-processing (post-processing will slow it down).

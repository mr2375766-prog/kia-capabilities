# kia-capabilities

Work for the REDRAWN map-documentary channel.

- `engine/` — map video engine (three.js terrain + canvas overlay, flags, text styles, end card) and build/render/mix scripts.
- `projects/america_10min/` — "How America Became So Big" (10 min, 16:9): script, TTS prompts, voice chunks (mp3), word timings, zone builders, `mk.py` (timeline → project.json).
- `projects/america_hook/`, `projects/canada_hook/` — earlier hook videos.

Not stored: `build/` folders, rendered videos, `vo.wav`/`mix.wav` (rebuilt by `vo_build.py` / `synth.py`), map source data and the `m.ttf` font (both come from the map-hook-video skill).

# kia-capabilities

Work for the REDRAWN map-documentary channel.

- `engine/` — map video engine (three.js terrain + canvas overlay, flags, text styles, end card) and build/render/mix scripts.
- `projects/america_10min/` — "How America Became So Big" (10 min, 16:9): script, TTS prompts, voice chunks (mp3), word timings, zone builders, `mk.py` (timeline → project.json).
- `projects/poland_10min/` — "The Country That Moved" (next video): `facts.md` (every claim with a source), `script.md` (hook draft + chapter outline).
- `references/STYLE_GUIDE_V2.md` — the rulebook from the Poland video on; `engine/scripts/lint.py` checks a timeline against it.
- `projects/america_hook/`, `projects/canada_hook/` — earlier hook videos.

Not stored: `build/` folders, rendered videos, `vo.wav`/`mix.wav` (rebuilt by `vo_build.py` / `synth.py`), map source data and the `m.ttf` font (both come from the map-hook-video skill).

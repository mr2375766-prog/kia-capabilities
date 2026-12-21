# Kaliningrad video - handoff for a fresh session

Topic chosen with vidIQ data on 21 Dec 2026: see ../NEXT_TOPIC.md.
Working title: "Why Does Russia Own a Piece of the EU?" (Königsberg -> Kaliningrad). Length 15-20 min, 16:9, 1080p30.

## Rules (also in the user's memory notes - read them first with memory_list / memory_read)
- Replies to the user: short, plain Roman Urdu. Narration and on-screen text: English for US/UK.
- Work on your own; do not wait for the user's go-ahead. Do NOT upload or schedule on YouTube without the user's yes.
- Save the weekly limit: research, fact checks and image hunting go to the `redrawn-research` agent (Sonnet);
  render progress and number checks go to `redrawn-render-watch` (Haiku). Look at few images.
- Unique video: new template and editing, better cartoons (CAST in engine/engine/v5.js keeps characters
  consistent; mascot RED in some scenes, not every one), better map animation, deep Blue Marble map,
  hand-written dates top-left, dark-outlined text, flags / city areas at every mention, portraits for named people.
- Before any render: review against the reference style and fix gaps yourself. After the render, watch it as a
  viewer (frames every 10 s, freeze/black detect, loudness) and fix what is wrong before sending.
- Videos over 500 MiB cannot be sent to the user: also make a copy at about 4 Mbps (see Russia).
- Commit and push to main with the attribution lines; never commit build/, mp4, wav, keys.

## Setup in a new container
1. `bash engine/scripts/get_sources.sh /root/mapsrc` (git sources + NASA Blue Marble into /root/mapsrc/bm).
   Historical borders: clone aourednik/historical-basemaps into /root/mapsrc/hb (geojson/world_YEAR.geojson).
2. Voice: `pip install kokoro-onnx soundfile`, model files kokoro-v1.0.onnx + voices-v1.0.bin from the
   thewh1teagle/kokoro-onnx GitHub release model-files-v1.0 into /root/tts. Narrator voice am_fenrir.
3. Copy the pattern from projects/russia_15min: facts.md -> script.md -> voice (engine/scripts/kvoice.py)
   -> sat_tex.py texture (--bm /root/mapsrc/bm/bm_jun.png --gamma 1.0 --sat 1.05 --chroma 1.0 --relief .35)
   -> mk.py timeline -> `python3 engine/scripts/patch_v2.py` -> make.py stills -> finish.sh render + mix.

## Story outline to research and verify
1255 Teutonic Knights found Königsberg; 1525 Duchy of Prussia; 1701 coronation of Frederick I there;
Kant; 1758-62 Russian occupation in the Seven Years' War; 1919 Polish Corridor cuts East Prussia off;
1945 siege, Potsdam gives the north to the USSR; 1946 renamed after Kalinin, Germans expelled, Soviet settlers;
closed military zone; 1991 Lithuania's independence cuts it off from Russia; 2004 EU/NATO surround it;
transit to Russia, the Suwałki Gap, Iskander missiles; why Germany never asked for it back (1990 treaty).

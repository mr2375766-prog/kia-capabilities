# REDRAWN style guide v2

What this is: the rulebook for every REDRAWN documentary from the Poland video on.
It keeps the America video's look (3D satellite terrain, glowing borders, flags, portraits, animated text) and
fixes the weaknesses the user listed after watching it. `STYLE_ANALYSIS.md` (what the reference shorts do) still applies.

Status of each part:
- **Rules** below are in force now; `engine/scripts/lint.py` checks the ones that can be checked from a timeline.
- **Engine work** marked ⏳ is planned and not built yet: until it is built and tested, the rule is applied by hand.

The one principle: **no effect for decoration.** Every animation, transition, text and sound must carry a piece of the story.

---

## 0. What the America video measured (the baseline to beat)
`python3 engine/scripts/lint.py build/america_full/project.json <mix events>` on the America timeline: 9 FAIL, 1 WARN (18 Dec 2026).
| Item | America | v2 target | Checked by |
|---|---|---|---|
| Sound effects | 1,253 in 10:13 = **123 / min** (worst minute 181) | **15–25 / min** | lint (sfx events) |
| Flag reveals | 54 new reveals = 5.3 / min (worst minute 23); 77 flag scenes with hand-offs | ≤ 2 / min | lint |
| Icons | 64 = 6.3 / min | ≤ 1 / min, only when a thing is named | lint |
| White flashes | 22 | ≤ 3 in the whole video | lint |
| Camera | heading −14° … +12°; 128 oblique + 37 wide moves, no low/orbit shots; 70 of 165 moves repeat the previous angle | heading range ≥ 60°, ≥ 3 shot types per minute | lint (moves) |
| Very saturated pixels (S > 0.75) | 40 % (Germany preview 34 %) | < 25 % per frame | post-render check ⏳ |
| Smallest text | 15 scenes under 36 px: icon labels 26 px, leader sub-lines 29 px, lower-third sub-lines 31 px | ≥ 36 px, key labels ≥ 56 px | lint + engine floor ⏳ |
| Hook question | at 0:39 | by 0:15 | script review |
| Delivered bitrate | 4.85 Mbps H.264 | best quality that fits 400 MB (HEVC test ⏳); YouTube recommends 8 Mbps for 1080p30 | encode check |

---

## 1. Typography (TXT)
Font: Montserrat 800–900 for everything on the map; Permanent Marker never in videos (thumbnail only).

### 1.1 Hierarchy and sizes at 1920×1080 (phone-safe)
| Level | Use | Size | Colour |
|---|---|---|---|
| H1 | the one key word of a beat | 110–200 px | white, second line gold #ffd21e |
| H2 | place names, names, labels | 56–72 px (map labels never under 48 px on screen) | white |
| H3 | dates, sub-lines, units | 38–46 px | gold or 80 % white |
| floor | anything readable | **≥ 36 px** | — |

- Safe area: x 100–1820, y 90–990. Never over a face, a flag being revealed or a border being drawn.
- At most 2 text elements on screen at once (plus a year tag).
- Every text starts on the word it names (word timings from the voice), ±0.1 s.

### 1.2 Presets (rotate; the same preset not twice within 20 s, except TXT-4)
| ID | Preset | Engine | Notes |
|---|---|---|---|
| TXT-1 | Key slam (H1): scale 1.4→1 with blur, small overshoot, slow creep | `nslam` | 1–2 per minute |
| TXT-2 | Place label lying on the map, letter-staggered | `maptext` | ⏳ screen-size floor 48 px |
| TXT-3 | Leader label: dot → line → label | `leader` | sub-line ≥ 38 px (size ≥ 62) |
| TXT-4 | Year tag: small light box, dark bold text (thumbnail style) | `rtag` ⏳ light variant | on every historical map state |
| TXT-5 | Counter: number counts, label under it | `count` | label ≥ 44 px; ticks ≤ 1 s |
| TXT-6 | Lower third for a person: name + dates | `lower3` | sub-line ≥ 38 px (size ≥ 62) |
| TXT-7 | Rename: old name fades/strikes, new name types in | ⏳ new | Breslau → Wrocław |
| TXT-8 | Question: 2 lines, white + gold, centre | `title` | hook and chapter questions |

---

## 2. Camera (CAM) and map (MAP)

### 2.1 Shot library — at least 3 shot types per minute, never the same type twice in a row
| ID | Shot | Pitch | Heading | Use |
|---|---|---|---|---|
| CAM-1 | Wide, top-down | 75–85° | 0 ± 5° | context, comparisons, period maps |
| CAM-2 | Oblique regional | 55–70° | ± 15° | standard storytelling |
| CAM-3 | Low flyover | 30–45° | travelling | landscape, scale, openings ⏳ test terrain at low pitch |
| CAM-4 | Orbit around a point | 45–60° | sweep 30–60° over 4–8 s | a city or region at a key moment |
| CAM-5 | Track the head of a line | 50–65° | follows | routes, fronts, a border drawing itself |
| CAM-6 | Push-in punch | any | — | on a key word, +15–30 % in 0.25 s, settle |
| CAM-7 | Pull-out reveal | any | — | after a change, ×3–10 out |
| CAM-8 | Horizon | 15–25° | — | chapter openers ⏳ needs a sky/atmosphere test |
Moves stay eased (S5) with drift continuity; after every render the jerk check runs (no spikes).

### 2.2 Map presets
| ID | Preset | Rule |
|---|---|---|
| MAP-1 | Border draws itself | one thin glow layer, 3–4 px line |
| MAP-2 | Flag flood | only when the country is named and the flag is correct for the date; flag at ~85 % opacity, terrain visible |
| MAP-3 | Period map | historical borders gold 4 px; year tag always visible ⏳ "period" grade (slightly warm, lower saturation) |
| MAP-4 | Peel / bite | a territory changes owner: the piece separates and takes the new owner's colour; one change at a time, hold 1–1.5 s |
| MAP-5 | Ghost border | the old border stays as a dashed gold line while the new one is shown |
| MAP-6 | People flows | thin animated streams for migrations; no icons |
| MAP-7 | Measure / centre shift | point, line and distance; true-size overlays |
| MAP-8 | Moving front | organic front line for wars, camera tracks it |
| — | Modern reference border | thin dashed white, only when needed to compare with today |

---

## 3. Colour
- Base: natural satellite, slightly dimmed. ⏳ v2 grade: sea navy-teal at lower saturation (no electric blue), sea glitter only in the opening, land outside the subject −15 % saturation.
- Glow: one layer, ≤ 12 px blur, only on the subject of the current sentence. No glow on labels.
- One palette per video, fixed before the build. Poland video: Poland = its flag (white/red); Russian Empire = steel blue #3d5a80;
  Prussia / Germany = charcoal #4a4a4a; Austria = ochre #c9a227; Lithuania = teal #2f6a6a; Soviet Union = oxblood #8c2a24;
  Nazi Germany = dark grey, never the swastika flag.
- Check after render ⏳: share of very saturated pixels < 25 % per frame; highlighted territory contrast vs surroundings stays clear on phone-size contact sheets.

---

## 4. Transitions and rhythm (TRN)
| ID | Transition | Story function | Limit |
|---|---|---|---|
| TRN-1 | Fly-to | change of place | — |
| TRN-2 | Time jump: dip to period grade + year counter | change of time | — |
| TRN-3 | Shape match: one outline becomes the next | change of owner/era on the same place | — |
| TRN-4 | Whip pan + motion blur | new chapter | 1 per chapter |
| TRN-5 | White flash | the 2–3 biggest moments | ≤ 3 per video |
| TRN-6 | Portrait handoff: portrait shrinks into its place on the map | person → place | — |
- Chapters 60–90 s; each opens with a one-line mini-hook (re-hook at ≈ 1:00).
- After a big reveal: 2–3 s of calm (slow drift, music only, no new text).
- Same technique never twice in a row; a technique budget per video is set in the visual plan.

---

## 5. Historical accuracy
1. `facts.md` first: every date, number, border and name with an opened source; conflicts noted with safe wording. No voice before it is done.
2. Borders come from dated sources with a licence that allows a monetised channel (historical-basemaps GPL-3.0 with credit;
   Natural Earth for today). Each shape's area is compared with a published figure before use.
3. A border that cannot be sourced is not animated; the beat uses a city point or narration instead.
4. Historical vs modern: historical = gold with a year tag; modern reference = thin dashed white with "TODAY".
5. An animation must not say something false (example: a country is never shown sliding as one rigid shape if only its borders changed).
6. America lessons: the hook said "1783 = a thin strip" while the US then reached the Mississippi; the 13 states were drawn with today's
   state borders without saying so. Both are banned patterns now.

---

## 6. Portraits (PORTRAIT)
- Only people named in that sentence, historically relevant, public domain or licensed (source recorded in the project's `portraits/SOURCES.md`).
- One treatment for all: the same warm grade for paintings and photos (B&W photos toned), same frame, same edge.
- PORTRAIT-01 rise from the territory (cut-out, lower body clipped by the country shape) for rulers of that land.
- PORTRAIT-02 framed painting at the side with slow push-in 1.00 → 1.06 + TXT-6 lower third.
- The camera makes room a beat before the portrait comes in; reveal 0.6 s eased; exit 0.4 s or TRN-6.

---

## 7. Voice and sound (SFX)
- Voice: clear, 145–150 wpm, natural pauses at chapter ends.
- ⏳ Mixer: automatic SFX on every flag/zone is **off**; sounds come only from the cue sheet.
- Budget 15–25 effects per minute. Allowed cues: big camera move (soft whoosh), border draw (soft swell),
  territory change (low impact, only for big changes), key slam (one hit), counter (ticks ≤ 1 s), chapter change (riser → hit).
- Music: one track per chapter mood, continuous under the voice, ducked about 12 dB while the voice speaks.
- Master: −14 LUFS integrated, true peak ≤ −1 dBTP, voice clearly above music (measured; the assistant cannot listen, so it measures).

---

## 8. Export
- 1920×1080, 16:9, 30 fps, two-pass encode; master kept at high quality.
- Delivery file must fit the 400 MB send limit: ⏳ test HEVC (H.265) against H.264 at the same size (SSIM vs master), pick the better.
- Before sending: frame count = duration × 30, A/V sync, loudness, blink/freeze scan, text readable on phone-size contact sheets.

---

## 9. Workflow (every video)
1. Topic with evidence → user picks.
2. `facts.md` (all claims sourced) → hook script → **user approves the hook**.
3. Voice → visual plan per sentence with preset IDs (CAM/TXT/MAP/TRN/SFX) → `lint.py` on the timeline.
4. Hook test clip (30–40 s) → **user approves**.
5. Full render → post-render checks → delivery encode → send. Thumbnail per `feedback` rules (small year tags, little text).

---

## 10. Look 3 (Poland v2, December 2026) — what changed after "boring, word-by-word"
The user found the first Poland cut boring (same map + fills + labels on every noun) and the neon "EATEN ALIVE"
chapter title unprofessional. Look 3 is the answer; use it as the default from now on.

- **Chapter cards (`ccard`, engine v4):** calm documentary title, never a neon slam. Dark band across the frame,
  small gold "PART X" line, a light 300-weight Montserrat title (size ~88) whose letter spacing eases 26 → 14,
  a thin gold gradient rule, the period underneath ("1772 – 1795"). 3–4 s, whoosh_soft + low drone only.
- **Dates:** never top centre. Upper-left glass panel (`roll`, `DATE = dict(xy=[60,150], left=True, size=96, panel=True)`)
  with an odometer year and a small label that says what happened ("PEACE OF RIGA"). Each date panel varies one detail
  (accent colour, drop-in, skew, label position, sepia plate, ticks) so no two in a row look the same.
- **Set pieces over labels:** each chapter is built around 2–4 set pieces (map cracking, glossy spreading fills,
  arrows from capitals with "paid" icons, a whole country sliding west); calm flowing camera moves between them.
- **Archive at the key moments:** real public-domain or CC paintings/photos with a slow Ken Burns move (`kb`),
  one caption line (place, date) and a small credit; a shutter sound, no flash on quick montages. Keep a
  `SOURCES.md` entry with the licence for every image; CC BY-SA credits go into the YouTube description too.
- **Text styles rotate:** ntext (big cinematic word with stagger), handwritten scrawl with arrow, donut % with label,
  count-up numbers, xcard strike, leader line labels — chosen where they fit, never the same one twice in a row.
- **Deeper narration:** when a chapter feels thin, add short "why" lines (cause, consequence, a human detail) and
  splice them into the existing voice at sentence gaps (`vo_full.py`, INS_AFTER), then remap the timeline (`mk_full.py`
  SHIFTS) instead of re-recording everything.
- **Music:** one fresh score per chapter, written to the chapter's timeline (peaks placed on the big moments),
  plus a finale; crossfades at chapter cards. Master −14 LUFS.

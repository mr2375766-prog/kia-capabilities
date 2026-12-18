# REDRAWN animation library — what the references do, beat by beat, and how to build it

Made 18 Dec 2026 from dense frame strips (3–4 fps) of every reference the user sent:
- Darien Gap (D)
- 27 Years walking (Y)
- Why 80% of Mexico is empty (M)
- India / Uttar Pradesh knowledge short (I)
- Veg / non-veg India (V)
- the user's Germany preview (G)
- the GeoLayers / After Effects map clips (A)

Pacing was measured with `engine/scripts/watch.py`. Read this file before writing any timeline, and pick for each beat the technique that fits the words. Not everything everywhere.

## 0. The grammar (why the references never feel boring)

1. **Something changes every 0.7–1.5 s in a hook, and every 1.5–2.5 s in the body.**
   - Measured: motion p50 6–8, still seconds 2–12 %, no still stretch over 2–4 s.
   - The Poland v2 hook measured 3.5 / 27 % / 4 s and felt boring.
2. **Frame 0 is already moving.**
   - D: the route is drawing at 0.0 s while the camera pulls out.
   - Y: a photo flies at the lens by 0.3 s.
   - I: clouds part at 0–1 s.
   - G: a hard cut to a dense old map by 0.3 s.
   - Never open on an empty, still map.
3. **Elements transform instead of disappearing.**
   - green fill → red (D), photo → map marker (Y), icons → red with X (Y), number → bigger number (G).
   - The eye follows one thing that keeps changing.
4. **Big → small.**
   - Icons, names and photos arrive huge, from the camera, with blur, then settle into their place on the map in about 0.3–0.5 s.
   - D's skull, Y's hexagon, D's "Darién Gap", G's "GERMANY".
5. **The camera never stops.**
   - Constant slow zoom drift, alternating in and out.
   - Whip zoom with blur between places (D 5.7 s, Y 10.7 s).
   - It follows the head of every route (Y 5–8 s).
   - Punch-in on every slam.
6. **One sound per change:** whoosh on moves, hit or boom on slams, pop on icons, tick on counters, crack on splits, a riser before reveals.
7. **Text only on the key word**, big, with white or gold glow.

## 1. Openers (first 0–2 s)

| ID | What | Ref | Engine |
|---|---|---|---|
| OPEN-1 | Clouds part while diving to the subject | I 0–1 s | `clouds` + camera dive (dist 40 → 12, 1.2 s) |
| OPEN-2 | Route or line already drawing at frame 0, camera pulling out | D 0–2 s | `pline`/`route2` from t=0 + cam move t=0 |
| OPEN-3 | Hard cut onto a dense, colourful old map | G 0.3 s | `zfill` of many zones at t=0.25 + `flash` |
| OPEN-4 | Photo flies at the lens, then shrinks onto the map | Y 0.3–1.3 s | `photo`/`kb` from=big, or `icon big:true` |

## 2. Fills and territory

| ID | What | Ref | Engine |
|---|---|---|---|
| FILL-1 | Glossy fill sweeps in with a white glow edge | M 0.7 s | `gfill` reveal spread / `zflag2` reveal wipe |
| FILL-2 | Fill changes colour or meaning (green → red) | D 9.7 s | `gfill`/`zflag2` with `to:{t,color}` |
| FILL-3 | Crack line splits a country, halves fill two colours, text along the crack | V 0.3–6 s | `crack` + two `gfill` + `ntext` along a line |
| FILL-4 | Spotlight circle expands on a region | I 5.7 s | `spot` / `iris` |
| FILL-5 | All neighbours pop in colours one by one (0.1 s apart) | I 7.3 s | several `gfill` staggered 0.08–0.12 s |
| FILL-6 | A copy of a shape slides to a new place (size compare / "moved") | G 11.5 s | `ghost` (names, to, move) / `compare` |

## 3. Icons, marks and people

| ID | What | Ref | Engine |
|---|---|---|---|
| ICON-1 | Huge glowing icon slams from the camera, then shrinks into the region | D 10.0–11.7 s | `icon big:true` (+ punch + boom) |
| ICON-2 | Neon red X pops over a place or icon (scale pulse) | D 2.0–5.3 s | `xmark` |
| ICON-3 | Row of hex icons, each flips to red with X in turn | Y 8.3–10 s | `icon` ×3 + `xmark` staggered 0.3 s |
| ICON-4 | Icons scatter on the map, then fly into one zone | M 6.7–8.3 s | `crowd` / `flow` |
| ICON-5 | Stop-hand / warning badge pulses | I 3.7 s | `icon` with ripple |
| PEOPLE-1 | Hexagon photo flies at the lens, lands small on the map | Y 0.3–1.3 s | `portrait`/`ptile` from big |
| PEOPLE-2 | Cut-out person with white outline + name + hand-drawn arrow | Y 11 s | `silo` + `scrawl` |

## 4. Text

| ID | What | Ref | Engine |
|---|---|---|---|
| TXT-A | Name flies in huge from off-screen and settles (neon) | D 7.7–8.0 s, G 6.5 s | `ntext pop:'grow'` / `slam from:4` |
| TXT-B | Name flies out huge when the subject changes | D 9.7 s | `slam` exit (sc ×1.6) |
| TXT-C | Fast counter 31+ → 300+ in 1.5 s | G 0.8–2.3 s | `count` (dur 1.0–1.5) |
| TXT-D | Red tag box + typed word ("27 years / walking") | Y 1.7–2.3 s | `rtag` |
| TXT-E | Two-line title, white + gold ("BEFORE IT WAS / GERMANY") | G 7.8 s | `title` |
| TXT-F | Leader line with label / % ("80% … EMPTY") | M 1.7–3 s | `leader` |
| TXT-G | Donut % with label, then zoom into it | V 7–11.7 s | `donut` |
| TXT-H | Text written along a split or crack line | V 3.7 s | `ntext` with line |
| TXT-I | House/people icon + big counted number ("128,000,000 PEOPLE") | M 3.7–5 s | `icon` + `count` |

## 5. Camera

| ID | What | Ref | Engine (cam2) |
|---|---|---|---|
| CAM-A | Constant drift: zoom 4–10 %/s, alternating in and out | all | move `zd` 0.05–0.1, `pd` |
| CAM-B | Whip zoom between places, 0.6–1.0 s, with motion blur | D 5.7, Y 10.7 | move `d` 0.7, mblur on |
| CAM-C | Follow the head of a drawn line | Y 5–8 s | `follow` |
| CAM-D | Punch-in on a slam (+15–30 % in 0.2 s) | all | `punch [[t, .2]]` |
| CAM-E | Tilted low fly-over (pitch 50–60) for places, top-down (80+) for whole-map facts | M, I | `pitch` |
| CAM-F | Shake on impacts | D | `shake` |

## 6. Transitions

- Whip zoom with blur (CAM-B).
- White flash on the hit (`flash`).
- Iris (`iris`).
- Cross-dissolve old map → modern outline (G 9.8 s).
- Hard cut to a photo, then back to the map.

## 7. Hook recipe (use for every video)

1. **0–2 s:** an opener from §1 on the first word, plus the big date or subject (TXT-A / ICON-1).
2. **Every following sentence:** one *transformation* of the main shape (FILL-2, FILL-3 or FILL-6), with a camera move.
3. **Each "not X, not Y" or list:** ICON-3 (icons slam, then each gets an X).
4. **The question line:** darken everything around it (FILL-4), two-line TXT-E, punch-in.
5. **The "it happened before" line:** fast montage of old borders, 0.4–0.5 s each, with a tick sound per shape.
6. **The end of the hook:** the title.
7. **Check with `watch.py`:** motion p50 ≥ 5.5, still seconds ≤ 8 %, longest still ≤ 2 s.

## 9. Viral map videos studied with vidIQ + av_watch (18 Dec 2026)
Sources: vidIQ video_watch on "France's Borders Are Wrong" (General Knowledge), "Malaysia's Geography is INSANE" (253x breakout), "Why the UN Voted on a World Map" (134x);
av_watch pages of the user's Reisen, Bharat, Aerial-India and 5 s India-fill references.
- **Muted base, one bright subject.** Satellite/terrain base is desaturated (grey in Reisen, muted in France); only the subject country is a strong colour with a white glow edge. -> hook grade sat .6 under the flags.
- **Text is 1-4 words**, one consistent style per video, appears on the key beat only. Labels can run *along* a line or border (Reisen VEGETARIAN / NON-VEGETARIAN, Aerial "AP BEFORE 2014" along the coast) -> TXT-J rotated ntext along a border.
- **Pace:** footage docs change every 1.5-2.5 s; map docs every 3-5 s but the camera never stops (slow pans / gentle zooms). Our hook: motion p50 7.3, 2 % still seconds - inside the reference band (6-8).
- **Calm = premium:** simple fades, glows and slight scales; few flashes; no particles or shakes; SFX are soft whooshes on moves and light bass hits on text/icons (France), paper/page sounds on documents (UN).
- **Photo inside a territory** (Bharat: crowd photo masked into Uttar Pradesh) and **spotlight circle** behind a state - ideas for city/people beats.
- **Voice effects** used sparingly on key words (echo / reverb throw, radio for archive lines) - added to mix2.py as audio.vofx.

# REDRAWN reference style analysis

This file records what the user's reference shorts do, so that every map video
copies them. The videos studied were:
- Darien Gap
- 27 Years
- Mexico (empty)
- India / Bharat knowledge short
- 5-second India clip
- The user's own "Germany preview new style" (the channel's first video)

**Rule:** before building a beat, find the matching technique below and use it.

## 1. Camera (the biggest gap in the first America render)

Measured with ORB feature tracking, frame to frame, with a similarity transform per frame.

| video | time static | zoom median | zoom p90 | rotation p90 |
|---|---|---|---|---|
| Darien | 5 % | ~24 %/s | 126 %/s | 15°/s |
| 27 Years | 4 % | ~25 %/s | 132 %/s | 16°/s |
| Mexico | 10 % | | | 14°/s |
| India | 17 % | | | 19°/s |
| Germany (user) | 15 % | ~9 %/s | 29 %/s | 5°/s |
| America v1 (rejected) | **83 %** | | 4.6 %/s | 0.5°/s |

Rules taken from this:
- The camera never stops. Between big moves it drifts slowly (zoom in or out about 4–10 %/s, a little pan, a little rotation), and the drift alternates in and out.
- A big move is an ease-in/ease-out bell in log-zoom lasting 1–1.5 s, peaking at 250–600 %/s. In practice it is 5–20× zoom in about 1.5 s, with a heading swing of 5–12° during the move.
- A long pan zooms out in the middle and back in at the end, a "fly-to" arc.
- Reveals get a quick punch-in: about +15–30 % in 0.25 s, then a slow settle back.
- Fast moves have motion blur on the whole frame.
- India and Mexico tilt the camera (pitch about 50–70°) and fly low over the map. The Germany video is flatter. For long form, mix top-down (80°) with tilted (55–65°) shots.
- When a route is drawn, the camera follows the head of the line.

## 2. Sound

- Every big camera move carries a whoosh (high band) plus a sub/boom hit (low band) within 0.8 s.
  The median offset is 0 to +0.05 s from the move's speed peak.
- Text slams, pins and icons get pops, ticks or punchy hits. Counters tick.
- There are risers before big reveals, and a white flash goes with a hit.
- Loudness: Darien −16.5, Germany −13.8, India −14.1, Mexico −14.5 LUFS. Master at **−14 LUFS**, with music well under the voice.
- The music is a driving documentary underscore that is always present.

## 3. Text

- Heavy geometric sans (Montserrat ExtraBold/Black), ALL CAPS:
  - White, with a dark soft shadow or glow.
  - The second line in gold/yellow ("BEFORE IT WAS / GERMANY").
- Words slam in from a big scale with motion blur, settle with a small overshoot, then creep slowly larger.
- Names: huge neon word flies from full screen down to its place (Darien).
- Red tag box with a white word, then a typed word next to it ("27 years").
- Stat pills: a blue box holding yellow numbers ("25 countries", "47,000 km").
- Big counters: "74+ → 300+ STATES", "0 → 18 days", "77 → 160 km".
- Leader-line labels (dot, line, label), and a label with an underline.
- Lower-third dark translucent box (Mexico).
- Text lying flat on the map in perspective ("Pan-American Highway", "2 years").
- Red "NOT …" text with a neon X, and a "FAILED" rubber stamp.
- Typed speech bubbles for quotes.
- Text appears **only on key points** (names, numbers, dates). There are no running subtitles.

## 4. People

- Photo in a white-bordered hexagon or circle flies in from the camera, large and tilted, lands, then shrinks into a map marker (27 Years).
- Full-screen person cutout with white outline, name and a hand-drawn curved arrow (27 Years, and Napoleon in Germany).
- Circle iris shrinks the person into a round avatar on the map.
- A plain name tag is never enough: always show the face.

## 5. Map graphics

- Country or region fills:
  - Glossy fill with a white glow edge.
  - Neon fill.
  - Flag fill (the user asked for the flag inside the country when it is named).
  - Red vs blue blocs.
  - Hatch fills (red diagonal, green).
- Spotlight: everything else darkens and the subject glows.
- Mood darkening with a vignette.
- Animated dashed yellow routes with a glowing head and pulsing node rings.
- Glowing curved arrows.
- Pins: red pulsing dots with rings, and white circle pins with glyph icons that drop in.
- Big icon flies from the camera onto the map, then gets a red slash.
- Size comparison: a copy of one shape slides onto another.
- Measurement bracket or arrow with a counting number.
- Network lines from dots.

## 6. Transitions

- Opening: clouds part or a 3D globe on a star background.
- White flash on hits.
- Dark iris wipe.
- Paper tear for the end card, and a flash to a paper map.
- Fast whip zoom with blur between places.

## 7. Process rules (from the user's feedback)

- Re-read this file and re-watch the references before each new video.
- Render a short test clip and show the user before the full render.
- Deliver 1080p at 30 fps (the references are 30 fps), mastered at −14 LUFS.

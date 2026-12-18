# Sound library for "The Country That Moved" (Poland)

Every file here except the ones listed under "Shared" was generated with ElevenLabs for this video, one take each,
in December 2026 after the user's review of the first full cut (cinematic sounds, not UI pops; music made for the chapter).
Sound effects: model `eleven_text_to_sound_v3`. Music: model `eleven_music_v2_5`, instrumental.
`engine/scripts/mix2.py` reads this folder (one folder for every sound) and `../music_full.json` says which music plays where.

| File | Seconds | Prompt |
|---|---|---|
| tear.mp3 | 2.5 | Thick old parchment map slowly torn in half, long loud fibrous paper rip, close-mic, dry studio |
| rip.mp3 | 1.0 | Quick sharp rip of thick paper, single short tear, close-mic |
| subdrop.mp3 | 3.5 | Deep cinematic sub bass drop with dark rumbling tail, documentary trailer, no high frequencies |
| slide.mp3 | 1.0 | Vintage slide projector changing slide, single mechanical clunk and click, warm |
| quill.mp3 | 2.5 | Feather quill pen scratching on parchment, writing a long signature with a flourish, close-mic, quiet room |
| cheer.mp3 | 4.0 | Large crowd of people cheering and applauding inside a grand stone hall, joyful, reverberant, 18th century assembly |
| drums.mp3 | 4.0 | Military snare drums rolling and marching, army of soldiers approaching on foot, rising intensity |
| battle.mp3 | 5.0 | Distant 18th century battle, musket volleys, cannon fire and soldiers shouting, heard from far across a field, muffled |
| chains.mp3 | 2.5 | Heavy iron chains rattling and shackles locking shut, then a prison cell door slamming, echo |
| crack.mp3 | 2.5 | Large stone slab cracking apart and breaking into pieces, deep crunch and crumbling debris, cinematic |
| bell.mp3 | 5.0 | Single deep mournful church bell toll with a long natural decay, distant, cold air |
| dust.mp3 | 3.0 | Fine sand and dust blown away by a soft gust of wind, dissolving whisper, airy |
| thud.mp3 | 1.0 | Soft low cinematic thud, warm and deep, subtle felt impact, short |
| seal.mp3 | 1.5 | Hot red wax seal pressed firmly onto a paper document, soft squish then solid press thud on wooden desk |
| rumble.mp3 | 4.0 | Deep ground rumble of heavy land shifting and grinding slowly, tectonic, cinematic low end |
| drone.mp3 | 6.0 | Low ominous tension drone with distant metallic scrapes and a slow pulse, dark atmosphere, documentary |
| music_ch2.mp3 | 104 | Score for chapter 2 (the partitions): baroque harpsichord motif in D minor over low strings, timpani and brass; swell, menace, a hopeful turn, a stop, a snare march, then a cello and piano lament. Asked for 86 s, returned 104 s; music_full.json uses three parts of it (menace to "too late", march for 1793-94, lament from "crushed"). |
| music_ch1.mp3 | 72 | Chapter 1 (the giant Commonwealth): orchestral with baroque colour; noble rise, majestic peak at 33-38 s (army in Moscow), grandeur drains (fatal weakness), sly pizzicato (bribery), ominous build of three drum hits. |
| music_ch3.mp3 | 63 | Chapter 3 (the ghost state): solo piano and strings; fragile hope (Napoleon), sinking minor, two rebellious bursts then crushed, ghostly mist, tender inspiring piano/cello theme (Marie Curie). |
| music_ch4.mp3 | 87 | Chapter 4 (reborn 1918): hope rising, triumphant fanfare and bells at 15-22 s, warm momentum, darker undertone, battle peak at 56 s (1920), heroic resolve, proud but uneasy ending. |
| music_ch5.mp3 | 78 | Chapter 5 (1939-1945): secret pizzicato, invasion war drums at 12-21 s, sustained tension, near-silent cello (Katyn), desperate uprising peak at 55 s then collapse, mournful end. |
| music_ch6.mp3 | 105 | Chapter 6 (1945, the move): diplomatic clock pulse, heavy inevitable low brass, cartographic momentum, grand tragic peak at 62 s, lighter motif for renamed cities, solemn close. |
| music_finale.mp3 | 54 | Finale: calm modern piano and strings, slow build from 20 s, full-orchestra climax at 32 s ("a country moved"), warm hopeful theme, held chord fade. |

## Shared
All other .mp3 files are copies of the America video's library; their prompts are in `projects/america_10min/sfx/README.md`.

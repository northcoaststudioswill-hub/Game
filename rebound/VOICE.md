# Kip & Moxie: Concrete Kingdom · voice script

There are 30 spoken lines in four scenes, about 285 words in all. Every other line in the game stays as
on-screen text with the little babble sound.

## How it works

- Each line has an **id**. Save the recording as `voice/<id>.mp3`, next to `index.html` / `rebound.html`
  (for example `voice/op_kip_1.mp3`).
  Then run `python3 build.py`: the game only asks for files it knows exist, so with none it makes no
  requests at all.
- Any line without a file falls back to the babble and its subtitle, so you can record a few lines at a time
  and the game always works.
- A recorded line sets how long the shot holds: the line's length plus a short beat. Lines don't need to fit
  a set time. Read them naturally.
- The music ducks under a voice line automatically, and the subtitles always show.
- Moxie never talks. Its chirps, boings and growls are sound effects, so they aren't in this list.

**Recording tips**

- Mono, 44.1 or 48 kHz. MP3 at 128 kbps or better.
- Trim the silence at both ends; the game adds its own pause.
- Peak around −1 dB, and keep every line at about the same loudness.
- One line per file. Do two or three takes and keep the best one.
- Speak close to the mic, in a dry room (a wardrobe full of clothes works).

## The voices

**The Narrator.** A warm, worn storyteller: someone who has lived in Scrap City a long time, telling it to a
kid at bedtime. Low and unhurried, a little wry, never booming. Think late-night radio host, not movie
trailer.

**Kip.** About 12. A scrappy alley kid: quick, cocky on the surface, lonely underneath. He talks fast when
he's excited and goes small and quiet when something matters. He's not cool; he's trying. Natural, not a
cartoon squeak.

**Nana Rivet.** The plaza's grandmother. She has sat on the same bench for longer than anyone can remember,
knitting a scarf out of copper wire. Kind, a little dry, completely unimpressed by danger. She's showing the
new kid round her city and she's proud of every broken bit of it. Unhurried, with a smile in it.

**Mister Aurelius Gilt.** A stoat in a white suit. Silky, delighted with himself, very polite. He never
raises his voice and never sounds like a villain; he sounds like a man who already owns the room. He
savours his consonants. The menace is in how *friendly* he is.

---

## Scene 1 · The opening (new game)

A fly-over of Scrap City at dusk, ending on Kip asleep behind a soda billboard. Something falls out of the
sky.

| id | who | line | direction |
|---|---|---|---|
| `op_narr_1` | Narrator | Everything the world throws away rolls downhill... and ends up here. | Slow, settling in. A small smile on "ends up here". |
| `op_narr_2` | Narrator | Scrap City. Nobody runs it. Everybody fixes it. | Proud of the place. Three beats. |
| `op_narr_3` | Narrator | Once a year, one skater wins the Concrete Crown. | A little legend in the voice. |
| `op_narr_4` | Narrator | But lately... the lights keep going out. | Drops, quieter. A worry. |
| `op_narr_5` | Narrator | And somebody likes it that way. | Low, almost to himself. (We see a gold limo in the dark.) |
| `op_narr_6` | Narrator | Up on a roof, behind a soda sign, lives Kip. Nobody's kid. | Warm again; fond. A soft landing on "Nobody's kid". |
| `op_narr_7` | Narrator | Tonight, something fell out of the sky. | Hushed, a storyteller's lean-in. |
| `op_kip_1` | Kip | Huh?! Who's bouncing on my roof? | Woken up mid-dream, groggy, then indignant. |
| `op_kip_2` | Kip | You fell out of the sky. Stuff from the sky belongs to somebody. | Curious, a bit wary, talking to a ball. |
| `op_kip_3` | Kip | Yeah. Me neither. | After Moxie's sad chirp. Quiet, honest, a half-laugh. The heart of the game. |
| `op_kip_4` | Kip | "Moxie Cola. It bounces back." ...Moxie. That's you now. | Reads the billboard flatly, then decides. Warm. |
| `op_kip_5` | Kip | Okay. That's weird. ...Let's go see the city. | Moxie just turned into a skateboard. Stunned, then a grin you can hear. |

## Scene 1b · The First Day (straight after the Opening Line)

Nana Rivet waves Kip over to her bench on the plaza. As she names each place, the camera goes there. She
ends by giving Kip his first small job.

| id | who | line | direction |
|---|---|---|---|
| `fd_nana_1` | Nana | New in town? Everybody is, once. I'm Nana Rivet. I've sat on this bench since it was built. | Warm hello. Not a question she needs answered. |
| `fd_nana_2` | Nana | That's the Galleria. Best mall in the world, till the lights went out. | Fond, then a small drop on the last part. |
| `fd_nana_3` | Nana | Chip's tower. Nine floors, and no money for a tenth. | Dry. A joke she's told before. |
| `fd_nana_4` | Nana | The junkyard. The Clank gang lives there. Don't let them see that ball. | A grandmother's warning: lower, a finger raised. |
| `fd_nana_5` | Nana | And the canal. Dry for nine years. Best skating in the city. | A little mischief on "best skating". |
| `fd_nana_6` | Nana | Every lamp that goes dark, this city forgets a little more of itself. | Quiet. The one sad line. Let it sit. |
| `fd_nana_7` | Nana | But you came down off that roof like you meant it. People round here notice that. | Back to Kip; warmer. She's decided she likes him. |
| `fd_nana_8` | Nana | Go on, then. Show me what that ball does. Grind the fountain rim for me. | Bright, a little challenge in it. |

## Scene 2 · The work order (Act 1, after beating the Bulwark)

Kip grabs the Golden Doorbell from the junkyard. There's a gold card taped to it.

| id | who | line | direction |
|---|---|---|---|
| `a1_kip_1` | Kip | Got it! ...Huh. There's a card taped to it. | Victory, then curiosity. |
| `a1_kip_2` | Kip | "Gilt Holdings. Find the thing that fell from the sky. Big reward." | Reading aloud, slower, the penny dropping as he goes. |
| `a1_kip_3` | Kip | ...They mean you. Nobody's taking you anywhere. | To Moxie. Protective, quiet, firm. |

## Scene 3 · Meet Mister Gilt (Act 2, after beating Grimlamp)

Grimlamp's wreck has a Gilt Holdings plate on it. A gold limo pulls up and Gilt rises out of the sunroof.

| id | who | line | direction |
|---|---|---|---|
| `a2_kip_1` | Kip | Gilt Holdings. Same name as the work order. | Reading the plate, suspicious. |
| `a2_gilt_1` | Gilt | Bravo! I do love a city with a little... spark. | Applauding softly. "Spark" is a private joke: he's looking at Moxie. |
| `a2_kip_2` | Kip | Who are you? | Guarded. Short. |
| `a2_gilt_2` | Gilt | Aurelius Gilt. A friend of the lights. | Smooth as cream. A little bow in the voice. |
| `a2_gilt_3` | Gilt | Keep the plate, my boy. I'll be seeing a great deal of you. | Generous, fatherly, completely untrustworthy. |
| `a2_gilt_4` | Gilt | Both of you. | Lower, slower, still smiling. The only time the mask slips. |
| `a2_kip_3` | Kip | ...I don't like him. | After the limo has gone. Flat, certain, a bit shaken. |

---

**Adding the files to the shared link:** send me the mp3s, or drop them in `rebound/voice/`, and I'll
publish them with the game.

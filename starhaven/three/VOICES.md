# Voices: who sounds like what

Made with ElevenLabs (model `eleven_v4`). The key is held by the cloud environment for `api.elevenlabs.io`; it is never in
the code, the repo or the game. Only finished audio files ship. The narrator is not voiced: narration is shown (see `broll.js`).

**Accents:** mixed by place. Wren and Hollowmere plain and American; the star-courts British and grander.

| Who | Voice | How |
| --- | --- | --- |
| Wren | Jessica (`cgSgspJ2msm6clMCkdW9`) | Matter-of-fact, low, unhurried; dry. Never perky. **No breathiness in the words**; a breath between words is fine. |

## Wren: directing her

- Chosen take: "[matter-of-fact, low, unhurried] I'll bring back dinner. [the smallest smile] Seeds are your department."
- Keep to words like: matter-of-fact, low, level, clear, full voice, dry, firm, unhurried.
- Leave out: quietly, softly, whispering, tender, breathless, sighing, tired, warm and teasing. They put air into the words, or make her chirpy.
- Sad lines are played plain, not weepy. Angry lines get lower and slower, not louder.

## The cast

| Who | Voice | Always |
| --- | --- | --- |
| wren | jessica | matter-of-fact, low, clear full voice |
| nessa | sarah | plain American, older sister, tired but steady |
| lissa | kittie | young girl, plain American |
| corvin | knox | deadpan, unhurried |
| folk1 | matthew | gruff, kind |
| folk2 | martha | old woman, wry |
| folk3 | christopher | grave, neighbourly |
| folk4 | kittie | excited small child |
| caelum | george | wry, warm, close |
| mind | george | wry, warm, very close |
| thane | daniel | dry, scholarly, amused by everyone |
| iris | alice | warm, quick, knowing |
| garrick | logan | Northern English accent, blunt, big-hearted |
| vesper | callum | British accent, low, sparing with words |
| rowan | eric | refined British accent, golden, courteous, sure of himself |
| mirelle | matilda | British accent, weathered, matter-of-fact |
| lord | evan | refined British accent, languid |
| lady | smoky | refined British accent, amused |
| maid | hannah | British accent, brisk, kind |
| harpist | river | British accent, hushed |
| guard | murph | British accent, formal |
| herald | calvin | refined British accent, formal |
| king | monty | aristocratic, courteous, menacing, in no hurry |
| vael | kristen | vast, calm, cold, regal |
| tidelord | thaddeus | refined British accent, grave, proud |
| nerys | lily | poised, cool |
| keeper | christopher | West Country English accent, cheerful |
| brannoc | bill | West Country English accent, old sailor |
| baker | lauren | British accent, motherly |
| coral | kittie | British accent, small girl, excited |
| dusk1 | bella | British accent, lost, gentle |
| dusk2 | noah | British accent, old, gentle |
| dusk3 | matilda | British accent, brisk |
| dusk4 | kittie | British accent, small child, cross |
| lt1 | laura | London accent, street-seller |
| lt2 | chris | London accent, street-seller, cheerful |
| lt3 | maven | British accent, mysterious, dry |
| lt4 | roger | London accent, easy |
| lt5 | martha | British accent, old, kindly |
| lt6 | kittie | British accent, small girl |
| lt7 | noah | British accent, very old, wry |
| lt9 | will | London accent |
| hf1 | eve | British accent, warm, busy |
| hf4 | liam | British accent, shy |
| hf6 | jarin | British accent, sardonic |

## Making them

1. `python3 tools/voice_make.py RAW_DIR all` records every line that has no file yet (it costs credits; the whole cast was about 29,000). Lines already in the game are skipped, so RAW_DIR can start empty. For another take of somebody's lines: `voice_make.py RAW_DIR who --again` (into a new, empty RAW_DIR). `python3 tools/voice_lines.py` lists every line and its file name.
2. `python3 tools/voice_pack.py RAW_DIR` trims and levels them and makes `voice/*.mp3` and `src/voice_index.js`.
3. `python3 build.py`. When publishing the game, publish the `voice/` files beside `index.html`.

A line whose words change needs recording again: it is found by its exact words. Lines of one or two words get hardly any
direction, or the direction is read out. The mood given to a line in the story (`'sad'`, `'fierce'`) is its direction.
Test: `tests/voice.js` (it serves the game over http: opened as a file, there are no voices).

## How they are played

- A line on the screen waits (up to 7 seconds) for a voice still being fetched; the words are written as they are said (text speed Slow and Normal), and the mouth begins with the voice.
- What Wren answers, when it is picked, stays up as her own line until she has said it. A press still moves any line on.
- One passing remark waits for another to end. Packs are under half a megabyte, and four are fetched ahead.

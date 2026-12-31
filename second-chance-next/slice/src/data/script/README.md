# The script of THE FIRST HOUR

Everything anybody says between the first frame and the last press. The JSON files here are the source: edit them directly.

`<kind>/<id>.json`, in the formats of [`CONTRACTS.md`](../../../CONTRACTS.md): `talks beats quests flags cast lines`, and one new kind, `barks`. Test: `node tests/run.mjs --logic script`
(add `WORDS=1` for a count). **The loader only looks in `src/<department>/content/`.** Until it also looks here, only the test reads these files. The small fix is to let `contentFiles()` in
`tools/scan.mjs` walk `src/<department>/script/` as well, passing over `tests`; that was tried on a copy, and everything still passed. Then point the staging at these talks and `start` at the quest `friday`.

## Added to the formats

- **A verb may have its own `label`**: "Sign", "Ask what it costs", "About Nell", "Stop". Same button, other words. Without one it is the usual word.
- **`do` with words in it** is what happens in that silence: for animators and for whoever makes the sound. Never printed. `wait` is how long.
- **A call: a talk with `"radio": true`.** Nell, in the handset. The same rules as a talk, but the street stays in the player's hands: lines go by themselves, at reading speed; `press` is a tap of RB; `letlie` is what happens
  after about four seconds of not tapping. (With the setting that waits for ever, it waits.) A line that has not been said when a fight or a talk begins is dropped, and `r_...` says it was heard.
- **`play`**: when it comes. `on` is the moment, in words; `when` is the condition, which is checked; `wait` is seconds after. One at a time, and never within ten seconds of the last.
- **`"stop": true`** on `iggy_teddy`: STOP is on the screen from the first word, and pressing it during a line goes straight to that node's STOP.
- **`barks/<id>.json`**: things said in passing. `{ on, when, who, say, vo, effects }`. `vo`: over the picture, in the past tense, only at the start and the satchel. `once`: each line at most once a night.

## Hold RB

| | |
|---|---|
| Where am I going? | the `goal` of the current step of `quests/friday` |
| What have I got? | `talks/nell_have` |
| Pull it apart | `talks/nell_apart`: his theory, her arithmetic |

## Who starts what

| Talk | Where | When |
|---|---|---|
| `terms` | `tally_kneel` | after the first look at yourself |
| `beats/satchel`, then the fight | `satchel_1`, `satchel_2` | walking toward them; ends on the event `scene.satchel_fight` |
| `otis_door` | `step` | always; it knows which visit it is. The event `other.passes` comes with his answer: a step and a scrape, going east |
| `iggy_roof` | `tripod` | `!stood_ledge`, or whenever he has been bought |
| `teddy_car` | `teddy_car` | always |
| `iggy_teddy` | `tripod` | `teddy_asked !iggy_told`, on coming up on the roof |
| `iggy_again` | `iggy_again` | `iggy_told stood_ledge !iggy_moved` |
| `clerk` | `shelter`, in that minute | always |
| `envelope` | `envelope` | `entered:friday !has_envelope`; ends on `scene.envelope`, then the picture in `lines/last_press` |

`falls` is counted by whoever knocks him down, before `nell_up`. In a call of a fall, the fourth and every later one starts from the top.

## If you edit

- 90 letters a line. Seven lines, then something happens or somebody may answer. Hands in every scene.
- Hands are `still` for fear and nothing else, and more than one person here is afraid of something.
- `otis_door#said`, `#who_else`, `#again`, `iggy_roof#said` and `iggy_again` are evidence. Ask the puzzle designer before moving a word. Nobody in this hour says that anything is right, wrong or odd.
- Under the awning nobody speaks.
- Jokes that have been used up. Nell working out where he is from a sound: five in the hour, no more. Somebody asked "which?" and saying the left: once, and it is the heater. The sevens on the slip: Otis and the clerk only. Nell writing down that he said nothing: twice.
- When a bought man has spoken, Nell asks how it felt and never where it does not add up.
- A quip in the street may be wrong about what a thing means. It may not be wrong about what the player saw happen.

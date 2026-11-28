# Mistake Bay

A couch party game that generates a sitcom live. There is no set story: each episode is assembled from the cast's own lines, plot shapes with holes in them, the town's memory of earlier episodes and what the couch chooses.

`index.html` is the playable build (one file, no dependencies). After editing anything in `src/`:

```
python3 build.py
node test/soak.mjs 800     # generates 800 episodes with random choices and checks every line
```

## How an episode runs

Cold open, title, act one, a choice, the fallout, a sideline interview, "meanwhile" (the couch picks which guest star to cut to), act two, a second choice, a network note (a twist the couch drops in), act three with the twist and the guest crashing in, a tag, credits with the ratings.

- **Choices** rotate round the names entered on the menu. 1, 2, 3 to pick; 0 lets the algorithm write it; 25 seconds on the clock.
- **Laugh / Boo** (L / B) any time. They move the ratings, and a boo gets answered by whoever is talking.
- **Couch actions**: the teal buttons under the screen fire mid-scene and write new dialogue for whoever is on stage: keep it going, start a fight, make them make up, make it weird, somebody walks in, throw somebody out, somebody confesses, get filthy, go dark, lose your shit, rip a dab, FaceTime somebody, Mort vs the Mayor, confessional, cutaway gag, throw to the booth. Up to three can queue.
- **Voices**: every character is given a different spoken voice from the ones the device has (`LE.VP` in `src/audio.js` says who should sound like what), with their own pitch and speed. If the device has no spoken voices, each character gets a synthesized cartoon voice instead. Tap anyone on the cast page to hear them.
- **Direction**: each line gets a shot (wide, medium, close-up, extreme close-up, two-shot, low angle, a tilted frame during fights), and punchlines cut to a reaction on someone's face, main cast first. Twenty-one sets, drawn as layered paper cut-outs. The booth appears as a picture-in-picture at the side.
- **Scene types**: confessionals to camera, cutaway gags, a running gag in three beats, a Channel Six news card built from the town's state.
- **Sound**: the audience can be big laughs only (default), a full laugh track, or off. Music cues are synthesized per set and can be turned off.
- **The town so far** (menu): Dome day, Mayor's approval, swear jar, who likes who, running gags and the season's history.
- **The booth** (Hal and Nigel) comments from the episode's numbers, the way Front Office's booth does from a game's.
- **The script** is typed beside the stage as it is performed, and can be copied at the end.
- **Seasons** save in the browser: relationships, town flags and "previously on" carry over.
- **Rating**: TV-MA is uncut. TV-14 bleeps and blanks the swearing. The swear jar counts either way.

## Files

| File | What it holds |
|---|---|
| `src/cast.js` | The twelve regulars, their line pools, the pair exchanges, the voice rules |
| `src/guests.js` | Thirty-three guest stars from the other games, each with a scene; the booth |
| `src/layers.js` | Extra layers on each regular: `take`, `conf`, `dark` pools |
| `src/more.js` | Three more premises, cutaways, running gags, the therefore/but bridges, news headlines |
| `src/wild.js` | Mort as a regular, the Mort and Mayor feud, June as H.R., Brick's bro rule, rants, booth cut-ins, three wilder premises |
| `src/crew.js` | Recurring segments: the dab sesh, FaceTime calls, the Mayor's campaign, Brick and Gary on the job |
| `src/edge.js` | Lines lifted from the games' own source, harder cutaways and cold opens, five more sets |
| `src/improv.js` | The improv engine: moves, topics, facts, generated plots, triggers, endless mode |
| `src/acts.js` | Physical actions: the sesh ritual, job-site work, the words that trigger animations, what people hold |
| `src/deep.js` | Brick and the J, "I supervise", his business ideas, Zeke's broken game, and Sav |
| `src/feed.js` | Online culture: the audit podcast, Stale & Unfit, the pile-on, the face-rating streamer |
| `src/town.js` | Time cards, episode goals and lessons, Zeke and his dog, Mort's soul contracts, the Mayor's hearing, six more places |
| `src/extra.js` | More material: the bong beat, wedding and spawn segments, topics, ideas, patches, scenes |
| `src/meta.js` | Everything around the show, no DOM: memory, episode archive, predictions, the simulated audience and the network. See `docs/SYSTEMS.md` |
| `src/metaui.js` | The remote: the drawer, alerts, menu toggles |
| `src/plots.js` | Premises, cold opens, tags, twists, reviews. The line grammar is at the top |
| `src/engine.js` | Casting, the episode generator, memory, ratings. No DOM, so it runs in node |
| `src/stage.js` | Sets and characters, all drawn in code (`LOOKS` restyles anyone) |
| `src/audio.js` | Synthesized audience, bleep, stings, optional spoken voices |
| `src/main.js` | The director: performs cues, captions, choices, credits |
| `docs/BIBLE.md` | Who each character came from, what was kept and changed, what was left out |

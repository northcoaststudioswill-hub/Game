# HALF UP FRONT: Handoff

*Dec 26, 2026. Read this first, then INVENTED.md, then README.md for the code.*

---

## 1. What this is

A frantic couch co-op game for one to four players on one screen, set in Mistake Bay.

Brick opens a terrible business. The crew builds it in 48 seconds, half from new junk and half from the
wreckage of the last one. It opens for 85 seconds. They serve customers, tape it up and make rent. Then it falls
down, and they have 20 seconds to drag the good stuff to the tarp. Whatever they save is what they build the next one from.

Seven jobs make a season. Bots fill the empty seats, so it works alone too.

| # | Business | Where | What makes it different | Rent |
|---|---|---|---|---|
| 1 | Brick's Bounce House | The Gas-N-Go lot | It runs on air. Work the pump | $360 |
| 2 | Tub Daddies | The motel pool, drained | Nobody gets out of a tub. Haul them | $460 |
| 3 | Beef & Friends Petting Zoo | Behind June's farm stand | Beef works a line alone until he is bored | $490 |
| 4 | Midnight Sushi | Behind the strip mall | No plate, no sale | $560 |
| 5 | The Luckier Dome | Next door to the Lucky Dome | Keep holding and the bet grows, or vanishes | $570 |
| 6 | Till Dome Do Us Part | St. Dome's back lawn | It takes two. Throw out anyone who objects | $590 |
| 7 | The Everything | Brickland | All six at once, then the Grand Organ | $540 |

Also in it: a guided first shift, three difficulties, nightly problems from season two, cold-open scenes, hats to buy,
Channel Six stills, photo mode, and the Junk Fight (a versus mode).

**Crew:** Gary, Zeke, June and Lil Cache from the start. Volt, Trish, Kael and Mort are hired after 1, 3, 5 and 7 finished jobs.

## 2. Current state

- **Playable start to finish.** The live copy and this folder are the same build.
- **Live page (private to Will):** https://claude.ai/artifact/WDjTubsQKDGHNJZfbN7BCx
- **GitHub:** `half-up-front/` in the `Game` repository, branch `claude/clever-cori-6k5v1k`. Not merged. No pull request.
- **Tests:** all 39 groups pass, 433 checks. That run was made from an unpacked copy of the handoff zip, on Dec 26.
- **No human playtest is on record.** See section 5.

## 3. Will's rules

Standing direction. Do not undo these without asking.

**The game**
- Not a driving game, and not a mystery game. Both were pitched and turned down.
- Third person, with split screen for two or more players.
- The camera is there to show off the characters.
- Couch co-op and Xbox controllers have to work properly, menus included.
- Brick wears a **visor**.

**How things should look**
- Look at each character *on their own*, up close. One fix for everybody went wrong: all the hats were raised to clear the
  eyes, and Will sent it back because some had been fine.
- Check heads from the front, side **and back**, with the mouth **shut and open**. Will caught bald gaps behind and lips in the wrong place.
- No clipping: hats and eyes, hair and mouths, hands and faces.

**The world**
- Mistake Bay only. No Pocket Lantern or crossover characters.
- Brick says "bro" on every line. His real name is Bartholomew.
- Gary says "Yep." He gets one true sentence an episode, and it goes on the invoice.
- HER, Diane and Saphhy's parents are never seen. Never explain the J.
- Mort's jokes are clocks, souls and bad manners. No gold.
- No real people. No jokes that lean on stereotypes about Jewish people.
- Crude, fast and warm underneath. Do not clean it up. Nobody learns a lesson for long.
- Anything invented gets written down in INVENTED.md so Will can strike it.

**Talking to Will:** short and plain. Say what changed, what was not tested, and what went wrong. Ask one question at a time.

## 4. Waiting on Will

1. Is **Linda** all right as a cameo in the lake? The lore says she is retired from the show's regular cast.
2. Does **Desmond** look right with hair? He was bald until Dec 25. Gary, Vern and Todd were also given hair under their hats.
3. From the side, lips stop about halfway along the cheek. Right, or should mouths be shorter?
4. What **frames a second** does Settings show, and on what device?
5. Does a **real controller** light up the Controller page?

## 5. What nobody has checked

- **A real computer, phone or tablet.** Every test ran on a machine with no graphics card, so real speed is unknown. The game
  lowers its own picture quality when it runs slowly.
- **A real controller.** All controller tests use pretend ones.
- **How it sounds.** Music, voices and effects are made in code. No person has reported back on them.
- **Whether it is fun, and whether the rent is fair.** Balance comes from bots and scripted players.
- **Safari and Firefox.** Only Chromium was used.

## 6. Known rough edges

- The town got more detailed on Dec 26. One player costs roughly 50 more draw calls a frame than before (about 220 became 270).
  Split screen is about the same.
- About 1 time in 20, Beef is standing at a busy line or a broken wall, and pressing Use does that job instead of picking him up.
  Taking a step fixes it. It has always done this. Not changed, because the other choice would have people picking him up by accident.
- When someone stands between the camera and a player, they are drawn with holes so you can see through them. You can see
  inside their heads a little. That is on purpose.
- One shader is still built the first time job 4 opens, which may be a tiny hitch.
- In `rate.js`, the line `!! bots: tape` is normal. It only runs a few games, so the count wanders.

## 7. Good next steps

1. Get it in front of people with a controller, and fix what they trip over.
2. Then speed, if the number from question 4 is low. Start with fuzz layers and the crowd.
3. The town behind the lot could take more: the motel up close, Gutter Lanes, the farm stand.
4. The backs of customers' clothes, and hands and shoes, have not had the close-up treatment heads had.

## 8. Running the tests

The game needs nothing. The tests need Node and Playwright:

```
cd tests
npm install
npx playwright install chromium
node all.js          (everything, about ten minutes)
node all.js rules    (the quick ones, about three)
node all.js xbox     (controllers)
```

- Do not run anything heavy next to the suite. Tests time out, and it looks like a real failure.
- `heads.js` is the one that guards eyes, hats, hair and mouths. `lake.js` guards the lake.
- Tools for looking: `studio.js` (heads), `mouth.js`, `poses.js`, `hatsheet.js`, `things.js` (junk), `lots.js`, `town.js`.
  They save pictures into whatever folder you run them from. Passing tests are not enough. Look at the pictures.

## 9. Updating the live page

It is a private claude.ai artifact. Send only the files that changed, and always as a new version of the same page so the link and
people's saves survive. `tests/`, the `.md` files and `package.json` do not go up.
Saves live in the player's browser under names starting `halfupfront.`

# OFF SEASON, cold playtest 1 (Holm)

Build: `dist/offseason-3`, frozen. Later fixes in `offseason/` are not tested here.

**Would a Rust player recognise it within a minute? Yes.** Rock in hand, trunk ahead, bright crack, hatchet. **Grade: 6 out of 10.** The loop is there. The mouse, the goal line and the end of a fight let it down.

## How I played
Real keys and mouse sent by script, touch events for the phone. The script read positions from `__off` to steer. No teleport, no gifts, no faster clock. Fresh world each run. The game ran at 2 to 8 frames a second, so times are game seconds and I can't judge smoothness, sound or feel in the hand. A script that knows where things are is quicker than a person.

| Step | Result | Game time |
|--|--|--|
| Hatchet | made | 15 s |
| Foundation, doorway, locked door | placed, 120 stalk and 5 scrap | 54 s |
| Bot fight | Marlo, plot 7: 100 to 17 health, then he ran. I lost 36 | hits over about 4 s |
| Death | stood still beside the first creature | 39 s from first hit |
| Pack back | 31 m from the shore, reached and opened | about 8 s after waking |
| Phone | woke, walked, swung, opened bag and build bar | no trunk hit |

**Not played:** a closed room, opening the door (I pressed E from 3.1 m, reach is 3), claim box, emptying the pack, killing a bot, guns, raids, ferry, night.

## Ten worst, ranked
"Played" means I saw it happen. "Code" means I read it.

**1. The crack lies.** Played and code. It lights on any node within 2.6 m at any angle, but a swing reaches only the front cone. I held the button beside a lit trunk: 0 stalk, and the misses carried me 2.5 m past it.
- File: `combat.js` `stepFocus`, `player.js` `start`. Owner: **Voss**
- Change: skip nodes more than .9 rad off the camera; swing at `focus.node` when `focus.near`; no lunge with nothing to hit.
- Voss says this is fixed (07:26). I have not retested.

**2. Mouse look is dead after you close the bag.** Played: hatchet made, Tab, pointer lock was off. `openBag` releases the lock and nothing takes it back. The click that does also swings your tool. Same after the title and the pack.
- File: `bag.js` `closeBag`, `hud.js` `closeMenu`, `start.js` `start` (**Okafor**); `input.js` mousedown (**Marchetti**)
- Change: ask for pointer lock in those three when `!G.touch`. In `input.js`, once a lock has ever succeeded, a click that only regains it must not press `light`. Keep today's behaviour where the lock is refused.

**3. The goal line ignores what you did and hides the price.** Played: my locked door was up and it still said "Sleeping bag: 0 of 30 fibre". Code: steps run in strict order, a closed room with claim box costs 320 stalk and 13 scrap, no line mentions barrels, and "Then a roof" is never checked.
- File: `start.js` `STEPS`. Owner: **Okafor**
- Change: let a later finished step complete the bag step. Add "Break barrels: n of 13 scrap" and "Stalk for a room: n of 280". Require `did['p:roof']` and three walls as well as the door.

**4. A beaten bot gets away with the loot.** Played: Marlo at 17 health went from 1.3 m to 11 m in 5 s while my breath fell to 0. Code: he flees at 6.1 m/s. I sprint at 6.9, but it costs 11 breath a second near a foe.
- File: `bots.js`, flee branch and `go`. Owner: **Voss**
- Change: under 35 health, no hurry and speed times .85 (3.7 m/s against your run of 4.7).

**5. Your own back hides the enemy.** Played: at 1.5 m the first creature was two legs sticking out from behind my suit. Without lock-on the shoulder offset is only .45 m.
- File: `camera.js`, `sideNow`. Owner: **Voss**
- Change: when a hostile is within 4 m and nothing is locked, add .5 to the offset, as lock-on already does.

**6. Nobody teaches the fight.** Code: no line in the first minute names roll, heavy or lock-on, and nothing calls `hint()`. The death sheet scolds "You did not roll" to somebody never told how.
- File: `start.js`. Owner: **Okafor**
- Change: first time a foe is within 8 m, `hint('Q locks on. Space rolls. Right click hits hard')` until one is used. Use the pad and phone names there.

**7. Phone build keys show the wrong pictures.** Played. Strike shows a rock while it places. Heavy turns the piece but shows a down arrow, while Roll shows a turning circle. The Bag key looks like a padlock.
- File: `keys.js`, `icons.js`. Owner: **Okafor**
- Change: while `G.building` is set, Strike shows the piece, Heavy the turning circle, and Roll is hidden. Redraw the bag.

**8. Building refuses without saying what is wrong.** Played: with 90 stalk, six tries near two trunks gave "Something is in the way". With a doorway up 2.7 to 4 m away, six tries gave "Needs a doorway", because I was not facing it.
- File: `base.js` `canPlace`, `snap`. Owner: **Castellan**
- Change: name the blocker ("A trunk is in the way"). For doors, widen the search from 3 to 4.5 m, and say "Face your doorway" when one is near.

**9. The first creature is no threat.** Played: I stood still and it needed 39 s to kill me, 9 damage every 3 s or so. Good as a lesson, too soft for a soulslike.
- File: `staff.js`, `crab`. Owner: **Doyle**
- Change: `cool` from [.9, 1.8] to [.2, .6]. Keep damage (9) and wind-up (.65 s), so it stays fair. Pass test: standing still kills you in about 25 s (my estimate).

**10. Words that trip you.** Played. "Hit a trunk" pays "Stalk". The sheet says "spitter, 9", a code name. The desktop bag says "Tap". "Your key is in it" sounds like you are locked out, but your own door still opens for you (code).
- File: `start.js`, `bag.js`. Owner: **Okafor**; creature names, **Doyle**
- Change: "Hit a trunk for stalk". Give creatures a display name. "Click" on desktop. "Whoever takes your key tag can open your door."

## For Fitzgerald
A locked door at 54 s against your target of under 6 minutes. My script wastes no steps, so don't move numbers until a person has been timed.

## Pictures
`shots/holm/`: `gather.png`, `bot-fight.png`, `death-pack.png`, `base.png`, `phone.png`. In `death-pack.png` the squeezed sign is my doing: I resized the window during the run.

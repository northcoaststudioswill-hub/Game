# Playtest 1: Nine Seconds Late (Sørensen, cut short)

Stopped early on the boss's order. Shots: `shots/sorensen/`. Read this first:
- The test machine drew 2 to 5 frames a second, so I did not judge combat rhythm, hit-stop or sound. No console problems in any finished run.
- I jumped between places with the test helpers. I did not walk the long route or play ten continuous minutes.
- **I never saw the take-it-or-leave-it choice in play.** Three scripted attempts failed: one died about two seconds in, before an echo is recorded; in the other two my script killed the husk and lived. Those two are my script's fault, not the game's.
- Causes marked "read" come from the code, not from something I watched.

## Why it wasn't felt (my reading; the owner gave no reasons)
1. The idea is explained before it is felt: the first card says "Go to the pale one. It is already dead" while that echo is off the screen or a sliver at its edge (`03-hands-off`, `p2-start`).
2. The hook needs a death, a walk back and a card of text before it pays, and I never reached that choice in three scripted attempts.
3. What fills the wait is a small figure on wide blue-grey ground, with paper cards over the fight (`06-fight-1`, `16-splicer2`).

**Closest to fun:** swinging beside the stranger's echo on the first husk, both numbers popping on the same body: 20 mine, 5 its (`p3-fight`).

## Problems, worst first
| # | Saw | Cause | Change | Owner |
|---|---|---|---|---|
| 1 | "Go to the pale one" with no pale one in view, worst on phone (`03`, `p2`) | spawn x=0, echo x=9, `mapdata.js` SPAWN and FIRST_ECHO | echo about 4 m from spawn, inside the phone frame | Whitcomb |
| 2 | The echo choice comes only after dying and returning | design | give the choice in the first minute, on the stranger's echo | Okafor |
| 3 | J swung away from the husk after I clicked "Wake up" (`06-fight-1`) | read: `player.js` aimTarget/wantAngle use the last mouse position even for J and K | keyboard attacks ignore the mouse | Okafor |
| 4 | Cards sit over the husk and the player (`06-fight-1`, `09`) | `onboard.js` pins the card to the target | dock cards clear of the fight | Whitcomb |
| 5 | Two cards at once at the door, both saying kick it (`09`) | onboard tag plus HUD tag | drop the onboard one | Whitcomb |
| 6 | "T-09" upside down as you walk to the door (`08`) | stencils are drawn in `render.js` (line 169 on); I did not trace who sets the angle | turn it 180 degrees | Tull, with Whitcomb |
| 7 | Death sheet said the echo holds your 36 scrap; no echo existed, scrap was kept | read: `echoes.js` skips recordings under 12 samples, `hud.js` die() does not check | say so when nothing was recorded | Okafor |
| 8 | "W A S D to walk" returned after the door fell (`11`); I had teleported, so it may not happen on foot | `walked` under 3 in `onboard.js` | retire it once the door opens | Whitcomb |
| 9 | Relay panel cuts the recorder in half (`13`) | `.w-sheet` over `#strip` | hide or shift the strip while open | Whitcomb, Okafor |
| 10 | Phone relay: "Stand up" is below the fold (`p6`) | sheet longer than the screen | pin the button to the bottom | Whitcomb |

## Keep, whatever comes next
1. The title: LATE printed late, on telemetry paper (`01-title`).
2. The suit, the relay and the lit bulkhead: hard science fiction. Nothing in my shots read as medieval.
3. An ally fighting beside you in the first fight.

Door joke: the kick and fall work, but I teleported to the far side, so I cannot say whether the long walk makes it land.

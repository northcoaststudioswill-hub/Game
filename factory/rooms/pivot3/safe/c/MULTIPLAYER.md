# Putting a network under HIGH WATER

Bots already are the other players: same actor shape, same inventory, same actions. A real person replaces a bot by driving its actor.

**What the world is.** `W` in `js/state.js` is plain JSON: `pieces`, `boxes`, `nodes`, `ferry`, `grudges`, `log`. Meshes, solids and floors are derived from it: change `W`, call `base.redraw()`, and everything stands where it should. `save.snapshot()` is the complete state in one object, and it's what a server would keep.

**Houses move.** `W.houses[plot]` is one offset `{x, y, z, vx, vz, state}`; a piece keeps its place in the house in `p.l`, a box aboard in `b.l`. World coordinates (`p.x`, `b.x`) are derived by `house.js` after every move, so send houses, never pieces, when the sea is up: eight offsets ten times a second is the whole fleet. The server runs `tide.js`, `house.js`, `line.js` and `hotel.js`; clients interpolate the offsets and carry riders with them. Send people standing on a deck in house coordinates (`a.deck` plus the offset), or they will slide on every late packet.

**Where changes happen.** One function per action, all exported by `js/actions.js`:
`gather craft use equip` | `place upgrade repair takeDown damagePiece plant openDoor rekey` | `loot store drop die` | in `line.js`: `fire haul letGo cut`
Each takes the actor first, checks every rule itself (reach, cost, claim, key), then changes `W` and emits an event. Success returns the result, refusal returns a sentence. Nothing else may write to `W` except `away.js` (rot, raids), `event.js` (drifting crates), `tide.js` (the clock) and `house.js` (where houses are).

**The plug.**
1. **Server owns `W`.** Run the same `actions.js`, `base.js`, `economy.js` and `away.js` in Node; they need `nav.js` and `map.js` but no screen (`test/bots.test.mjs` already runs them headless).
2. **Client sends intent, not results:** `{do: 'loot', args: [boxId, 'metal']}`. In the client, wrap the exports of `actions.js`: send, play the sound and swing at once, wait for the answer before showing items.
3. **Server broadcasts** the changed piece, box or node with a rising version, and the event. The client writes it into `W` and re-emits it. Listeners for sound, HUD and effects don't change.
4. **Actors:** send `x y z yaw pose p weapon hp` ten to fifteen times a second. Remote people go into `G.enemies` with `kind: 'player'` and their own `team`; combat, lock-on and drawing already accept them.

**Decide on the server, never on a client:** who won a loot (first intent wins, the second gets "Somebody got there first"), damage, node yields, deaths, drifting crates. `Math.random` in `gather`, `roll` and `event.js` must run there only.

**Must change first**
- `nid()` counts on one machine. Let the server hand out ids.
- `plot` is fixed at 14 for the player (`MY_PLOT`). Give each account its own; key tags follow by themselves.
- `rest()` moves the shared clock. With several people, only heal.
- `save.js` moves every house after a long absence (`adrift`). On a server the sea simply keeps running; drop it.
- Hit checks run on the attacker's machine. Have the server check distance, swing timing and line of sight (`nav.sight`, `base.pieceHit`).
- `save.js` keeps one world per browser. Keep the settings, drop the world.

**Already safe:** upkeep and time away are pure functions of the clock (`away.settle`, seeded dice), names reach the screen as text and not HTML (still check item ids against `ITEMS` before accepting them, icons are looked up by id), and a save with broken parts loses those parts only.

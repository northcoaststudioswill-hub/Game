# Putting a network under LAST CALL

**The boat is the easy part, because it never moves.** All positions are in one frame: the ferry is z 0 to 66, the beach is z < -10, whatever the clock says. When they part, `G.trip.gap` only changes what each screen draws (`offZ()` in `state.js`): people aboard see the beach slide away, people ashore see the boat go. So a server never sends a moving floor, only `G.trip` (phase, stop, place, left, by, captain, apart), a few times a minute.
- The server runs `voyage.js` and is the only one allowed to call `pullHorn`, move the phase on, or decide who is in `missed`.
- `together(a, b)` in `state.js` is the rule for who can touch whom while it's at sea. Check it on the server for every blow, shot, loot and rope.
- **One thing to decide first:** today a beach comes back only for the one player who was left on it. With eight people, some aboard and some ashore, two answers work: the left-behind ride a dinghy to the next stop, or each beach gets its own short night. The first is simpler and kinder.

The rest is OFF SEASON's, and still true.

Bots already are the other players: same actor shape, same inventory, same actions. A real person replaces a bot by driving its actor.

**What the world is.** `W` in `js/state.js` is plain JSON: `pieces`, `boxes`, `nodes`, `ferry`, `grudges`, `log`. Meshes, solids and floors are derived from it: change `W`, call `base.redraw()`, and everything stands where it should. `save.snapshot()` is the complete state in one object, and it's what a server would keep.

**Where changes happen.** One function per action, all exported by `js/actions.js`:
`gather craft use equip` | `place upgrade repair takeDown damagePiece plant openDoor rekey` | `loot store drop die`
Each takes the actor first, checks every rule itself (reach, cost, claim, key), then changes `W` and emits an event. Success returns the result, refusal returns a sentence. Nothing else may write to `W` except `away.js` (rot, raids) and `voyage.js` (the crossing).

**The plug.**
1. **Server owns `W`.** Run the same `actions.js`, `base.js`, `economy.js` and `away.js` in Node; they need `nav.js` and `map.js` but no screen (`test/bots.test.mjs` already runs them headless).
2. **Client sends intent, not results:** `{do: 'loot', args: [boxId, 'metal']}`. In the client, wrap the exports of `actions.js`: send, play the sound and swing at once, wait for the answer before showing items.
3. **Server broadcasts** the changed piece, box or node with a rising version, and the event. The client writes it into `W` and re-emits it. Listeners for sound, HUD and effects don't change.
4. **Actors:** send `x y z yaw pose p weapon hp` ten to fifteen times a second. Remote people go into `G.enemies` with `kind: 'player'` and their own `team`; combat, lock-on and drawing already accept them.

**Decide on the server, never on a client:** who won a loot (first intent wins, the second gets "Somebody got there first"), damage, node yields, deaths, what lies on each beach. `Math.random` in `gather`, `roll` and `voyage.js` must run there only.

**Must change first**
- `nid()` counts on one machine. Let the server hand out ids.
- `plot` is fixed at 14 for the player (`MY_PLOT`). Give each account its own; key tags follow by themselves.
- `rest()` moves the shared clock. With several people, only heal.
- Hit checks run on the attacker's machine. Have the server check distance, swing timing and line of sight (`nav.sight`, `base.pieceHit`).
- `save.js` keeps one world per browser. Keep the settings, drop the world.

**Already safe:** upkeep and time away are pure functions of the clock (`away.settle`, seeded dice), names reach the screen as text and not HTML (still check item ids against `ITEMS` before accepting them, icons are looked up by id), and a save with broken parts loses those parts only.

# OFF SEASON: contracts (v2, seven people; owners are in OWNERS.md)
**It's Rust, but every key has your address on it.** A dead holiday colony on a drained alien sea. Kill somebody and their pack holds a key tag: their plot number and the way through their door. So does yours. Do is Rust, feel is soulslike, look is hard sci-fi, third person. Bots are the other players, and the title and menu say they are bots.

## Files in `offseason/js/`
| Who | Files |
|---|---|
| marchetti | `main state items actions event survive` (item table, inventory, gather, craft, eat, bandage, food, cold, rest, ferry clock) |
| okafor | `hud screens start input` + `index.html style.css` |
| castellan | `base save away` + `MULTIPLAYER.md` |
| whitcomb | `map` (all places, node spots, loot spots, bot plots, hotel layout, `path`) |
| hollis | `models* world* nodes pieces batch` |
| tull | `sky landmarks held fx`, light and budget. Agree the hand-over of world-sky.js and fx.js with Hollis and Voss |
| voss | `player camera combat enemies bosses bots guns audio` |
Every file may export `init()` and `update(dt)`; main.js calls them if they exist and survives a file that is missing or throws while loading. Do not statically import something that isn't there yet: check `main.js` stubs first.

## Actors (Voss's shape, plus mine)
`{id, kind:'player'|'bot'|'guard'|'boss'|creature, team, name, look, inv:{item: n}, hot:[item x6], weapon, hp, maxHp, stam, food, cold, plot, baseId, bed:{x,z}|null, x, y, z, yaw, pose, p, armed, dead}`
`weapon` is the item in hand (one name, everywhere), `'none'` for bare hands. All non-player actors live in `G.enemies`; bots also in `G.bots`. `inv` is the whole inventory: one dictionary, no slots. A key tag is the item `tag:<plot>`, for example `tag:7`. Your plot is 14.

## World: `W` in state.js, plain JSON, saved whole
`W = {v, born, t, seq, pieces:{id:P}, boxes:{id:B}, nodes:{id:N}, ferry:{next}, log:[{t,s}]}`, ids from `nid('p')`.
- `P {id, k, tier, x, y, z, r, hp, maxHp, owner, plot, open}`, r = quarter turns. **3 m grid, world aligned.** Foundation top at y + 0.25; wall, doorway, door 3 wide, 3 tall, on cell edges; roof at 3 m.
- `B {id, k:'pack'|'crate'|'loot'|'hold', x, y, z, inv, owner, plot, name, t}`
- `N {id, kind, x, y, z, r, h, hp, maxHp, back}`; runtime only: `hitT hitX hitZ sweet fallYaw`, `v` (Hollis's handle). Kinds: `trunk ore scrapore barrel fibre`.
Drawn handles never go into W: keep them in a Map beside it.

## Ids
Materials `wood fibre stone metal scrap alloy powder` | food `meat ration` | `bandage` | hands `rock hatchet pick spear cutter maul` | guns `pipegun` (crude, `shell`) `rifle` (real, `slug`) | `bag` sleeping bag, `charge` breaching charge | `tag:<plot>`
Pieces, tiers 0 scrap 1 alloy 2 armour: `foundation wall doorway door roof`; untiered: `box` (claim, eats upkeep) `crate` `bed` `bench` `light`

## One function per action. Player and bots call the same ones. Failure returns a string that says why; success returns the result.
`actions.js` (marchetti)
- `gather(actor, node, {dmg, tool, sweet, streak})` -> inv gained. Voss calls it once per blow that lands
- `craft(actor, item)` | `canCraft(actor, item)` -> true or why | `use(actor, item)` eat, bandage, lay the bag
- `equip(actor, item)` | `give(actor, inv)` | `take(actor, need)` -> bool | `has(actor, need)` | `nodesNear(x, z, r)` -> N[]
`base.js` (castellan)
- `place(actor, k, x, z, r)` | `canPlace(actor, k, x, z, r)` -> true or why | `snap(actor, k, yaw)` -> `{x, y, z, r}` for the ghost
- `upgrade(actor, piece)` | `repair(actor, piece)` | `damagePiece(actor, piece, dmg, tool)` | `openDoor(actor, piece)` own plot or its tag | `plant(actor, piece)` breaching charge
- `loot(actor, box, item?)` everything if no item | `store(actor, box, item, n)` | `drop(x, z, inv, info)` -> B | `die(actor, by)` everything carried plus your tag in one pack, Voss calls it once
- `piecesNear(x, z, r)` | `boxesNear(x, z, r)` | `pieceHit(x0, y0, z0, x1, y1, z1)` first solid piece on a line, for bullets | `claimAt(x, z)` -> box piece or null | `floorAt(x, z)` -> height or -99. Hollis: `heightAt` = max(ground, floors.at(x,z)), base.js sets `floors.at`
`map.js` (whitcomb): `POI` (shore, grove list, wheel, hotel, pad, caravans, mast), `PLOTS [{n, x, z}]` seven, `NODES [{kind, x, z, yaw, scale}]`, `LOOT [{x, z, table}]`, `path(x0, z0, x1, z1)` -> next point to walk to. **Hollis's layout from 06:55 is the starting point.**
`input.js` (okafor): `input {mx, my, lookX, lookY, sprint, aim, hold:{light}, device}`, `consume(name)`: light heavy dodge lock use heal build craft inv swap menu slot1..slot6, and while `G.building` is a piece kind: place next prev turn.

## Events
`hit` `enemyDied {enemy, by}` | `gathered {actor, node, inv, sweet}` `crafted {actor, item, n}` `equipped` `used` | `placed {actor, piece}` `pieceHit {piece, by}` `pieceGone {piece, by}` `looted {actor, box, inv}` `died {actor, by, box}` `raid {plot, by}` | `horn` `ferryDown` `ferryGone` | `rest` `wake` `night` `day`

## Rules that hold
Budget: 200k triangles, 150 calls on screen; Tull measures, everybody obeys. Play nothing longer than 60 s in the harness. Run `node ../../infra/playtest.mjs offseason shots/<you> --script boot.mjs` before you leave a file. If the boot breaks, whoever sees it says so in chat with the error line. Thin and whole beats deep and half.

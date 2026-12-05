# The Assay: GAR vertical slice

**The Ford, day nineteen.** This is the graphics and combat test slice for *Sootborn: The Assay*, in the Gilded Anatomical Realism direction. It is separate from the Sootborn game on the `sootborn` branch.

- `index.html`: the slice. It is self-contained, so you can open it straight from disk.
- `lab.html`: the character lab (orbit, deterioration sliders, every clip, wireframe and skeleton).

## Build

```
npm install
node build.mjs          # minified
node build.mjs --dev    # readable
```

## Play

| | Keyboard / mouse | Gamepad | Touch |
|---|---|---|---|
| Move | WASD / arrows | left stick | left half: floating stick |
| Chain (3 hits) | J / left click | X | CHAIN |
| Heavy | K / right click | Y | HEAVY |
| Kick (guard break) | L | B | KICK |
| Ram (piston) | U | RB | RAM |
| Breach (full reserve) | Q | RT | BREACH |
| Dodge | Space | A | DODGE |
| Parry | I / Shift | LB | PARRY |
| Pause | Esc / P | Start | — |

You can skip a shot in a cutscene with Enter or a tap.

**Loop:** title card → three intro shots → the duel → one second wind (Seren) → victory (the crossing), Vant down but alive → outro (Lucan on the ridge) → record of the day → enter again.

If you lose after the second wind, the bout restarts a little easier.

## URL flags

- `?q=mobile` or `?q=high`: quality tier. Phones choose mobile on their own, and the choice is saved from the pause sheet.
- `?skip=1`: start in the fight.
- `?bot=1`: autoplay Kael, for soak tests.
- `window.GAME`: debug hooks (`fixedDt`, `victory()`, `secondWind()`, `ui`, the fighters, the AI).

## Layout

| Folder | Contents |
|---|---|
| `src/core` | SDF sculpting and surface-nets meshing |
| `src/char` | anatomy, gear, hair, builder, character definitions (Kael, Vant, Lucan, cadets) |
| `src/render` | materials (plate, gilt, cloth, skin, hair; deterioration), daylight stage |
| `src/anim` | rig and IK, move clips with timing data, animator, verlet cape |
| `src/world` | terrain and river, water, forest with canopy fade, landmarks, the Ford |
| `src/game` | fighters, combat resolution, Vant's AI, camera, input, effects, administrative UI, encounter |

## Notes

- Strikes resolve on authored arcs (reach and angle per move). The blade is the visual, and its trail sells the swing.
- Vant's look is provisional. The non-canon crowd cadets are marked as such in `defs.js`.
- All on-screen text in the encounter is canon: `sootborn/src/ff.js` for the Ford, and `STORY_BIBLE.md` v0.54 for the second wind.

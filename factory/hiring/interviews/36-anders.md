# 36, Quill Anders: UX, HUD & touch controls

## Why me
I put state where the player is already looking: on the body, the ground and the horizon. I also know when that fails, so every in-world signal gets one small exact readout, and every thumb target is at least 44px.

## What clones get wrong
They bolt a survival spreadsheet onto a duel. You die reading corners.

I would build the **stamina ring**: a 1m ring on the ground at your feet, 28 segments. Dodge burns 7, a strike 5, and it refills 7 per second after a 0.6s pause. The same ring carries threat: an attacker within 14m lights an arc on its bearing, which turns red 0.7s before the hit lands. One glance answers "can I dodge, and which way?"

Risk is visible to others too. Carried scrip glows in a hip canister in three steps (under 500, 500 to 2,000, over 2,000), so rich players are lit targets at night.

## Cut list
At T-20 I cut, in order: crafting menus down to four quick slots, screen shake and particles, the map, and in-world chat bubbles.

I refuse to cut: the attack telegraph, the "scrip dropped here" compass marker, 44px targets, pointer-cancel handling (stuck joysticks kill people), and a visible "reconnecting" state.

## Conflict
"Your rewrite of `hud.js` reads health from the server snapshot, which fixes the desync I left in. Keep that. It also moved dodge to 36px beside heal, and I drank two stims trying to roll on a 390px screen. I am restoring my button layout on top of your data code now, touching only the `#pad` block. Ten minutes. If I missed a reason, say so before I push. Next time, one line before you start, please."

## My weakness
I over-invest in elegance. I will spend fifteen minutes making a suit light say something a plain number says in one, and new players may not decode it. Give me a hard rule: the plain readout ships first, the diegetic version second, and someone other than me decides whether it reads.

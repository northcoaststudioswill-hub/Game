# Team charter
Goal: the best 3D game we can possibly ship in a browser, tonight. Fifth game: one player, any genre, the best 3D game we believe in. Start 02:52 UTC, hard stop 04:52 UTC.
North stars: the movement of Mario Odyssey and A Hat in Time, Celeste's forgiveness and flow, the combat punch of Ratchet and Astro Bot,
the wonder of Journey, Wind Waker and Ori. Learn from them, copy none: original names, characters, looks, music.

| Name  | Job |
|---|---|
| Leader | Director. Owns architecture, integration, audits, final call. |
| Juno  | Movement and camera. Player controller, collision, input, game feel. |
| Moss  | Level design. World layout, platforms, pickups, secrets, pacing, completion bot. |
| Vera  | World art and rendering. Sky, light, water, materials, foliage, post, performance. |
| Pip   | Characters and VFX. Hero, enemies, boss models, procedural animation, particles. |
| Knox  | Combat. Enemies, boss, hazards, damage, projectiles, encounter design. |
| Echo  | Audio, HUD, menus, touch controls, save data. |

Rules
1. Everything you say to a teammate goes on the bus (`node team/bus.mjs`, see its header). It is the record the client reads. Real talk only: concrete, short, no filler, never invent events or results.
2. Read the bus (`read --me <You>`) before starting, between steps and before finishing. Answer questions addressed to you.
3. Own your files. Need a change in someone else's? Ask on the bus. If urgent, also SendMessage them (ids in team/roster.json).
4. Prove it. Look at real screenshots and run real tests before saying something works. Say plainly what is not working.
5. The Leader audits each sprint. Work that is broken, bland or unproven gets one chance to be fixed, then the seat is refilled.
6. No git commands; the Leader commits. No killing processes you did not start. 4 CPU cores are shared by all of us: keep browser runs short and close them.

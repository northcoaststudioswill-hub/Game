# Odd Jobs: genre research (round 5, Dec 14 2026)

William asked that Odd Jobs play like a mix of a classic cartoon mission-driving game (The Simpsons: Hit & Run) and Grand Theft Auto. This note covers what those games do, what Odd Jobs already had, and what round 5 added. It uses mechanics and structure only. Every character, name, line, mission, look and sound in Odd Jobs stays original to the Mistake Bay and Pocket Lantern canon.

## Sources read
- Wikipedia, "The Simpsons: Hit & Run", Gameplay section: https://en.wikipedia.org/wiki/The_Simpsons:_Hit_%26_Run
- Gamepressure GTA IV guide, police and wanted level page: https://www.gamepressure.com/grandtheftautoiv/fighting-and-escaping-the-police/zd124f
- Sportskeeda, how the GTA wanted level changed across the series: https://www.sportskeeda.com/gta/how-wanted-level-system-changed-gta-franchise-years

## What Hit & Run does (structure)
- Seven chapters across three maps, with one playable character per chapter.
- You can walk, run, jump, double jump, kick and smash on foot.
- You can hitchhike into any civilian car (the driver gets out), or call a car at a phone booth.
- There is one hidden vehicle per level.
- A hit and run meter fills when you hit people or break things and drains when you stop. When it's full, police chase you. Getting caught costs a coin fine. You can't die, and injuries cost coins.
- Story missions are mostly timed: races, collect before the clock runs out, wreck a car, follow someone.
- Coins come from smashing props and wasp cameras. They buy cars and outfits, and some purchases are needed to move on.
- Each level has 7 collector cards, which unlock a bonus track.
- Gags are hidden interactions in the world. Some landmarks can be entered.
- A completion percentage tracks everything.

## What GTA adds (structure)
- The wanted level escalates by stars. Each level brings more police and tougher responses.
- A search area appears on the radar. Each officer who spots you re-centers it. You escape by leaving it while out of sight.
- At Pay 'n' Spray, a respray garage, a paint job for cash clears your wanted level. Police can't see you inside.
- You can take any car on the street.
- Vehicle side jobs (taxi, tow, vigilante) are repeatable missions. You start them in the right vehicle, and each one chains into the next for more pay.
- Rampages are timed destruction challenges.
- Hidden packages and unique stunt jumps are collectibles.
- Busted means taken to the station and fined.

## What Odd Jobs already had before round 5
- The Hit & Run meter, police chases with Officer Todd, 1 to 5 wanted stars with more cruisers, a fine when busted, and a TODD BUMP 3/3 rule.
- Coins from props, a car shop at the garage and phone booths, outfits, and a debt mechanic with Brick.
- Collector cards, Data Center drones (the wasp-camera role), gags, easter eggs, and patch notes.
- Street races, bonus time trials, and timed story missions across 4 chapters, with a lead character per chapter.
- Side gigs: rampage-style jobs (Goose Problem, standees, repo, street team).
- Enterable rooms (12 interiors), stunt ramps and stunt scoring.
- Sidewalk AI with witnesses, helpers and road rage, plus geese, lore vehicles in traffic, and a news crew.

## Round 5 additions (src/genre10.js)
1. **Hitch a ride.** Walk up to any car on the road and press ACT. The driver gets out with an in-world line, and your own car goes home to the garage. Lore vehicles keep their roof sign and driver voice.
2. **Hidden rides.** Four unique vehicles are parked in out-of-the-way corners and show only when you're close: Mort's Minute Machine, Linda's Pool Patrol, Hank's Stop Sign Hauler and Pappy's Porch Cruiser. Finding one adds it to your garage for good.
3. **Out of sight and the search area.** During a chase, Todd's cruisers need line of sight. Break it behind buildings and the meter drains faster. Leave the dashed search circle on the minimap and it drains faster still. Get spotted again and the circle moves to you.
4. **Car washes (the respray).** The Pump Four Memorial Car Wash (by Vern's Gas-N-Go) and the Flow Pros Pressure Rinse (Pocket Lantern). Drive through with heat: $40 repaints the car and Todd loses you. If you can't pay, you get a rinse that halves the heat. With no heat, it's a free wash that fixes some damage. It's closed during escape missions.
5. **Odd Rides.** This is the taxi-style vehicle side job. While you're driving, lore regulars wave you down (cyan on the minimap). Stop beside them and they hop in, then drive them to a landmark before the clock runs out. They chat on the way and complain about crashes. Tips go to clean, fast rides, and a streak pays more.
6. **Completion %** in the progress panel, across story, races, collectibles, gigs, hidden rides and Odd Rides.

## Ideas for later rounds
- Tow Calls in Vern's tow truck: hook the wrecks left after crashes and haul them to Vern's lot.
- Mission replay from phone booths.
- Bonus track unlock from all cards in a chapter (the cards exist, but the reward is only coins).
- A short "busted" scene at the Dome Guard Booth instead of a toast.
- Unique stunt jumps with a counter.

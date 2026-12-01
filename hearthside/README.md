# Hearthside

A cozy street game in the Sprouts universe. It's drawn with the Sprouts cutscene look: warm sky bands, round hills, the original pixel cast, and the cream dialogue box with the typewriter text.

Open `hearthside/index.html` in a browser. It's one self-contained file, with no build step and no downloads.

## The street

Hearthside Street, from left to right:

| House | Inside | Yard |
| --- | --- | --- |
| Ranger's Cabin | wood stove, rocking chair, books, bed | tent, campfire (stories after 5 PM), woodpile |
| Scout's Place | computer, beanbag, telescope, bed | trampoline, telescope (stars at night), sprout nest |
| Will & Erin | kitchen, fridge, TV and console, couch, rig, Louie's bed, bed | garden: six beds to plant, water and harvest, plus a hammock |
| Marcus's Place | plumbing tools, fridge, big TV, couch, rig, six dog beds | doghouses, dog pool, fetch ball, grill, six bowls |

Between the houses are the Great Lantern and Thornback. Marcus's truck is parked out front, and the berry meadow and pond are at the end of the street.

Marcus has six dogs: Bear, Biscuit, Nova, Tank, Peanut and Diesel. They're in his yard by day and inside at night. Throw the ball and they race for it. Louie follows you everywhere.

## Things to do

- **Talk** to everyone once a day for a heart. Each person has lines for morning, day, evening and night.
- **Gifts**: open your pocket next to someone and give them something. Each person loves certain items.
- **Garden**: plant seeds, water the beds, and they grow overnight. Harvest daisies, tulips, sunflowers and moonblooms.
- **Game night**: use the TV when friends are over. Marcus comes to your place on odd days and hosts at his on even days.
- **Dab sesh**: use the rig at home, or at Marcus's when he's there. You get a "chill" haze for a while, and people say different things to you. The haze can be turned off in Options.
- **Truck**: ride with Marcus and the dogs to the other end of the street.
- **Dogs**: pet them, give them treats and throw the ball. The Friends page counts the dogs you've met.
- **Sleep** after 8 PM. At 2 AM you pass out on your own. The game saves when you sleep, when you change rooms, and from the menu.

## Controls

| | Keyboard | Xbox controller | Touch |
| --- | --- | --- | --- |
| Walk | Arrows / WASD | Left stick / D-pad | D-pad |
| Go in / out | Up | Up | D-pad up |
| Talk, use, pet | Z / Space / Enter | A | A, or tap the screen |
| Run (hold), back | X / Shift | B | B |
| Pocket, gifts | C / I | X / View | X / Pocket |
| Call Louie | V | Y | Y |
| Menu | Esc | Menu | Menu |

On-screen prompts show the buttons for whichever device you used last. The touch controls appear after the first touch, below the screen in portrait and over the sides in landscape.

## Adding things

Everything is in data tables near the top of the script:

- `HOUSES`: each house, its colours, `furn` (the furniture inside) and `yard` (the props outside). To add a piece, add a `[type, x]` pair. New types go in `drawFurn` / `drawProp` and `interact`.
- `SCHED`: where each person is at each hour.
- `LINES`: what everyone says (`m` morning, `d` day, `e` evening, `n` night, `c` when you're chill, `g` at high hearts).
- `DOGS`: Marcus's dogs. The names and colours are placeholders, so rename them here.
- `ITEMS`: what you can carry, and who loves what.
- `CUTS`: the cutscenes. Each line is `[text, art, speaker]`, and `drawCut` draws the art.

The game chooses a picture setting by itself: **High** on a computer, **Medium** on a phone or tablet. While you play it watches how long each picture takes. If the machine cannot keep up, it first draws less sharply, and if that is not enough it steps down one setting and remembers it. Choose a setting yourself under Settings, Picture, and that step down no longer happens; the picture may still get a little less sharp when it has to.

| | Low | Medium | High |
|---|---|---|---|
| Most dots it draws at once | 0.8 million | 1.45 million | 4.2 million |
| Dots per point of the screen, at most | 1.5 | 2 | 2 |
| Smoothing of edges | 2 samples | 4 samples | 4 samples |
| Shadow picture | 1024 x 1024 | 1536 x 1536 | 2048 x 2048 |
| Plants on the ground | 40 % | 75 % | all |
| Small plants are drawn up to | 30 m | 37 m | 43 m |
| Bubbles, sparks and dust at once, at most | 420 | 640 | 1000 |
| Glow round bright things | no | yes | yes |
| Soft shade where things meet | no | on computers only | yes |
| Shafts of sun, moving light on shaded walls | no | no | yes |
| Pieces drawn in one picture | 67 to 194 | 78 to 195 | 83 to 210 |
| Triangles in one picture | 163,000 to 383,000 | 228,000 to 428,000 | 239,000 to 495,000 |

A very large window can go above the first line, because the game never starts below one dot per point of the screen.

The last two lines were counted at up to eight places in the four big levels, shadows included. The others are read from the program.

**What it runs on.** It needs a browser with WebGL 2, which current versions of Chrome, Edge, Firefox and Safari have. It was only ever run in Chromium, on a machine without a graphics card, where the processor draws the pictures. No network is needed, and the game is one file of about 11 MB.

**How fast it is on your machine, nobody has measured.** These are guesses: a laptop or computer of the last six or seven years should manage High or Medium, a phone of the last four or five years Medium or Low.

**Against version 0.5** (26 December, 05:07, see the changelog), whose speed was taken as the measure for everything added since, we counted how much work the processor has to do for one picture, two places in each big level. 1.00 means the same amount, 1.05 means five percent more.

| | Low | Medium | High |
|---|---|---|---|
| Coral Mesas | 1.07 and 0.93 | 1.07 and 0.94 | 1.03 and 1.12 |
| Wreck Graveyard | 1.02 and 1.01 | 0.99 and 1.05 | 1.05 and 1.05 |
| Lantern Deep | 1.01 and 1.05 | 1.05 and 1.05 | 1.09 and 1.08 |
| Kelp Cathedral | 0.95 and 0.99 | 1.03 and 1.03 | 0.98 and 1.11 |
| **Mean of the places counted** | **1.00** (8) | **1.03** (8) | **1.06** (8) |

Single numbers can be off by five hundredths or more: the same version against itself read between 0.87 and 0.98. The hall of the Hermit was counted on Low only, and against itself with solid pillars: that they now open round Tolly costs about 15 percent there. It is still lighter than the Mesas. On High the picture has become dearer too, about 6 percent at the places counted, more than the 3 percent we had set ourselves. All of this was counted in small windows and says how much work a picture is, not how many pictures a second your machine will show.

# Alma Kowalczyk: UX, HUD & touch controls

**Why me**
I set type for people who have 200 ms and a rising heart rate, so I design the HUD from the death screen backwards: every death must be explainable from what was visible. I also load every build at 390x844 before anyone calls it done.

**What clones get wrong**
They show survival as five percentage bars nobody reads, then kill you with one. I would build one survival stat, oxygen, displayed as time: `O2 4:10`. Sprinting burns it 2x, a roll costs 3 seconds, and your bed refills it in 5 seconds. At 1:00 the plate changes shape and gains the word LOW, not just a colour. Unbanked salt sits on screen as a sentence: "1,240 lost if you die". Stamina is notched every 25 points, because a roll costs 25: you count rolls, you don't estimate a bar.

**Cut list**
Cut, in order: minimap, inventory drag-and-drop (tap to use instead), damage numbers, HUD animation, chat.
Refuse to cut: 44px targets, the attack wind-up cue, the at-risk number, the "saved" confirmation after building, and a reconnect message. If the server drops and the screen says nothing, the player thinks we ate their base.

**Conflict**
> Your rewrite of hud.js: the stamina notches now follow the real roll cost. That's better than mine and I'm keeping it. But the labels went to 9px at 60% opacity, and the roll button is 36px, so on a phone I missed it 4 times in 10. I'm restoring 13px labels and 60px buttons on top of your version now, not reverting your logic. Next time send me one line before you start; I had the same file open and lost an edit. If you disagree on the sizes, play it on a phone first, then tell me.

**My weakness**
I polish spacing while systems are unfinished. In a one-hour build I can spend ten minutes on a plate nobody needs. Give me a hard freeze at T-25 and make me show the phone build, not the stylesheet. I am weak on netcode too.

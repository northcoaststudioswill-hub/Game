# Blind review round, 28 Nov 2026

Four blind reviewers played for about an hour each: a newcomer on a phone (68%), a veteran on mouse and keyboard (77%), an RPG fan (79%) and a couch player on a controller (84%). Full reviews: https://claude.ai/artifact/D3yPPQhK2CnZa7Myyt44zz

Fixed four at a time, top of the list first.

## High
- [x] 1. Yes/no choices answered by accident on touch: choices take no input for 0.45 s and say "Choose:" (`meet.js`)
- [x] 2. A won fight paid nothing if the page closed during the victory: the purse is written down at the killing blow and paid on the next load (`fight.js` ko, walkedOut)

## Medium
- [x] 3. Slow motion whenever the frame rate drops: the fight and walking run in steps up to 0.1 s per frame (`main.js` frame1)
- [x] 4. No skip for the finisher and victory: any fresh press after the killing blow (or anytime for a finisher already seen) goes to the results (`fight.js` skipEnd)
- [x] 5. Floating combat text piled up: words stack a screen line apart above where the others are now, four per fighter at most (`gfx.js` floatText)
- [x] 6. Fights spilled past the drawn sand edge: the sand and its gutter now reach as far as a fighter can stand (`world.js` k 0.84 to 0.93)
- [x] 7. Market action button flashed while walking: on the way to a picked place only that place offers its button (`places.js` updateWalk)
- [x] 8. Place names piled up: names off screen are not drawn (the goal slides in), none under the top bar, and an overlapping name moves down a line or is left out (`main.js` tags)
- [x] 9. A potion pressed while stunned was thrown away: it now waits and is drunk when the stun ends, with "STUNNED · POTION NEXT" (`fight.js` updateEntity)
- [x] 10. Places on a controller: View/Back toggles it, and the button shows "(View)" when a pad is in use (`main.js`)
- [x] 11. First-fight tip on a pad: "X to strike. Hold X, then let go, for a heavy blow. Hold LT to block." (`arms.js`)
- [~] 12. Jargon: How to Play now opens with three plain basics for your device, with the tips and controls folded away; the lone "· Stamina" reads "· moves cost Stamina". Left for you to decide: dice notation in ability text ("2d8 + WIS") and the Guildmaster's nine buttons
- [ ] 13. Almost the whole market locked before the first win (your call: open one or two flavour vendors early?)

## Low
- [x] 14. E at the pit gate talked to Pip: the gate wins over anyone standing beside it (`places.js` spot prio)
- [x] 15. Controller focus: a card only goes back to your last choice if it is the same card, never to a close button; Performance mode keeps focus; and an A press in the first 0.35 s of a new card is ignored, so a stray press cannot buy anything (`main.js` refocus, `perf.js`)
- [x] 16. Mashing A skipped creation: each page starts on its current choice (A re-picks it, it does not move on), and a pad hint says "LB / RB: step through the pages" (`main.js`, `builder.js`)
- [x] 17. Quick taps on Attack: a press is remembered even if let go before the next frame (`main.js` tapAtk, `fight.js` playerIntent)
- [x] 18. "Momentum ready" unexplained: the first time each class's edge fills, a line says what it does ("Momentum full: the next ability or heavy blow is a Crushing Blow...") (`edge.js`)
- [x] 19. "Not prepared" now says where: "Song (the Busker), Rested (sleep at home)" (`builder.js`)
- [ ] 20. Gore on by default, switch buried in Settings (your call: a Blood On/Off question at New Fighter adds a screen)
- [x] 21. Limbs counted twice: a shin and then the same leg count as one limb (`fight.js` sever)
- [x] 22. The tap that ends a conversation also walked the fighter away: world taps ignored for 0.3 s (`meet.js`, `main.js` tapWorld)
- [x] 23. Pip before the first fight: "Not been in yet? The sand will keep. I will not, so ask quick." (`guide.js`)
- [x] 24. Taunting a stunned foe was too tight: a taunt now locks you for 0.7 s instead of 0.9 s, inside a 1.1 s Shield Bash stun (`fight.js` TAUNT)
- [x] 25. A failed street roll now costs at most a third of your purse (5 coin minimum); paid choices still cost their price (`crew.js`, `events2.js`)
- [x] 26. Wording that assumed touch: studio cards say "Press any button to skip" off a phone; Pip says "Pick it, or press View on a controller"; View opens the Comfort list in the hideout and the chip shows "(View)"; dice and Marc's table say Pick/Tap/Click to suit the device (`ui.js`, `guide.js`, `dice.js`, `mark3.js`, `main.js`)
- [x] 27. Guest mode no longer shows a level or a Guild rank in the top bar (`ui.js`, `style.css`)
- [x] 28. Small layout issues: the ✕ on letter cards (events, dice results) sits in the top corner, and the roll line there is dark ink instead of pale pink; anyone standing between the lens and the two people talking is hidden for the scene (`style.css`, `meet.js` clearShot, `looks.js`). The Armoury footer only covers the last row until you scroll; scrolled down, Hone sits clear above it, so it was left as is

## Follow-up session (29 Nov): early market, fight polish, gentler on-ramp
- [x] 13. Early market: Big Hobb feeds anyone from day one; Marc talks before his table opens (a new few lines each visit, the table still at Scrapper); Pip's list of what opens when is accurate (`climb.js`, `guide.js`)
- [x] 20. Blood On/Off is asked on the creator's last page (Steel), with the Settings wording; it turns off blood and splats, not dismemberment (`builder.js`)
- [x] 12. Dice notation: the creator reads in words ("solid damage", "heal a fair amount", "huge fire damage") with a Show the dice button that is remembered; the Guildmaster shows five doors to a new fighter, and Learn, Stance, Builds and The Fallen appear when there is something behind them (`builder.js`, `stance.js`)
- [x] Controller playtest leftovers: the third clean hit says COMBO; the near braziers fade like the pillars; combat words stay below the health bars; the ability bar and touch buttons step aside for the finish (`fight.js`, `world.js`, `gfx.js`, `style.css`)

## Earlier list of still open (now done above)
- 12 (part): dice notation in ability text, and the Guildmaster's nine buttons. Your call.
- 13: the market locked before the first win. Your call.
- 20: gore on by default. Your call.
- From the earlier controller playtest: the "FINISHER" word on the third combo hit (it shares a name with the Guildmaster's finishers); front braziers not in the see-through fade; floating text over the HUD; the action bar during the victory cam.

# Mina Solberg, UX, HUD & touch controls

## Why me
I design from the thumb outward: if attack, dodge and heal don't work one-handed on a cramped 390px phone, the game isn't finished. Desktop is the easy port, so I do it second.

## What clones get wrong
They hide the stakes. You carry 900 currency and learn what it was worth after you die. I would build a visible **risk line**: carried shards always on screen beside the distance to the nearest bank. Within 8m of your relay, shards bank automatically at 120 per second, so arriving under pursuit is a real decision. Die and 100% drops where you fell, marked on the compass for 10 minutes; anyone can take it. Every off-screen attack shows an edge cue at least 800ms before impact, because a phone player sees a much narrower slice of the arena.

## Cut list
**Cut, in order:** minimap, drag-and-drop inventory, damage numbers, bar animation, button remapping, landscape polish.

**Refuse to cut:** 44px targets, simultaneous move and attack, releasing held inputs on `pointercancel`, the off-screen threat cue, carried currency, and a readable death screen. If the stick sticks, nobody reaches your boss.

## Conflict
"Your bar renderer is better than mine: no layout work per frame. Keep it. But dodge moved to the top-right corner, and on a 390px phone my thumb has to leave attack to reach it. That kills the dodge-cancel. I'm putting dodge back beside attack, 60px, and touching nothing else. You'll have it in five minutes. Next time, message me before editing `hud.js`; I had an uncommitted fix in there. If you had a reason for the corner, tell me now and we'll try both on a phone."

## My weakness
I over-defend the phone. I can spend fifteen minutes moving a button 12px while desktop players have a dull, empty screen, and I'm slow to accept that a judge may only ever open it on a laptop. Give me a hard layout freeze at T-30 and have someone else do the desktop pass.

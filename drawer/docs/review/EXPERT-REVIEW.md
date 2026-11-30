# Drawerbound board game: expert review

Reviewer's brief: a party board game designer's read of the board half (rules in `src/board.js`, perks in `src/traits.js`). Numbers come from a headless simulation of the rules, 10,000 four-player CPU games per setting at 10 and 15 turns. How to rerun it is at the bottom.

## Verdict

The bones are good. The Countdown Hand (cards 1 to 6) is a smart, low-luck movement system. "Coins buy, fans win, then escape" is a clear goal with a great finale image. The minigames really do drive the score. But right now **where you stand on the board decides the ending more than how many fans you earned.** The two gates are 21 and 27 spaces apart, and a lap takes about 14 turns. So when you hit the fan goal, you usually have to walk a long way to a gate. In 57% of games the winner did not have the most fans. Half of 10-turn games go to overtime. On top of that, the Monopoly half (hangouts, crew, payday) is mostly dead: payday happens about once a game, and buying a hangout gets back only a third of what you paid. Fix the gate geometry and give coins a real job, and this becomes a tight, readable party board game.

## What works

- **Countdown Hand.** No dice, readable hands, a real "save my 6" tension. It suits Will's "not too random" brief.
- **Minigames are the engine.** About 80% of all fans come from the round minigame (15.3 from placings plus 4.2 from exit tax, per player per 10-turn game). Skill matters most, as the brief asks.
- **Catch-up without rubber-banding.** The fan leader after round 3 wins only 31% of the time (25% would be pure chance). The leader after round 7 wins 43%. Nobody runs away with it. Exit tax and Fan Heist do their job.
- **Shortcuts are real choices.** About 8 are taken per game, and removing them changes game length a lot (see Pacing).
- **Rival Showdown** gives a regular 1-on-1 spotlight between close players. Good TV.
- **The fan requirement and overtime** fixed the "guy with no fans won" playtest problem. That fix stands.

## The biggest problems, ranked by impact

### 1. Board position decides who escapes, not fans

**Evidence.**
- When a player first reaches the goal, the next gate is a median of 10 spaces away. 43% of the time it is more than 12 spaces (4+ turns). One time in ten it is 23+ spaces (6+ turns).
- 92% of games have two or more players over the goal. In a typical 10-turn game, about one player (0.9 per game) is over the goal for 3+ rounds and still loses.
- The first player to reach the goal wins only 47% of the time.
- The winner had the most fans in only 43% of games. The best loser averaged 26.1 fans against the winner's 24.8.
- Shortcuts make it worse at 10 turns. The Can Tunnel drops players on the Gate (space 25) around round 5, before they have 20 fans. They then face a 27-space walk to the Crack. With shortcuts off, 10-turn overtime drops from 53% to 7%. At 15 turns it is the opposite (30% becomes 57%). The gate spacing happens to suit one game length, and then only without shortcuts.

**Fix (numbers).**
- Add a third gate at space 40 (gates at 4, 25, 40; gaps of 21, 15 and 12). Alone, this cuts "goal reached 12+ spaces from a gate" from 43% to 12%.
- Add **Call the Hand**: once you have the fans, at the start of your turn you may pay **20 coins** and the Hand lifts you onto the exit path (you still walk the 3 exit tiles, and Drag Back still works on you). This gives coins an endgame job (see problem 3). On its own: 10-turn overtime falls from 53% to 19%, and the most-fans player wins 62% instead of 43%.
- Overtime safety: in overtime, anyone with the fans is carried to the exit path at the start of their turn. That ends the dead "walk around the board" overtime.

### 2. The CPU (and one rule gap) leaves fans on the table near the exit

This answers the Coin question. In that log, Coin sat on 26 fans in round 11. **It is mostly the rules (problem 1), with two smaller AI and rule issues on top.**
- **Rule gap:** the exit is only offered when you *arrive* on a gate. If you start a turn standing on a gate with enough fans, you walk straight past. That happens when you reach the goal in a minigame while parked on a gate, or when Page Slide drops you on space 4 (the Crack), or after the Hand, a Slam or Static Cling. It happens in about 1 game in 5 (0.21 per game).
- **AI:** the CPU's card choice slightly prefers *small* cards (it subtracts 0.35 per step) and ignores how far the next gate is. So a CPU over the goal dawdles.
- **Fix:** offer the exit at turn start when you stand on a gate with the fans. Give the CPU a bonus for ending closer to a gate when it is within 4 fans of the goal. These two changes alone cut 10-turn overtime from 53% to 31%, and 15-turn overtime from 30% to 16%.

### 3. Coins pile up with nothing to buy

**Evidence.**
- Every player ends a 10-turn game with 24 coins on average (35 at 15 turns). The winner averages 31. That is dead currency.
- The only coin-to-fan converter is the Fan Booth: 4 coins a fan, at most 3, on 4 spaces. It adds just 3 fans per player per game.
- Proof that coins don't matter: Lone Earbud's perk gives about **+13 coins a game**, the biggest perk by far, and its win rate is a flat 24.5%.

**Fix.** Call the Hand (20 coins, above) is the sink. With it, Earbud's coins start to count (win rate rises to 28%). Then cut Earbud to +1 per duel. Optional: make the Fan Booth sell up to 4 fans at 3 coins each. That cut 15-turn overtime from 30% to 19%.

### 4. Payday, hangouts and crew barely exist

**Evidence.**
- A lap is 48 spaces at 3.5 per turn, so about 14 turns. Each player gets **0.68 paydays** in a 10-turn game and 1.18 in a 15-turn game.
- Hangouts return **33p per coin spent** at 10 turns and 54p at 15. Rent averages 1.8 coins per player per game. The Countdown Hand plus the landing preview lets everyone dodge rent. Buying a hangout is a trap choice, and the CPUs fall into it every time (16.8 coins spent per player).
- Crew returns 10p per coin (16p at 15 turns).
- Payday perks (Fast Charge, Quick Charge, Rewind's once-a-lap reset, Connector) are therefore close to blank.

**Fix (numbers).**
- A second payday at the Gate (space 25). That gives 2 paydays per player at 10 turns and 3 at 15. Hangout return rises to 53p at 10 turns and 90p at 15.
- **Hangout toll:** walking past someone's hangout costs 1 coin per level. Landing still pays full rent. That nearly doubles hangout return (to 61p and 96p) without making landings feel worse.
- Crew pays +2 coins at the start of every round, not at payday. Crew return goes from 10p to 75p per coin (1.17 at 15 turns).
- Cheaper hangouts (8 to 10 instead of 12 to 14) would push 10-turn hangouts over break-even.

### 5. Lint Moth is clearly the strongest perk

**Evidence.** Lint Moth wins **31.4%** at 10 turns and 30.5% at 15 (a fair share is 25%; the margin of error is about ±0.8 points). Needing 2 fewer fans is a 10% cut to the only thing that unlocks the win.

**Fix.** Make it 1 fewer fan (about 28% in the sim). Better still, swap it for something positional, like "your exit path is 1 tile shorter".

### 6. Hazards and minus spaces almost never fire

**Evidence.** With the full-information hand and the landing preview, CPUs hit a hazard **0.14 times per game in total**. They lose 0.2 coins a game to -3 spaces. The Ash Pit fan option was never chosen. Doodle's perk (turn -3 into +1) is worth 0.1 coins a game. Humans will hit these a bit more, but anyone using the preview dodges them.

**Fix.** Make hazards about *passing*, not just landing. For example, the can rolls on a random round and hits anyone on spaces 19 to 22, or the book's Page Slide triggers for anyone who passes space 14 without taking the zipline, on a 1-in-3 chance. Or put a hazard right after each shortcut exit, so the shortcut has a price.

### 7. Fan Heist is a big swing on a tiny budget

**Evidence.** It is used 1.2 times per 10-turn game and moves 3.6 fans per game. A 7-coin heist is a 6-fan swing against the leader, the same as two full minigame wins. Receipt pays 5.

**Fix.** Steal 2 and cost 8 (heist fans moved drop from 3.6 to 2.3 per game, without changing who wins first). Keep it as the leader-killer, just not a one-card reset.

## Perk balance (win rate, 10,000 games each; 25% is fair; margin of error about ±0.8 points)

| Toy | Perk | Win 10T | Win 15T | Value it adds | Call |
|---|---|---|---|---|---|
| Lint Moth | goal -2 fans | **31.4%** | **30.5%** | 10% easier exit | Too strong: make it -1 or "exit path 1 shorter" |
| Sprouted Seed | +1 fan per Fan Booth buy | 26.6% | 26.7% | ~1 fan a game | Fine, slightly strong |
| AA Battery | +1 step on payday turn | 26.2% | 25.5% | fires ~0.7 times a game | Mostly blank: make it "+1 step whenever you play your 1 card" |
| Crayon Stub | Junk: see 2, keep 1 | 25.3% | 25.6% | small | Fine |
| Old Remote | 4-6 card returns once a lap | 24.8% | 24.0% | about once a game (resets on payday) | Reset it when your hand refills, not at payday |
| Lone Earbud | +2 coins per duel | 24.5% | 23.7% | +13.5 coins a game | Big coins, no wins. With a coin sink, cut to +1 |
| Coin | +3 spaces pay 4 | 24.2% | 23.4% | +3.9 coins a game | Fine but dull |
| Bug | immune to Drawer Slam | 24.0% | 25.4% | ~1 Slam a game | Weak: also immune to The Hand |
| Receipt | tricks 2 cheaper | 23.9% | 24.6% | small | Fine |
| Doodle | -3 spaces give +1 | 23.5% | 23.2% | ~0 (people dodge -3) | Blank: "-3 spaces and hazards give +1" |
| Dead Charger | payday +2 | 23.0% | 23.3% | +1.4 coins a game | Blank: "+1 coin at the start of every round" |
| Paperclip | crew costs 6 | 22.3% | 24.1% | crew barely pays | Weak until crew pays per round |

Note: the sim does not model the toys' minigame traits (Speed, Power and so on). It measures only the board perks.

## Pacing

- **10 turns:** a mean of 10.7 rounds (80% of games run 9 to 13). **53% go to overtime.** That matches your logs (9, 9, overtime 11). Estimated time is about 14 to 15 minutes with 2 people and 2 CPUs, as a floor. Real minigame intros and animations will push it to 20+.
- **15 turns:** 14.9 rounds (13 to 17); 30% overtime.
- "You pick the number of turns" isn't honest yet. A 10-turn game is a coin flip between 9 rounds and 13.
- With the recommended package: 10 turns runs 9.0 rounds (8 to 10), with 7% overtime. 15 turns runs 13.1 rounds (12 to 14), with 1% overtime.
- Lowering the goal to 1.5 fans per turn also ends overtime (8% and 1%), but it does not fix "position beats fans" (the winner has the most fans only 45% of the time). Fix the gates instead.

## Player agency and decisions

- **Card choice is the main decision, and it's often a non-decision.** Only 24% of card picks had a clearly better option. The rest were near-ties, or forced (the last card in a hand is always forced).
- **"Head for the exit?" is a fake choice.** You can only win by leaving, so "Keep looping" is never right. Either remove the prompt (just go) or make it a real trade. For example: "go now", or "loop once more for +2 fans from the crowd but give everyone a Drag Back chance".
- **Buying a hangout is a trap**, as shown above. Players learn to skip it, which kills the Monopoly half.
- **Real choices today:** shortcuts (pay to skip ahead, but they can carry you past a gate before you are ready), the Fan Booth amount, when to use Heist or Drag Back, and pay-or-duel at a hangout.
- **Call the Hand adds the missing big decision:** spend coins on fans now, or bank 20 for the escape.

## Catch-up and luck

- Catch-up is strong and works. The round-3 leader wins 31% and the round-7 leader 43%. Exit tax hands non-leaders 4.2 fans each per game (17% of all fan income).
- The risk is the other way: earning the goal first is worth too little (47%). The recommended package raises it to 68% at 10 turns while keeping the round-3 leader at 35%. So it rewards a good mid-game without a snowball.
- **Crowd boost barely moves the board.** Even at a strong setting, the round-3 leader's win rate only moves from 31% to 34%. It is a nice flavour touch, not a snowball risk. Keep it.
- The random events (Hand, Slam, New Junk) come about once each per game. They rarely matter to the result: a Slam knocks a runner off the exit about once in 40 games. They're fun moments, so keep them, and consider making the Hand target the leader more often.

## Downtime

- Estimated idle time is about 30 seconds per round per player (other players' turns plus duels you aren't in). The rest of the round you are in the minigame. That's healthy for the genre (Mario Party is worse).
- Turns are short (about 5 to 8 seconds). The bigger waiting is **1-on-1 duels you watch**: about 6.7 per 10-turn game (4.6 showdowns, 1.2 duel spaces, 0.8 hangout duels), roughly 30 seconds each, about 3 minutes of watching per game.
- Quick win: let spectators bet 1 coin on the winner of every duel (pays 2). Everyone has a stake in every 1-on-1, and it's another coin sink.

## Minigame to board connection

- Strong: placings pay fans and coins, exit tax pays fans for beating the leader, and Rival Showdown keeps the pack close.
- Weak spots: duel stakes are coins only (and coins don't matter), and the minigame never touches *position*, which is what decides the ending.
- Ideas: the round-minigame winner gets a free +2 steps or a "+1 card" next turn, or first choice of Call the Hand at a discount. That ties minigame skill to the position race, the real bottleneck.

## Quick wins (an afternoon each)

1. Offer the exit at turn start when standing on a gate with the fans (rule gap fix).
2. CPU: prefer bigger cards and gate-ward moves once within 4 fans of the goal.
3. Moth: -1 fan instead of -2.
4. Fan Heist: steal 2, cost 8.
5. Remote's Rewind resets when your hand refills. Charger gets +1 coin every round. Doodle also covers hazards. Battery gets +1 step with your 1 card.
6. Crew pays +2 coins every round.
7. Remove or rework the "Head for the exit?" prompt.

## Bigger changes (worth a playtest)

1. **Third gate at space 40.**
2. **Second payday at the Gate (25).**
3. **Call the Hand for 20 coins** (the coin sink and the positional catch-up).
4. **Overtime carry:** in overtime, anyone with the fans starts their turn on the exit path.
5. Hangout toll on passing (1 per level), and cheaper hangouts.
6. Hazards that trigger on passing or on timers, so they can't be dodged with perfect information.
7. Spectator bets on duels.

**Package result (items 1 to 4 plus quick wins 1 to 4):**

| | Now 10T | Package 10T | Now 15T | Package 15T |
|---|---|---|---|---|
| Rounds (mean, 80% range) | 10.7 (9 to 13) | 9.0 (8 to 10) | 14.9 (13 to 17) | 13.1 (12 to 14) |
| Overtime | 53% | 7% | 30% | 1% |
| Winner had the most fans | 43% | 74% | 43% | 79% |
| First to the goal wins | 47% | 68% | 52% | 74% |
| Round-3 leader wins | 31% | 35% | 29% | 32% |
| Over the goal 3+ rounds and lost (per game) | 0.91 | 0.06 | 0.74 | 0.04 |
| Paydays per player | 0.68 | 1.49 | 1.18 | 2.38 |
| Lint Moth win rate | 31% | 29% | 31% | 29% |

## About the sim (and its limits)

- Script: `docs/review/board-sim.js`. Run `node docs/review/board-sim.js` (about 30 seconds, 10,000 games per setting) or `--games 2000 --only base`. Raw output is in `sim-output.txt` and `sim-results.json`. Each variant is a config object at the bottom of the script, so a proposed rule can be tested in one line.
- It re-implements every rule in `board.js` and the CPU's own decision code. Minigames are random placements, nudged by the crowd boost. Dust Bunny Dodgeball is modelled as a 2v2 split, and 15% of ring-outs have two survivors sharing 1st.
- Not modelled: the toys' minigame traits, human play (people will sometimes buy and dodge differently), and exact screen time (the minutes are an estimate).
- Calibration: your real CPU logs (rounds 9, 9 and overtime 11 on the 48-space board) fit the simulated spread (10-turn games: 25% end by round 9; median 11).

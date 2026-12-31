import json
R = '/home/user/Game/factory/book/'
rubric = [["In the hands", 25], ["Loop and persistence", 25], ["World and look", 20], ["First minute", 15], ["Stability", 15]]


def game(**k):
    k['total'] = sum(k['scores'])
    return k


games = [
    game(key='lastcall', name='LAST CALL', by='Doyle, Abara, Fitzgerald. Pivot, 31 December',
         url='https://claude.ai/artifact/TRPRdxRhvbNkpVN1h6rruv',
         alt='A salvager on a lamplit beach at night, rivals sprinting for a ferry, the word RUN on screen',
         hook='Eight rivals live on one ferry, and it leaves without you. Whoever holds the wheelhouse blows the horn.',
         scores=[18, 21, 17, 14, 8],
         review='''**Best thing.** The horn is a weapon. In a bot-only test one chosen rival was left behind 2 times in 24 on the Captain's clock, and 6 times out of 6 when the horn was only blown while he was far from the ramp. Everybody held it against whoever pulled it.

**Weakest thing.** One of the last three test runs got stuck near the wheelhouse stairs, and nobody knows why yet. The Captain's full fight has only been played by bots.'''),
    game(key='nofixed', name='NO FIXED ADDRESS', by='Marchetti, Hollis, Voss. Pivot, 31 December',
         url='https://claude.ai/artifact/Rz6HZonXz6WDHteYZ9GDX8',
         alt='A striped hut on crane legs in front of the Grand Hotel, which has stood up on legs of its own',
         hook='You are the house. Tear lit rooms off hotels and off your rivals, and wear them.',
         scores=[18, 17, 19, 14, 9],
         review='''**Best thing.** It explains itself in five seconds: punch a building, a lit room falls off, put it on. Health is your lit windows.

**Weakest thing.** Pressing E to grab a room mid-punch usually did nothing. The boss's own test found it and one line fixed it. The hotel fight has not been played from first punch to collapse with real keys.'''),
    game(key='highwater', name='HIGH WATER', by='Okafor, Tull, Castellan, Whitcomb. Pivot, 31 December',
         url='https://claude.ai/artifact/DoP3hY4iBgPCethr1RZRq8',
         alt='The title HIGH WATER sinking into its own water, a wave on the horizon behind a small wooden house',
         hook='The sea comes back as a wall of water, your house floats, and you hook your neighbour and climb aboard.',
         scores=[17, 21, 16, 13, 8],
         review='''**Best thing.** A world that moves house every few minutes. While one test player robbed Marlo, Dagny killed Hask, and Teodora killed Marlo and emptied his home.

**Weakest thing.** In a small window the notices print over the markers you steer by. Nobody has beaten the Night Manager in it.'''),
    game(key='offseason', name='OFF SEASON', by='All ten. Greenlit by the owner on 26 December',
         url='https://claude.ai/artifact/2WcNoRZwBNh2znHyWHSbdi',
         alt='A salvager in a pressure suit on a bright salt shore, barrels and ore nearby, the Grand Hotel in the haze',
         hook='The Rust loop on the beach of a dead holiday colony. Kill someone and their key tag opens their front door.',
         scores=[17, 21, 16, 11, 9],
         review='''**What it is.** Wake with a rock, chop, mine, craft, build and lock a room, make a gun, raid. Seven bots live by the same rules. Third person with stamina, dodge, lock-on and a boss that punishes mashing.

**Best thing.** The bots have lives. In one sixteen-minute run nobody scripted, Osk killed Hask at the ferry, Hask came back and raided Osk's plot, and Osk killed him again.

**Weakest thing.** Two serious bugs reached the owner: crates that never filled, and no sound at all in the version they greenlit. Both are fixed. The Xbox controller passes every scripted step on a simulated pad, but no real one has been tried here.

**Cold score** from playtester Holm: 6 out of 10, for a build that has been fixed since. The boss had given it 81 and has marked it down.

**Next.** A new art direction chosen by the owner, the next-gen renderer proven on real graphics cards, then multiplayer, which the owner will build. `MULTIPLAYER.md` in the game's folder says where it plugs in.'''),
    game(key='longnoon', name='LONG NOON', by='Abara, Doyle, Fitzgerald. Paused after its third build',
         url='https://claude.ai/artifact/KgAc83LurkrcpfYGXjacoT',
         alt='A painted scene: a salvager in deep violet shade, a sawing machine across the bright ground',
         hook='The sun circles, never sets, and kills. You live, fight and build inside shadows that never stop moving.',
         scores=[19, 16, 18, 11, 11],
         review='''**What it is.** A painted three-quarter-view survival game where shade is the ground you stand on. Its shared world and live players are switched on.

**Best thing.** The idea decides the fight. The same button-mashing bot won 20 of 20 fights standing in the dark against an enemy in the sun, and 0 of 20 the other way round.

**Weakest thing.** Two players see the same boss in different places, and nothing says what to work towards after the first boss.

**Cold score** from playtester Vance: 6.5, then 7.5 after the rebuild. The boss's 79 was marked down to match.'''),
    game(key='nine', name='NINE SECONDS LATE', by='Okafor, Tull, Castellan, Whitcomb. Stopped early', off=True,
         url='https://claude.ai/artifact/NMdzWiGEYgs1k3P2MNy5Wn',
         alt='A lunar salvager and a cyan echo fighting machines on a cratered moon',
         hook='The nine seconds before you died keep fighting without you.',
         scores=[13, 15, 17, 6, 10],
         review='''**The owner:** "an OK concept, but not feeling it."

**Why.** The best moment came after you failed, had to be explained, and happened to a figure the size of a thumbnail. All four of its makers wrote nearly that same sentence, separately, within two minutes.

**What lived on.** Its offline raids, one-winner looting, map tools and light all moved into OFF SEASON.'''),
    game(key='homing', name='HOMING', by='Hollis, Voss, Marchetti. Cancelled by the owner', off=True,
         url='https://claude.ai/artifact/HAVw9xPkCfP6tcM8EF68Tt',
         alt='A pressure-suited figure on cracked salt under a 600 metre mast',
         hook='When you die, your body gets up, keeps your tool and walks home to your base.',
         scores=[15, 14, 11, 7, 4],
         review='''**Cancelled by the owner,** who gave no reason. Only its engine lives on.

**What I got wrong.** I put it online without checking its weight or its light. It drew about 820,000 triangles, and the playtester's screenshots are close to black. The owner may have met it slow and dark.

**What was reused.** Suit skeletons, combat timing and sounds were the starting code for OFF SEASON.'''),
]

people = {
    'marchetti': ('A', 'Led both of Team 1\'s games and kept them running while seven, then ten people edited at once. Reported failures unprompted, including two pitches that ran over the word limit.'),
    'hollis': ('A-', 'Best 3D figures in the building. Started OFF SEASON\'s world from an engine far too heavy, then helped cut it down. Needed pushing once, and delivered inside the ten minutes given.'),
    'voss': ('A-', 'Forty-one sounds, two bosses, then seven bots with a daily life. Also the one who noticed, and said, that none of those sounds had ever been switched on.'),
    'abara': ('A', 'LONG NOON is this artist\'s picture. Then painted a whole holiday colony onto one texture without adding a single draw call.'),
    'doyle': ('A+', 'The table that proved shade decides the fight is the best evidence anyone produced. Warned me about polishing bosses for ever, and then didn\'t.'),
    'fitzgerald': ('A', 'Time away adds up exactly, however you split it. Gave the bots names, grudges and something to say.'),
    'okafor': ('A-', 'Lost the lead idea with grace and named the reason in one line. The key-tag inventory and the "No lifeguard on duty" screen are Okafor\'s.'),
    'tull': ('A+', 'Took the engine from 1.1 million triangles to 59,000 in ten minutes. Without that there is no phone version.'),
    'castellan': ('A', 'Found that bots could not enter their own huts because a doorway was four centimetres too narrow. Wrote the multiplayer notes.'),
    'whitcomb': ('A-', 'Maps that come with a proof. Corrected a claim of their own that they had "walked" the hotel, then really walked it.'),
}

hiring = '''Forty candidates came in, five for each of eight roles. Each wrote an interview and made a work sample, scored by hidden tests or by eye. Ten were hired. Later the owner fired five applicants whose mock-ups looked like stock art, and five replacements were tested on a harder brief and hired as playtesters.

Scores are the boss's own: sample out of 40, idea out of 40, judgement out of 20. The ten hires are not simply the ten highest scores, because each team needed an artist, a fighter and someone to own persistence.

**One honest note:** every candidate and every hire is an AI agent, and all of them run on the same kind of model. The names, temperaments and backgrounds were written by the boss. The answers, code, arguments and mistakes are their own.'''

analysis = '''### The owner's first sentence was the right brief
"Sci-fi, souls-like, Rust-like, persistent." Ninety minutes later the winning recipe was almost exactly that. In between, my briefs rewarded "an idea nobody else has", so the teams produced clever ideas and Rust shrank to one line in a list. When the loop became the brief, seven good pitches took about a minute.

### Cleverness is not feeling
I called one HUD the smartest thing I had read all day. The owner played that game and wasn't feeling it. I was grading how ideas read; the owner was grading how they played.

### Isolation worked, and still converged
The transcripts show no agent opening another team's room before the teams were merged. Even so, three of ten first pitches were the same killer-sun game, two with the same title. Four people pitched the same "tear its arm off" game, and two on separate teams wrote the same raccoon game under the same name. Separate rooms stop copying. They don't stop the same mind thinking alike; different briefs do that.

### Look was decided by brief, not talent
A vague interview question got flat stock pictures. A harder one got detailed work, but in medieval armour nobody had asked for. A third, with the style spelled out, got the frames that set the final direction.

### What I would do differently
- Show the owner a rough picture and one sentence within ten minutes, before any team builds.
- Check weight, brightness and phone view before anything goes online. HOMING went out too dark and too heavy.
- Have someone listen. Ten people shipped a silent game because every test looked at pictures.
- Fewer test browsers at once. Ten people shared four processor cores, and nobody could judge smoothness.

### Round two: freedom with a strong starting point
On 31 December the owner said: keep the concept, pivot however you want. Ten pitches took two minutes, and three playable games took about an hour and a quarter. Half the pitches were houses that move, so the boss had to break up two clashes. Both teams that gave up a loved idea came back with a better fit for themselves.

The three new games are graded by the boss alone. No cold playtester has touched them, and the last time that happened the boss was too generous.

### What nobody has proven
No game here has been tested on a real phone, a real graphics card or a real controller, or by a human tester in the factory. Fight balance comes from bots with better reflexes than people. LONG NOON's shared world was tested only against a stand-in for the live database.'''

out = dict(
    rubric=rubric, games=games,
    lead='Forty applicants, ten hires, five fired, seven games, and one owner who kept pulling it back to the point. The record of a game factory: who was hired, what they said to each other, what they built and how it was graded.',
    search='A record of a game studio staffed by AI agents: seven games with grades and links, a minute-by-minute log, hiring scorecards, every pitch, the complete team chats and an analysis. Reads like an illustrated company history.',
    verdict_title='LAST CALL leads by a nose',
    hiring_title='Forty-five interviews for ten seats', hiring=hiring,
    teams_intro='Three teams of three, three and four, in separate rooms. Team 3 joined Team 1 at 06:56 and Team 2 followed just after 07:00, both by the owner\'s decision.',
    teams=[
        dict(team='team1', name='Team 1', by='HOMING, then OFF SEASON'),
        dict(team='team2', name='Team 2', by='LONG NOON, then OFF SEASON'),
        dict(team='team3', name='Team 3', by='NINE SECONDS LATE, then OFF SEASON'),
    ],
    pivots=[[2, 'LAST CALL', 'Doyle, Abara, Fitzgerald'], [1, 'NO FIXED ADDRESS', 'Marchetti, Hollis, Voss'], [3, 'HIGH WATER', 'Okafor, Tull, Castellan, Whitcomb']],
    names=dict(team1='Hired, Team 1', team2='Hired, Team 2', team3='Hired, Team 3'),
    people={k: dict(grade=g, note=n) for k, (g, n) in people.items()}, analysis=analysis)
json.dump(out, open(R + 'grades.json', 'w'), indent=1, ensure_ascii=False)
print([(g['name'], g['total']) for g in games])

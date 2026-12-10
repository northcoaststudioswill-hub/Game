# Second Chance: the voice script

Every line in the cinematics, by ID. Record a line, name the file after its ID (`fri.open.01.mp3`, or .ogg, .wav, .m4a),
put it in this folder, and run `python3 second-chance/tools/voices_manifest.py`. The game plays the recording instead of
the murmur and the reading-pace timing, and holds the shot for as long as the recording runs. Lines without a recording
keep working as they do now.

`vo` lines are Dez narrating, close to the mic, wry, unhurried: a man telling you about the worst week of his life as
if it happened to a friend. Lines marked "when" are only used in some playthroughs (the condition is in the game's terms).

## Friday: the cold open (`fri.open`)

*Shot 1: FRIDAY · 11:31 PM*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.open.01` | DEZ (NARRATING) | This city runs on three things. Rain, debt, and people like me, carrying envelopes between the two. |  |

*Shot 2: FERRY STREET*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.open.02` | DEZ (NARRATING) | Ferry Street. The ferry stopped in thirty-eight. Nobody told the street. |  |

*Shot 3: THE LETHE · 11:40*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.open.03` | DEZ (NARRATING) | Tonight it was a satchel, left behind the bar at the Lethe for a courier. Paid in advance. |  |
| `fri.open.04` | DEZ (NARRATING) | Nobody pays in advance. Otis didn't charge me for the drink, either. Two miracles in one night. I should have known. |  |

*Shot 4*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.open.05` | DEZ (NARRATING) | Dez Calloway. Kestrel Couriers. Eleven years, no complaints, two speeding tickets. Both on a bicycle. |  |
| `fri.open.06` | DEZ (NARRATING) | I carry things. I don't open them. That's the whole job. |  |

*Shot 5*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.open.07` | NELL - DISPATCH | Parish drop by midnight, Dez. Don't stop for anything. |  |
| `fri.open.08` | DEZ | When have I ever stopped? |  |

*Shot 6: HALLORAN ALLEY*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.open.09` | DEZ (NARRATING) | In a few minutes, somebody is going to shoot me in that alley. |  |
| `fri.open.10` | DEZ (NARRATING) | I'd like to tell you I saw it coming. I'd like to tell you a lot of things. |  |

*Shot 7: 11:45 PM*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.open.11` | DEZ (NARRATING) | I stopped anyway. Not my idea. Something took the front wheel clean out from under me. |  |

## Friday: 11:48, Mr. Tally (`fri.tally`)

*Shot 1: 11:48 PM*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.tally.01` | DEZ (NARRATING) | The first thing I saw, dead, was a very good pair of shoes. |  |
| `fri.tally.02` | DEZ (NARRATING) | They belonged to a little man in a bowler hat with a ledger under his arm, who looked down at me the way a bank looks at a rounding error. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.tally.03` | DEZ (NARRATING) | In my line of work you meet a lot of men like that. Mostly they want a signature. |  |
| `fri.tally.04` | DEZ (NARRATING) | This one wanted something else. I could tell, because he was smiling, and men like that never smile at a signature. |  |

## Friday: Deacon Voss (`fri.voss`)

*Shot 1*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.voss.01` | DEZ (NARRATING) | Deacon Voss. White coat, clean hands, a voice like a collection plate. |  |
| `fri.voss.02` | DEZ (NARRATING) | Everything I'd found tonight had pointed down through that glass at him. Up close, he looked like a man who slept fine. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.voss.03` | DEACON VOSS | Calloway. I put three in you myself. I counted. |  |
| `fri.voss.04` | DEZ | Count again. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.voss.05` | DEACON VOSS | Mother Mercy pays me by the soul. For yours, I think she'll pay twice. |  |

*Shot 4*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.voss.06` | DEZ | Then come and collect, Deacon. |  |
| `fri.voss.07` | DEZ (NARRATING) | It was the best line I had. I'd been saving it since about eleven-forty-seven. |  |

## Friday: the end of the night (`fri.end`)

*Shot 1: 1:15 AM · GANTRY WHARF*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.end.01` | DEZ (NARRATING) | So that was Friday. I died, I got up, and I put the man who shot me through his own floor. |  |
| `fri.end.02` | DEZ (NARRATING) | Somewhere a little man was writing all of it down. I had a feeling the interest was going to be murder. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.end.03` | DEZ (NARRATING) | Dawn was a long way off. I had a name, a debt, and nowhere to be. In this city, that's practically a vacation. |  |
| `fri.end.04` | DEZ (NARRATING) | Somewhere out there, my sister was paying for a second chance of her own. | `F.tally_josie` |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `fri.end.05` | DEZ (NARRATING) | The card said Josie's account fell due at midnight. It was a quarter past one. |  |
| `fri.end.06` | DEZ (NARRATING) | Nobody had told me what happens to an account after it falls due. I had a feeling I was about to find out the expensive way. |  |
| `fri.end.07` | DEZ (NARRATING) | There was a clipping with my name on it pinned behind her photographs. She'd kept it eleven years. I'd spent eleven years trying to forget it. | `has('bc_clip')` |

## Saturday: the cold open (`sat.open`)

*Shot 1: SATURDAY · 6:12 AM · THE MERIDIAN ROOF*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.open.01` | DEZ (NARRATING) | Saturday. Six in the morning. I've seen plenty of sunrises from the wrong end of a night shift. |  |
| `sat.open.02` | DEZ (NARRATING) | This was the first one I'd seen dead. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.open.03` | DEZ (NARRATING) | Voss was gone. Through a cold store floor, last I saw. I'd given a little man with a ledger a name, and he'd given me until dawn. |  |
| `sat.open.04` | DEZ (NARRATING) | Well. Dawn was here. So was I. Somebody had made a clerical error, and I wasn't going to be the one to point it out. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.open.05` | DEZ (NARRATING) | The ledger was due. I waited by the river for the man who keeps it. He's never late. It's one of his less attractive qualities. |  |

## Sunday: the cold open (`sun.open`)

*Shot 1: SUNDAY · 9:10 PM · CANAL STREET*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.open.01` | DEZ (NARRATING) | Sunday. The rain had stopped. The canal made its own weather instead. |  |
| `sun.open.02` | DEZ (NARRATING) | A mist came up off the water and stood around the lamps, like it was waiting to be asked in. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.open.03` | DEZ (NARRATING) | The chapel was dark. No line, no hymn, no free soup. On this street, that's how you know something's wrong. |  |
| `sun.open.04` | DEZ (NARRATING) | Mother Mercy had moved her congregation down to the water. Lock 4, ten-fifty. Sixty-one names. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.open.05` | DEZ (NARRATING) | I had a day, a barge I wanted kept in the cut, and two names from Nell. In my line of work, that counts as a plan. |  |

## Monday: the cold open (`mon.open`)

*Shot 1: MONDAY · 5:40 PM · CANAL STREET*

| ID | Who | Line | When |
|---|---|---|---|
| `mon.open.01` | DEZ (NARRATING) | Monday. The city went back to work as if nothing had happened. That's what cities are for. |  |
| `mon.open.02` | DEZ (NARRATING) | Josie slept through most of the day in my chair, with her shoes on, the way she did when she was nine. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `mon.open.03` | DEZ (NARRATING) | At dusk the fog came up off the river, and with it the feeling of a bill on the mat that nobody has opened yet. | `F.burned` |
| `mon.open.04` | DEZ (NARRATING) | At dusk the fog came up off the river, and with it the feeling of having been paid for something I'd rather not have sold. | `!F.burned` |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `mon.open.05` | DEZ (NARRATING) | So I went down to Nell's. When the fog comes in like that, I like to be somewhere with coffee and witnesses. |  |

## Tuesday: the cold open (`tue.open`)

*Shot 1: TUESDAY · 11:20 PM · FERRY STREET*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.open.01` | DEZ (NARRATING) | Tuesday. It rained the way it had on Friday, as if the city had only been waiting to get back to it. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.open.02` | DEZ (NARRATING) | The Lethe's sign was on. It always was. Thirty years of walking past it, and I had never once seen it off. |  |
| `tue.open.03` | DEZ (NARRATING) | I had a name in my pocket, a job I never applied for, and a friend behind that bar. |  |
| `tue.open.04` | DEZ (NARRATING) | Mrs. Calder calls it collecting. I was trying very hard to think of it as Tuesday. |  |

## Saturday: Nell at the coffee stall (`sat.nell`)

*Shot 1: NELL'S STALL · UNDER THE EL*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.nell.01` | DEZ (NARRATING) | Nell Szabo has run the night desk at Kestrel for nine years and this coffee stall for longer. She has opinions about both. Mostly about me. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.nell.02` | NELL - DISPATCH | Dez. | `mood === 'angry'` |
| `sat.nell.03` | DEZ | Nell. | `mood === 'angry'` |
| `sat.nell.04` | NELL - DISPATCH | We were going to have a long talk. This isn't it. This is me handing you a parcel. | `mood === 'angry'` |
| `sat.nell.05` | NELL - DISPATCH | You look like a man who slept on a roof. | `mood === 'kind'` |
| `sat.nell.06` | DEZ | Sat on one. Sleeping's for the living. | `mood === 'kind'` |
| `sat.nell.07` | NELL - DISPATCH | You look terrible. Which, given the circumstances, is an improvement. | `!mood \|\| (mood !== 'angry' && mood !== 'kind')` |
| `sat.nell.08` | DEZ | I've been dead since Friday, Nell. Give me a minute. | `!mood \|\| (mood !== 'angry' && mood !== 'kind')` |
| `sat.nell.09` | NELL - DISPATCH | Otis held it behind the bar all day. Wouldn't let me open it. Said it was addressed to the courier, not the dispatcher. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.nell.10` | DEZ (NARRATING) | A brown envelope, sealed, heavier than paper. In capitals: THE ALMONER, LONG NIGHT CHAPEL. BY HAND, AFTER THE HYMN. |  |

*Shot 4*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.nell.11` | DEZ | I don't open them. That's the whole job. |  |

*Shot 5*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.nell.12` | NELL - DISPATCH | Then do the job. I'll be right here. I've got coffee, a radio and a very bad feeling. |  |
| `sat.nell.13` | NELL - DISPATCH | And take this. It's a dispatch book. Write things down, Dez. You never write anything down. |  |

*Shot 6*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.nell.14` | DEZ | I write things down. |  |
| `sat.nell.15` | NELL - DISPATCH | Your shoe size, on a napkin, once. It doesn't count. |  |

## Sunday: Hask at the Owl Diner (`sun.hask`)

*Shot 1: THE OWL DINER · COUNTER, THIRD STOOL*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.hask.01` | DEZ (NARRATING) | Walt Hask had been on the same stool since six, working on the same slice of pie with the patience of a man who'd outlived most of his options. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.hask.02` | WALT HASK | If Nell sent you, tell her I'm good for it. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.hask.03` | DEZ | She sent me about the lock. Lock 4 lets a barge called the Shepherd out at eleven tonight. |  |

*Shot 4*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.hask.04` | WALT HASK | Lock 4 lets out whatever pays. That's what a lock's for. |  |

*Shot 5*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.hask.05` | DEZ | Good pie? |  |

*Shot 6*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.hask.06` | WALT HASK | Terrible. I'm making it last. |  |

## Tuesday: Otis behind the bar (`tue.otis`)

*Shot 1: THE LETHE · 11:40 PM*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.otis.01` | DEZ (NARRATING) | The Lethe on a Tuesday: rain on the windows, three regulars, a man at the end of the bar you could see the bottles through, and Otis. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.otis.02` | OTIS GREER | Dez. You came in the front this time. I appreciate that. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.otis.03` | DEZ | Otis. I'm not here for a drink. |  |

*Shot 4*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.otis.04` | OTIS GREER | Nobody ever is. Then they have one. |  |

*Shot 5*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.otis.05` | DEZ | Mrs. Calder sent me. |  |

*Shot 6*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.otis.06` | OTIS GREER | ...I know. I knew on Friday, when you came in out of my alley with a hole in you and no breath on the air. I thought: she'll send that one. She likes them stubborn. |  |

*Shot 7*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.otis.07` | DEZ | What do you owe her, Otis? |  |

*Shot 8*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.otis.08` | OTIS GREER | Ask around. It's a bar. Somebody always talks. |  |
| `tue.otis.09` | DEZ (NARRATING) | Thirty years I'd known him. It was the first time he'd ever sent me somewhere else for an answer. |  |

## Sunday: Mother Mercy (`sun.mercy`)

*Shot 1*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.mercy.01` | DEZ (NARRATING) | The chapel door opened by itself. Mother Mercy came down the steps the way the mist did, without hurrying, as if the street had been laid for her to come down it. |  |
| `sun.mercy.02` | DEZ (NARRATING) | I'd heard a lot about her in three days. None of it had prepared me for how kind she looked. That was the worst part. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.mercy.03` | MOTHER MERCY | Courier. You have something of mine. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.mercy.04` | DEZ | Your deacon said that. Right before he came apart. |  |

*Shot 4*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.mercy.05` | MOTHER MERCY | Deacon Voss was a hook on a string. I am the hand that holds the string. |  |
| `sun.mercy.06` | MOTHER MERCY | Every name in that book came to my door hungry and went away fed. They signed because they were tired of being afraid. I took the fear and kept it for them. That is what a shepherd does. |  |

*Shot 5*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.mercy.07` | DEZ | Your shepherd's a barge. With crates in it. |  |

*Shot 6*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.mercy.08` | MOTHER MERCY | A flock is an asset, child. Mr. Tally's employer knows it. So do the people who pay better. |  |

*Shot 7*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.mercy.09` | DEZ | Then I'm foreclosing. |  |
| `sun.mercy.10` | DEZ (NARRATING) | I'd never foreclosed on anybody in my life. I'd seen it done. You mostly have to sound sure. |  |

## Saturday: the end of the night (`sat.end`)

*Shot 1: SATURDAY · 2:40 AM*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.end.01` | DEZ (NARRATING) | Saturday ended the way they all do on Canal Street: Nell pouring coffee nobody asked for, and me pretending to drink it. |  |
| `sat.end.02` | DEZ (NARRATING) | Sixty crates in a crypt. Sixty-one names on a list. The sixty-first was Josie's, written in by hand. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.end.03` | DEZ (NARRATING) | Mother Mercy was counting on Sunday. So was I. The difference was, she'd done this before. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `sat.end.04` | DEZ (NARRATING) | Sixty-one names on that list. The last one in Josie's own handwriting. |  |
| `sat.end.05` | DEZ (NARRATING) | People don't write their own name on a list like that. Not unless they want somebody to find it. |  |
| `sat.end.06` | DEZ (NARRATING) | And eleven years ago, at 11:47, she called dispatch looking for me. I died at 11:47. I don't believe in coincidences. I believe in clocks. | `has('bc_log')` |

## Sunday: the end of the night (`sun.end`)

*Shot 1: SUNDAY · 11:58 PM · LOCK 4*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.end.01` | DEZ (NARRATING) | The book burned green, and sixty-one people belonged to nobody. Tally wrote me down as in arrears. | `F.burned` |
| `sun.end.02` | DEZ (NARRATING) | I'd been in arrears before. It's a neighbourhood like any other. The rent's just higher. | `F.burned` |
| `sun.end.03` | DEZ (NARRATING) | The book went under Tally's arm, and my account stayed in good standing. The sixty-one went home anyway, for now. | `!F.burned` |
| `sun.end.04` | DEZ (NARRATING) | "For now" was doing a lot of work in that sentence. I tried not to think about how much. | `!F.burned` |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.end.05` | DEZ (NARRATING) | Josie says Mr. Tally works for somebody who collects. Not just books. |  |
| `sun.end.06` | DEZ (NARRATING) | I had a feeling Monday was going to introduce us. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `sun.end.07` | DEZ (NARRATING) | Josie walked away into the mist like she'd been doing it all her life. She had. She'd been doing it all of mine. |  |
| `sun.end.08` | DEZ (NARRATING) | Abernethy said the judge retired to a house nobody could find the road to. On Monday, somebody sent me the road. | `has('bc_abernethy')` |

## Monday: the end of the night (`mon.end`)

*Shot 1: MONDAY · 1:30 AM · THE HOUSE ON THE RISE*

| ID | Who | Line | When |
|---|---|---|---|
| `mon.end.01` | DEZ (NARRATING) | I took her terms. One name a night, collected. It's honest work, as long as you don't look at it too closely. | `F.deal === 'took'` |
| `mon.end.02` | DEZ (NARRATING) | I told her no. I don't think the people who hold the pen hear that word much. She wrote it down anyway. | `F.deal !== 'took'` |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `mon.end.03` | DEZ (NARRATING) | The first name in her book was Otis Greer. I'd known him thirty years. |  |
| `mon.end.04` | DEZ (NARRATING) | In thirty years he never once let me pay for a drink. I was starting to understand why. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `mon.end.05` | DEZ (NARRATING) | On the way out I passed the visitors' book. My sister's name, signed. Under it, mine, in a hand that wasn't mine. See page nine. | `has('bc_visitors')` |
| `mon.end.06` | DEZ (NARRATING) | I didn't turn the page. Some books you don't read. You wait for them to read you. |  |

## Tuesday: the end of the night (`tue.end`)

*Shot 1: TUESDAY · CLOSING TIME*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.end.01` | DEZ (NARRATING) | Otis went out into the rain without his coat. The Lethe's sign was off for the first time in thirty years. | `F.otis === 'taken'` |
| `tue.end.02` | DEZ (NARRATING) | I stood under it a long time. Nobody came in off the river. Nobody poured them one. | `F.otis === 'taken'` |
| `tue.end.03` | DEZ (NARRATING) | Otis was still behind his bar. Thirty-one years of drinks on the house were on my account now. | `F.otis !== 'taken'` |
| `tue.end.04` | DEZ (NARRATING) | Dead men drink free, he says. It turns out somebody always pays. This time it was me. | `F.otis !== 'taken'` |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.end.05` | DEZ (NARRATING) | Mrs. Calder would have another name for me tomorrow night. |  |
| `tue.end.06` | DEZ (NARRATING) | I already didn't want to know whose. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `tue.end.07` | DEZ (NARRATING) | Tomorrow, the second name. I asked her whose. She said I'd know it when I saw it. |  |
| `tue.end.08` | DEZ (NARRATING) | In this city, that's never good news. In my experience, it's never anybody else's. |  |

## Monday: Mrs. Calder (`mon.holloway`)

*Shot 1*

| ID | Who | Line | When |
|---|---|---|---|
| `mon.holloway.01` | DEZ (NARRATING) | At the top of the stairs: a study with walls made of ledgers, a window full of the city, and a desk the size of a small country. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `mon.holloway.02` | DEZ (NARRATING) | She was older than the house, and the house was older than the hill. She had the kind of face you see on old money, if the money had been lent. |  |
| `mon.holloway.03` | DEZ (NARRATING) | I've met men who frightened me. This was the first time I'd met a ledger that could look back. |  |

## Wednesday: the cold open (`wed.open`)

*Shot 1: WEDNESDAY · 11:10 PM · THE HALL OF JUSTICE*

| ID | Who | Line | When |
|---|---|---|---|
| `wed.open.01` | DEZ (NARRATING) | Wednesday. The second name in her book, and she wouldn't tell me whose. In my experience, when somebody won't tell you, you already know. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `wed.open.02` | DEZ (NARRATING) | The Hall of Justice. I used to walk in here every morning at eight with a briefcase and a theory. |  |
| `wed.open.03` | DEZ (NARRATING) | Eleven years, and the clock on the back wall still says eleven forty-seven. They told me it stopped the night I was suspended. I never checked. I wasn't coming back. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `wed.open.04` | DEZ (NARRATING) | Mr. Abernethy still keeps the night desk. Forty years of stamping things. He stamped my first file and my last. |  |
| `wed.open.05` | DEZ (NARRATING) | On Sunday he told me the signature on the deal that ended me was better than mine. Tonight I'd come to look at it. | `F.bc_abernethy` |
| `wed.open.06` | DEZ (NARRATING) | If anybody in this city knew where my file had gone to die, it was him. | `!F.bc_abernethy` |

## Wednesday: page nine (`wed.calder`)

*Shot 1: WEDNESDAY · 12:40 AM · THE HOUSE ON THE RISE*

| ID | Who | Line | When |
|---|---|---|---|
| `wed.calder.01` | DEZ (NARRATING) | She was at her desk with the book open, writing, the way she had been on Monday. I had the feeling she'd been writing since Monday. Possibly since the city was founded. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `wed.calder.02` | MRS. CALDER | Mr. Calloway. You have been to the courthouse. You have the look of a man who has read his own file. |  |

## Wednesday: the lift bridge (`wed.josie`)

*Shot 1: WEDNESDAY · 1:30 AM · THE LIFT BRIDGE*

| ID | Who | Line | When |
|---|---|---|---|
| `wed.josie.01` | DEZ (NARRATING) | Josie was out on the lift bridge in the fog, with her elbows on the rail. Dad used to stand just there to read his loan papers by the streetlamp. |  |
| `wed.josie.02` | DEZ (NARRATING) | He taught me to read a contract on this bridge when I was fourteen. The trouble is always on page nine. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `wed.josie.03` | JOSIE | You've been up the hill. |  |
| `wed.josie.04` | DEZ | Page nine, Jo. |  |
| `wed.josie.05` | JOSIE | ...Page nine. |  |

## Wednesday: the end of the night (`wed.end`)

*Shot 1: WEDNESDAY · THE SMALL HOURS*

| ID | Who | Line | When |
|---|---|---|---|
| `wed.end.01` | DEZ (NARRATING) | Tally walked off into the fog with his ledger under his arm, like a man going home after a long day at the office. I suppose he was. |  |
| `wed.end.02` | DEZ (NARRATING) | Josie stayed on the bridge. So did I. We didn't say much. We'd saved up eleven years of it, and it turned out most of it didn't need saying. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `wed.end.03` | DEZ (NARRATING) | Tomorrow at midnight, Mrs. Calder's court would sit. Her clerk taking the minutes, her adjusters in the gallery, and the defendant already dead. |  |
| `wed.end.04` | DEZ (NARRATING) | I used to be good at this. Thursday, I'd find out if I still was. |  |

## Thursday: the cold open (`thu.open`)

*Shot 1: THURSDAY · 9:40 PM · CANAL STREET*

| ID | Who | Line | When |
|---|---|---|---|
| `thu.open.01` | DEZ (NARRATING) | Thursday. Trial day. I used to sleep badly the night before a trial, then walk in at nine and win. I hadn't slept since Friday. I liked my chances. |  |
| `thu.open.02` | DEZ (NARRATING) | Mrs. Calder's court would sit at midnight. A lawyer needs three things: a witness, an exhibit, and the nerve to stand up when nobody wants him to. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `thu.open.03` | DEZ (NARRATING) | I had the nerve. I'd always had the nerve. It was everything else I kept losing. |  |

## Thursday: her court (`thu.court`)

*Shot 1: THURSDAY · MIDNIGHT · THE HALL OF JUSTICE*

| ID | Who | Line | When |
|---|---|---|---|
| `thu.court.01` | DEZ (NARRATING) | The Hall of Justice at midnight. The desk, the benches, the gallery. Everything where I'd left it eleven years ago, except the judge. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `thu.court.02` | MRS. CALDER | This court is in session. Mr. Tally will give evidence and take the minutes, which saves on clerks. Mr. Calloway will be brief. |  |
| `thu.court.03` | DEZ (NARRATING) | She sat up on the gallery rail where the judge's bench should have been, as if she'd been sitting there since the building was a field. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `thu.court.04` | DEZ (NARRATING) | Her adjusters filled the public benches with their hats on their knees. At the back, Nell, with a thermos. |  |
| `thu.court.05` | DEZ (NARRATING) | And Teddy Ashgrove beside her, in a grey hat, as a joke. Nobody laughed. Teddy laughed. | `F.td_met` |

*Shot 4*

| ID | Who | Line | When |
|---|---|---|---|
| `thu.court.06` | DEZ (NARRATING) | And in the dock, because somebody always has to be in the dock, my sister. |  |

## Thursday: the end of the night (`thu.end`)

*Shot 1: THURSDAY · 12:58 AM · THE GALLERY*

| ID | Who | Line | When |
|---|---|---|---|
| `thu.end.01` | DEZ (NARRATING) | On the way out I passed Tally. He was sitting on the bench outside the judge's chambers with his hat on his knees, like a man waiting to be called. |  |
| `thu.end.02` | DEZ (NARRATING) | Without his pen he looked smaller. Or maybe that was just the size he'd always been, and the pen had been doing the rest. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `thu.end.03` | DEZ (NARRATING) | Josie took my arm on the steps. Nell went ahead to open her stall, because somebody would want coffee. Somebody always wants coffee after a verdict. |  |
| `thu.end.04` | DEZ (NARRATING) | One week since Halloran Alley, tomorrow at eleven forty-seven. I'd been dead seven days, and I'd finally won a case. |  |
| `thu.end.05` | DEZ (NARRATING) | In my experience, that's exactly when they come for you. |  |

## Friday, one week: the cold open (`fin.open`)

*Shot 1: FRIDAY · ONE WEEK LATER · 11:20 PM*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.open.01` | DEZ (NARRATING) | Friday. A week to the night. It rained, the way it had the first time, as if the city wanted to be sure I recognised it. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.open.02` | DEZ (NARRATING) | Halloran Alley. Every courier in this city knows you don't take it at night. I took it anyway. I always take it anyway. |  |
| `fin.open.03` | DEZ (NARRATING) | Thirty minutes to eleven forty-seven. In my experience, the last half hour is when you find out who your friends are. Mine were all in the Lethe. |  |

## Friday, one week: the lender (`fin.calder`)

*Shot 1: FRIDAY · 11:46 PM · HALLORAN ALLEY*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.calder.01` | DEZ (NARRATING) | She was waiting in the mouth of the alley, under an umbrella somebody else was holding. For the first time in three hundred years, Mrs. Calder had come down the hill. |  |
| `fin.calder.02` | DEZ (NARRATING) | Tally stood a pace behind her with his hands empty. A clerk without a pen looks like a man who has forgotten what his hands are for. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.calder.03` | MRS. CALDER | Good evening, Mr. Calloway. One week. You have used it well. Shall we settle? |  |

## Friday, one week: the morning (`fin.end.live`)

*Shot 1: SATURDAY · 6:12 AM · THE MERIDIAN ROOF*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.end.live.01` | DEZ (NARRATING) | The sun came up over the river like it had a bill to pay. I watched it from the Meridian roof, where a week ago a clerk had offered me until dawn. |  |
| `fin.end.live.02` | DEZ (NARRATING) | It was cold. My breath came out of me in a cloud, the way it does for the living. I stood there and breathed for a long time, just to watch it. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.end.live.03` | DEZ (NARRATING) | Josie came up the fire escape with two coffees from Nell's. She'd drunk half of one on the way. Eleven years, and she still did that. |  |
| `fin.end.live.04` | DEZ (NARRATING) | Teddy sent his bill. Itemised, every call. At the bottom, in his own hand: PAID. T.A. Everybody pays their tab eventually. Even him. | `F.td_met && (F.td_tab \|\| 0) > 0` |
| `fin.end.live.05` | DEZ (NARRATING) | Somewhere up the hill, in a book I'll never see, there's a name in the finest hand in the city. I hope somebody reads it now and then. I think he'd like that. |  |
| `fin.end.live.06` | DEZ (NARRATING) | A second chance, it turns out, is just a first chance that cost someone else. I intend to be worth it. In my experience, that's the hard part. |  |

## Friday, one week: last orders (`fin.end.others`)

*Shot 1: SATURDAY · 5:50 AM · THE LETHE*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.end.others.01` | DEZ (NARRATING) | Otis poured me one. On the house. He didn't say anything. Thirty-one years of pouring for the dead, he knew there wasn't anything to say. |  |
| `fin.end.others.02` | DEZ (NARRATING) | Up the hill, all night, the names had been coming out of her book. The sixty-one. Nico's mother. Agnes Hale. Walter Ames's forty passengers, and people I'd never meet, who'd wake up owing nobody. | `F.burned` |
| `fin.end.others.03` | DEZ (NARRATING) | Up the hill, all night, the names had been coming out of her book. Everybody she'd ever taken early. People I'd never meet, who'd wake up owing nobody. | `!F.burned` |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.end.others.04` | DEZ (NARRATING) | Nell walked me to the ferry landing at dawn. She didn't bring the thermos. She held my hand instead, which was worse, and better. |  |
| `fin.end.others.05` | DEZ (NARRATING) | Teddy's car was parked at the end of the street. He didn't get out. He flashed the lights twice, which from Teddy is a eulogy. | `F.td_met` |
| `fin.end.others.06` | DEZ (NARRATING) | There's no ferry any more. There hasn't been since thirty-eight. But there was one this morning, and the man at the wheel wore a coat that had been wet a long time, and he said, "Evening. You're new. Well. Newish." |  |
| `fin.end.others.07` | DEZ (NARRATING) | I paid my fare. For once in my life, I didn't argue about the price. |  |

## Friday, one week: the pen (`fin.end.pen`)

*Shot 1: SATURDAY · 1:30 AM · THE HOUSE ON THE RISE*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.end.pen.01` | DEZ (NARRATING) | There's a desk at the top of the house on the Rise, under a window full of the city. That's where I work now. Nights. |  |
| `fin.end.pen.02` | DEZ (NARRATING) | She keeps the book. I keep the account. Mine, and everybody's. I check every sum. I find a great many mistakes. Thirteen minutes here, a forged hand there. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `fin.end.pen.03` | DEZ (NARRATING) | Josie thinks I've sold my soul. Nell knows better: I've rented it out, at a very poor rate, to the only firm in town that needed a good lawyer. |  |
| `fin.end.pen.04` | DEZ (NARRATING) | Teddy sends a bottle every Friday, with a card. YOUR TAB IS OPEN. MINE TOO. T.A. | `F.td_met` |
| `fin.end.pen.05` | DEZ (NARRATING) | Tally comes by sometimes, to watch me write. He says my hand is improving. He says it as if it's a warning. |  |
| `fin.end.pen.06` | DEZ (NARRATING) | I died in Halloran Alley at eleven forty-seven. A week later I found out I was still owed. In this city, that makes me the most dangerous man alive. I intend to collect. |  |

## Previously: Friday (`prev.sat`)

*Shot 1: PREVIOUSLY ON SECOND CHANCE*

| ID | Who | Line | When |
|---|---|---|---|
| `prev.sat.01` | DEZ (NARRATING) | Friday night, at eleven forty-seven, somebody shot me dead in Halloran Alley. At eleven forty-eight a clerk with a ledger offered me my life back, until dawn. |  |
| `prev.sat.02` | DEZ (NARRATING) | I spent the night finding out who. My sister Josie turned up after eleven years, in a red coat, in trouble to her neck. |  |
| `prev.sat.03` | DEZ (NARRATING) | At dawn the clerk wanted his ledger. That's where we are. |  |

## Previously: Saturday (`prev.sun`)

*Shot 1: PREVIOUSLY ON SECOND CHANCE*

| ID | Who | Line | When |
|---|---|---|---|
| `prev.sun.01` | DEZ (NARRATING) | Saturday I carried a parcel into the Long Night Chapel for Mother Mercy, who feeds the hungry and keeps their names. |  |
| `prev.sun.02` | DEZ (NARRATING) | In her crypt there was a list. Sixty-one names. The last one in Josie's own hand. |  |
| `prev.sun.03` | DEZ (NARRATING) | I died at 11:47. Eleven years ago, at 11:47, Josie called dispatch looking for me. | `F.bc_log` |

## Previously: Sunday (`prev.mon`)

*Shot 1: PREVIOUSLY ON SECOND CHANCE*

| ID | Who | Line | When |
|---|---|---|---|
| `prev.mon.01` | DEZ (NARRATING) | Sunday, at Lock 4, Mother Mercy came for her book, and I put her down in the mud. |  |
| `prev.mon.02` | DEZ (NARRATING) | I burned the book. Every name in it went free, and some debt went somewhere. I didn't ask where. | `F.burned` |
| `prev.mon.03` | DEZ (NARRATING) | I gave the book to Tally. My account stayed in good standing. For now. | `!F.burned` |
| `prev.mon.04` | DEZ (NARRATING) | Josie walked off into the mist. Tally says he works for somebody who collects. Not just books. |  |

## Previously: Monday (`prev.tue`)

*Shot 1: PREVIOUSLY ON SECOND CHANCE*

| ID | Who | Line | When |
|---|---|---|---|
| `prev.tue.01` | DEZ (NARRATING) | Monday the men in grey came for my account. One of them dropped a card, and at midnight a stair came out of a wall that had always been brick. |  |
| `prev.tue.02` | DEZ (NARRATING) | At the top of the Rise, a house that isn't there, and Mrs. Calder, who holds the pen. Everybody in this city is in her book. |  |
| `prev.tue.03` | DEZ (NARRATING) | I took her terms: one name a night, collected. | `F.deal === 'took'` |
| `prev.tue.04` | DEZ (NARRATING) | I refused her terms. She wrote that down too. | `F.deal !== 'took'` |
| `prev.tue.05` | DEZ (NARRATING) | The first name in her book was Otis Greer. |  |

## Previously: Tuesday (`prev.wed`)

*Shot 1: PREVIOUSLY ON SECOND CHANCE*

| ID | Who | Line | When |
|---|---|---|---|
| `prev.wed.01` | DEZ (NARRATING) | Tuesday I went to collect Otis Greer, who has poured the newly dead one last drink, on the house, for thirty years. |  |
| `prev.wed.02` | DEZ (NARRATING) | At closing time her men came. I stood aside, and Otis went out into the rain without his coat. | `F.otis === 'taken'` |
| `prev.wed.03` | DEZ (NARRATING) | At closing time her men came. I stood in the door. Thirty years of drinks went on my account. | `F.otis !== 'taken'` |
| `prev.wed.04` | DEZ (NARRATING) | On the Lethe's back shelf, in Dad's old glass: "Paid. Both of them. Don't tell him. J." | `F.bc_glass` |
| `prev.wed.05` | DEZ (NARRATING) | Mrs. Calder has a second name in her book. She says I'll know it when I see it. |  |

## Previously: Wednesday (`prev.thu`)

*Shot 1: PREVIOUSLY ON SECOND CHANCE*

| ID | Who | Line | When |
|---|---|---|---|
| `prev.thu.01` | DEZ (NARRATING) | Wednesday I went back to the Hall of Justice. The plea deal that ended me had my name on it, in a hand better than mine. |  |
| `prev.thu.02` | DEZ (NARRATING) | Page nine of her book: CALLOWAY, J. And under it, CALLOWAY, D. Surety. The second name was mine. |  |
| `prev.thu.03` | DEZ (NARRATING) | Josie told me why she signed at sixteen. Tally told me who wrote my name. |  |
| `prev.thu.04` | DEZ (NARRATING) | Her court sits at midnight. I used to be good at this. |  |

## Previously: Thursday (`prev.fin`)

*Shot 1: PREVIOUSLY ON SECOND CHANCE*

| ID | Who | Line | When |
|---|---|---|---|
| `prev.fin.01` | DEZ (NARRATING) | Thursday night, in her court, I argued my own case with Nell's log and Josie's copy and Tally's own words. |  |
| `prev.fin.02` | DEZ (NARRATING) | She struck my name from page nine. Tally laid his pen on the rail. |  |
| `prev.fin.03` | DEZ (NARRATING) | Josie's account stands settled. Mine doesn't. One week since Halloran Alley, at eleven forty-seven, she settles. |  |

## Prologue: the cold open (`pro.cold`)

*Shot 1: HALLORAN ALLEY · 11:47 PM*

| ID | Who | Line | When |
|---|---|---|---|
| `pro.cold.01` | DEZ (NARRATING) | The night I died, I was on time for once. |  |
| `pro.cold.02` | DEZ (NARRATING) | Three shots. I counted. It's the kind of thing you count, when they're yours. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `pro.cold.03` | DEZ (NARRATING) | My name is Dez Calloway. I carry things for a living. I don't open them. That turned out to be the problem. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `pro.cold.04` | DEZ (NARRATING) | At the end of the alley, a red coat in the rain. Watching. Then not. |  |

*Shot 4: SECOND CHANCE*

| ID | Who | Line | When |
|---|---|---|---|

*Shot 5: FRIDAY · 4:12 PM · SEVEN HOURS EARLIER*

| ID | Who | Line | When |
|---|---|---|---|
| `pro.cold.05` | DEZ (NARRATING) | Seven hours earlier I was alive, and late, and nobody on Ferry Street wanted to kill me. That I knew of. |  |

## Prologue: eleven years ago (`pro.josie`)

*Shot 1: ELEVEN YEARS AGO*

| ID | Who | Line | When |
|---|---|---|---|
| `pro.josie.01` | DEZ (NARRATING) | Our father drank on the same stool at the Lethe every Friday for twenty years. One Friday he didn't come home. |  |
| `pro.josie.02` | JOSIE | He's not coming back, is he, Dez. |  |
| `pro.josie.03` | DEZ | I'll look after you. I said I would. I meant it. |  |

*Shot 2*

| ID | Who | Line | When |
|---|---|---|---|
| `pro.josie.04` | JOSIE | Somebody came to the door tonight. A man with a book. He said Dad owed, and now we owe. |  |
| `pro.josie.05` | JOSIE | I fixed it. Don't ask me how. Promise you won't ask. |  |

*Shot 3*

| ID | Who | Line | When |
|---|---|---|---|
| `pro.josie.06` | DEZ (NARRATING) | In the morning she was gone. A note on the kitchen table. Don't look for me. |  |
| `pro.josie.07` | DEZ (NARRATING) | I looked for eleven years. Then I stopped. Mostly. |  |


214 lines in 38 scenes.

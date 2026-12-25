# Whose side: the branches on one page

```
day 1-14   the parcel, the queue, the oil, the key (6), Corra (14), the bridge (14)      [favours raise standing]
day 22     three rooms: hearCasimir (Watch) · hearUlric (Same Share) · hearFen (Menders)  yes / not yet / no; yes can be said twice
day 30     council ── The List ───────────── The same for everyone ──── Give Fen the tap ──── The Post doesn't vote ── (last life) All three
           then: "I'm with you" (openly, or letting another side think you're theirs) / "I voted, that's all"
             │                         │                              │                         │                        │
           WATCH                     SAME SHARE                     MENDERS                  NOBODY'S                 THE WAY OUT
 40        slips to three (carry)    the bell · who's short (table)  who's worst (awning)    notes between them       the words in the drawer
           [the ropes, the numbers]  [the long table, the bell]      [gantry, cots]          (carry)
                                                                    oil to two (carry)
 50        the 18th token (read)     everyone's turn (wind)         the vent (climb)         the dark corner (fight)  nine people hold hands
           Perrin's press (climb)    Odile's green door (fight)
 60 TURN   the List of seven         the crumb                      the third ring           one table, three hosts   Ione's last casting
             sign / don't /            everyone / cut off /           take off / leave /       join one / all /
             GIVE ME THE PEN /         I'LL TAKE IT TO THEM /         give up ▸ changed        EAT BY YOURSELF ▸ shut
             read out ▸ changed        give up ▸ changed                                       out
 60-69     in danger: Corra          Ulric                          Fen: KEEP THE KEY        whoever is least looked after
 60-79     the drawer ▸ watch.ring   the quay ▸ share.passing       behind it ▸ mend.catch   eleven on the step       the quarrel
                                                                    (Brann in danger)
 80        the night at the stools: count, names, step aside, sit down; ring the bell / "Who's worst?" / link arms / "Home"; or draw the key
 90        the last lamplighter       Marrow at the lock             the cots                 meet it in the street     the last lamplighter
             mortal                    mortal                         mortal                   mortal                   mortal
 96        rope up / rope down /     pass it / a crumb each /       stop it / lid off /      every door / open doors  who goes behind
             EVERYBODY HOME            PUT IT IN THE BAG              THERE'S A QUEUE          / KNOCK, AND DON'T WAIT
 100       list-gate / list-line /   share-hungry / share-passed /  mend-broken / mend-open  none-post / none-door /  out (day 101)
             list-home                 share-round                    / mend-after             none-knock

 double    said yes twice: 40 asked for a secret (tell / refuse / own up) ▸ 50 found out: own up and choose one, or draw the key and lose both ▸ shut out
 changed   at 60 any side can be handed to another (`was`: the side she left); that side then has its own days 70-100, and
             70 somebody from the old side, on the wrong side of the plaza (x_half): carry it over ▸ 96 ask them what they'd do ▸ both
 shut out  (`shut`): found out and drew the key or never went, or left all three waiting for supper. n_post, n_corner and n_table are closed to her.
             60-79 the hatch, or saying sorry at three doors (`shut` 'no', and the others' road again) ▸ 96 knock ▸ none-knock; or light the stove ▸ none-door
 hated     standing -4 or lower with a side: from day 70, two of them on the doorstep (threat); its stools, bowl or key are refused
```

## The ends
| ending | whose | needs | what goes on that evening |
| --- | --- | --- | --- |
| `list-line` The line held · `list-gate` The rope | Watch | 96: rope down · rope up | with everybody |
| `list-home` Everybody in | Watch | 60: the pen (never once looked the other way: `slip1`, `forger`, `stamp`; if she did, Casimir says so) ▸ 96: everybody home | she tries the handles: three doors |
| `share-passed` Pass it on · `share-hungry` Exactly the same | Same Share | 96: pass it round · share it out | with everybody |
| `share-round` Next door | Same Share | 40: said “I’m short” at the bell ▸ 60: I’ll take it to them (standing 3; if not, Ulric says why) ▸ 96: in the bag | three doors, each sends her to the next |
| `mend-broken` With the lid off · `mend-open` Whoever needs it | Menders | 96: stop it · let them look | with everybody |
| `mend-after` After you | Menders | 60: take the key from Fen (trust 3), and keep it ▸ 96: there’s a queue | the awning |
| `both` To save you the walk | changed on the 60th | 60: hand it over ▸ 70: carry for the ones she left ▸ 96: ask them | to and fro across the plaza |
| `none-post` One more knock · `none-door` Come in | nobody’s | 96 | with everybody |
| `none-knock` Knocked back | shut out | see above ▸ 96: knock, and don’t wait | four doors |
| `out` Day one hundred and one | the last life | the three things known, All three at the council | the gauge |

An evening spent elsewhere is `nightOf(S)` (`nodes.js`); its beats are in `evenings.js`, and `campaign.lastNight` keeps people at home for it. The last page's
picture is `shots.city()`: the plaza from the roofs, with whatever is standing in it (`ui/ending.js`). Each past life on the page of Lives has a loose end: a way
not taken (`LOOSE`, `loop/facts.js`); the first morning has a line for how the last life went (`EAR`, `loop/words.js`).

Rivals: Perrin Fallow (Watch), Odile Ember (Same Share), Casimir Vantreuil (Menders). Fights: `play.js`; each has a spoken fallback.
Nobody is lost without `C.warn` first: a toast, the journal, and the page at bed all say who, why and by when.

## Checking
- `node tools/roads.cjs`: a road to every ending (`tools/roads.js`), played in node in a second, with the words from day 40 on. `<road> --read` prints it as it is read; `--any 3000` plays lives at random with
  people lost at random, and says what was said that shouldn't be. `SRC=` another worktree's `src` for before and after.
- `node tools/endings.cjs [road ...] --shots dir`: the last evenings on the real page, the picture from the roof, and the words.
- `node tools/bot.cjs <road> [--lose] [--brisk]`: the whole life on the real page.

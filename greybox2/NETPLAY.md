# Online play with room codes (NETPLAY)

How to add online play to any game without rewriting it. Friends play on their own phones or computers. One person
hosts and gets a 4-letter code; the others type it in.

## 1. A Greybox 2 game

Add one line to the game file and rebuild nothing:

    "modules": { "online": true }

Menu > Online (or the [ key) opens the sheet: name, **Host a game**, or a code box and **Join**.
These are shared with no more code:

- every player's hero, with their name over it
- enemies (the host's game runs them; a friend's hit goes to the host; an enemy hitting a friend hurts that friend)
- pickups from the game file (one taken is gone for everyone; dropped loot is each player's own)

Game rules on top (rounds, roles, votes, scores) go in game.js:

    greybox.gb.on('online', (net) => {
      net.on('vote', (d, from) => { /* ... */ });
      if (net.isHost) net.send('round', { n: 1, imposter: pick(net.peers()).id });
    });
    greybox.gb.on('offline', (why) => { /* back to single player */ });

`greybox.kit.online()` gives the net object (null when not in a game); `kit.onlinePlayers()`, `kit.onlineHost(name)`,
`kit.onlineJoin(code, name)`, `kit.onlineLeave()`, `kit.onlineOpen()`. Events: `online`, `offline`, `netJoined`
(character, peer), `netLeft` (peer). A friend's character has `c.netPlayer = true`.

Ship it: `python3 ship.py .` then publish with capabilities `{"downloads": true, "room": {}}`.

## 2. Any other web game (no Greybox)

Copy `net/ncnet.js` (plus `net/ncnet-kits.js` for the ready-made kits below, and `vendor/peerjs.min.js` beside it, for games hosted outside Claude) into the game and load
it with a script tag. Nothing else in the game has to change shape: keep the single-player loop and add three things.

    <script src="net/ncnet.js"></script>

    // a. host or join (a button each)
    const net = await NCNet.host({ game: 'my-game', name });          // show net.code big
    const net = await NCNet.join(codeFromBox, { game: 'my-game', name });   // rejects 'No game with that code'

    // b. each frame: say where I am; draw everyone else from their last state
    net.set({ p: [x, y], a: angle, anim: 'run' });
    for (const p of net.peers()) if (!p.isMe) drawFriend(p.id, p.name, p.st);   // ease toward p.st, don't snap

    // c. one-off things go to the host, and the host decides
    net.send('shoot', { at: [x, y] });                       // a friend asks
    net.on('shoot', (d, from) => { if (net.isHost) resolveShot(from, d); });
    if (net.isHost) net.set({ world: { enemies, score, timer } });   // the host's state carries the shared world
    net.onPeers(({ joined, left }) => { /* add / remove friends */ });
    net.onLeave((why) => { /* 'The host left' or 'You left': back to the menu */ });

The `game` name keeps different games apart: the same code in two games never meets.

### The rules that keep it simple

- **Everyone moves their own player** and `set()`s it about 15 times a second. Friends are drawn eased toward
  their last state, not snapped.
- **The host is the referee.** Anything that must agree for everyone (who won, what was picked up, where enemies
  are, whose turn it is, the imposter) is decided only in the host's game and sent out in the host's state or a
  message. Friends ask with `send()`.
- **Send absolute state, not changes.** Messages can drop; the next state fixes it.
- **Late joiners** get everyone's state at once, but not old messages: put anything they need in state.
- **Small:** state under 2 KB, each message under 1.8 KB (the artifact room's limit).
- **Turn-based games** are easiest: the host's state holds the whole board; a friend sends their move.

## 3. Ready-made kits (net/ncnet-kits.js): pick the one that fits the game

Load `net/ncnet-kits.js` after `net/ncnet.js` (Greybox games have both built in). Every player's game makes the same
kit with the same options right after hosting or joining. In a Greybox game: `const net = greybox.kit.online()`.

**Sports: `NCNet.ball(net, opts)`** (basketball, football, soccer, dodgeball, anything with one ball)

    const ball = NCNet.ball(net, { gravity: -9.8, floor: 0, allowSteal: (from, holder, d) => d.close });
    if (ball.mine()) ball.hold(handPosition);            // each frame while I have it: instant for me
    if (pressedShoot && ball.mine()) ball.throw(handPosition, velocity);   // same arc on every phone
    if (nearLooseBall) ball.grab();                       // two at once: whoever pressed first gets it
    if (pressedSteal) ball.steal({ close: distance < 1 }); // the host judges, with allowSteal
    drawBall(ball.pos());  ball.onChange((s) => ...);  host: ball.give(id), ball.reset(p)

Whoever holds the ball runs it, so dribbling feels instant. My own grab and throw show at once, and the host's
answer follows. Close calls (grab, steal, block, tackle) go to whoever acted first on the shared clock.
For any other close call: `const j = NCNet.judge(net, 'tackle'); j.claim(targetId); j.onVerdict((v) => v.winner ...)`.

**Party: `NCNet.party(net)`** (board games, voting, hidden roles, drawing and quiz games)

    party.ready();  party.allReady()                       // lobby
    host: party.start('play', 60, { prompt })             // a phase with a 60 s timer; party.phase().left
    host: party.onTimeUp((name) => party.start('vote', 20))
    party.vote('red');  party.votes(), party.top(), party.voted()
    host: party.assignRoles({ imposter: 1 }, 'crew');  party.role(), party.onRole(fn)   // each hears only theirs
    host: party.score(id, 3);  party.scores();  host: party.nextRound('play', 60)

**Racing: `NCNet.race(net, { checkpoints: [[x, z, r], ...], laps: 3 })`**

    host: race.start(3);  race.countdown()                // everyone goes on the same moment
    race.me(myPos, myVel, myYaw)                           // each frame: laps, checkpoints, my finish
    for (const k of race.karts(dt)) drawKart(k.id, k.p, k.yaw, k.place)   // smooth, no jitter
    for (const hit of race.bumps(1.2)) pushMyKart(hit.push);  race.onBump((push) => pushMyKart(push))
    race.places(), race.results()

**Co-op: `NCNet.coop(net)`** (survival, extraction, dungeon runs, kitchens)

    coop.deposit('wood', 5); coop.take('wood', 2) + coop.onGot(fn); coop.stash()
    coop.down(true) when I fall; coop.revive(friendId, dt) while holding the button by them; coop.onRevived(fn)
    host: coop.spawn('e7', { kind: 'rat', hp: 10, at }); coop.change(id, patch); coop.remove(id); coop.things()
    coop.hit('e7', 4)  (the host takes hp off; at 0 it is gone for everyone)
    host: coop.wave(3, 10); coop.waveInfo(); coop.onWave(fn)

Building blocks under all four: `NCNet.clock(net).now()` (one clock for everyone), `NCNet.shared(net, name, init)`
(state the host owns: get, host set, ask, host handle), `NCNet.smooth()` (a friend's moving thing, smoothed).

## 4. How it connects (picked by itself)

| where the game runs | how | what friends need |
|---|---|---|
| a Claude artifact published with `"room": {}` | the artifact's room (free, no server) | signed in and invited to the artifact |
| any normal web page (GitHub Pages, itch.io, a phone) | PeerJS, browser to browser, free public broker | the same game link |
| two tabs on one device | BroadcastChannel | nothing (for testing) |

Force one with `{ transport: 'room' | 'web' | 'local' }`.

Limits, said plainly:
- Artifact rooms only let in signed-in people the artifact is shared with; a public link does not get the room.
- The web way has no relay server, so on some phone networks two players cannot reach each other. If that happens a
  TURN server (paid, or a free tier) can be passed as `peerOptions: { config: { iceServers: [...] } }`.
- If the host leaves, the game ends for everyone.
- The artifact room and the PeerJS broker could not be reached from the build sandbox: the code is tested with the
  same-device mode and a stand-in room, and needs one real try with a friend.

## 5. Tests

`node tests/run.js online netkits` runs two tabs together: codes, wrong codes, state and messages, friends as characters,
shared enemies and pickups, the room mode with a stand-in room, and each kit with two or three players.

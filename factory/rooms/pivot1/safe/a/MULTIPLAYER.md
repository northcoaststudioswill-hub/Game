# Where the network plugs in
The world is `W` in `js/state.js`: plain JSON (buildings and their rooms, loose rooms, trunks, the log). A house is a plain record, the same for you and for the bots: `rooms, held, legs, oil, timber, steel, hp, x, z, yaw, pose, p`.

Every change goes through one function in `js/actions.js`: `hitBuilding`, `hitHouse`, `hitTrunk`, `smash`, `grab`, `wear`, `hurl`, `drop`, `mend`, `raiseLegs`, `fall`. Nothing else writes to a building or to somebody's rooms (the hotel in `js/hotel.js` moves itself and calls the same functions).

To go online:
1. Send the call, not the result: `{fn, who, args}`. One machine, or a server, runs it and sends back what changed.
2. Send each house's position and pose about ten times a second; draw others from it.
3. `js/rivals.js` makes seven houses. Replace as many as there are people; the rest stay bots.
4. The tide (`js/tide.js`) is a function of the clock and `W.born`, so everybody already agrees on it.
5. `js/save.js` writes `W` to this browser. Point it at a database instead.

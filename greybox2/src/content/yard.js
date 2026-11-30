/* YARD: the training yard from greybox v22, as a content pack. A game turns it on with "modules": { "yard": true }
   (best with an empty "things" list: the yard fills the whole 80 m room). Everything in it is an ordinary thing, so
   kit.yardThings() gives the list, and an app can copy it into a game file to edit piece by piece.

   What is where (x east, z north, metres; she starts at 0, 0 facing north):
     scale cubes and a vault lane beside the start; stairs up to two decks, and the long way round (north-east)
     jump course of rising blocks (north-west); crouch gate (south); balance beam, curbs, a wall, a row of pillars
     a hill (west); the lake with a beach, an underwater arch, a diving tower and a raft (north-east)
     the swim channel with a wall to dive under (west); towers and a ledge in the sky to fly to
     the climbing gym, a pole and swing bars (south-west); the post course and stepping stones (south)
     the mount course of giant steps and a gallop run (east); a trampoline and the platform only it reaches
     the bowling lane, a domino run, crates, beach balls and a seesaw; an elevator up to a deck and two ziplines */
GB.module('yard', { needs: ['level'], uses: ['blocks', 'props', 'physics'] }, (gb) => {
  const GREY = '#9aa0a7', LIGHT = '#bcc1c7', DARK = '#7b8189', WARM = '#c7ab8a', COOL = '#8fa6ba', CLIMB = '#86a873';
  const WATER_Y = gb.level.WATER_Y, HANG = 2.06;   // from the cable down to her feet when hanging, plus a little
  const LAKE = [22, 14, 38, 38], CHANNEL = [-38, 6, -32, 38];
  const T = [];
  const box = (x, y, z, w, h, d, color, more) => T.push(Object.assign({ type: 'box', at: [x, y, z], size: [w, h, d], color }, more || {}));
  const climb = (x, y, z, w, h, d) => box(x, y, z, w, h, d, CLIMB, { climb: true });
  const ramp = (x, y, z, w, h, run, dir, color) => T.push({ type: 'ramp', at: [x, y, z], size: [w, h, run], dir, color });

  // Scale references beside the start: 1 m and 2 m cubes.
  box(3, 0, -2, 1, 1, 1, LIGHT); box(3.5, 0, -4, 2, 2, 2, LIGHT);
  // Stairs (8 x 0.25 m) up to a 2 m deck, with a ramp down its side; a second deck across a 2 m gap, and a long way round.
  for (let i = 0; i < 8; i++) box(6, 0, 4.2 + i * 0.4, 3, 0.25 * (i + 1), 0.4, LIGHT);
  box(6, 0, 9.2, 5, 2, 4, GREY); ramp(0.5, 0, 9.2, 3, 2, 6, '+x', LIGHT);
  box(6, 0, 14.7, 5, 2, 3, GREY); box(11.5, 0, 12, 3, 1.5, 3, GREY); box(14.5, 0, 9, 3, 1, 3, GREY); box(14.5, 0, 5.5, 3, 0.5, 3, GREY);
  // Jump course: each block 0.5 m higher than the last.
  [[-6, 4, 2, 0.5], [-8.5, 6.5, 2, 1], [-6, 9, 2, 1.5], [-9, 12, 3, 2], [-13.5, 12, 3, 2.5]].forEach(([x, z, s, h]) => box(x, 0, z, s, h, s, WARM));
  // Crouch gate: 1.45 m of headroom under the beam, walls either side.
  box(-2.25, 0, -8, 0.5, 2.65, 2, COOL); box(2.25, 0, -8, 0.5, 2.65, 2, COOL); box(0, 1.45, -8, 4, 1.2, 2, COOL);
  box(-7.25, 0, -8, 9.5, 2.65, 0.5, DARK); box(7.25, 0, -8, 9.5, 2.65, 0.5, DARK);
  // Balance beam, curb-height steps, a wall and a row of pillars.
  box(12, 0, -2, 0.4, 0.3, 8, WARM); box(-4, 0, -3, 3, 0.15, 3, GREY); box(-4, 0, -3, 1.5, 0.3, 1.5, GREY);
  box(18, 0, -6, 0.5, 3, 10, DARK);
  for (let i = 0; i < 6; i++) box(-14 + i * 2, 0, -14, 0.6, 3, 0.6, DARK);
  // A gentle hill: two ramps back to back with a flat top.
  ramp(-17, 0, -2, 5, 1.5, 7, '-x', LIGHT); box(-22.5, 0, -2, 4, 1.5, 5, GREY); ramp(-28, 0, -2, 5, 1.5, 7, '+x', LIGHT);
  // The lake (16 x 24 m, 7 m deep): a beach ramp, an arch to dive under, a diving tower on the west rim.
  T.push({ type: 'pool', area: LAKE, depth: 7 });
  ramp(LAKE[0] + 4, -7, LAKE[1] + 7, 6, 7, 14, '-z', WARM);
  box((LAKE[0] + LAKE[2]) / 2, -3, 31, LAKE[2] - LAKE[0], 4, 0.8, DARK);
  climb(19.5, 0, 26, 2, 5, 2); box(21.5, 4.8, 26, 3, 0.2, 0.8, WARM);
  // The swim channel (4 m deep), with a wall across it to dive under (1.4 m gap at the bottom).
  T.push({ type: 'pool', area: CHANNEL, depth: 4 });
  box((CHANNEL[0] + CHANNEL[2]) / 2, -2.6, 22, CHANNEL[2] - CHANNEL[0], 3.6, 0.6, DARK);
  // Somewhere to fly to: two towers (the shorter one climbable) and a ledge in the sky.
  climb(12, 0, 33, 4, 10, 4); box(-20, 0, 28, 5, 16, 5, GREY); box(-4, 22, 22, 8, 1, 4, LIGHT);
  // Vault lane east of the start: low walls of 0.7, 0.9 and 1.1 m.
  box(6.5, 0, -1.5, 0.4, 0.7, 3, WARM); box(8.5, 0, -1.5, 0.6, 0.9, 3, WARM); box(10.5, 0, -1.5, 0.8, 1.1, 3, WARM);
  // Climbing gym (south-west): green towers of 4, 7 and 11 m, a long wall, ledges 1.2 to 2.4 m to jump up and grab,
  // a pole and two swing bars.
  climb(-34, 0, -34, 4, 4, 4); climb(-27, 0, -34, 4, 7, 4); climb(-20, 0, -34, 4, 11, 4); climb(-27, 0, -26, 12, 4, 0.6);
  [1.2, 1.6, 2.0, 2.4].forEach((h, i) => box(-36 + i * 3, 0, -20.5, 2, h, 2, WARM));
  T.push({ type: 'pole', at: [-16, 0, -36], height: 6 }, { type: 'bar', at: [-24, 2.4, -36], length: 3, alongX: true }, { type: 'bar', at: [-24, 3.4, -32], length: 3, alongX: true });
  // Post course (south): gaps of 1.5 to 3.5 m, each post 0.3 m higher; then stepping stones in the air to a green tower.
  box(-10, 0, -24, 3, 1, 3, LIGHT);
  [[-6.5, 1.3], [-3.5, 1.6], [0, 1.9], [4, 2.2], [8.5, 2.5]].forEach(([x, h]) => box(x, 0, -24, 1, h, 1, WARM));
  box(12.5, 0, -24, 3, 2.8, 3, LIGHT);
  [[12.5, 3.4, -28.5], [9, 4.0, -30], [5.5, 4.6, -31.5], [2, 5.2, -33]].forEach(([x, top, z]) => box(x, top - 0.4, z, 1.5, 0.4, 1.5, WARM));
  climb(-2.5, 0, -34, 4, 5.8, 4);
  // Mount course (east): giant 2 m steps up to 10 m, and a gallop run of 3 m platforms with gaps of 5, 8 and 11 m.
  [2, 4, 6, 8, 10].forEach((h, i) => box(35.5, 0, -36 + i * 6, 5, h, 6, i % 2 ? GREY : LIGHT));
  ramp(26, 0, -35, 6, 3, 8, '+z', LIGHT);
  [[-28.5, 5], [-19, 4], [-7, 4], [8, 4]].forEach(([z, d]) => box(26, 0, z, 6, 3, d, GREY));
  // A trampoline, and a 6 m platform only it reaches.
  T.push({ type: 'trampoline', at: [-25, 0, 6], size: [3, 0.4, 3] });
  box(-20, 0, 6, 3, 6, 3, LIGHT);
  // Bowling lane: gutters, a backstop, the pins and a ball.
  box(15.75, 0, -19.5, 10.5, 0.3, 0.3, DARK); box(15.75, 0, -16.5, 10.5, 0.3, 0.3, DARK); box(21.25, 0, -18, 0.5, 1.2, 3.3, DARK);
  T.push({ type: 'pins', at: [18.8, -18] }, { type: 'prop', kind: 'bowlingball', at: [11.2, 0, -18] });
  // Dominoes, crates, beach balls and a seesaw.
  T.push({ type: 'dominoes', from: [-30, -9], count: 24, curve: 1.2 });
  for (const [k, x, z] of [['crate', -2.5, -1], ['crate', -2.5, 0.5], ['crate', -3.8, 0.5], ['bigcrate', -27, -15], ['bigcrate', -23, -15], ['beachball', 1.5, 3.5], ['beachball', 25, 11.6]]) T.push({ type: 'prop', kind: k, at: [x, 0, z] });
  T.push({ type: 'seesaw', at: [16, 1, 19] });
  // Elevator (3 x 3 m, up 8 m to a deck, waiting 2 s at each end) and a raft drifting across the lake.
  T.push({ type: 'mover', size: [3, 0.3, 3], from: [8, 0, -15], to: [8, 8, -15], period: 14, wait: 2, color: WARM });
  box(8, 7.9, -11.75, 3, 0.4, 3.5, LIGHT);
  T.push({ type: 'mover', size: [3, 0.3, 3], from: [24, WATER_Y - 0.15, 25], to: [36, WATER_Y - 0.15, 25], period: 18, color: WARM });
  // Ziplines: the elevator deck down to the end of the gallop run, and the green tower down into the lake.
  T.push({ type: 'zipline', from: [8, 8.3 + HANG, -11], to: [25.5, 3 + HANG, 7.5] }, { type: 'zipline', from: [13.5, 10 + HANG, 33], to: [31, WATER_Y + HANG + 1.1, 35.5] });

  // Goals (kits/goals): sky rings in route order, each facing the next; swim rings; flags on the high places.
  const sky = [[0, 12, -2], [22, 14, -16], [34, 20, -30], [8, 18, -34], [-20, 22, -27], [-34, 16, -6], [-30, 24, 20], [-10, 30, 32], [16, 26, 26], [30, 10, 22]];
  sky.forEach((q, i) => T.push({ type: 'ring', at: q, r: 3, toward: sky[(i + 1) % sky.length] }));
  for (const [at, r, toward] of [[[-35, -1.0, 12], 1.4, [-35, -1, 22]], [[-35, -3.3, 22], 1.2, [-35, -1, 32]], [[-35, -1.0, 32], 1.4, [-35, -1, 40]], [[34, -0.8, 20], 1.6, [30, -5, 31]], [[30, -5.0, 31], 1.8, [30, -5, 40]]]) T.push({ type: 'ring', at, r, toward });
  for (const at of [[-34, 4, -34.8], [-27, 7, -34.8], [-20, 11, -34.8], [-2.5, 5.8, -35], [19.5, 5, 25.4], [35.5, 10, -10], [26, 3, 9], [12, 10, 33], [-20, 16, 28], [-4, 23, 22], [-20, 6, 6]]) T.push({ type: 'flag', at });

  const placed = [];
  for (const spec of T) { const h = gb.place(spec); if (h) placed.push(spec); }   // not recorded: the pack places them each time
  return { THINGS: T, kit: { yardThings: () => JSON.parse(JSON.stringify(T)) } };
});

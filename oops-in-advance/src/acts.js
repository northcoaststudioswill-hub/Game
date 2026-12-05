// OOPS IN ADVANCE: acts two and three of every episode, built from a kit of set pieces.
// Each piece starts at a column, builds itself, and returns the column after it, so an act reads top to bottom.
// Rows are logical: the street is row 13 (you stand on row 12); tall acts (oy > 0) have sky above row 0.
'use strict';
function kit(m, en, o0 = {}) {
  const { e, ground, pit, plat, pates, arc, water, fake, oil, spring, set } = m, L = m.L;
  let k = 0, gid = 10;
  const foe = () => en[(k++) % en.length];
  const foes = (x0, x1, n, y = 12) => { for (let i = 0; i < n; i++) { const t = foe(), fx = Math.round(x0 + (x1 - x0) * (i + 0.5) / n); if (t === 'drip') e('drip', fx, 2 - L.oy); else e(t, fx, t === 'kite' ? y - 4 : y); } };
  const maxHill = o0.ceil ? 3 : 99;
  const C = {
    booth: (x, lines) => m.booth(x, lines),
    // plain ground, with whatever is asked for on it
    flat(x, w, o = {}) {
      ground(x, x + w - 1);
      if (o.sign) e('sign', x + 1, 12, { who: o.sign[0], text: o.sign[1] });
      if (o.pates !== false && w >= 7) pates(x + 3, x + 5, 12);
      if (o.foes) foes(x + 4, x + w - 1, o.foes);
      if (o.item) e(o.item, x + w - 2, 12);
      if (o.note) e('note', x + w - 3, 12, { text: o.note });
      return x + w;
    },
    // stairs up (two tiles a step), a plateau, stairs down. With tall maps, n can be big.
    hill(x, n, top, o = {}) {
      n = Math.min(n, maxHill);
      for (let s = 1; s <= n; s++) ground(x + 2 * (s - 1), x + 2 * s - 1, 13 - 2 * s);
      const px = x + 2 * n, st = 12 - 2 * n; ground(px, px + top - 1, 13 - 2 * n);
      for (let s = n - 1, xx = px + top; s >= 1; s--, xx += 2) ground(xx, xx + 1, 13 - 2 * s);
      pates(px + 1, px + top - 2, st);
      if (o.J) e('J', px + (top >> 1), st - 2);
      if (o.note) e('note', px, st, { text: o.note });
      if (o.foes) foes(px + 2, px + top - 1, o.foes, st);
      const end = px + top + 2 * (n - 1); ground(end, end + 2); return end + 3; // and a landing at street level
    },
    // a pit with stepping stones: planks '=', crates 'H', TEMPORARY 'T', or glitch blocks 'G' (they alternate)
    planks(x, w, o = {}) {
      ground(x, x + 1); x += 2; // a run-up
      pit(x, x + w - 1);
      const t = o.t || '=', pw = o.pw || 3, xs = [];
      // the first one is a short hop up off the edge; the rest share out the gap, none wider than three
      const R = w - 1 - pw, k = Math.max(1, Math.ceil((R + pw) / (3 + pw))), gap = (R - (k - 1) * pw) / k;
      for (let i = 0; i < k; i++) {
        const p = i ? x + 1 + pw + Math.round(gap * i + pw * (i - 1)) : x + 1, row = i % 2 ? 10 : 11;
        for (let j = 0; j < pw; j++) set(p + j, row, t === 'G' ? (i % 2 ? 'g' : 'G') : t);
        pates(p, p + pw - 1, row - 1); xs.push([p, row]);
      }
      if (o.J && xs.length) { const [p, row] = xs[xs.length >> 1]; e('J', p + 1, row - 3); }
      if (o.kite) e('kite', x + (w >> 1), 6);
      return x + w;
    },
    // a dip in the water: you can swim down for what's at the bottom
    pool(x, w, o = {}) {
      water(x, x + w - 1); pates(x + 1, x + w - 2, 14);
      if (o.J) e('J', x + (w >> 1), 15);
      if (o.note) e('note', x + w - 2, 15, { text: o.note });
      return x + w;
    },
    // something that drives you across a pit: hay wagon, car, Yukon, raft, float
    ride(x, w, kind, o = {}) {
      ground(x, x + 3); x += 4; // a run-up, and somewhere to wait for it
      pit(x, x + w - 1);
      const ww = kind === 'yukon' ? 4 : 3, y = kind === 'raft' ? 12 : 11;
      e('wagon', x, y, { to: x + w - ww - 2, k: kind });
      arc(x + 1, x + w - 2, y - 3);
      if (o.kite) e('kite', x + (w >> 1), 6);
      return x + w;
    },
    // the sock: Beef floats the long gap
    beef(x, o = {}) {
      ground(x, x + 6);
      if (o.sign) e('sign', x + 1, 12, { who: 'beef', text: o.sign });
      e('sock', x + 3, 12);
      pit(x + 7, x + 16); if (o.J) e('J', x + 12, 10); arc(x + 8, x + 15, 12);
      ground(x + 17, x + 20); return x + 21; // a landing
    },
    // a spring under a high plank: the way up to something
    lift(x, o = {}) {
      ground(x, x + 8); spring(x + 3); plat(x + 1, 6, 6); pates(x + 2, x + 5, 5);
      if (o.J) e('J', x + 6, 5);
      if (o.note) e('note', x + 1, 5, { text: o.note });
      return x + 9;
    },
    // a fake wall with a roof: a little secret room
    room(x, o = {}) {
      ground(x, x + 7); fake(x + 2, 9, 4, 4); for (let i = 1; i <= 6; i++) set(x + i, 8, '#');
      pates(x + 2, x + 4, 12);
      if (o.note) e('note', x + 5, 12, { text: o.note }); else e('pate', x + 5, 12);
      return x + 8;
    },
    // crate stacks, one to three high, to hop along the top of
    stacks(x, w, o = {}) {
      ground(x, x + w - 1); const hs = [1, 2, 3, 2, 1, 3, 2]; let i = 0;
      for (let sx = x + 3; sx <= x + w - 4; sx += 4, i++) { const h = Math.min(hs[i % hs.length], maxHill); m.hay(sx, 13 - h, 2, h); pates(sx, sx + 1, 12 - h); }
      if (o.J) e('J', x + 3 + 4 * 2, 13 - 3 - 3);
      if (o.foes) foes(x + 5, x + w - 2, o.foes);
      if (o.note) e('note', x + w - 2, 12, { text: o.note });
      return x + w;
    },
    sav(x) { ground(x, x + 6); m.sav(x + 2); return x + 7; },
    check(x) { ground(x, x + 3); e('check', x + 2, 12); return x + 4; },
    // oil from end to end, and the tires that like it
    slick(x, w, o = {}) { ground(x, x + w - 1); oil(x + 1, x + w - 2); for (let i = 0; i < (o.rolls || 1); i++) e('roll', x + 4 + i * 5, 12); pates(x + 2, x + w - 3, 9); return x + w; },
    // steam vents every four tiles; with a valve at the start, one touch shuts them all
    steam(x, w, o = {}) {
      ground(x, x + w - 1); const g = gid++;
      if (o.valve) e('valve', x + 1, 12, { g });
      let i = 0; for (let vx = x + 4; vx <= x + w - 3; vx += 4) { e('steam', vx, 12, { g, off: (i++ * 47) % 150 }); e('pate', vx + 2, 12); }
      return x + w;
    },
    // a pit with a fan at the bottom: jump in, ride it, drift across
    fanpit(x, w, o = {}) { ground(x, x + 1); x += 2; pit(x, x + w - 1); e('fan', x + (w >> 1), 13, { h: 10 }); arc(x + 1, x + w - 2, 8); if (o.J) e('J', x + (w >> 1), 4); ground(x + w, x + w + 3); return x + w + 4; }, // and somewhere to land
    // a fan against a tall block: ride up, walk across the top, step down
    fanwall(x, h, o = {}) {
      ground(x, x + 2); e('fan', x + 2, 12, { h: h + 3 }); ground(x + 3, x + 10, 13 - h); pates(x + 4, x + 9, 12 - h);
      if (o.J) e('J', x + 7, 10 - h);
      if (o.note) e('note', x + 10, 12 - h, { text: o.note });
      let cur = 13 - h, xx = x + 11; while (cur < 13) { cur = Math.min(13, cur + 3); ground(xx, xx + 1, cur); xx += 2; }
      return xx;
    },
    // sludge drips from the ceiling (ceiling acts only)
    drips(x, w, o = {}) { ground(x, x + w - 1); for (let dx = 3; dx < w - 1; dx += 4) e('drip', x + dx, 2 - L.oy); if (o.foes) foes(x + 2, x + w - 1, o.foes); return x + w; },
    // a high road over a busy street: planks up, pates, a reward on top
    sky(x, w, o = {}) {
      ground(x, x + w - 1); plat(x + 2, 10, 3); plat(x + 6, 7, 4); plat(x + 11, 10, 3); pates(x + 6, x + 9, 6);
      if (o.J) e('J', x + 8, 4);
      if (o.note) e('note', x + 12, 9, { text: o.note });
      if (o.foes) foes(x + 2, x + w - 1, o.foes);
      return x + w;
    },
    // the end of an act: a door to the next one, or the boss's arena
    finish(x, final) {
      let W;
      if (final) { x = C.flat(x, 6, { pates: false }); ground(x, x + 29); if (!o0.noSprings) { spring(x + 4); spring(x + 25); } L.arena = { x0: x, x1: x + 30, trigger: x + 3 }; W = x + 30; }
      else { ground(x, x + 11); e('exit', x + 8, 12); L.arena = null; W = x + 12; }
      L.w = W; for (let y = 0; y < L.h; y++) L.g[y] = L.g[y].slice(0, W);
      if (o0.ceil) m.ceil(0, W - 1);
      return L;
    },
  };
  return C;
}

// ======================= Episode 1: June's Farm Stand =======================
function e1a2() { // the barn and the silo: tall, so the silo can go up
  const m = mapMaker(460, 6), C = kit(m, ['walker', 'hopper', 'walker', 'bzzt']); let x = 0;
  x = C.flat(x, 12, { sign: ['beef', "Woof. (TRANSLATION: 'The barn. Hay goes up. So do you. Mind the hoppers.')"] });
  C.booth(6, [['hal', "We're in June's barn."], ['nigel', 'June has filed an incident report about the barn. And the hay. And us.']]);
  x = C.hill(x, 3, 6, { foes: 1, note: '0.47.1: Hay bales now stack. Upward. Indefinitely.' });
  x = C.flat(x, 12, { foes: 2 });
  x = C.planks(x, 16);
  x = C.flat(x, 8, { item: 'zuc' });
  x = C.hill(x, 6, 7, { J: 1, foes: 1 }); // the silo
  x = C.flat(x, 12, { foes: 2 });
  x = C.ride(x, 16, 'wagon');
  x = C.check(x);
  x = C.room(x, { note: '0.47.1: Added a secret room to the barn. Removed the door. Use the wall.' });
  x = C.flat(x, 14, { foes: 3 });
  x = C.pool(x, 10); // the trough
  x = C.sky(x, 18, { J: 1, foes: 2 });
  C.booth(x, [['hal', 'The hayloft.'], ['nigel', 'Lot of hay, Hal. Lot of hat under the hay.']]);
  x = C.planks(x, 18, { t: 'H' });
  x = C.flat(x, 8, { item: 'cool' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. The loft gap. Hold jump. You're welcome in advance.')", J: 1 });
  x = C.flat(x, 14, { foes: 3 });
  x = C.check(x);
  x = C.hill(x, 5, 8, { foes: 2, note: '0.47.1: The silo is now 40% silo.' });
  x = C.ride(x, 18, 'wagon');
  x = C.flat(x, 14, { foes: 3, item: 'btn' });
  x = C.planks(x, 16);
  x = C.lift(x);
  x = C.flat(x, 12, { foes: 2, item: 'min' });
  return C.finish(x, false);
}
function e1a3() { // the back forty: the long way round to the hat
  const m = mapMaker(460), C = kit(m, ['walker', 'bzzt', 'hopper', 'walker', 'hopper'], { noSprings: 1 }); let x = 0;
  x = C.flat(x, 12, { sign: ['brick', "Bro. The back forty. It's forty of something. I'd bet against you."] });
  C.booth(6, [['hal', 'The back forty.'], ['nigel', "Nobody's been back here since the patch. Nobody wanted to."]]);
  x = C.planks(x, 16);
  x = C.flat(x, 12, { foes: 2 });
  x = C.hill(x, 3, 6, { J: 1, foes: 1 });
  x = C.ride(x, 16, 'wagon');
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  x = C.check(x);
  x = C.pool(x, 12, { note: '0.47.1: Irrigation now irrigates the player.' });
  x = C.flat(x, 10, { foes: 2 });
  x = C.room(x, { note: '0.47.1: Scarecrows now scare. (Known issue.)' });
  x = C.sky(x, 18, { J: 1, foes: 2 });
  x = C.planks(x, 18, { t: 'H' });
  x = C.flat(x, 12, { foes: 3, item: 'cool' });
  x = C.check(x);
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Last sock before the hat. Hold jump.')", J: 1 });
  x = C.flat(x, 14, { foes: 4 });
  x = C.ride(x, 18, 'wagon');
  x = C.hill(x, 4, 8, { foes: 2 });
  x = C.lift(x, { note: '0.47.1: June\'s hat now has a hat.' });
  x = C.flat(x, 14, { foes: 3, item: 'btn' });
  C.booth(x, [['hal', "That's the hat, Nigel."], ['nigel', 'And it has brought friends. All of them hat.']]);
  x = C.flat(x, 10, { foes: 2, item: 'min' });
  x = C.check(x);
  return C.finish(x, true);
}

// ======================= Episode 2: The Gas-N-Go =======================
function e2a2() { // the car wash
  const m = mapMaker(460), C = kit(m, ['walker', 'roll', 'bzzt', 'hopper']); let x = 0;
  x = C.flat(x, 12, { sign: ['vern', 'The car wash. Two stars. The brushes have opinions.'] });
  C.booth(6, [['hal', 'The car wash.'], ['nigel', 'Vern says the car wash is "temporarily wet." It has been wet for nine years.']]);
  x = C.slick(x, 14, { rolls: 1 });
  x = C.pool(x, 10, { J: 1 });
  x = C.flat(x, 12, { foes: 2 });
  x = C.lift(x, { note: '0.47.2: Air pumps now pump players. Air still free.' });
  x = C.ride(x, 18, 'car');
  x = C.check(x);
  x = C.pool(x, 12);
  x = C.flat(x, 12, { foes: 3, item: 'zuc' });
  x = C.slick(x, 18, { rolls: 2 });
  x = C.room(x, { note: '0.47.2: Car wash now washes cars. Sometimes. Also you.' });
  x = C.planks(x, 16);
  x = C.flat(x, 12, { foes: 2, item: 'cool' });
  C.booth(x, [['hal', 'The rinse cycle.'], ['nigel', "That's a lot of foam for a man in a hoodie, Hal."]]);
  x = C.pool(x, 12, { J: 1 });
  x = C.check(x);
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Float the drain. I am the only thing here that is actually free.')" });
  x = C.flat(x, 14, { foes: 4 });
  x = C.hill(x, 3, 8, { J: 1, foes: 2 });
  x = C.slick(x, 16, { rolls: 2 });
  x = C.ride(x, 18, 'car');
  x = C.lift(x, { note: '0.47.2: Removed the dryer. It was too dry.' });
  x = C.flat(x, 14, { foes: 3, item: 'btn' });
  x = C.planks(x, 16);
  x = C.flat(x, 12, { foes: 2, item: 'min' });
  return C.finish(x, false);
}
function e2a3() { // the canopy, and pump four around the back
  const m = mapMaker(460), C = kit(m, ['roll', 'walker', 'bzzt', 'hopper', 'roll'], { noSprings: 1 }); let x = 0;
  x = C.flat(x, 12, { sign: ['trish', "I'm up on the canopy because the Yukon is. Don't ask. Up since four."] });
  C.booth(6, [['hal', 'On top of the canopy.'], ['nigel', 'Vern does not allow people on the canopy, Hal. Vern does not allow people.']]);
  x = C.hill(x, 4, 10, { foes: 2, J: 1 });
  x = C.slick(x, 16, { rolls: 2 });
  x = C.ride(x, 20, 'yukon');
  x = C.check(x);
  x = C.lift(x, { J: 1 });
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  x = C.planks(x, 18, { t: 'H' });
  x = C.room(x, { note: '0.47.2: Pump four can no longer be reasoned with.' });
  x = C.hill(x, 3, 8, { foes: 2 });
  x = C.slick(x, 16, { rolls: 2 });
  x = C.check(x);
  x = C.pool(x, 12, { note: '0.47.2: Spilled premium is now a swimming pool. Two stars.' });
  x = C.flat(x, 12, { foes: 3, item: 'cool' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Last gap before pump four. Hold jump.')", J: 1 });
  x = C.flat(x, 14, { foes: 4 });
  x = C.ride(x, 18, 'car');
  x = C.sky(x, 18, { foes: 2, note: '0.47.2: The canopy is now load-bearing. Probably.' });
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  C.booth(x, [['hal', 'Pump four.'], ['nigel', 'It is doing a thing, Hal. It is doing it at us.']]);
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  x = C.check(x);
  return C.finish(x, true);
}

// ======================= Episode 3: Drain Daddies =======================
function e3a2() { // the overflow
  const m = mapMaker(460), C = kit(m, ['picc', 'strider', 'walker', 'spring', 'picc'], { ceil: 1 }); let x = 0;
  x = C.flat(x, 12, { sign: ['brick', 'Bro. The overflow. Everything ends up here. Including you. Half up front.'] });
  C.booth(6, [['hal', 'The overflow.'], ['nigel', "It's where the town's water goes to think about what it's done."]]);
  x = C.drips(x, 14, { foes: 1 });
  x = C.pool(x, 12, { J: 1 });
  x = C.flat(x, 12, { foes: 2, item: 'fork' });
  x = C.planks(x, 16);
  x = C.ride(x, 20, 'raft');
  x = C.check(x);
  x = C.drips(x, 16, { foes: 2 });
  x = C.room(x, { note: '0.47.2: Sewer now has a secret room. It is also sewer.' });
  x = C.pool(x, 14, { note: '0.47.2: Water now flows uphill on Tuesdays.' });
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  x = C.hill(x, 3, 8, { J: 1, foes: 1 });
  C.booth(x, [['hal', 'More Reedkin.'], ['nigel', "They're everywhere, Hal. The pipes are full of band."]]);
  x = C.planks(x, 18, { t: 'H' });
  x = C.check(x);
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Float the overflow. They can't eat my gas.')", J: 1 });
  x = C.drips(x, 16, { foes: 3 });
  x = C.ride(x, 20, 'raft');
  x = C.lift(x, { note: '0.47.2: Steam valves now bounce. Do not ask how.' });
  x = C.flat(x, 14, { foes: 3, item: 'cool' });
  x = C.pool(x, 12);
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  return C.finish(x, false);
}
function e3a3() { // the main line, to the Calliope
  const m = mapMaker(460), C = kit(m, ['strider', 'picc', 'bellows', 'spring', 'picc', 'drip'], { ceil: 1 }); let x = 0;
  x = C.flat(x, 12, { sign: ['beef', "Woof. (TRANSLATION: 'The main line. The hum is louder. Keep the fork handy.')"], item: 'fork' });
  C.booth(6, [['hal', 'The main line.'], ['nigel', 'It is humming, Hal. The whole pipe is humming.']]);
  x = C.ride(x, 20, 'raft');
  x = C.flat(x, 14, { foes: 3 });
  x = C.pool(x, 12, { J: 1 });
  x = C.check(x);
  x = C.drips(x, 16, { foes: 2 });
  x = C.planks(x, 16, { J: 1 });
  x = C.room(x, { note: '0.47.2: Gary now has a mop. Gary always had a mop.' });
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  x = C.hill(x, 3, 8, { foes: 2, note: '0.47.2: The Calliope is now a known issue.' });
  x = C.check(x);
  x = C.pool(x, 14);
  x = C.lift(x, { J: 1 });
  x = C.flat(x, 14, { foes: 4, item: 'cool' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Last float. Then the big pipe.')" });
  x = C.ride(x, 20, 'raft');
  x = C.drips(x, 14, { foes: 3 });
  x = C.planks(x, 16, { t: 'H' });
  x = C.flat(x, 12, { foes: 2, item: 'fork', note: '0.47.2: The pipes are now a band. Band is now the pipes.' });
  C.booth(x, [['hal', 'Is that a steam whistle?'], ['nigel', "That's the Calliope, Hal. It's coming up."]]);
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  x = C.check(x);
  return C.finish(x, true);
}

// ======================= Episode 4: Election Day =======================
function e4a2() { // the campaign trail: rooftops, so it's tall
  const m = mapMaker(460, 5), C = kit(m, ['walker', 'kite', 'strider', 'bzzt']); let x = 0;
  x = C.flat(x, 12, { sign: ['glenn', 'The campaign trail. Every roof in town has my face on it. Temporarily.'] });
  C.booth(6, [['hal', 'Out on the campaign trail.'], ['nigel', 'It goes over the roofs, Hal. The Mayor campaigns from roofs.']]);
  x = C.hill(x, 5, 10, { J: 1, foes: 2 });
  x = C.planks(x, 16, { t: 'G' });
  x = C.flat(x, 12, { foes: 2, item: 'zuc' });
  x = C.ride(x, 18, 'float');
  x = C.check(x);
  x = C.hill(x, 6, 8, { foes: 2, note: '0.47.3: Roofs are now campaign property.' });
  x = C.flat(x, 12, { foes: 3 });
  x = C.room(x, { note: '0.47.3: The clerk now has a secret office. He counted it.' });
  x = C.sky(x, 18, { J: 1, foes: 2 });
  C.booth(x, [['hal', 'More glitch blocks.'], ['nigel', 'The picture is tearing again, Hal. That might be the Mayor.']]);
  x = C.planks(x, 18, { t: 'G' });
  x = C.flat(x, 10, { item: 'cool' });
  x = C.check(x);
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Float the gap between the roofs. Don't look at the posters.')", J: 1 });
  x = C.flat(x, 14, { foes: 4 });
  x = C.hill(x, 4, 10, { foes: 2 });
  x = C.ride(x, 18, 'float');
  x = C.lift(x, { note: '0.47.3: Ballot boxes now bounce. Votes do not.' });
  x = C.flat(x, 14, { foes: 3, item: 'btn' });
  x = C.planks(x, 16, { t: 'G' });
  x = C.flat(x, 12, { foes: 2, item: 'min' });
  return C.finish(x, false);
}
function e4a3() { // the tear, and the Grand Organ at the podium
  const m = mapMaker(460), C = kit(m, ['kite', 'strider', 'walker', 'bellows', 'bzzt', 'picc']); let x = 0;
  x = C.flat(x, 12, { sign: ['kael', 'The count continues. I am early. The picture is late. Mind the holes.'] });
  C.booth(6, [['hal', 'The tear.'], ['nigel', 'Most of the town square is now hole, Hal.']]);
  x = C.planks(x, 18, { t: 'G', J: 1 });
  x = C.flat(x, 12, { foes: 2, item: 'fork' });
  x = C.planks(x, 16, { t: 'G' });
  x = C.check(x);
  x = C.hill(x, 3, 8, { foes: 2, note: '0.47.3: Fixed the tear. Tear now tears less. Slightly.' });
  x = C.ride(x, 18, 'float');
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  x = C.room(x, { note: '0.47.3: The Organ is now registered to vote.' });
  x = C.planks(x, 20, { t: 'G' });
  x = C.check(x);
  x = C.lift(x, { J: 1 });
  x = C.flat(x, 14, { foes: 4, item: 'cool' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. The last hole before the podium. Hold jump.')", J: 1 });
  x = C.planks(x, 18, { t: 'G' });
  x = C.sky(x, 18, { foes: 2, note: '0.48: Organs may now hold office.' });
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  C.booth(x, [['hal', 'The podium.'], ['nigel', 'Somebody has given the organ a podium, Hal.']]);
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  x = C.check(x);
  return C.finish(x, true);
}

// ======================= Episode 5: The Dome =======================
function e5a2() { // the glass: the tallest climb in the season
  const m = mapMaker(460, 8), C = kit(m, ['walker', 'kite', 'hopper', 'bzzt']); let x = 0;
  x = C.flat(x, 12, { sign: ['todd', 'This is the glass. Nobody climbs the glass. I am going to look away now.'] });
  C.booth(6, [['hal', 'They are on the glass, Nigel.'], ['nigel', 'The glass of the Dome, Hal. The actual glass.']]);
  x = C.hill(x, 4, 8, { foes: 1, note: '0.47.4: The glass is now mostly glass.' });
  x = C.planks(x, 16, { t: 'T' });
  x = C.flat(x, 10, { foes: 2, item: 'zuc' });
  x = C.hill(x, 8, 8, { J: 1, foes: 1 }); // the big climb
  x = C.planks(x, 16, { t: 'T', kite: 1 });
  x = C.check(x);
  x = C.lift(x, { J: 1 });
  x = C.flat(x, 12, { foes: 3 });
  x = C.room(x, { note: '0.47.4: The Dome now has a secret room. Nobody goes up. Including into it.' });
  x = C.hill(x, 6, 10, { foes: 2 });
  C.booth(x, [['hal', 'The wind up here, Nigel.'], ['nigel', 'There is no wind under a Dome, Hal. That is the patch.']]);
  x = C.planks(x, 18, { t: 'T' });
  x = C.flat(x, 10, { item: 'cool' });
  x = C.check(x);
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. There is no glass here. Hold jump. Do not look down.')", J: 1 });
  x = C.flat(x, 14, { foes: 4 });
  x = C.hill(x, 7, 6, { foes: 1, note: '0.47.4: Removed the railing. It was temporary.' });
  x = C.planks(x, 16, { t: 'T', kite: 1 });
  x = C.lift(x);
  x = C.flat(x, 14, { foes: 3, item: 'btn' });
  x = C.planks(x, 16, { t: 'T' });
  x = C.flat(x, 12, { foes: 2, item: 'min' });
  return C.finish(x, false);
}
function e5a3() { // the very top, and the press conference
  const m = mapMaker(460), C = kit(m, ['walker', 'hopper', 'kite', 'bzzt', 'walker']); let x = 0;
  x = C.flat(x, 12, { sign: ['glenn', 'Press conference at the very top. No questions. Bring questions.'] });
  C.booth(6, [['hal', 'The very top of the Dome.'], ['nigel', "The crack is right there, Hal. So is a podium. Somebody carried a podium up here."]]);
  x = C.planks(x, 18, { t: 'T', J: 1 });
  x = C.flat(x, 12, { foes: 2, item: 'zuc' });
  x = C.lift(x, { note: '0.47.4: Lifts now lift. Mostly up.' });
  x = C.planks(x, 16, { t: 'T' });
  x = C.check(x);
  x = C.hill(x, 4, 8, { foes: 2, J: 1 });
  x = C.flat(x, 14, { foes: 3 });
  x = C.room(x, { note: '0.47.4: The crack is now load-bearing.' });
  x = C.planks(x, 20, { t: 'T', kite: 1 });
  x = C.check(x);
  x = C.sky(x, 18, { foes: 2, J: 1 });
  x = C.flat(x, 12, { foes: 3, item: 'cool' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. The press pit. Hold jump. Answer no questions.')" });
  x = C.planks(x, 18, { t: 'T' });
  x = C.hill(x, 3, 8, { foes: 2, note: '0.48.1: Press conferences are now permanent. Temporarily.' });
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  C.booth(x, [['hal', 'The press area.'], ['nigel', 'The Mayor has brought a podium. To the top of the Dome. On foot.']]);
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  x = C.check(x);
  return C.finish(x, true);
}

// ======================= Episode 6: Down the Pipes =======================
function e6a2() { // under under
  const m = mapMaker(460), C = kit(m, ['picc', 'strider', 'spring', 'bellows', 'picc', 'drip'], { ceil: 1 }); let x = 0;
  x = C.flat(x, 12, { sign: ['kael', 'Under under. Valve four hundred and thirteen. I did not know there was a four hundred and thirteen.'] });
  C.booth(6, [['hal', 'Under under.'], ['nigel', 'Brick does not come down here, Hal. Gary does not come down here. Gary came down here.']]);
  x = C.steam(x, 16, { valve: 1 });
  x = C.pool(x, 12, { J: 1 });
  x = C.flat(x, 12, { foes: 2, item: 'fork' });
  x = C.steam(x, 14);
  x = C.ride(x, 20, 'raft');
  x = C.check(x);
  x = C.drips(x, 14, { foes: 2 });
  x = C.room(x, { note: '0.47.5: Valve 413 now exists. Retroactively.' });
  x = C.planks(x, 16, { J: 1 });
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  C.booth(x, [['hal', 'Steam, Nigel.'], ['nigel', 'Red wheels shut it, Hal. The rest, you count. The clerk counts.']]);
  x = C.steam(x, 18, { valve: 1 });
  x = C.hill(x, 3, 8, { foes: 2, note: '0.47.5: The hum is now 0.4 decibels louder. Per day.' });
  x = C.check(x);
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Down here my gas is the loudest thing. Hold jump.')", J: 1 });
  x = C.pool(x, 14);
  x = C.flat(x, 14, { foes: 4, item: 'cool' });
  x = C.steam(x, 14);
  x = C.ride(x, 20, 'raft');
  x = C.lift(x, { note: '0.47.5: Steam vents now vent steam. Before, they vented feelings.' });
  x = C.flat(x, 14, { foes: 3, item: 'btn' });
  x = C.planks(x, 16, { t: 'H' });
  x = C.flat(x, 12, { foes: 2, item: 'min' });
  return C.finish(x, false);
}
function e6a3() { // the stage door, and the Metronome
  const m = mapMaker(460), C = kit(m, ['strider', 'bellows', 'picc', 'kite', 'spring'], { ceil: 1 }); let x = 0;
  x = C.flat(x, 12, { sign: ['feed', 'You found the stage door. Stay tuned. Nobody ever changes the channel.'], item: 'fork' });
  C.booth(6, [['hal', 'Is that... a stage?'], ['nigel', 'Under the town, Hal. Under the drain. A whole stage.']]);
  x = C.steam(x, 18, { valve: 1 });
  x = C.planks(x, 16, { J: 1 });
  x = C.flat(x, 14, { foes: 3 });
  x = C.check(x);
  x = C.pool(x, 12, { note: '0.47.5: The stage is now load-bearing for the town.' });
  x = C.ride(x, 20, 'raft');
  x = C.steam(x, 16);
  x = C.room(x, { note: '0.47.5: Added a green room. It is beige.' });
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  x = C.check(x);
  x = C.lift(x, { J: 1 });
  x = C.steam(x, 18, { valve: 1 });
  x = C.flat(x, 14, { foes: 4, item: 'cool' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. The orchestra pit. Hold jump. Don't bow.')", J: 1 });
  x = C.drips(x, 14, { foes: 2 });
  x = C.hill(x, 3, 8, { foes: 2, note: '0.47.5: The Metronome now keeps time. It will not give it back.' });
  x = C.flat(x, 12, { foes: 2, item: 'fork' });
  C.booth(x, [['hal', 'The lights are coming up, Nigel.'], ['nigel', 'And something is keeping time, Hal.']]);
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  x = C.check(x);
  return C.finish(x, true);
}

// ======================= Episode 7: 3 A.M. =======================
function e7a2() { // the cooling tower: fans all the way up
  const m = mapMaker(460, 8), C = kit(m, ['walker', 'bzzt', 'kite', 'hopper', 'picc']); let x = 0;
  x = C.flat(x, 12, { sign: ['cache', 'The cooling tower. Fans go up. You go up. Data goes everywhere. Bzzt.'] });
  C.booth(6, [['hal', 'The cooling tower.'], ['nigel', 'It is 2:55, Hal. Nine minutes.']]);
  x = C.fanwall(x, 6, { note: '0.48.9: Fans now blow upward. Previously: sideways, emotionally.' });
  x = C.flat(x, 12, { foes: 2, item: 'zuc' });
  x = C.fanpit(x, 9, { J: 1 });
  x = C.flat(x, 10, { foes: 2 });
  x = C.fanwall(x, 9);
  x = C.check(x);
  x = C.slick(x, 14, { rolls: 1 });
  x = C.steam(x, 14, { valve: 1 });
  x = C.room(x, { note: '0.48.9: Data Center now has a nap room. Lil Cache does not nap.' });
  x = C.hill(x, 6, 8, { J: 1, foes: 1 });
  C.booth(x, [['hal', 'Everything from the season, Nigel.'], ['nigel', 'Oil from the Gas-N-Go. Steam from the pipes. Fans, which are new and I hate.']]);
  x = C.fanpit(x, 9);
  x = C.flat(x, 12, { foes: 3, item: 'cool' });
  x = C.check(x);
  x = C.planks(x, 16, { t: 'G' });
  x = C.fanwall(x, 7, { J: 1 });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. The cable pit. Hold jump. Don't chew the cables. I will chew the cables.')" });
  x = C.flat(x, 14, { foes: 4 });
  x = C.planks(x, 16, { t: 'T' });
  x = C.flat(x, 6, { foes: 1 });
  x = C.fanpit(x, 9);
  x = C.flat(x, 14, { foes: 3, item: 'btn' });
  x = C.hill(x, 4, 6, { foes: 1, note: '0.49 (scheduled): Not yet. Not yet. Not yet.' });
  x = C.flat(x, 12, { foes: 2, item: 'min' });
  return C.finish(x, false);
}
function e7a3() { // the button room: the whole season, then the patch
  const m = mapMaker(460), C = kit(m, ['bzzt', 'strider', 'roll', 'kite', 'walker', 'bellows', 'picc'], { ceil: 1 }); let x = 0;
  x = C.flat(x, 12, { sign: ['zeke', "3:01. The button room. My laptop is past the patch. It's always past the patch."] });
  C.booth(6, [['hal', 'The button room.'], ['nigel', 'And under it, Hal, a laptop. Pushing at 3:04.']]);
  x = C.planks(x, 16, { t: 'T', J: 1 });
  x = C.slick(x, 14, { rolls: 2 });
  x = C.steam(x, 14, { valve: 1 });
  x = C.check(x);
  x = C.fanpit(x, 9);
  x = C.planks(x, 16, { t: 'G' });
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  x = C.room(x, { note: '0.47 to 0.49: Everything at once. Oops in advance.' });
  x = C.pool(x, 12, { J: 1 });
  x = C.ride(x, 18, 'car');
  x = C.check(x);
  x = C.steam(x, 16);
  x = C.lift(x, { note: '0.49: Cancelled by user. First time ever.' });
  x = C.flat(x, 14, { foes: 4, item: 'cool' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Last sock of the season. Hold jump. Then it's his job.')", J: 1 });
  x = C.planks(x, 16, { t: 'T' });
  x = C.fanpit(x, 9);
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  C.booth(x, [['hal', 'There it is. The big red button.'], ['nigel', 'And something is installing itself on top of it, Hal.']]);
  x = C.flat(x, 10, { foes: 1, item: 'min', note: '0.47: The patch that started it all. Do not install.' });
  x = C.check(x);
  return C.finish(x, true);
}

// ======================= the fourth acts: one more stretch before every boss =======================
function e1a3b() { // the corn maze
  const m = mapMaker(420), C = kit(m, ['hopper', 'walker', 'bzzt', 'walker']); let x = 0;
  x = C.flat(x, 12, { sign: ['june', "That's my corn maze. Forty acres. It was a square this morning."] });
  C.booth(6, [['hal', "June's corn maze."], ['nigel', 'It is shaped like a hat now, Hal. From above. I asked the blimp.']]);
  x = C.stacks(x, 30, { foes: 2, J: 1 });
  x = C.planks(x, 16);
  x = C.flat(x, 12, { foes: 2, item: 'zuc' });
  x = C.room(x, { note: '0.47.1: The corn maze now has a solution. It is "no".' });
  x = C.hill(x, 3, 8, { foes: 2 });
  x = C.check(x);
  x = C.ride(x, 18, 'wagon');
  x = C.stacks(x, 26, { foes: 3 });
  C.booth(x, [['hal', 'Which way out, Nigel?'], ['nigel', 'Every way is out, Hal. That is the problem with a hat.']]);
  x = C.pool(x, 10, { J: 1 });
  x = C.flat(x, 14, { foes: 3, item: 'cool' });
  x = C.check(x);
  x = C.lift(x, { note: '0.47.1: Scarecrows now give directions. Wrong ones.' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Over the corn. I can see the exit. You cannot. Hold jump.')", J: 1 });
  x = C.flat(x, 14, { foes: 4 });
  x = C.planks(x, 18, { t: 'H' });
  x = C.sky(x, 18, { foes: 2, note: '0.47.1: Corn is now 30% hat.' });
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  return C.finish(x, false);
}
function e2a2b() { // the mini-mart
  const m = mapMaker(420), C = kit(m, ['roll', 'walker', 'hopper', 'bzzt']); let x = 0;
  x = C.flat(x, 12, { sign: ['vern', 'The mini-mart. Aisle three is the oil aisle. Aisle three is also on the floor.'] });
  C.booth(6, [['hal', 'Inside the mini-mart.'], ['nigel', 'Vern has stocked it, Hal. With what is the question.']]);
  x = C.stacks(x, 30, { foes: 2, J: 1 });
  x = C.slick(x, 16, { rolls: 2 });
  x = C.flat(x, 12, { foes: 2, item: 'zuc' });
  x = C.room(x, { note: "0.47.2: The stockroom is now a secret. Vern's idea." });
  x = C.check(x);
  x = C.planks(x, 16, { t: 'H' });
  x = C.lift(x, { J: 1 });
  x = C.slick(x, 18, { rolls: 2 });
  C.booth(x, [['hal', 'The hot dog roller.'], ['nigel', 'They have been rolling since 2019, Hal. They have earned it.']]);
  x = C.flat(x, 14, { foes: 3, item: 'cool' });
  x = C.check(x);
  x = C.stacks(x, 26, { foes: 3, note: '0.47.2: Two-for-one is now one-for-two.' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Float the spill in aisle three. I have eaten aisle four.')", J: 1 });
  x = C.ride(x, 18, 'car');
  x = C.flat(x, 14, { foes: 4 });
  x = C.pool(x, 12, { note: '0.47.2: The slushie machine now has a deep end.' });
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  return C.finish(x, false);
}
function e3a2b() { // the old cistern
  const m = mapMaker(420), C = kit(m, ['picc', 'walker', 'strider', 'spring', 'drip'], { ceil: 1 }); let x = 0;
  x = C.flat(x, 12, { sign: ['gary', '(Gary points down the old cistern. Gary has never pointed at anything before.)'], item: 'fork' });
  C.booth(6, [['hal', 'The old cistern.'], ['nigel', 'Older than the town, Hal. Older than the pipes. Not older than Mort.']]);
  x = C.pool(x, 14, { J: 1 });
  x = C.drips(x, 16, { foes: 2 });
  x = C.stacks(x, 26, { foes: 2 });
  x = C.check(x);
  x = C.ride(x, 20, 'raft');
  x = C.room(x, { note: '0.47.2: Found a cistern. Did not look inside. Shipped it.' });
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  x = C.planks(x, 16, { J: 1 });
  C.booth(x, [['hal', 'Hear that?'], ['nigel', 'The pipes are tuning up, Hal. All of them. In C.']]);
  x = C.pool(x, 14);
  x = C.check(x);
  x = C.lift(x, { note: '0.47.2: The cistern now echoes. Echoes now echo.' });
  x = C.drips(x, 14, { foes: 3 });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. The cistern is deep. My gas floats. Hold jump.')", J: 1 });
  x = C.flat(x, 14, { foes: 4, item: 'cool' });
  x = C.hill(x, 3, 8, { foes: 2, note: '0.47.2: Sewer pressure is now "a vibe".' });
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  x = C.flat(x, 10, { foes: 1, item: 'fork' });
  return C.finish(x, false);
}
function e4a2b() { // the recount
  const m = mapMaker(420), C = kit(m, ['walker', 'strider', 'kite', 'bzzt', 'bellows']); let x = 0;
  x = C.flat(x, 12, { sign: ['glenn', 'Recount in progress. Please stand behind the line. The line is also being recounted.'] });
  C.booth(6, [['hal', 'The recount.'], ['nigel', 'They are recounting the recount, Hal. In the gym.']]);
  x = C.stacks(x, 30, { foes: 2, J: 1 }); // ballot boxes
  x = C.planks(x, 16, { t: 'G' });
  x = C.flat(x, 12, { foes: 2, item: 'zuc' });
  x = C.room(x, { note: "0.47.3: Ballots now count themselves. They've counted to four." });
  x = C.check(x);
  x = C.ride(x, 18, 'float');
  x = C.hill(x, 3, 8, { J: 1, foes: 2 });
  x = C.flat(x, 14, { foes: 3, item: 'cool' });
  C.booth(x, [['hal', 'The Recount-O-Matic.'], ['nigel', 'It only says one name, Hal. It says it very loudly.']]);
  x = C.planks(x, 18, { t: 'G' });
  x = C.check(x);
  x = C.stacks(x, 26, { foes: 3, note: '0.47.3: Recount results: also Glenn.' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Float over the gym. I am registered. As a dog.')", J: 1 });
  x = C.flat(x, 14, { foes: 4 });
  x = C.lift(x, { note: '0.47.3: Folding chairs may now caucus.' });
  x = C.planks(x, 16, { t: 'G' });
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  return C.finish(x, false);
}
function e5a2b() { // the maintenance ladder: tall again
  const m = mapMaker(420, 8), C = kit(m, ['walker', 'kite', 'hopper', 'bzzt']); let x = 0;
  x = C.flat(x, 12, { sign: ['todd', 'Maintenance ladder. Authorized personnel only. I have never seen authorized personnel.'] });
  C.booth(6, [['hal', 'The maintenance ladder.'], ['nigel', 'It is temporary, Hal. The ladder. To the permanent Dome.']]);
  x = C.hill(x, 5, 6, { foes: 1, J: 1 });
  x = C.planks(x, 16, { t: 'T' });
  x = C.stacks(x, 26, { foes: 2 });
  x = C.check(x);
  x = C.room(x, { note: "0.47.4: Officer Todd's break room is now load-bearing." });
  x = C.hill(x, 7, 8, { foes: 2, note: '0.47.4: Ladders are now stairs. Stairs are now TEMPORARY.' });
  x = C.planks(x, 18, { t: 'T', kite: 1 });
  x = C.flat(x, 12, { foes: 2, item: 'zuc' });
  C.booth(x, [['hal', 'Officer Todd is still following them.'], ['nigel', 'He is writing it all down, Hal. In a temporary notebook.']]);
  x = C.lift(x, { J: 1 });
  x = C.check(x);
  x = C.flat(x, 12, { foes: 3, item: 'cool' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. A gap in the Dome. Outside is weather. Hold jump.')", J: 1 });
  x = C.hill(x, 6, 8, { foes: 2 });
  x = C.planks(x, 16, { t: 'T' });
  x = C.sky(x, 18, { foes: 2, note: '0.47.4: The top of the Dome is now closer. Temporarily.' });
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  return C.finish(x, false);
}
function e6a2b() { // the orchestra pit
  const m = mapMaker(420), C = kit(m, ['picc', 'bellows', 'strider', 'kite', 'spring'], { ceil: 1 }); let x = 0;
  x = C.flat(x, 12, { sign: ['kael', 'The orchestra pit. Every instrument down here is somebody. I counted. Do not count.'], item: 'fork' });
  C.booth(6, [['hal', 'The orchestra pit.'], ['nigel', 'The Reedkin are warming up, Hal. Warming up for what is the question.']]);
  x = C.steam(x, 18, { valve: 1 });
  x = C.stacks(x, 26, { foes: 2, J: 1 }); // music stands
  x = C.pool(x, 12);
  x = C.check(x);
  x = C.room(x, { note: '0.47.5: The orchestra pit is now an orchestra. Pit pending.' });
  x = C.steam(x, 16);
  x = C.planks(x, 16, { J: 1 });
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  C.booth(x, [['hal', 'Is that the Keynote?'], ['nigel', 'It is humming at us, Hal. In a key I do not like.']]);
  x = C.ride(x, 20, 'raft');
  x = C.check(x);
  x = C.drips(x, 14, { foes: 2 });
  x = C.steam(x, 14, { valve: 1 });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Over the brass section. Hold jump. They tune to me now.')", J: 1 });
  x = C.flat(x, 14, { foes: 4, item: 'cool' });
  x = C.lift(x, { note: '0.47.5: The conductor has been promoted. To metronome.' });
  x = C.hill(x, 3, 8, { foes: 2, note: '0.47.5: Encores are now mandatory.' });
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  x = C.flat(x, 10, { foes: 1, item: 'fork' });
  return C.finish(x, false);
}
function e7a2b() { // the backups
  const m = mapMaker(420), C = kit(m, ['bzzt', 'walker', 'roll', 'kite', 'picc', 'strider']); let x = 0;
  x = C.flat(x, 12, { sign: ['cache', 'The backups. Every version of the town is in here. Some of them are louder.'] });
  C.booth(6, [['hal', 'The backups.'], ['nigel', 'It is 2:58, Hal. Six minutes. They are backing up the backups.']]);
  x = C.stacks(x, 30, { foes: 2, J: 1 }); // tape drives
  x = C.fanpit(x, 9);
  x = C.slick(x, 14, { rolls: 1 });
  x = C.check(x);
  x = C.room(x, { note: "0.46: The good version. Restored by nobody. Nobody knew it was there." });
  x = C.planks(x, 16, { t: 'G', J: 1 });
  x = C.steam(x, 14, { valve: 1 });
  x = C.flat(x, 14, { foes: 3, item: 'zuc' });
  C.booth(x, [['hal', "That's the farm stand. On a tape."], ['nigel', 'And the Gas-N-Go, Hal. And the Dome. All of it, on tape, doing a thing.']]);
  x = C.fanwall(x, 7, { note: '0.48.9: Restored the cooling. The cooling restored itself.' });
  x = C.check(x);
  x = C.planks(x, 16, { t: 'T' });
  x = C.flat(x, 12, { foes: 3, item: 'cool' });
  x = C.beef(x, { sign: "Woof. (TRANSLATION: 'Sock. Over the tape library. Hold jump. I chewed one. It was the good one.')", J: 1 });
  x = C.stacks(x, 26, { foes: 3, note: '0.48.9: Backups are now restored automatically. At 3:04.' });
  x = C.ride(x, 18, 'car');
  x = C.flat(x, 12, { foes: 2, item: 'btn' });
  x = C.flat(x, 10, { foes: 1, item: 'min' });
  return C.finish(x, false);
}

// ---------- the season, six acts an episode (two of them runs, in run.js) ----------
const ACTS = [
  // side-on, RUN, side-on, side-on, CHASE, boss
  [buildLevel1, () => e1run(), e1a2, e1a3b, () => e1chase(), e1a3], [buildLevel2, () => e2run(), e2a2, e2a2b, () => e2chase(), e2a3],
  [buildLevel3, () => e3run(), e3a2, e3a2b, () => e3chase(), e3a3], [buildLevel4, () => e4run(), e4a2, e4a2b, () => e4chase(), e4a3],
  [buildLevel5, () => e5run(), e5a2, e5a2b, () => e5chase(), e5a3], [buildLevel6, () => e6run(), e6a2, e6a2b, () => e6chase(), e6a3],
  [buildLevel7, () => e7run(), e7a2, e7a2b, () => e7chase(), e7a3],
];
function buildAct(ep, a) {
  const L = ACTS[ep][a]();
  if (a < ACTS[ep].length - 1 && L.arena && !L.run) { // the old one-act maps: their arena is now the walk to the door
    L.arena = null; L.ents.push({ t: 'exit', x: L.w - 20, y: 12 + (L.oy || 0), id: 9999 });
  }
  return L;
}

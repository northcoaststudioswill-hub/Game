// OOPS IN ADVANCE: the seven bosses. Each has make, update, a touch rule, and a draw.
'use strict';
const FLOOR = 13 * TS;
function arenaX(u) { const a = G.L.arena; return (a.x0 + (a.x1 - a.x0) * u) * TS; }
function land(b, s) { G.shake = s; dust(b.x - b.w / 3, b.y, 4); dust(b.x + b.w / 3, b.y, 4); sfx.stomp(); }
function bshot(o) { G.bshots.push(Object.assign({ vx: 0, vy: 0, r: 5, life: 400 }, o)); }
function waves(b, sp = 2.6) { for (const d of [-1, 1]) bshot({ k: 'wave', x: b.x + d * b.w / 2, y: FLOOR, vx: d * sp, r: 6, life: 220 }); }
function spawnMinis(b, kind, n = 2, cap = 4) {
  const alive = G.ents.filter(e => e.enemy && !e.dead).length;
  for (let i = 0; i < n && alive + i < cap; i++) {
    const m = mkEnt({ t: kind, x: 0, y: 0, id: -1 });
    m.x = b.x + (i ? 14 : -14); m.y = b.y - b.h * 0.6; m.vy = -3; m.dir = i ? 1 : -1;
    if (kind === 'kite') { m.x0 = m.x; m.y0 = FLOOR - 90; m.y = m.y0; }
    G.ents.push(m);
  }
}

const BOSSES = {
  // ---------- 1: a swarm of spawns wearing June's sun hat ----------
  hat: {
    make: () => ({ x: arenaX(0.73), y: -20, w: 34, h: 42, hp: 6, st: 'drop', t: 0, f: -1, inv: 0, hops: 0, tilt: 0 }),
    intro: () => { say('hal', 'What is THAT.'); say('nigel', "That, Hal, is June's sun hat. And it is angry."); },
    update(b, p) {
      b.vy = Math.min(b.vy + 0.38, 8); moveX(b, b.vx); moveY(b, b.vy); clampB(b);
      if (b.st === 'drop') { if (b.ground) { land(b, 10); b.st = 'idle'; b.t = 0; word('BZZT!', b.x, b.y - 52, '#ff4040'); } }
      else if (b.st === 'idle') {
        b.vx *= 0.8; b.f = p.x < b.x ? -1 : 1;
        if (b.t > Math.max(20, 52 - (6 - b.hp) * 6)) {
          b.t = 0;
          if (b.hp <= 4 && Math.random() < 0.42) { b.st = 'wind'; sfx.bzzt(); word('BZZT!', b.x, b.y - 54, '#ff4040'); }
          else { b.st = 'hop'; b.vy = -7.4; b.vx = clamp((p.x - b.x) / 42, -2.7, 2.7); sfx.beefjump(); }
        }
      } else if (b.st === 'hop') { if (b.ground && b.t > 4) { b.vx = 0; land(b, 5); if (++b.hops % 2 === 0) spawnMinis(b, 'walker'); b.st = 'idle'; b.t = 0; } }
      else if (b.st === 'wind') { b.vx = 0; b.tilt = Math.sin(b.t * 0.9) * 0.15; if (b.t > 34) { b.st = 'charge'; b.t = 0; b.vx = b.f * 4.3; b.tilt = 0; } }
      else if (b.st === 'charge') { if (T % 3 === 0) dust(b.x - b.f * 14, b.y, 1); if (b.hitW || b.t > 110) { b.st = 'stun'; b.t = 0; b.vx = -b.f * 1.6; b.vy = -3; land(b, 7); sfx.boom(); word('CLONK', b.x, b.y - 54); } }
      else if (b.st === 'stun') { b.vx *= 0.92; b.tilt = 0.35 * b.f; if (b.t > 75) { b.st = 'idle'; b.t = 0; b.tilt = 0; } }
    },
    weak: () => true,
    safe: b => b.st === 'stun', // dazed or open: bumping into it is fine
    lines: ['Right on the hat!', 'Lovely contact.', "He's going after the hat.", 'The couch likes that.', 'That is a lot of spawn for one hat.'],
    death(b) { G.hat = { x: b.x, y: b.y - 50, vy: -2, t: 0, gy: FLOOR - 3 }; say('hal', 'The swarm is down!'); say('nigel', 'And the hat... is floating. Gently. Beautiful.');
      for (let i = 0; i < 16; i++) part(b.x, b.y - 20, { k: 'bit', vx: rand(-4, 4), vy: rand(-6, -2), life: 90, max: 90, vr: rand(-0.3, 0.3) }); },
    outro(b) { // the hat floats down and June takes it back
      const h = G.hat, a = G.L.arena;
      if (h) { h.t++; if (h.y < h.gy) { h.vy = Math.min(h.vy + 0.05, 0.9); h.y += h.vy; h.x += Math.sin(h.t * 0.06) * 0.8; } else { h.y = h.gy; h.landed = 1; } }
      if (b.t === 90) G.june = { x: a.x1 * TS + 10, y: FLOOR, f: -1, ph: 0 };
      if (G.june && h) { const j = G.june, tx = h.x + 16; if (j.x > tx) { j.x -= 0.9; j.ph += 0.2; } else if (h.landed && !j.hat) { j.hat = 1; h.gone = 1; sfx.select(); } }
      return b.t === 230;
    },
  },

  // ---------- 2: Pump Four. It is doing a thing. ----------
  pump: {
    make: () => ({ x: arenaX(0.8), y: FLOOR, w: 28, h: 58, hp: 6, st: 'idle', t: 0, f: -1, inv: 0, cyc: 0 }),
    intro: () => { say('vern', 'Pump four is doing a thing.'); say('hal', 'It is HOT, Nigel.'); say('nigel', 'Jump on it when it overheats. Not before. Not ever before.'); },
    update(b, p) {
      b.vy = Math.min((b.vy || 0) + 0.4, 8); moveX(b, b.vx || 0); moveY(b, b.vy); clampB(b);
      const fast = b.hp <= 3 ? 0.7 : 1;
      if (b.st === 'idle') { b.vx = 0; b.f = p.x < b.x ? -1 : 1; if (b.t > 50 * fast) { b.st = 'spray'; b.t = 0; } }
      else if (b.st === 'spray') { // three or five blobs of premium, lobbed at you
        const n = b.hp <= 3 ? 5 : 3;
        if (b.t % 14 === 1 && b.t < 14 * n) { const d = p.x - b.x; bshot({ k: 'fuel', x: b.x + b.f * 16, y: b.y - 40, vx: clamp(d / 55, -4, 4) + rand(-0.6, 0.6), vy: -5.5 - rand(0, 1.5), r: 4.5 }); sfx.gas(); }
        if (b.t > 14 * n + 20) { b.st = 'over'; b.t = 0; sfx.bzzt(); word('OVERHEATED', b.x, b.y - 66, '#ffb03a'); }
      } else if (b.st === 'over') { // the nozzle droops. Now.
        if (T % 5 === 0) part(b.x + rand(-10, 10), b.y - 58, { k: 'dust', vy: -1, vx: rand(-0.4, 0.4), life: 30, max: 30, r: 3, c: 'rgba(240,240,240,.8)' });
        b.h = Math.max(40, b.h - 2); // it slumps: now you can reach the top
        if (b.t > 120 * fast) { b.h = 58; b.st = 'slide'; b.t = 0; b.f = b.x > arenaX(0.5) ? -1 : 1; sfx.honk(); if (++b.cyc % 2 === 0) spawnMinis(b, 'roll', 1, 3); }
      } else if (b.st === 'slide') { // skids to the other side, on its own spill
        b.vx = b.f * 4; if (T % 3 === 0) part(b.x - b.f * 12, b.y - 2, { k: 'dust', vx: -b.f, vy: -0.5, life: 20, max: 20, r: 2.5, c: '#9a8ab8' });
        if (b.hitW) { b.st = 'idle'; b.t = 0; b.vx = 0; land(b, 6); }
      }
    },
    weak: b => b.st === 'over',
    safe: b => b.st === 'over', // dazed or open: bumping into it is fine
    hot: b => b.st !== 'over',
    lines: ['Right on the nozzle!', 'Premium contact.', 'Vern will bill him for that.', 'Pump four is losing, Hal.', 'Two stars for the pump.'],
    death(b) { say('vern', 'Pump four is fixed.'); say('nigel', 'By which he means it is on fire, Hal.'); for (let i = 0; i < 12; i++) part(b.x, b.y - 30, { k: 'can', vx: rand(-4, 4), vy: rand(-6, -2), life: 80, max: 80, vr: 0.3 }); },
    outro: b => b.t === 160,
  },

  // ---------- 3: The Calliope, up from the pipes ----------
  calliope: {
    make: () => ({ x: arenaX(0.75), y: FLOOR + 60, w: 38, h: 56, hp: 7, st: 'rise', t: 0, f: -1, inv: 0, reed: 1, cyc: 0 }),
    intro: () => { say('feed', 'Round five. The Calliope.'); say('hal', "That's from the game show, Nigel."); say('nigel', 'Stomp the pipe-mouths. Hit the valves to get up there. Hum at it.'); },
    update(b, p) {
      const fast = b.hp <= 3 ? 0.65 : 1;
      if (b.st === 'rise') { b.y -= 1; G.shake = 2; if (T % 4 === 0) dust(b.x + rand(-20, 20), FLOOR, 1); if (b.y <= FLOOR) { b.y = FLOOR; b.st = 'walk'; b.t = 0; sfx.pipe(); } return; }
      b.vy = Math.min((b.vy || 0) + 0.4, 8); moveX(b, b.vx || 0); moveY(b, b.vy); clampB(b);
      if (b.st === 'walk') {
        b.f = p.x < b.x ? -1 : 1; b.vx = b.f * 0.7; b.ph = (b.ph || 0) + 0.12;
        if (Math.floor(b.ph / Math.PI) !== Math.floor((b.ph - 0.12) / Math.PI)) { G.shake = 2.5; sfx.stomp(); }
        if (b.t > 110 * fast) { b.t = 0; b.vx = 0; b.st = Math.random() < 0.5 ? 'blast' : 'jump'; if (b.st === 'jump') { b.vy = -8; sfx.boing(); } }
      } else if (b.st === 'blast') { // a fan of notes from every pipe
        b.vx = 0; b.open = 3;
        if (b.t === 20 || (b.hp <= 4 && b.t === 50)) { sfx.pipe(); for (let i = 0; i < 5; i++) bshot({ k: 'note', x: b.x + rand(-10, 10), y: b.y - b.h, vx: b.f * (0.6 + i * 0.75), vy: -4.5 - i * 0.3, r: 4.5 }); }
        if (b.t > 80) { b.st = 'tired'; b.t = 0; b.open = 0; }
      } else if (b.st === 'jump') { if (b.ground && b.t > 6) { land(b, 10); waves(b); sfx.boom(); b.st = 'tired'; b.t = 0; } }
      else if (b.st === 'tired') { // kneels, wheezing, mouths glowing: your chance
        b.vx = 0; b.kneel = Math.min(1, (b.kneel || 0) + 0.08);
        if (T % 9 === 0) notes(b.x, b.y - b.h * 0.6, 1);
        if (b.t > 110 * fast) { b.st = 'walk'; b.t = 0; b.kneel = 0; if (++b.cyc % 2 === 0 || b.hp <= 4) spawnMinis(b, 'picc', 2, 4); }
      }
      b.h = 56 - (b.kneel || 0) * 18;
    },
    weak: b => b.st !== 'rise',
    safe: b => b.st === 'tired', // dazed or open: bumping into it is fine
    hot: b => b.st === 'blast',
    lines: ['Right on the pipes!', 'Silenced... a bit.', 'Lovely contact, wrong show.', 'The Feed will not like that.', 'That is a pink mouth, Hal. Stomp it.'],
    death(b) { notes(b.x, b.y - 30, 30); sfx.pipe(); say('feed', 'SILENCED. Ratings: up.'); say('hal', 'The Calliope is down!'); },
    outro: b => b.t === 170,
  },

  // ---------- 4: The Grand Organ, with a podium ----------
  organ: {
    make: () => ({ x: arenaX(0.72), y: FLOOR + 90, w: 58, h: 80, hp: 8, st: 'rise', t: 0, f: -1, inv: 0, reed: 1, cyc: 0 }),
    intro: () => { say('feed', 'Round ten. The Grand Organ. It is running for Mayor.'); say('glenn', 'I always come back. So does it, apparently.'); say('nigel', 'Ballot boxes bounce, Hal. The crown is up there.'); },
    update(b, p) {
      const fast = b.hp <= 4 ? 0.65 : 1;
      if (b.st === 'rise') { b.y -= 1; G.shake = 3; if (T % 3 === 0) dust(b.x + rand(-30, 30), FLOOR, 1); if (b.y <= FLOOR) { b.y = FLOOR; b.st = 'idle'; b.t = 0; sfx.pipe(); } return; }
      b.vy = Math.min((b.vy || 0) + 0.4, 8); moveX(b, b.vx || 0); moveY(b, b.vy); clampB(b);
      if (b.st === 'idle') { b.vx = 0; b.f = p.x < b.x ? -1 : 1; if (b.t > 50 * fast) { b.t = 0; b.st = pick(b.hp <= 4 ? ['rain', 'wave', 'call', 'walk', 'rain'] : ['rain', 'wave', 'walk', 'call']); b.cyc++; } }
      else if (b.st === 'rain') { // the anthem: notes fall from the sky
        b.open = 4; if (b.t % (b.hp <= 4 ? 9 : 13) === 1) { sfx.toot(); bshot({ k: 'rain', x: clamp(p.x + rand(-80, 80), arenaX(0.02), arenaX(0.98)), y: G.cam.y - 10, vy: 1.5, r: 5 }); }
        if (b.t > 120) { b.st = 'idle'; b.t = 0; b.open = 0; }
      } else if (b.st === 'wave') { b.vx = 0; if (b.t === 30 || b.t === 75 || (b.hp <= 4 && b.t === 115)) { land(b, 8); waves(b, 2.4 + (b.hp <= 4 ? 0.6 : 0)); sfx.pipe(); } if (b.t > 140) { b.st = 'idle'; b.t = 0; } }
      else if (b.st === 'call') { if (b.t === 20) { sfx.pipe(); spawnMinis(b, pick(['kite', 'picc']), 2, 4); } if (b.t > 60) { b.st = 'idle'; b.t = 0; } }
      else if (b.st === 'walk') { b.vx = b.f * 0.6; b.ph = (b.ph || 0) + 0.1; if (Math.floor(b.ph / Math.PI) !== Math.floor((b.ph - 0.1) / Math.PI)) { G.shake = 3; sfx.stomp(); } if (b.t > 120 || b.hitW) { b.st = 'idle'; b.t = 0; } }
      if (b.hp <= 4 && T % 90 === 0) { G.glitchT = 12; sfx.glitch(); }
    },
    weak: () => true,
    hot: () => false,
    lines: ['On the crown!', 'Recount!', 'That pipe was registered to vote, Hal.', 'Silenced... a few of them.', 'The Organ is polling low.', 'The couch is on its feet.'],
    death(b) { notes(b.x, b.y - 40, 40); sfx.pipe(); G.flash = 24; say('kael', 'The Organ has conceded. I counted it conceding. Once.'); say('hal', 'THE GRAND ORGAN IS DOWN!'); },
    outro: b => b.t === 200,
  },

  // ---------- 5: the Mayor's press conference, on top of the Dome ----------
  mayor: {
    make: () => ({ x: arenaX(0.75), y: FLOOR, w: 30, h: 36, hp: 5, st: 'speech', t: 0, f: -1, inv: 0, cyc: 0 }),
    intro: () => { say('glenn', 'Press conference. On top of the Dome. Questions? No.'); say('hal', 'The Mayor has carried a podium to the top of the Dome.'); say('nigel', 'Jump it when he charges, Hal. Stomp it when he ducks.'); },
    update(b, p) {
      b.vy = Math.min((b.vy || 0) + 0.4, 8); moveX(b, b.vx || 0); moveY(b, b.vy); clampB(b);
      const fast = b.hp <= 2 || b.again ? 0.7 : 1;
      if (b.st === 'speech') { // questions, lobbed into the crowd
        b.vx = 0; b.f = p.x < b.x ? -1 : 1;
        if (b.t % 38 === 20) { bshot({ k: 'q', x: b.x + b.f * 10, y: b.y - 44, vx: clamp((p.x - b.x) / 60, -3.5, 3.5) + rand(-0.4, 0.4), vy: -4.6, r: 5 }); sfx.blip(); }
        if (b.t > 130 * fast) { b.st = 'charge'; b.t = 0; b.vx = b.f * 3.2; sfx.honk(); word('NEXT QUESTION!', b.x, b.y - 56, '#8a78d8'); say('glenn', 'Next question.'); }
      } else if (b.st === 'charge') {
        if (T % 3 === 0) dust(b.x - b.f * 14, b.y, 1);
        if (b.hitW) { b.st = 'duck'; b.t = 0; b.vx = 0; land(b, 7); sfx.boom(); word('NO COMMENT', b.x, b.y - 50, '#fff'); }
      } else if (b.st === 'duck') { // he hides inside the podium: the lid is right there
        b.h = Math.max(24, b.h - 2);
        if (b.t > 110 * fast) { b.h = 36; b.st = 'speech'; b.t = 0; if (++b.cyc % 2 === 0) spawnMinis(b, 'walker', 1, 3); }
      }
    },
    weak: b => b.st === 'duck',
    safe: b => b.st === 'duck', // dazed or open: bumping into it is fine
    again: 3,
    comeback(b) { // he always comes back
      b.st = 'speech'; b.t = 0; b.h = 36; b.vx = 0; b.inv = 100; G.flash = 16; G.bshots = [];
      for (const e of G.ents) if (e.enemy && !e.dead) kill(e, 'btn');
      word('RE-ELECTED!', b.x, b.y - 60, '#ffd23a'); confetti(b.x, b.y - 40, 20); sfx.win();
      say('glenn', 'I always come back.'); say('nigel', 'He always comes back, Hal.');
    },
    lines: ['Right on the podium!', 'No comment, Hal.', 'That is a follow-up question.', 'The Mayor is polling low.', 'He is going to come back. He always comes back.'],
    death(b) { say('glenn', 'No further questions.'); say('todd', 'Press conference is over. Nobody goes up. Everybody come down.'); confetti(b.x, b.y - 30, 30); },
    outro: b => b.t === 160,
  },

  // ---------- 6: The Metronome, the Reedkin's conductor ----------
  metronome: {
    make: () => ({ x: arenaX(0.72), y: FLOOR + 70, w: 30, h: 54, hp: 7, st: 'rise', t: 0, f: -1, inv: 0, reed: 1, cyc: 0, beats: 0 }),
    intro: () => { say('feed', 'Tonight: The Metronome. It keeps time for the whole show.'); say('hal', 'It keeps time, Nigel.'); say('nigel', 'Wait for it to run down, Hal. Then stomp the crown. Or hum at it.'); },
    update(b, p) {
      const fast = b.hp <= 3 ? 0.7 : 1, beat = b.hp <= 3 ? 26 : 36;
      if (b.st === 'rise') { b.y -= 1; G.shake = 2; if (T % 4 === 0) dust(b.x + rand(-16, 16), FLOOR, 1); if (b.y <= FLOOR) { b.y = FLOOR; b.st = 'tick'; b.t = 0; sfx.pipe(); } return; }
      b.vy = Math.min((b.vy || 0) + 0.4, 8); moveX(b, b.vx || 0); moveY(b, b.vy); clampB(b);
      if (b.st === 'tick') { // it hops on the beat, towards you
        if (b.ground && b.vy >= 0) b.vx = 0;
        if (b.t % beat === 0) { b.f = p.x < b.x ? -1 : 1; b.vy = -5.5; b.vx = clamp((p.x - b.x) / 30, -2.2, 2.2); tone(b.beats % 2 ? 660 : 990, 0.06, { type: 'square', vol: 0.06 }); word(b.beats % 2 ? 'TOCK' : 'TICK', b.x, b.y - b.h - 8, '#ff7ad8'); if (++b.beats >= 6) { b.st = 'conduct'; b.t = 0; b.beats = 0; } }
      } else if (b.st === 'conduct') { // the baton goes up: the whole band comes in
        if (b.ground) b.vx = 0; b.open = 3;
        if (b.t === 20) { sfx.pipe(); spawnMinis(b, pick(['picc', 'spring']), 2, 4); }
        if (b.t === 30 || b.t === 55 || (b.hp <= 3 && b.t === 80)) { sfx.toot(); for (let i = 0; i < 4; i++) bshot({ k: 'note', x: b.x, y: b.y - b.h, vx: (p.x < b.x ? -1 : 1) * (0.8 + i * 0.8), vy: -4.4 - i * 0.3, r: 4.5 }); }
        if (b.t > 100) { b.st = 'wind'; b.t = 0; b.open = 0; word('RUN DOWN', b.x, b.y - b.h - 10, '#fff'); sfx.bleep(); }
      } else if (b.st === 'wind') { // it has run down: the key on its back turns, slowly. Now.
        b.vx = 0; b.kneel = Math.min(1, (b.kneel || 0) + 0.08);
        if (b.t > 120 * fast) { b.st = 'tick'; b.t = 0; b.kneel = 0; }
      }
      b.h = 54 - (b.kneel || 0) * 18;
    },
    weak: b => b.st === 'wind',
    safe: b => b.st === 'wind', // dazed or open: bumping into it is fine
    hot: b => b.st === 'conduct',
    lines: ['On the beat!', 'Off the beat!', 'Silenced... in four-four.', 'It is losing tempo, Hal.', 'The Keynote liked that one.'],
    death(b) { notes(b.x, b.y - 30, 30); sfx.pipe(); say('kael', 'The Metronome has stopped. I counted the last tick. It was a tock.'); say('hal', 'THE METRONOME IS DOWN!'); },
    outro: b => b.t === 170,
  },

  // ---------- 7: Patch 0.47 itself: the button and the push, met in the middle ----------
  patch: {
    make: () => ({ x: arenaX(0.6), y: FLOOR - 76, w: 64, h: 44, hp: 8, st: 'float', t: 0, f: -1, inv: 0, cyc: 0, gy: FLOOR - 76 }),
    intro: () => { say('cache', 'That is the patch. My button and his push. Together. Bzzt.'); say('hal', 'It is every bad week of the season, Nigel.'); say('nigel', 'When it installs, it lies down. Stomp the progress bar.'); },
    update(b, p) {
      const fast = b.hp <= 4 ? 0.7 : 1;
      if (b.st === 'float' || b.st === 'hats' || b.st === 'fuel' || b.st === 'rain' || b.st === 'tear') { // hovering over you
        b.x += clamp((p.x - b.x) * 0.02, -1.2, 1.2); b.y = b.gy + Math.sin(T * 0.05) * 6; b.h = 44; clampB(b);
      }
      if (b.st === 'float') { if (b.t > 70 * fast) { b.t = 0; b.st = ['hats', 'fuel', 'rain', 'tear'][b.cyc++ % 4]; sfx.glitch(); G.glitchT = 8; } }
      else if (b.st === 'hats') { if (b.t === 20) { spawnMinis(b, 'walker', 2, 4); sfx.bzzt(); } if (b.t > 60) { b.st = 'crash'; b.t = 0; b.vy = 0; } }
      else if (b.st === 'fuel') { if (b.t % 16 === 1 && b.t < 64) { bshot({ k: 'fuel', x: b.x, y: b.y, vx: clamp((p.x - b.x) / 50, -3.5, 3.5) + rand(-0.6, 0.6), vy: -3 - rand(0, 1.5), r: 4.5 }); sfx.gas(); } if (b.t > 90) { b.st = 'crash'; b.t = 0; b.vy = 0; } }
      else if (b.st === 'rain') { if (b.t % (b.hp <= 4 ? 10 : 14) === 1) { sfx.toot(); bshot({ k: 'rain', x: clamp(p.x + rand(-80, 80), arenaX(0.03), arenaX(0.97)), y: G.cam.y - 10, vy: 1.5, r: 5 }); } if (b.t > 100) { b.st = 'crash'; b.t = 0; b.vy = 0; } }
      else if (b.st === 'tear') { if (b.t % 20 === 0) { G.glitchT = 10; sfx.glitch(); } if (b.t > 70) { b.st = 'crash'; b.t = 0; b.vy = 0; } }
      else if (b.st === 'crash') { if (b.t < 32) { b.x += rand(-1.5, 1.5); if (b.t === 1) { word('INSTALL NOW?', b.x, b.y - 52, '#ff7ad8'); sfx.bleep(); } return; } b.vy = Math.min(b.vy + 0.5, 9); b.y += b.vy; if (b.y >= FLOOR) { b.y = FLOOR; land(b, 10); b.st = 'install'; b.t = 0; b.h = 30; word('INSTALLING...', b.x, b.y - 44, '#8ff8ff'); } }
      else if (b.st === 'install') { b.h = 30; if (b.t > 150 * fast) { b.st = 'lift'; b.t = 0; sfx.boing(); } }
      else if (b.st === 'lift') { b.y -= 2.2; b.h = 44; if (b.y <= b.gy) { b.y = b.gy; b.st = 'float'; b.t = 0; } }
    },
    weak: b => b.st === 'install',
    safe: b => b.st === 'install' || b.st === 'lift',
    lines: ['Rolled back!', 'That is a revert, Hal.', 'Uninstalling... a bit.', 'The patch is failing its tests.', "Works on nobody's machine."],
    death(b) { G.flash = 30; G.glitchT = 20; say('zeke', 'Rolled back. All the way back.'); say('hal', 'PATCH 0.47 IS DOWN!'); for (let i = 0; i < 20; i++) part(b.x, b.y - 20, { k: 'bit', vx: rand(-4, 4), vy: rand(-6, -2), life: 90, max: 90, vr: rand(-0.3, 0.3) }); },
    outro: b => b.t === 200,
  },
};
function clampB(b) { const L0 = arenaX(0) + b.w / 2 + 10, R0 = arenaX(1) - b.w / 2 - 10; /* keep the whole drawing on screen */ if (b.x < L0) { b.x = L0; b.hitW = 1; } else if (b.x > R0) { b.x = R0; b.hitW = 1; } }

function startArena() {
  G.arena = true; const B = BOSSES[EP().boss];
  G.boss = Object.assign(B.make(), { kind: EP().boss, vx: 0, vy: 0 }); assistBoss(G.boss); G.boss.max = G.boss.hp;
  playSong(G.boss.reed ? 'organ' : 'boss'); G.bossBanner = 170; B.intro();
  if ((G.boss.reed || EP().boss === 'patch') && !G.p.fork) G.ents.push(mkEnt({ t: 'fork', x: G.L.arena.x0 + 6, y: 12, id: -2 }));
  if ((EP().boss === 'pump' || EP().boss === 'mayor' || EP().boss === 'patch') && G.p.zuc < 4) G.ents.push(mkEnt({ t: 'zuc', x: G.L.arena.x0 + 6, y: 12, id: -2 }));
}
function upBoss() {
  const b = G.boss; if (!b) return;
  const p = G.p, B = BOSSES[b.kind]; b.t++; if (b.inv) b.inv--;
  if (b.st === 'dead') { if (B.outro(b)) runCards(EP().ending, finishEpisode); return; }
  B.update(b, p); b.hitW = 0;
  if (b.reed && !p.fork && b.t % 600 === 599 && !G.ents.some(e => e.t === 'fork')) { const f = mkEnt({ t: 'fork', x: 0, y: 12, id: -2 }); f.x = clamp(p.x + rand(-120, 120), arenaX(0.05), arenaX(0.95)); G.ents.push(f); sfx.ring(); word('FORK!', f.x, f.y - 20, '#ff7ad8'); }
  if (!p.dead && b.st !== 'rise' && overlap(p, b)) {
    const top = p.vy > 0 && p.y - p.vy <= b.y - b.h + 12;
    if (top && B.hot && B.hot(b)) { word('HOT!', p.x, p.y - 30, '#ff6a3a'); p.vy = -6; hurt('boss'); }
    else if (top) bossHit(1, 'stomp');
    else if (p.beef > 0) { bossHit(1, 'ram'); p.vx = -p.f * 3; p.vy = -4; }
    else if (B.safe && B.safe(b)) { /* lying down: touching it is fine */ }
    else if (!b.inv || b.st !== 'stun') hurt('boss');
  }
}
function bossHit(n, how) {
  const b = G.boss, p = G.p, B = BOSSES[b.kind];
  if (how === 'stomp') p.vy = held.jump ? -7 : -5.2;
  if (b.inv > 0) return;
  if (!B.weak(b) && how !== 'btn' && how !== 'ring') { word('CLANG', b.x, b.y - b.h - 8, '#fff'); sfx.stamp(); return; }
  b.hp -= n; b.inv = 45; sfx.stomp(); laugh(); G.shake = 5;
  word(pick(b.reed ? ['SILENCED!', 'BWAAMP!', 'HONK!'] : ['POW!', 'BONK!', 'BZZT!']), b.x, b.y - b.h - 8, b.reed ? '#ff7ad8' : '#ffd23a');
  b.reed ? notes(b.x, b.y - b.h, 10) : confetti(b.x, b.y - 30, 12);
  if (b.hp <= 0 && B.again && !b.again) { b.again = 1; b.hp = B.again; B.comeback(b); return; }
  if (b.hp <= 0) {
    b.st = 'dead'; b.t = 0; G.shake = 12; G.flash = 14; sfx.boom(); setTimeout(() => sfx.rim(), 500); playSong('');
    G.bshots = []; for (const e of G.ents) if (e.enemy && !e.dead) kill(e, 'btn');
    B.death(b);
  } else say(pick(['hal', 'nigel']), pick(B.lines));
}
function upBShots() {
  const p = G.p;
  for (const s of G.bshots) {
    s.life--;
    if (s.k === 'fuel') { s.vy += 0.25; s.x += s.vx; s.y += s.vy; if (s.y >= FLOOR) { s.k = 'fire'; s.y = FLOOR; s.vx = s.vy = 0; s.life = 150; s.r = 6; sfx.splat(); } }
    else if (s.k === 'note' || s.k === 'q') { s.vy += 0.18; s.x += s.vx; s.y += s.vy; if (s.y >= FLOOR - 4) { if (!s.b) { s.b = 1; s.vy = -s.vy * 0.6; s.y = FLOOR - 4; } else s.life = 0; } }
    else if (s.k === 'wave') { s.x += s.vx; s.y = FLOOR; if (s.x < arenaX(0) || s.x > arenaX(1)) s.life = 0; }
    else if (s.k === 'rain') { s.vy = Math.min(s.vy + 0.12, 4); s.y += s.vy; if (s.y >= FLOOR - 4) { s.life = 0; notes(s.x, FLOOR - 4, 2); } }
    if (!p.dead && s.life > 0) {
      const hy = s.k === 'wave' ? FLOOR - 5 : s.k === 'fire' ? FLOOR - 4 : s.y;
      if (Math.abs(p.x - s.x) < p.w / 2 + s.r * 0.8 && hy > p.y - p.h && hy - s.r * 0.8 < p.y) { hurt('boss'); if (s.k !== 'fire' && s.k !== 'wave') s.life = 0; }
    }
  }
  G.bshots = G.bshots.filter(s => s.life > 0);
}

// ---------- drawing the bosses and what they throw ----------
function drawPump(b) {
  const over = b.st === 'over';
  cx.save(); cx.translate(b.x, b.y); cx.scale(b.f, b.h / 58);
  paper(EL(0, 0, 18, 2.5), 'rgba(40,20,30,.25)', { sh: 0, line: 0 });
  paper(RR(-14, -58, 28, 58, 3), over ? '#f08a3a' : '#d83a3a', { sh: 2.5 });
  paper(RR(-11, -52, 22, 16, 2), '#18202c', { sh: 0, line: 0.8 });
  if (over) text('HOT', 0, -40, { size: 9, f: FT, al: 'center', c: '#ffb03a' });
  else { cx.fillStyle = '#8ff8ff'; cx.fillRect(-6, -47, 4, 3.4); cx.fillRect(2, -47, 4, 3.4); }
  paper(RR(-11, -32, 22, 10, 1.5), '#fff6e0', { sh: 0, line: 0.6 }); text('4.47', 0, -24.5, { size: 7.5, f: FT, al: 'center', c: '#c83838' });
  text('4', 0, -6, { size: 14, f: FT, al: 'center', c: '#fff', out: 2.5 });
  // hose and nozzle
  cx.strokeStyle = '#2a2a30'; cx.lineWidth = 2.4; cx.beginPath(); cx.moveTo(14, -30); cx.quadraticCurveTo(26, -20, 22, over ? -6 : -36); cx.stroke();
  cx.save(); cx.translate(22, over ? -6 : -36); cx.rotate(over ? 1.2 : -0.3); paper(RR(-3, -2.5, 10, 5, 1.5), '#2a2a30', { sh: 0.8 }); paper(RR(6, -1, 5, 2, 0.6), '#8a8a96', { sh: 0, line: 0.5 }); cx.restore();
  // a spawn's bucket hat on top: Lil Cache's handiwork
  paper(PL([-10, -58, 10, -58, 7, -65, -7, -65], 3, 0.4), '#efe7d0', { sh: 1 });
  cx.restore();
}
function drawBoss() {
  const b = G.boss; if (!b || b.st === 'dead') return;
  if (b.inv && (T >> 2) % 2) return;
  if (b.kind === 'hat') {
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.tilt || 0);
    const sq = b.ground ? 1 + Math.sin(T * 0.3) * 0.03 : 0.94;
    cx.scale(1, sq); drawSpawn(0, 0, b.f, { s: 2.9, ph: T * 0.2, arm: b.st === 'wind', noHat: true, id: BF });
    drawSunHat(0, -47, 1.65, b.st === 'stun' ? 0.4 * b.f : Math.sin(T * 0.1) * 0.05);
    cx.restore();
  } else if (b.kind === 'pump') drawPump(b);
  else if (b.kind === 'calliope') {
    cx.save(); cx.beginPath(); cx.rect(b.x - 80, -400, 160, FLOOR + 400); cx.clip();
    cx.translate(b.x, b.y); cx.scale(1, 1 - (b.kneel || 0) * 0.3); drawReed(0, 0, b.f, { kind: 'calliope', ph: b.ph || 0, open: b.open || 0, glow: b.st === 'tired' || (T >> 3) % 2 });
    cx.restore();
  } else if (b.kind === 'mayor') drawMayor(b);
  else if (b.kind === 'metronome') {
    cx.save(); cx.translate(b.x, b.y); cx.scale(1, 1 - (b.kneel || 0) * 0.33); drawReed(0, 0, b.f, { kind: 'metronome', ph: b.vy ? T * 0.3 : 0, open: b.open || 0, glow: b.st === 'wind' || (T >> 3) % 2 });
    drawPendulum(b); cx.restore();
  } else if (b.kind === 'patch') drawPatch(b);
  else if (b.kind === 'organ') {
    cx.save(); cx.beginPath(); cx.rect(b.x - 120, -400, 240, FLOOR + 400); cx.clip();
    drawReed(b.x, b.y, b.f, { kind: 'organ', ph: b.ph || 0, open: b.open || 0 });
    cx.restore();
  }
}
function drawBShots() {
  for (const s of G.bshots) {
    if (s.k === 'fuel') { paper(CI(s.x, s.y, s.r), '#5a3a6a', { sh: 1, line: 0.7 }); cx.fillStyle = 'rgba(90,220,255,.6)'; cx.fillRect(s.x - 2, s.y - 2, 3, 1.5); }
    else if (s.k === 'fire') { const fl = Math.sin(T * 0.4 + s.x) * 2; paper(PL([s.x - 7, FLOOR, s.x - 4, FLOOR - 7 - fl, s.x, FLOOR - 4, s.x + 3, FLOOR - 9 + fl, s.x + 7, FLOOR]), s.life < 40 && (T >> 2) % 2 ? '#ffd23a' : '#ff6a3a', { sh: 0, line: 0.7 }); }
    else if (s.k === 'q') { paper(CI(s.x, s.y, 5.5), '#fffaf0', { sh: 1, line: 0.8 }); text('?', s.x, s.y + 3.5, { size: 10, f: FT, al: 'center', c: '#8a78d8' }); }
    else if (s.k === 'note' || s.k === 'rain') drawNoteGlyph(s.x, s.y, s.k === 'rain' ? '#ff7ad8' : '#ffd23a', 1.3);
    else if (s.k === 'wave') { paper(PL([s.x - 9, FLOOR, s.x - 3, FLOOR - 10, s.x, FLOOR - 6, s.x + 3, FLOOR - 12, s.x + 9, FLOOR]), 'rgba(255,122,216,.85)', { sh: 0, line: 0.7 }); }
  }
}
function drawNoteGlyph(x, y, c, s = 1) {
  cx.save(); cx.translate(x, y); cx.scale(s, s);
  paper(EL(0, 0, 3, 2.2, -0.4), c, { sh: 0.6, line: 0.7 }); paper(RR(2.2, -9, 1.2, 9, 0.4), c, { sh: 0, line: 0.5 }); paper(PL([2.8, -9, 7, -6, 3, -6]), c, { sh: 0, line: 0.5 });
  cx.restore();
}

function drawMayor(b) { // Glenn, behind a podium on wheels. When he ducks, only the hair shows.
  const duck = b.st === 'duck', sink = (36 - b.h);
  cx.save(); cx.translate(b.x, b.y);
  paper(EL(0, 0, 18, 2.5), 'rgba(40,20,30,.25)', { sh: 0, line: 0 });
  if (!duck || b.h > 30) { cx.save(); cx.translate(0, -30 + sink); cx.scale(b.f * 0.75, 0.75); bust('glenn', 0, 0, 1); cx.restore(); }
  else { paper(() => { cx.beginPath(); cx.ellipse(0, -b.h + 1, 9, 5, 0, Math.PI, 0); cx.closePath(); }, '#d8d0c0', { sh: 0.8 }); }
  paper(PL([-15, -b.h + 2, 15, -b.h + 2, 12, 0, -12, 0]), '#6a4a3a', { sh: 2 });
  paper(RR(-16, -b.h, 32, 5, 1.5), '#8a6a4a', { sh: 1 });
  paper(CI(0, -b.h + 16 - sink * 0.3, 7), '#f4f0e8', { sh: 0.8, line: 0.7 }); text('SEAL', 0, -b.h + 18 - sink * 0.3, { size: 4.2, f: FT, al: 'center', c: '#8a78d8' });
  cx.strokeStyle = '#2a2a30'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(b.f * 8, -b.h); cx.lineTo(b.f * 12, -b.h - 8); cx.stroke(); paper(CI(b.f * 12, -b.h - 9, 2.2), '#2a2a30', { sh: 0, line: 0 });
  for (const wx of [-9, 9]) paper(CI(wx, -1, 3), '#2a2a30', { sh: 0.6, line: 0.6 });
  if (duck) text('NO COMMENT', 0, -b.h - 4, { size: 6, f: FT, al: 'center', c: '#fff', out: 2 });
  cx.restore();
}
function drawPendulum(b) { // the Metronome's arm swings on the beat; it stops when it runs down
  const k = RK.metronome, top = -k.legH - k.bh, a = b.st === 'wind' ? 0.05 * Math.sin(T * 0.05) : Math.sin(T * (b.hp <= 3 ? 0.24 : 0.17)) * 0.5;
  cx.save(); cx.translate(0, -k.legH - 4); cx.rotate(a);
  paper(RR(-1, -k.bh - 12, 2, k.bh + 12, 1), '#e8b030', { sh: 0.6, line: 0.6 }); paper(RR(-3.5, -k.bh - 4, 7, 5, 1.5), '#e8b030', { sh: 0.8, line: 0.6 });
  cx.restore();
  cx.save(); cx.translate(-b.f * (k.bw / 2 + 2), top + k.bh * 0.5); cx.rotate(b.st === 'wind' ? T * 0.04 : 0); // the winding key
  paper(RR(-1, -1, 4, 2, 1), '#c8c0b0', { sh: 0.6, line: 0.5 }); paper(EL(5, 0, 3, 4.5), '#c8c0b0', { sh: 0.6, line: 0.6 }); cx.restore();
}
function drawPatch(b) { // a pop-up nobody asked for, wearing a spawn's bucket hat
  cx.save(); cx.translate(b.x, b.y);
  if (b.st === 'install') {
    paper(RR(-34, -30, 68, 30, 3), '#f4f0e8', { sh: 2.5 }); paper(RR(-34, -30, 68, 8, 2), '#3a64a8', { sh: 0, line: 0.8 });
    text('PATCH 0.47', -30, -23.5, { size: 5.5, f: FT, c: '#fff' });
    const pr = Math.min(0.99, 0.47 + b.t / 400); paper(RR(-28, -15, 56, 7, 2), '#e8dccb', { sh: 0, line: 0.6 }); paper(RR(-28, -15, 56 * pr, 7, 2), '#58d8b0', { sh: 0, line: 0.6 });
    text('INSTALLING ' + Math.floor(pr * 100) + '%', 0, -3, { size: 5.5, f: FT, al: 'center', c: INK });
    cx.restore(); return;
  }
  const g = b.st === 'tear' ? rand(-2, 2) : 0;
  paper(EL(0, FLOOR - b.y, 26, 3), 'rgba(40,20,30,.18)', { sh: 0, line: 0 });
  paper(RR(-32 + g, -44, 64, 44, 3), '#f4f0e8', { sh: 3 });
  paper(RR(-32 + g, -44, 64, 9, 2), '#3a64a8', { sh: 0, line: 0.8 }); text('PATCH 0.47', -28 + g, -37.5, { size: 5.5, f: FT, c: '#fff' });
  paper(RR(21 + g, -42.5, 7, 6, 1), '#e84040', { sh: 0, line: 0.6 }); text('x', 24.5 + g, -38, { size: 5.5, f: FT, al: 'center', c: '#fff' });
  for (const ex of [-10, 10]) { paper(CI(ex + g, -24, 5), '#fff', { sh: 0, line: 0.7 }); paper(CI(ex + g + (G.p.x < b.x ? -1.5 : 1.5), -24, 2.2), '#ff2aa8', { sh: 0, line: 0 }); }
  text(b.st === 'float' ? 'UPDATE?' : 'OOPS IN ADVANCE', g, -8, { size: 6.5, f: FT, al: 'center', c: '#c83838' });
  paper(PL([-11, -44, 11, -44, 8, -52, -8, -52], 3, 0.4), '#efe7d0', { sh: 1 });
  cx.restore();
}

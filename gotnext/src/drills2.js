// GOT NEXT — 0.35: Coach Overtime's new drills, for the newer parts of the game. They bring people with them: a shooter to
// block, two passers to read, a post defender to back down. Those players are scripted (p.script runs instead of the AI).
'use strict';
const DRILL_NEW = [
  { id: 'blockparty', n: 'Block Party', cat: 'D', bots: 1, reps: 10, shots: 10, medals: [6, 11, 16], pay: [35, 6], unit: 'pts',
    d: 'A shooter goes up ten times. Block it: 2 points, 3 if it is REJECTED (right at the top of your jump). Jump early and he waits you out.',
    tip: 'Leave the floor as he lifts, be at the top as the ball leaves his hand. Jump button (Y / Space).' },
  { id: 'lanes', n: 'Jump the Lane', cat: 'D', bots: 2, reps: 10, shots: 10, medals: [7, 14, 21], pay: [35, 6], unit: 'pts',
    d: 'Two passers swing it wing to wing ten times. Jump the lane as the pass leaves his hands: a pick is 2, a PERFECT READ 3. Gold takes seven reads.',
    tip: 'Steal (X / E) the moment he lets it go. Too late and you are reaching at air.' },
  { id: 'postwork', n: 'Post Work', cat: 'F', bots: 1, time: 45, medals: [6, 10, 14], pay: [30, 6], unit: 'pts',
    d: 'Start on the block with a man on your back. A bucket out of the post (back down, hook, drop step) is 2, any other bucket 1.',
    tip: 'LT / Q to post up, back him down, then the skill stick: toward the rim hooks, to the side drop-steps.' },
  { id: 'talkdrill', n: 'Score & Talk', cat: 'P', time: 45, medals: [7, 12, 18], pay: [25, 5], unit: 'pts',
    d: 'Layup lines. A make is 1; say something (TALK) inside the window right after it for 2 more. Talking with nothing to say costs 1.',
    tip: 'TALK is T, d-pad ↓, or the TALK button. Right after the ball drops, not before.' },
];
for (const d of DRILL_NEW) { DRILL_DEFS.push(d); DRILL[d.id] = d; }
const dBot = (D, i) => MT.P.filter(q => q.team !== MT.me.team)[i];
const dGo = (p, x, z, dt, sp) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.05) { p.vx = p.vz = 0; return; } const v = Math.min(sp || 3, d / dt); p.vx = dx / d * v; p.vz = dz / d * v; };
// a scripted shooter: holds, rises, lets go at his release point
function dShoot(p) { if (p.st === 'shoot' && !p.shot.released && p.t >= (p.shot.aiRel || p.shot.rel)) releaseShot(p); }
Object.assign(DRILL_RUN, {
  blockparty: {
    begin(D) { const s = dBot(D, 0); s.A.mid = 70; s.A.block = 40; s.script = (p, dt) => { p.vx = p.vz = 0; dShoot(p); }; D.data.blk0 = MT.me.stats.blk; },
    rep(D) { const s = dBot(D, 0), sp = SPOTMID[[1, 3, 5, 2, 4][D.rep % 5]]; MT.off = s.team; MT.needClear = false; const me = MT.me, l = Math.hypot(sp[0], sp[1]); dPlace(sp[0] - sp[0] / l * 1.0, sp[1] - sp[1] / l * 1.0, false);
      s.x = sp[0]; s.z = sp[1]; s.st = 'free'; s.y = 0; s.face = Math.atan2(-s.x, -s.z); MT.B.pos.set(s.x, 1, s.z); give(s); s.live = 'hold'; me.face = Math.atan2(s.x - me.x, s.z - me.z);
      D.data.at = MT.time + 0.9 + Math.random() * 0.9; D.data.up = false; D.data.fakeSaid = false; D.data.res = null; D.data.resAt = 0; },
    step(D) { const s = dBot(D, 0), me = MT.me, B = MT.B, d = D.data;
      if (!d.up && MT.time >= d.at) { if (me.st === 'jump' && me.t > 0.25 && !d.fakeSaid) { d.fakeSaid = true; d.at = MT.time + 0.55; floatTxt(s, 'WAITED YOU OUT', '#ff8a3c'); } else { d.up = true; startShot(s, 'ai', false, { jumper: true }); } }
      if (d.res === null && d.up) { if (me.stats.blk > d.blk0) { d.blk0 = me.stats.blk; const rej = /REJECTED|CHASE/.test(($('call') || {}).textContent || ''); const v = rej ? 3 : 2; D.score += v; floatTxt(me, '+' + v + (rej ? ' REJECTED' : ''), '#3dffa0'); d.res = 'blk'; d.resAt = MT.time; }
        else if (B.state === 'shot' && B.t > 0.35) { d.res = 'up'; d.resAt = MT.time; floatTxt(me, 'GOT IT OFF', '#ff8a3c'); } }
      if (d.res !== null && MT.time - d.resAt > 1.1) { D.shots++; D.rep++; if (D.shots >= D.def.reps) return drillFinish(); this.rep(D); } },
    done(D) { return D.shots >= D.def.reps; }, manual: true,
  },
  lanes: {
    begin(D) { for (let i = 0; i < 2; i++) { const b = dBot(D, i); b.A.pass = 62; b.script = (p) => { p.vx = p.vz = 0; }; } D.data.stl0 = MT.me.stats.stl; D.data.rd0 = MT.me.stats.read || 0; MT.off = dBot(D, 0).team; },
    rep(D) { const a = dBot(D, D.rep % 2), b = dBot(D, 1 - D.rep % 2); MT.off = a.team; MT.needClear = false; a.x = -5.2 * (D.rep % 2 ? -1 : 1); a.z = 5.2; b.x = -a.x; b.z = 5.2; for (const q of [a, b]) { q.st = 'free'; q.y = 0; q.face = Math.atan2(-q.x, -q.z); }
      if (D.rep === 0) dPlace(0, 6.7, false); MT.B.pos.set(a.x, 1.1, a.z); give(a); a.live = 'hold'; D.data.at = MT.time + 1.0 + Math.random() * 0.8; D.data.thrown = false; D.data.res = null; D.data.resAt = 0; D.data.a = a; D.data.b = b; },
    step(D) { const me = MT.me, d = D.data, B = MT.B;
      if (!d.thrown && MT.time >= d.at && B.holder === d.a) { d.thrown = true; doPass(d.a, d.b); }
      if (d.res === null && d.thrown) { if (me.stats.stl > d.stl0) { d.stl0 = me.stats.stl; const rd = (me.stats.read || 0) > d.rd0; d.rd0 = me.stats.read || 0; const v = rd ? 3 : 2; D.score += v; floatTxt(me, '+' + v + (rd ? ' PERFECT READ' : ''), '#3dffa0'); d.res = 'stl'; d.resAt = MT.time; }
        else if (B.holder === d.b) { d.res = 'caught'; d.resAt = MT.time; } }
      if (d.res !== null && MT.time - d.resAt > 0.9) { D.shots++; D.rep++; if (D.shots >= D.def.reps) return drillFinish(); this.rep(D); } },
    done(D) { return D.shots >= D.def.reps; }, manual: true,
  },
  postwork: {
    begin(D) { const g = dBot(D, 0); g.A.str = 62; g.A.intd = 55; g.script = (p, dt) => { const me = MT.me, l = Math.hypot(me.x, me.z) || 1; if (p.st !== 'free') return; dGo(p, me.x - me.x / l * 0.85, me.z - me.z / l * 0.85, dt, 2.6); p.face = Math.atan2(me.x - p.x, me.z - p.z); p.bodyUp = dist(p, me) < 1.2; }; dRange(D); },
    rep(D) { const s = D.rep % 2 ? 1 : -1, g = dBot(D, 0); MT.off = MT.me.team; MT.needClear = false; dPlace(2.4 * s, 2.0, true); g.x = 1.7 * s; g.z = 1.4; g.st = 'free'; g.y = 0; },
    step(D) { dRangeStep(D); },
    make(D, e) { const post = MT.time - (MT.me.postAt || -9) < 2.5 || MT.me.post; const v = post ? 2 : 1; D.score += v; D.makes++; return post ? '+2 POST' : '+1'; },
  },
  talkdrill: {
    begin(D) { dCone(-4.2, 6.4); dCone(4.2, 6.4); dRange(D); D.data.win = -9; D.data.used = true; },
    step(D) { dRangeStep(D); const I = IN[0]; if (I.talkE) { I.talkE = false; const d = D.data, me = MT.me; if (!d.used && MT.time - d.win < 3.2) { d.used = true; D.score += 2; floatTxt(me, '+2 ' + pick(TALK_LINES.make), '#ffc531'); persBub(me, pick(TALK_LINES.make)); sfx('ui'); } else { D.score = Math.max(0, D.score - 1); floatTxt(me, '-1 NOTHING TO SAY', '#ff8a3c'); } } },
    rep(D) { const s = D.rep % 2 ? 1 : -1; dPlace(4.2 * s, 6.0, true); },
    make(D) { D.score += 1; D.makes++; D.data.win = MT.time; D.data.used = false; return '+1 · TALK!'; },
  },
});
// the drill's people: built here, scripted by the drill
function drillBots(def) { const out = []; for (let i = 0; i < (def.bots || 0); i++) { const b = aiBuild(66); b.name = ['TUNA', 'BIG RON', 'CHIP'][i] || b.name; out.push({ b, ctrl: -1, ai: 0.5 }); } return out; }

// ---------- 0.35: personality levels (Tape Deck) ----------
// Wear one in games and it grows: 10 XP a game it is on, +4 for each trash talk that lands. Level 2 at 60, level 3 at 180.
// Its edge goes ×1.5 at level 2 and ×2 at level 3; from level 2 your TALK uses its lines and lands a little more often.
const PERS_LV = [0, 60, 180], PERS_MULT = [1, 1, 1.5, 2];
function persLvl(id) { const x = ((S && S.persXP) || {})[id] || 0; return x >= PERS_LV[2] ? 3 : x >= PERS_LV[1] ? 2 : 1; }
function persMult(id) { return PERS_MULT[persLvl(id)]; }
function persGame(st) {
  if (!S || !S.build) return []; S.persXP = S.persXP || {}; const ups = [], add = 10 + 4 * ((st && st.talkUp) | 0);
  for (const id of persEq()) { if (!id) continue; const l0 = persLvl(id); S.persXP[id] = (S.persXP[id] || 0) + add; const l1 = persLvl(id); if (l1 > l0) ups.push(`${PER[id].n} → LEVEL ${l1}`); }
  return ups;
}
function persTalkBonus(p) { if (!p || !p.mine || typeof persEq !== 'function') return 0; return persEq().reduce((t, id) => t + (id ? (persLvl(id) - 1) * 0.02 : 0), 0); }
function persTalkLine(p, k) { if (!p || !p.mine) return null; const ids = persEq().filter(id => id && persLvl(id) >= 2); if (!ids.length) return null; const t = PER[pick(ids)], pool = (k === 'block' || k === 'steal' ? t.t.d : k === 'ankles' ? t.t.w : t.t.s) || t.t.s; return pool && pool.length ? pick(pool) : null; }
function persLvlTag(id) { const l = persLvl(id), x = ((S && S.persXP) || {})[id] || 0, nx = PERS_LV[l]; return `<div class="row" style="margin-top:4px"><span class="tag" style="color:${['', '#8d8d99', '#5aa9ff', '#f2c14e'][l]}">LEVEL ${l}${l > 1 ? ' · ×' + PERS_MULT[l] : ''}</span><div class="ab" style="flex:1;max-width:120px;margin-left:6px"><i style="width:${l >= 3 ? 100 : Math.min(100, x / nx * 100)}%;background:var(--heat)"></i></div><span class="mu" style="font-size:11px;margin-left:6px">${l >= 3 ? 'MAX' : x + '/' + nx + ' XP'}</span></div>`; }

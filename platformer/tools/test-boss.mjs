// node tools/test-boss.mjs [seconds] [shots]   A bot fights the Hermit through real inputs only. (Knox)
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'hermit', q: 'low' }), max = +process.argv[2] || 150, god = process.argv[3] === 'god';
await g.eval(god => { window.L = []; const t0 = G.time.t, say = (n, f) => G.events.on(n, e => L.push(`${(G.time.t - t0).toFixed(1)} ${n}${f ? ' ' + f(e) : ''}`));
  say('boss:start'); say('boss:phase', e => e.phase); say('boss:hit', e => e.by + ' ' + (e.hits || '') + (e.rode ? ' RODE' : '')); say('boss:step', e => e.step); say('boss:stagger'); say('boss:die'); say('boss:finale', e => e.step); say('boss:ride'); say('boss:charge'); say('boss:crash'); say('boss:swing', e => e.good + ' ' + e.n); say('boss:bell'); say('ending'); say('player:hurt', e => e.health + (e.fall ? ' fall' : '') + ' boss=' + G.combat.boss?.state); say('player:death'); say('state', e => e.state);
  if (god) G.events.on('player:hurt', () => { G.player.health = 4; });
  window.bot = (t) => { const B = G.combat.boss, P = G.player, o = { move: { x: 0, y: 0 }, jump: false, throw: false }; if (!B) return o; if (B.finale?.state === 'swing') { if (!window.inShot) { window.inShot = 1; } o.throw = Math.abs(B.finale.swing) < .15; return o; } if (G.game.state !== 'playing') return o;
    const to = (v, k = 1) => { const f = new G.THREE.Vector3(); G.camera.getWorldDirection(f); f.y = 0; f.normalize(); const r = new G.THREE.Vector3(-f.z, 0, f.x), d = v.clone().sub(P.pos).setY(0); if (d.length() > .01) d.normalize(); o.move.x = d.dot(r) * k; o.move.y = d.dot(f) * k; };
    const V = (x, y, z) => new G.THREE.Vector3(x, y, z), flat = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
    if (window.mode3 !== B.phase) { window.mode3 = B.phase; window.goalPost = null; }
    if (B.phase === 2) {
      if (B.crownLit && P.pos.y > 4) { to(B.crown.pos); if (P.aimTarget === B.crown && P.state !== 'zip') o.throw = Math.floor(t * 12) % 2 === 0; if (P.pos.y > 7.4 && P.grounded) o.jump = true; return o; }
      if (B.mid?.active && P.pos.y < 6) { const m = B.mid.pos; to(m, flat(P.pos, m) > 4 ? 1 : .2); if (P.aimTarget === B.mid) o.throw = Math.floor(t * 12) % 2 === 0; else if (flat(P.pos, m) < 9) o.jump = t % .9 < .3; return o; }   // the light on the fallen pillar (Esme)
      if (B.post && B.state === 'crash') { const p = B.post.pos, outw = p.clone().sub(B.base).setY(0).normalize(), foot = p.clone().addScaledVector(outw, 4.2); if (B.post.lean < .8) { if (flat(P.pos, foot) > 1) to(flat(P.pos, B.base) < flat(p, B.base) ? P.pos.clone().add(V(-outw.z, 0, outw.x).multiplyScalar(6)).add(outw) : foot); return o; }
        if (P.pos.y < 2.4 && !window.go2) { if (flat(P.pos, foot) > 1.2) { const side = P.pos.clone().sub(p).dot(V(-outw.z, 0, outw.x)); to(P.pos.clone().sub(p).dot(outw) < 2.5 && Math.abs(side) < 3.5 ? P.pos.clone().add(V(-outw.z, 0, outw.x).multiplyScalar(side < 0 ? -4 : 4)).add(outw.clone().multiplyScalar(3)) : foot); return o; } window.go2 = 1; }
        to(B.base); o.jump = P.pos.y < 2.4 ? (P.grounded || P.vel.y > 0) : false; if (P.pos.y < .5 && flat(P.pos, foot) > 4) window.go2 = 0; return o; }
      window.go2 = 0;
      if (B.state === 'charge') { const s = V(-B.dirC.z, 0, B.dirC.x), k = P.pos.clone().sub(B.base).dot(s); to(P.pos.clone().addScaledVector(s, k < 0 ? -5 : 5)); return o; }
      const up = B.posts.filter(p => p.up).sort((p, q) => flat(p.pos, P.pos) - flat(q.pos, P.pos))[0]; if (up) { const g = up.pos.clone().add(up.pos.clone().sub(B.base).setY(0).normalize().multiplyScalar(4.5)); if (flat(g, P.pos) > .8) to(g); } return o;
    }
    if (B.phase === 3) {
      const ride = B.claws.find(w => w.mode === 'ride'), stuck = B.claws.find(w => w.mode === 'stuck'), tell = B.claws.find(w => w.mode === 'tell' || w.mode === 'slam' || w.mode === 'raise'), post = B.posts.slice().sort((p, q) => flat(p.pos, P.pos) - flat(q.pos, P.pos));
      const hop = p => { const d = flat(p.pos, P.pos); if (d > 1) to(p.pos, d > 2 ? 1 : .5); o.jump = P.grounded && P.pos.y > 2 ? flat(P.pos, post[0].pos) > 1.2 && d > 3 : P.vel.y > 0 || (P.vel.y < -3 && d > 2.5 && Math.floor(t * 10) % 2 === 0); };
      for (const e of G.entities) if (e.shock) { const gap = flat(P.pos, e.object.position) - e.r; if (gap > 0 && gap < 2.2 && P.grounded && !ride) { o.jump = true; return o; } }
      if (B.crownLit && P.pos.y > 7) { to(B.crown.pos); if (P.aimTarget === B.crown && P.state !== 'zip') o.throw = Math.floor(t * 12) % 2 === 0; return o; }
      if (ride) return o; if (stuck && !(P.groundMover === stuck.mover)) { const d = flat(stuck.pos, P.pos); if (d > .5) to(stuck.pos, d > 1.5 ? 1 : .4); o.jump = P.grounded ? d < 10 : P.vel.y > 0 || (P.vel.y < -2 && d > 2 && Math.floor(t * 10) % 2 === 0); return o; } if (stuck) return o;
      if (tell && flat(tell.mark, P.pos) < 4) { window.goalPost ||= B.posts[(post[0].i + 1) % 8]; } else if (window.goalPost && flat(window.goalPost.pos, P.pos) < 1.4) window.goalPost = null;
      hop(window.goalPost || post[0]); return o;
    }
    const lit = B.claws.filter(w => w.jointT.active).map(w => w.jointT), stuck = B.claws.filter(w => w.mode === 'stuck');
    const goal = B.crownLit && P.pos.y > 4 ? B.crown : lit[0] && (P.pos.y > 1.5 || !stuck.length) ? lit[0] : stuck[0] ? stuck[0].target : null;
    if (goal) { to(goal.pos); const d = goal.pos.distanceTo(P.pos); if (P.grounded && goal !== stuck[0]?.target && d < 9) o.jump = true; if (d < 10.5 && P.aimTarget === goal && P.state !== 'zip') o.throw = Math.floor(t * 12) % 2 === 0; }
    else { const a = P.pos.clone().sub(B.base).setY(0), L = a.length(); const side = new G.THREE.Vector3(-a.z, 0, a.x).normalize(); to(P.pos.clone().addScaledVector(side, 2).addScaledVector(a.normalize(), 14 - L)); }
    // a competent player: leaves the marker, hops the shock ring, hops the sweep, sidesteps urchins
    const D = (p) => Math.hypot(P.pos.x - p.x, P.pos.z - p.z), away = p => { const a = P.pos.clone().sub(p).setY(0); if (a.lengthSq() < .05) a.set(1, 0, 0); const s = new G.THREE.Vector3(-(P.pos.z - B.base.z), 0, P.pos.x - B.base.x).normalize(); to(P.pos.clone().add(a.normalize().add(s).multiplyScalar(4))); };
    const th = B.claws.find(w => (w.mode === 'tell' || w.mode === 'slam') && !w.sweep); if (th && P.grounded && D(th.mark) < 5) { away(th.mark); o.throw = o.jump = false; }
    for (const e of G.entities) { if (e.shock) { const gap = D(e.object.position) - e.r; if (gap > 0 && gap < 2.4) o.jump = true; } if (e.shot && e.target.active && e.object.position.distanceTo(P.pos) < 7) { if (P.aimTarget === e.target) o.throw = Math.floor(t * 12) % 2 === 0; else away(e.object.position.clone().addScaledVector(P.facing, -1)); } }
    const sw = B.claws.find(w => w.mode === 'sweep'); if (sw && D(sw.pos) < 9) o.jump = true; if (B.claws.some(w => w.sweep && w.mode === 'tell' && w.t > .5) && D(B.base) < 12) o.move.y = o.move.y; return o; }; }, god);
if (process.env.FILM) await (await import('./juno-film.mjs')).start(g);
let done = 0; while (done < max) { await g.eval(() => { G.test.run(5, t => bot(G.time.t)); }); done += 5; const s = await g.eval(() => ({ st: G.game.state, b: G.combat.boss?.state, ph: G.combat.boss?.phase, crown: G.combat.boss?.crownLit })); if (s.st === 'ending' || s.st === 'clear') break; }
console.log((await g.eval(() => L)).join('\n')); console.log(JSON.stringify(await g.state()), 'errors', JSON.stringify(await g.eval(() => G.errors.slice(0, 4)))); await g.shot('Knox-bossfight'); if (process.env.FILM) await (await import('./juno-film.mjs')).end(g); await g.close();

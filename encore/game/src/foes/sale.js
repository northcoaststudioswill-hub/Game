// CLOSING DOWN SALE. (Knox)  Three minutes, one floor, one number. Contract: bus #88.
import * as THREE from 'three';
const LEN = 180, CHAIN = 2.2, STEP = 20, MAX = 5, RESTOCK = 40, WAVE = 25;
const CREW = [['shield', 'spear'], ['gnome', 'gnome', 'shield'], ['dancer', 'shield'], ['tiger', 'spear'], ['teapot', 'shield', 'spear'], ['tiger', 'dancer', 'shield']];
export function installSale(G, F) {
  let t = 0, chainT = 0, restockT = 0, waveT = 0, wave = 0, pieces = 0, last = false, foes = [];
  const S = G.sale = { active: false, floor: 0, left: 0, bill: 0, chain: 0, mult: 1, best: 0, start, quit, step };
  const setMult = m => { if (m !== S.mult) { S.mult = m; G.events.emit('sale:mult', { mult: m }); } }, drop = () => { S.chain = 0; setMult(1); };
  async function start(floor = 0) {
    S.active = true; S.floor = floor; await G.game.load('store', { floor, phase: 'up' }); for (const e of F.encounters) e.skip();
    S.left = LEN; S.bill = S.chain = pieces = wave = 0; S.mult = 1; S.best = G.save.data.best.sale?.[floor] || 0; t = 0; chainT = 0; restockT = RESTOCK; waveT = 8; last = false; foes = []; S.active = true; G.events.emit('sale:start', { floor }); return S;
  }
  function quit() { S.active = false; foes = []; return G.game.load('store', { keepState: true }).then(() => G.game.setState('title')); }
  G.events.on('smash', e => { if (!S.active || G.game.state !== 'playing') return; pieces++; S.chain++; chainT = CHAIN; setMult(Math.min(MAX, 1 + Math.floor(S.chain / STEP))); const staff = e.type.startsWith('guard') || ['tiger', 'dancer', 'pot_walker', 'gnome'].includes(e.type) && e.weight === 11; S.bill += e.value * S.mult * (staff ? 10 : 1); });
  G.events.on('player:hurt', () => { if (S.active) { G.player.health = G.player.maxHealth; drop(); } });
  G.events.on('level:unload', () => { foes = []; });
  function step(dt) {
    if (!S.active || G.game.state !== 'playing') return; const P = G.player, y = G.game.level.floors[S.floor].y; S.left -= dt; t += dt;
    if (S.chain && (chainT -= dt) <= 0) drop(); if (P.pos.y < y - 3) { const s = G.game.level.floors[S.floor].spawn; P.teleport(s.pos, s.yaw); G.cam?.snap?.(); drop(); }
    if ((restockT -= dt) <= 0) { restockT = RESTOCK; const n = G.stock.restock(S.floor); if (n) G.events.emit('sale:restock', { n }); }
    if ((waveT -= dt) <= 0 && F.list.size < 60) { waveT = WAVE; const alive = [...F.list].filter(f => !f.dead).length; if (alive < 5) { crew(y); G.events.emit('sale:wave', { n: ++wave }); } }
    if (!last && S.left <= 30) { last = true; G.events.emit('sale:last', {}); }
    if (S.left <= 0) { S.left = 0; S.active = false; for (const e of foes) G.removeEntity(e); foes = []; const best = G.save.data.best.sale ??= {}, record = S.bill > (best[S.floor] || 0); if (record) best[S.floor] = S.bill; G.save.write(); G.game.setState('cutscene'); G.events.emit('sale:over', { floor: S.floor, bill: S.bill, best: best[S.floor], record, pieces }); }
  }
  // staff walk in where there is room, 9 to 16 m from the bull, never on top of him
  function crew(y) {
    for (const e of foes.filter(e => e.ctl.dead)) G.removeEntity(e); foes = foes.filter(e => !e.ctl.dead); const P = G.player.pos, list = CREW[wave % CREW.length], a0 = Math.random() * 6.283; let k = 0;
    for (let i = 0; i < 40 && k < list.length; i++) { const a = a0 + i * 2.399, r = 9 + (i % 8), x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; if (Math.abs(x) > 34 || Math.abs(z) > 25) continue; const g = G.physics.groundAt(x, y + 2, z, 3); if (!g || Math.abs(g.point.y - y) > .5) continue; if (G.stock.near(new THREE.Vector3(x, y, z), .9).some(i => i.D.w >= 11)) continue; const e = G.spawn({ type: list[k], pos: [x, g.point.y, z], yaw: Math.atan2(P.x - x, P.z - z), awake: true, order: k }); if (e) { foes.push(e); k++; G.fx.burst?.('dust', e.ctl.pos.clone(), { n: 8 }); } }
  }
}

// Does everyone fit what they're using? Sits, rides and plays with everything in the world and in the shops, then measures:
//   seat: gap between the underside of the thighs/hips and whatever is under them (negative = sunk in, large = floating)
//   sole: height of the lower shoe above the ground (negative = shoe in the ground)
//   hands: distance from each hand to the nearest grip, for the swing and the vehicles
// node --import ./reg.mjs fitaudit.mjs [name filter]
import { start } from './common.mjs';
const THREE = await import('three');
const S = await start({}), g = S.g, out = S.out, p = S.P(0), q = S.P(1); g.state.hour = 11; g.state.funds = 5000; S.step(10);
const want = process.argv[2] || '', v = new THREE.Vector3(), ray = new THREE.Raycaster(), pos = (it) => (typeof it.pos === 'function' ? it.pos() : it.pos);
const J = (a, n) => a.ch.J[n] || null; const at = (o) => o.getWorldPosition(new THREE.Vector3());
const alive = new Set(); const mark = () => { alive.clear(); for (const o of [...g.npcs.list, ...g.players.filter(Boolean)]) o.ch.root.traverse((m) => alive.add(m)); };
let list = []; const gather = () => { list = []; (function walk(o) { if (o.visible === false) return; if (o.isMesh && !alive.has(o) && o.geometry && o.geometry.attributes.position && !/terrain|water|ground|grass|flower/i.test(o.name + (o.parent && o.parent.name)) && !(o.isInstancedMesh && o.count > 40) && !/Shader|Basic/.test([].concat(o.material)[0].type)) list.push(o); for (const c of o.children) walk(c); })(g.scene); };
const under = (x, y, z, loc) => { ray.set(v.set(x, y, z), new THREE.Vector3(0, -1, 0)); ray.near = 0; ray.far = 1.6; const h = ray.intersectObjects(list, false)[0]; return Math.max(h ? h.point.y : -99, loc === 'world' ? g.world.height(x, z) : g.interiors.baseGround(loc)); };
const solids = (a) => { const b = new THREE.Box3(), o = { min: 9e9 }; a.ch.root.updateWorldMatrix(true, true); for (const n of ['anL', 'anR']) { const j = J(a, n); if (!j) continue; j.traverse((m) => { if (m.isMesh) { b.setFromObject(m, true); o.min = Math.min(o.min, b.min.y); } }); } return o.min; };
const reset = () => { for (const a of [p, q]) { if (a.dialog) g.dialogue.close(a); if (a.mode === 'vehicle') g.vehicles.exit(a); if (a.court) a.court.end('left'); a.emote = null; a.benchAt = null; a.carry = null; a.anim.action = null; if (a.loc !== 'world') g.interiors.exit(a); } S.step(8); };
const rows = [];
const measure = (name, a = p) => {
  if (want && !name.includes(want)) return; mark(); gather(); g.scene.updateMatrixWorld(true); const hl = at(J(a, 'hipL')), hr = at(J(a, 'hipR')), kl = at(J(a, 'knL')), kr = at(J(a, 'knR'));
  const t = 0.35, mx = (hl.x + hr.x) / 2 * (1 - t) + (kl.x + kr.x) / 2 * t, mz = (hl.z + hr.z) / 2 * (1 - t) + (kl.z + kr.z) / 2 * t, hy = Math.min(hl.y, hr.y) * (1 - t) + Math.min(kl.y, kr.y) * t;
  const top = Math.max(...[[hl, kl], [hr, kr]].map(([h, k]) => under(h.x * (1 - t) + k.x * t, hy + 0.45, h.z * (1 - t) + k.z * t, a.loc)));
  const fl = at(J(a, 'anL')), fr = at(J(a, 'anR')), gr = Math.max(...[fl, fr].map((f) => under(f.x, f.y + 0.3, f.z, a.loc)));
  rows.push([name, a.emote || a.mode, (hy - (a.ch.dims.limbR * 1.25) - top).toFixed(2), (solids(a) - gr).toFixed(2)]); };
out('joints: ' + Object.keys(p.ch.joints || p.ch).join(' ')); out('dims ' + JSON.stringify(p.ch.dims));
const use = (it, a = p, dx = 1) => { const w = pos(it); if (it.loc !== 'world') { g.interiors.enter(a, it.loc); a.pos.x = w.x; a.pos.z = w.z; } else a.teleport(w.x + dx, g.world.height(w.x + dx, w.z) + 0.05, w.z, 'world'); it.act(a); S.step(50); };
const kinds = {}; for (const it of [...g.interactions.items.values()]) { let l; try { l = it.label(p); } catch { continue; } const w = pos(it); if (!l || !w) continue;
  if (!/^(bench|swing\d$|slide|roundabout|iseat_|toy_|picnic$|deck|tg_|ducks|busk$|castle)/.test(it.id)) continue; const k = it.id.replace(/\d+$/, '').replace(/_\d+$/, ''); kinds[k + l.slice(0, 18)] = (kinds[k + l.slice(0, 18)] || 0) + 1; if (kinds[k + l.slice(0, 18)] > 2) continue;
  if (want && !it.id.includes(want)) continue; reset(); g.interactions.items.get(it.id) && use(it); measure(`${it.id} "${l.replace(/<[^>]+>/g, '').slice(0, 24)}"`); }
for (const c of ['tennis', 'pickle']) { if (want && !c.includes(want)) continue; reset(); g.park.courts[c].start(p, q); S.step(40); measure('court ' + c); }
for (const vh of g.vehicles.list.filter((x) => !x.traffic).slice(0, 6)) { reset(); vh.owned = true; g.vehicles.enter(vh, p); g.vehicles.enter(vh, q); S.step(40); measure(vh.type + ' driver'); measure(vh.type + ' passenger', q); }
reset(); p.teleport(20, g.world.height(20, 60), 60, 'world'); S.step(30); measure('standing on grass'); p.teleport(6, 4.3, 17, 'world'); S.step(30); measure('standing on plaza'); p.teleport(30, 1.3, 128, 'world'); S.step(30); measure('standing on pier');
out('name | state | seat gap | sole above ground'); for (const r of rows) out(r.join(' | ')); out('errors ' + (S.errors.length + g.playtest.errors.length) + ' ' + JSON.stringify(S.errors.slice(0, 1))); process.exit(0);

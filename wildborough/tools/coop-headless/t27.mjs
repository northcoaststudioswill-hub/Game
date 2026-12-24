// Round 27: co-op activity checks (knock-out help, who gets pulled along, the moving job, mini-golf for two).
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out, P1 = S.P(0), P2 = S.P(1);
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
g.state.hour = 10; g.state.funds = 2000; S.step(5);
const gap = () => Math.hypot(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z);
// 1-3 knocked out: the partner can help you up
S.place(0, 40, -80, 0); S.place(1, 44, -80, -Math.PI / 2); S.step(30); P1.hurt(99); S.step(10);
ck(P1.mode === 'ko', 'a big bump knocks June out');
S.walk({ 1: { x: P1.pos.x + 1.0, z: P1.pos.z } }, { maxS: 4, stop: 0.5 }); P2.yaw = Math.atan2(P1.pos.x - P2.pos.x, P1.pos.z - P2.pos.z); S.step(2);
ck(/Help June up/.test(S.label(1)), 'Otis is offered "Help June up" (' + S.label(1) + ')');
const m0 = S.frames; S.press(1, 'x'); S.step(90); ck(P1.mode === 'foot' && P1.rec.health === P1.rec.maxHealth && S.dump(m0).includes('Otis helps you'), 'June is back up, full hearts, and told Otis helped');
// 4 the balloon does not scoop up a partner who is mid-shop
const bl = g.interactions.items.get('balloon'), bp = typeof bl.pos === 'function' ? bl.pos() : bl.pos;
S.place(0, bp.x + 1.4, bp.z, -Math.PI / 2); S.place(1, bp.x + 2.6, bp.z + 1, 0); S.step(5);
P2.dialog = { kind: 'shop', title: 'Test', options: [{ label: 'x', fn: () => {} }], sel: 0 }; S.press(0, 'x'); S.step(30);
ck(P1.emote === 'balloon' && P2.emote !== 'balloon', 'a balloon ride leaves behind a partner who is busy in a shop');
P2.dialog = null; g.park.balloon.land(); S.step(30);
// 5 ...but takes a free partner along
S.place(0, bp.x + 1.4, bp.z, -Math.PI / 2); S.place(1, bp.x + 2.6, bp.z + 1, 0); S.step(5); S.press(0, 'x'); S.step(30);
ck(P1.emote === 'balloon' && P2.emote === 'balloon', 'a free partner nearby rides along'); g.park.balloon.land(); S.step(30);
// 6 waypost: a partner in their menu stays put
const ids = Object.keys(g.wayposts.posts); for (const id of ids) g.state.wayposts[id] = true; g.wayposts.load();
const w = g.interactions.items.get('wp_' + ids[0]).pos; S.place(0, w.x + 1.6, w.z, -Math.PI / 2); S.place(1, w.x + 3, w.z + 1, 0); S.step(5);
S.press(1, 'menu'); S.step(20); S.press(0, 'x'); S.step(20); S.press(0, 'down'); S.step(5); S.press(0, 'x'); S.step(40);
ck(gap() > 30 && P2.menuOpen, 'waypost travel leaves a partner who is in their menu');
S.press(1, 'b'); S.step(20); S.press(1, 'b'); S.step(20);
// 7 court: no "play against" option while the partner is in their menu
const cs = g.interactions.items.get('court_tennis').pos; S.place(0, cs.x + 1, cs.z + 0.5, 0); S.place(1, cs.x + 3, cs.z + 1, 0); S.step(5);
P2.menuOpen = true; const ct = g.park.courts.tennis; ct.menu(P1); const busy = (P1.dialog.options || []).some((o) => /Play against/.test(o.label));
P1.dialog = null; P2.menuOpen = false; ct.menu(P1); const free = (P1.dialog.options || []).some((o) => /Play against/.test(o.label)); P1.dialog = null;
ck(!busy && free, 'tennis offers "Play against Otis" only when Otis is free');
// 8-9 moving day for two
// (this pair walks in a dead straight line, so pick a delivery with no building in the way)
const across = (J) => Object.values(g.world.buildings).some((b) => { const dx = J.tx - J.x, dz = J.tz - J.z, L = Math.hypot(dx, dz) || 1, r = Math.max(b.def.cfg.w, b.def.cfg.d) / 2 + 2; for (let s = 0; s <= L; s += 1) if (Math.hypot(J.x + dx * s / L - b.def.x, J.z + dz * s / L - b.def.z) < r && s > 7 && s < L - 7) return true; return false; });
for (let i = 0; i < 200 && (!g.state.moving || g.state.moving.none || across(g.state.moving)); i++) { g.state.moving = null; g.moving.roll(); }
const J = g.state.moving; S.place(0, J.x + 1.2, J.z); S.place(1, J.x - 1.2, J.z); P1.yaw = -Math.PI / 2; P2.yaw = Math.PI / 2; S.step(5);
S.press(0, 'x'); S.step(20); S.press(1, 'x'); S.step(20); ck(g.moving.held.length === 2, 'both lift an end');
S.walk({ 0: { x: J.tx + 0.9, z: J.tz }, 1: { x: J.tx - 0.9, z: J.tz } }, { maxS: 90, stop: 1.6 }); S.step(60);
ck(g.state.moving.done, 'carried together all the way and delivered (' + J.npc + '→' + J.to + ' held ' + g.moving.held.length + ' left ' + Math.hypot(P1.pos.x - J.tx, P1.pos.z - J.tz).toFixed(1) + ' gap ' + gap().toFixed(1) + ' at ' + P1.pos.x.toFixed(0) + ',' + P1.pos.z.toFixed(0) + ')');
// 10 golf label is safe to ask with no round
let threw = false; try { g.interactions.items.get('golf_putt1').label(P2); } catch (e) { threw = true; } ck(!threw, 'mini-golf putt prompt is safe to ask when no round is on');
ck(g.playtest.errors.length === 0 && S.errors.length === 0, 'no errors (' + JSON.stringify(g.playtest.errors.concat(S.errors).slice(0, 2)) + ')');
out(`${pass} pass ${fail} fail`);

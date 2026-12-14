import { start } from './common.mjs';
const S = await start({ W: 1280, H: 720 }); const g = S.g, out = S.out;
let mark = S.frames; const flush = () => { const d = S.dump(mark); if (d) out(d); mark = S.frames; };
const section = (n) => { flush(); out('\n=== ' + n); };
g.state.hour = 10; S.step(5);
const awake = () => g.npcs.list.filter((n) => n.loc === 'world' && n.visible && n.activity !== 'sleep' && !n.away && !n.talkingTo).map((n) => [n, Math.hypot(n.pos.x - S.P(0).pos.x, n.pos.z - S.P(0).pos.z)]).sort((a, b) => a[1] - b[1]);
const [n, d0] = awake()[0];
section(`talk: ${n.def.name} (${d0.toFixed(0)} m, ${n.activity}) — set both players 6 m away, walk up together`);
S.place(0, n.pos.x - 5, n.pos.z - 3); S.place(1, n.pos.x - 5.5, n.pos.z - 1.8); S.step(10);
for (let i = 0; i < 600; i++) { S.steer(0, n.pos.x - 1.1, n.pos.z - 0.5, { stop: 1.2 }); S.steer(1, n.pos.x - 0.4, n.pos.z - 1.3, { stop: 1.2 }); S.step(1); if (Math.hypot(S.P(0).pos.x - n.pos.x, S.P(0).pos.z - n.pos.z) < 1.8 && Math.hypot(S.P(1).pos.x - n.pos.x, S.P(1).pos.z - n.pos.z) < 2.2) break; }
for (const s of [0, 1]) S.stick(s, 0, 0); S.step(30);
out(S.st(0)); out(S.st(1)); out('labels ' + S.label(0) + ' / ' + S.label(1));
section('P1 talks, P2 presses X too');
S.press(0, 'x'); S.step(30); S.press(1, 'x'); S.step(90);
out(S.st(0)); out(S.st(1));
section('P1 picks first option');
S.press(0, 'a'); S.step(150); out(S.st(0));
S.press(0, 'a'); S.step(90); out(S.st(0));
section('P1 backs out');
for (let i = 0; i < 5 && S.P(0).dialog; i++) { S.press(0, 'b'); S.step(30); }
S.step(120); out(S.st(0)); out(S.st(1)); out('npc talkingTo ' + (n.talkingTo ? S.who(n.talkingTo) : '-') + ' waitT ' + (n.waitT || 0).toFixed(1) + ' dist ' + Math.hypot(S.P(1).pos.x - n.pos.x, S.P(1).pos.z - n.pos.z).toFixed(1));
section('P2 talks');
S.press(1, 'x'); S.step(90); out(S.st(1));
for (let i = 0; i < 5 && S.P(1).dialog; i++) { S.press(1, 'b'); S.step(30); }
S.step(60);
section('P2 runs off, then back');
const fx = S.P(0).pos.x, fz = S.P(0).pos.z;
g.renderer.measure = true; const modes = new Map();
S.onFrame = () => { const k = g.views.views.length + (g.views.views[0] && g.views.views[0].players ? 's' : 'p'); modes.set(k, (modes.get(k) || 0) + 1); };
S.walk({ 1: { x: fx + 45, z: fz + 25 } }, { run: true, maxS: 30 });
out('dist ' + Math.hypot(S.P(1).pos.x - S.P(0).pos.x, S.P(1).pos.z - S.P(0).pos.z).toFixed(1) + ' views ' + S.views() + ' stuck ' + (S.stuck || 0));
g.renderer.stats = []; S.step(30); out('split draw per view: ' + JSON.stringify(g.renderer.stats.slice(-2)));
S.walk({ 1: { x: fx + 1.5, z: fz + 1 } }, { run: true, maxS: 30 });
out('back: views ' + S.views()); g.renderer.stats = []; S.step(30); out('shared draw: ' + JSON.stringify(g.renderer.stats.slice(-1)));
out('view mode frames: ' + JSON.stringify([...modes]));
S.onFrame = null; g.renderer.measure = false;
flush(); out('\nerrors: ' + JSON.stringify(S.errors.slice(0, 6), null, 1));

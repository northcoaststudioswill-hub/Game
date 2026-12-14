import { start } from './common.mjs';
const W = +(process.env.W || 844), H = +(process.env.H || 390);
const S = await start({ W, H, mobile: true }); const g = S.g, out = S.out;
out(`phone ${W}x${H}: players ${g.players.filter(Boolean).map((p) => p.source)} touch=${!!g.touch} pr=${g.renderer.getPixelRatio()} quality level ${g.quality.level}`);
g.state.hour = 10; S.step(5);
const fx = S.P(0).pos.x, fz = S.P(0).pos.z;
g.renderer.measure = true; g.renderer.stats = []; S.step(20); out('together: views ' + S.views() + ' draw ' + JSON.stringify(g.renderer.stats.slice(-1)));
out('fov ' + g.views.views.map((v) => v.cam.fov.toFixed(0)).join(','));
S.walk({ 1: { x: fx + 40, z: fz + 30 } }, { run: true, maxS: 25 });
g.renderer.stats = []; S.step(20); out('apart: views ' + S.views() + ' draw ' + JSON.stringify(g.renderer.stats.slice(-2)) + ' fov ' + g.views.views.map((v) => v.cam.fov.toFixed(0)).join(','));
// HUD layout per view
for (const h of g.huds) out('hud ' + h.p.slot + ' style ' + JSON.stringify(Object.fromEntries(Object.entries(h.el.style).filter(([k, v]) => typeof v === 'string' && v))));
// enter house apart
const door = S.near(0, 'door_home'); S.place(0, door.x, door.z - 1.2, 0); S.step(5); out('P1 label ' + S.label(0)); S.press(0, 'x'); S.step(60);
g.renderer.stats = []; S.step(20); out('P1 inside, P2 out: views ' + S.views() + ' draw ' + JSON.stringify(g.renderer.stats.slice(-2)));
g.renderer.measure = false; out('quality after: level ' + g.quality.level + ' pr ' + g.renderer.getPixelRatio() + ' fps ' + g.quality.fps);
out(S.dump()); out('errors ' + JSON.stringify(S.errors.slice(0, 4)));

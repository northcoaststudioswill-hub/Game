// Contact strips of motion at 1/15 s from the real game camera, cropped round Tolly. node tools/strip.mjs <out> [name,name] [level] [q]
import { openGame } from './lib.mjs';
const [out = 'Pip-strip', names = '', level = 'gym', q = 'medium'] = process.argv.slice(2); const N = 12, CW = 240, CH = 220;
// input(i) -> controls for frame i (60 fps); world directions so the camera does not matter
const f = { x: 0, z: -1 }, SEQ = {
  run: { pre: 50, in: () => ({ world: f }) }, turn: { pre: 50, in: i => ({ world: i < 14 ? f : { x: 0, z: 1 } }) }, jump: { pre: 40, in: i => ({ world: f, jump: i > 2 && i < 26 }) },
  flutter: { pre: 40, in: i => ({ world: f, jump: (i > 0 && i < 12) || (i > 20 && i < 34) }) }, land: { pre: 20, in: i => ({ world: i < 26 ? f : { x: 0, z: 0 }, jump: i < 12 }) }, slam: { pre: 20, in: i => ({ world: f, jump: i < 14, slam: i > 18 && i < 22 }) },
  longjump: { pre: 50, in: i => ({ world: f, slam: i > 1 && i < 12, jump: i > 6 && i < 14 }) }, throwmiss: { pre: 40, in: i => ({ world: f, throw: i > 4 && i < 8 }) }, chain: { pre: 0, target: 1, in: (i) => ({ throw: i % 16 === 4 || i % 16 === 5 }) }, idle: { pre: 200, in: () => ({}) },
};
const g = await openGame({ level, q, w: 960, h: 540 }); if (!await g.eval(() => !!G.booted)) { console.log('NOT BOOTED', g.logs); process.exit(1); } await g.page.addStyleTag({ content: '#ui{display:none!important}' });
const rows = []; for (const n of (names || 'run,turn,jump,flutter,slam,chain').split(',')) {
  const s = SEQ[n], row = []; await g.eval(async s => { G.game.setState('playing'); const l = G.game.level.spawn; G.player.teleport(l.pos.clone ? l.pos : new G.THREE.Vector3(...l.pos), l.yaw); G.player.revive(); G.cam.snap?.(); G.test.run(.3);
    if (s.target) { G.player.hurt = () => { }; G.test.run(4, () => { const t = [...G.targets.list].filter(t => t.active).sort((a, b) => a.pos.distanceTo(G.player.pos) - b.pos.distanceTo(G.player.pos))[0]; if (!t) return {}; const d = t.pos.clone().sub(G.player.pos); d.y = 0; if (d.length() < 9) return {}; d.normalize(); return { world: { x: d.x, z: d.z } }; }); } }, { target: s.target });
  await g.eval(([src, pre]) => { window.f = { x: 0, z: -1 }; window.fn = (0, eval)(src); if (pre) G.test.run(pre / 60, window.fn(0)); window.fi = 0; }, [`(${s.in.toString()})`, s.pre]);
  for (let k = 0; k < N; k++) {
    const p = await g.eval(tgt => { for (let j = 0; j < 4; j++) { const o = window.fn(window.fi++); if (tgt) { const c = G.player.pos, t = [...G.targets.list].filter(t => t.active && t.pos.distanceTo(c) > 2.5).sort((a, b) => a.pos.distanceTo(c) - b.pos.distanceTo(c))[0]; if (t) { const d = t.pos.clone().sub(c); d.y = 0; d.normalize(); o.world = { x: d.x, z: d.z }; } } G.test.run(1 / 60, o); } G.test.draw(); const v = G.player.pos.clone(); v.y += .8; v.project(G.camera); return [(v.x * .5 + .5) * 960, (.5 - v.y * .5) * 540, G.player.state, G.player.chain]; }, !!s.target);
    const x = Math.max(0, Math.min(960 - CW, p[0] - CW / 2)), y = Math.max(0, Math.min(540 - CH, p[1] - CH / 2)); row.push([(await g.page.screenshot({ type: 'jpeg', quality: 90, clip: { x, y, width: CW, height: CH } })).toString('base64'), p[2] + (p[3] ? ' x' + p[3] : '')]);
  } rows.push([n, row]);
}
console.log('errors', JSON.stringify(await g.eval(() => G.errors.slice(0, 5))));
const S = 160, H = Math.round(S * CH / CW); await g.page.goto('about:blank'); await g.page.setViewportSize({ width: S * N, height: (H + 0) * rows.length });
await g.page.setContent(`<body style="margin:0">${rows.map(([n, r]) => `<div style="display:flex;height:${H}px">${r.map(([x, st], i) => `<div style="position:relative"><img src="data:image/jpeg;base64,${x}" width="${S}" height="${H}"><b style="position:absolute;left:3px;top:2px;color:#fff;font:11px sans-serif;text-shadow:0 0 3px #000">${i ? '' : n + ': '}${st}</b></div>`).join('')}</div>`).join('')}`);
const file = new URL(`../team/shots/${out}.png`, import.meta.url).pathname; await g.page.screenshot({ path: file }); console.log(file); await g.close();

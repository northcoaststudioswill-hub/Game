// Juno: filmstrip of real play. node tools/juno-clip.mjs <name> <level> <q> "<sec>:<json input>;..." [every s]
import { openGame } from './lib.mjs';
const [name, level, q, plan, every = '0.4', at] = process.argv.slice(2);
const g = await openGame({ level, q, w: 640, h: 360 }); if (!(await g.eval(() => !!G.booted))) console.log(await g.eval(() => G.errors));
if (at) await g.eval(s => { const [x, y, z, w] = s.split(',').map(Number); G.player.teleport(new G.THREE.Vector3(x, y, z), w || 0); G.cam.snap(); G.test.run(.3, {}); }, at);
const fs = await import('fs'), path = await import('path'), shots = []; let t = 0, next = 0;
for (const p of plan.split(';')) { const i = p.indexOf(':'), sec = +p.slice(0, i), inp = JSON.parse(p.slice(i + 1) || '{}'); let left = sec;
  while (left > 1e-6) { const d = Math.min(left, Math.max(1 / 60, next - t)); await g.run(d, inp); t += d; left -= d; if (t >= next - 1e-6) { next += +every; const f = `${name}-${shots.length}`; await g.shot(f); shots.push({ f, s: await g.state() }); } } }
const imgs = shots.map(({ f }) => 'data:image/png;base64,' + fs.readFileSync(path.join('team/shots', f + '.png')).toString('base64'));
await g.page.setViewportSize({ width: 1280, height: Math.ceil(imgs.length / 3) * 240 }); await g.page.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(3,1fr);gap:2px">${imgs.map((s, i) => `<div style="position:relative"><img src="${s}" style="width:100%"><b style="position:absolute;left:4px;top:2px;color:#fff;font:14px monospace;text-shadow:0 0 3px #000">${i} ${shots[i].s.st}</b></div>`).join('')}`);
await g.page.waitForTimeout(300); await g.page.screenshot({ path: `team/shots/${name}.png` }); for (const { f } of shots) fs.unlinkSync(`team/shots/${f}.png`); shots.forEach(({ s }, i) => console.log(i, s.st, s.p.join(' '), 'v', s.v.join(' '), 'hp', s.hp)); await g.close();

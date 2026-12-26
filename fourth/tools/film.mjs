// Camera audit + contact sheet (Juno). In any bot: import {start,end} from './film.mjs'; await start(g) before, await end(g) after. env FILM=<name> EVERY=<s> WORST=1 BAD=1
import fs from 'fs';
export async function start(g) {
  if (process.env.BAD) await g.eval(() => { window.FILMBAD = true; });   // BAD=1: only pictures of covered frames
  await g.eval(every => {
    const F = window.FILM = { n: 0, hidden: 0, close: 0, cover: 0, bad: 0, spin: 0, imgs: [], worst: [], off: 0 }, cam = G.cam, f0 = cam.frame, V = G.THREE.Vector3, d = new V(), o = new V(); let yaw = null, t = 0, next = 0; const cv = document.createElement('canvas'); cv.width = 426; cv.height = 240; const cx = cv.getContext('2d');
    cam.frame = function (dt, real) {
      f0.call(cam, dt, real); if (G.game.state !== 'playing' || real <= 0) return; F.n++; t += real; const c = G.camera.position;
      for (const q of G.duo.both) { o.copy(q.pos); o.y += q.tall * .6; d.copy(o).sub(c); const l = d.length(), h = G.physics.raycast(c, d, l - .6, m => m.userData.ghost || m.userData.camIgnore); if (h) F.hidden += .5; if (l > 45) F.close += .5; d.copy(o).project(G.camera); if (Math.abs(d.x) > .95 || Math.abs(d.y) > .95) F.off += .5; }
      let near = 0;
      if (yaw !== null) { const a = Math.abs(cam.yaw - yaw), w = Math.min(a, 6.2832 - a) / real; if (w < 40) F.spin = Math.max(F.spin, w); } yaw = cam.yaw;
      if (window.FILMBAD ? near > .34 && t >= next && F.imgs.length < 40 : t >= next && F.imgs.length < 40) { next = t + every; G.test.draw(); cx.drawImage(G.canvas, 0, 0, 426, 240); F.imgs.push([cv.toDataURL('image/jpeg', .8), `${t.toFixed(1)}s ${G.duo.a.state} ${G.duo.b.state} ${G.duo.arm.length.toFixed(0)}m`]); }
    };
  }, +process.env.EVERY || 2);
}
export async function end(g) {
  const F = await g.eval(() => window.FILM), pc = v => (100 * v / F.n).toFixed(1) + '%'; console.log(`CAMERA frames ${F.n}  a player hidden ${pc(F.hidden)}  further than 45 m ${pc(F.close)}  a player off screen ${pc(F.off)}`);
  if (process.env.WORST) console.log(F.worst.filter((_, i) => i % Math.ceil(F.worst.length / 20) === 0).join('\n'));
  await g.page.goto('about:blank'); await g.page.setViewportSize({ width: 426 * 4, height: 240 * Math.max(1, Math.ceil(F.imgs.length / 4)) }); await g.page.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(4,426px)">${F.imgs.map(([s, t]) => `<div style="position:relative;height:240px"><img src="${s}" width=426 height=240><b style="position:absolute;left:4px;bottom:3px;color:#fff;font:13px monospace;text-shadow:0 0 3px #000,0 0 3px #000">${t}</b></div>`).join('')}`);
  await g.page.waitForTimeout(200); await g.page.screenshot({ path: `team/shots/${process.env.FILM}.png` });
}

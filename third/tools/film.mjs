// Camera audit + contact sheet (Juno). In any bot: import {start,end} from './film.mjs'; await start(g) before, await end(g) after. env FILM=<name> EVERY=<s> WORST=1 BAD=1
import fs from 'fs';
export async function start(g) {
  if (process.env.BAD) await g.eval(() => { window.FILMBAD = true; });   // BAD=1: only pictures of covered frames
  await g.eval(every => {
    const F = window.FILM = { n: 0, hidden: 0, close: 0, cover: 0, bad: 0, spin: 0, imgs: [], worst: [], off: 0 }, cam = G.cam, f0 = cam.frame, V = G.THREE.Vector3, d = new V(), o = new V(); let yaw = null, t = 0, next = 0; const cv = document.createElement('canvas'); cv.width = 426; cv.height = 240; const cx = cv.getContext('2d');
    cam.frame = function (dt, real) {
      f0.call(cam, dt, real); if (G.game.state !== 'playing' || real <= 0) return; F.n++; t += real; const P = G.player, c = G.camera.position, dist = c.distanceTo(P.pos);
      o.copy(P.pos); o.y += 1.1; d.copy(o).sub(c); const l = d.length(), h = G.physics.raycast(c, d, l - .6) || G.ground.raycast(c, d, l - .6); if (h) F.hidden++; if (dist < 3) F.close++; d.copy(o).project(G.camera); if (Math.abs(d.x) > .9 || Math.abs(d.y) > .9) F.off++;
      let near = 0; if (F.n % 6 === 0) { for (let x = -2; x <= 2; x++) for (let y = -1; y <= 1; y++) { d.set(x * .4, y * .55 + .1, .5).unproject(G.camera).sub(c).normalize(); const r = (G.physics.raycast(c, d, dist * .8) || G.ground.raycast(c, d, Math.min(6, dist * .5))); if (r) near++; } near /= 15; F.cover += near; if (near > .34) { F.bad++; if (F.worst.length < 400) F.worst.push([+t.toFixed(1), near.toFixed(2), ...P.pos.toArray().map(v => +v.toFixed(0)), P.state].join(' ')); } }
      if (yaw !== null) { const a = Math.abs(cam.yaw - yaw), w = Math.min(a, 6.2832 - a) / real; if (w < 40) F.spin = Math.max(F.spin, w); } yaw = cam.yaw;
      if (window.FILMBAD ? near > .34 && t >= next && F.imgs.length < 40 : t >= next && F.imgs.length < 40) { next = t + every; G.test.draw(); cx.drawImage(G.canvas, 0, 0, 426, 240); F.imgs.push([cv.toDataURL('image/jpeg', .8), `${t.toFixed(1)}s ${P.state} ${P.speed.toFixed(0)}${near ? ' ' + Math.round(near * 100) + '%' : ''}`]); }
    };
  }, +process.env.EVERY || 2);
}
export async function end(g) {
  const F = await g.eval(() => window.FILM), pc = v => (100 * v / F.n).toFixed(1) + '%'; console.log(`CAMERA frames ${F.n}  Ansa hidden ${pc(F.hidden)}  closer than 3 m ${pc(F.close)}  Ansa off screen edge ${pc(F.off)}  near-wall cover avg ${(100 * F.cover / (F.n / 6)).toFixed(1)}%  frames over a third covered ${(100 * F.bad / (F.n / 6)).toFixed(1)}%  fastest turn ${F.spin.toFixed(1)} rad/s`);
  if (process.env.WORST) console.log(F.worst.filter((_, i) => i % Math.ceil(F.worst.length / 20) === 0).join('\n'));
  await g.page.goto('about:blank'); await g.page.setViewportSize({ width: 426 * 4, height: 240 * Math.max(1, Math.ceil(F.imgs.length / 4)) }); await g.page.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(4,426px)">${F.imgs.map(([s, t]) => `<div style="position:relative;height:240px"><img src="${s}" width=426 height=240><b style="position:absolute;left:4px;bottom:3px;color:#fff;font:13px monospace;text-shadow:0 0 3px #000,0 0 3px #000">${t}</b></div>`).join('')}`);
  await g.page.waitForTimeout(200); await g.page.screenshot({ path: `team/shots/${process.env.FILM}.png` });
}

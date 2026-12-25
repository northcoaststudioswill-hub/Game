// Close-up contact sheet of character poses. node tools/turntable.mjs <out> tolly [pose,pose,...] [q] | node tools/turntable.mjs <out> <creature> [anim:k:open:crack,...] [q]
// Each pose is drawn from a 3/4 front angle and from behind (the angle players see).
import { openGame } from './lib.mjs'; import { createRequire } from 'module'; import fs from 'fs';
const [out = 'Pip-turn', who = 'tolly', poses = '', q = 'medium'] = process.argv.slice(2);
const list = poses ? poses.split(',') : who === 'tolly' ? ['idle', 'run', 'skid', 'jump', 'fall', 'flutter', 'throw', 'zip', 'ring', 'slam', 'slide', 'longjump', 'wall', 'hurt', 'dead', 'swim', 'look'] : ['idle:0:0:0', 'move:0.4:0:0', 'tell:0.8:1:0', 'attack:0.5:1:0', 'recover:0.5:0.5:1', 'stagger:0.3:0:2', 'idle:0:0:3'];
const g = await openGame({ level: 'mesas', q, w: +(process.env.W||480), h: +(process.env.H||400), params: 'hud=0' }), imgs = []; if (!await g.eval(() => !!G.booted)) { console.log('NOT BOOTED', await g.eval(() => G.errors), g.logs); process.exit(1); } await g.run(.4);
await g.page.addStyleTag({ content: '#ui{display:none!important}' });
await g.eval(() => { const P = G.player; for (const s of ['player', 'cam', 'combat']) { G[s].frame = null; G[s].step = null; } G.game.level.killY = -1e9; const p = P.pos.clone(); p.y += 3; window.home = p; for (const e of G.entities) if (e.object) e.object.visible = false; G.targets.clear();
  const d = new G.THREE.Mesh(new G.THREE.CylinderGeometry(2.6, 2.6, .4, 40), new G.THREE.MeshStandardMaterial({ color: 0xc9a08c })); d.position.copy(p); d.position.y -= .2; d.receiveShadow = true; G.scene.add(d); G.physics.groundAt = (x, y, z) => y >= p.y ? { point: new G.THREE.Vector3(x, p.y, z), normal: new G.THREE.Vector3(0, 1, 0) } : null; });
for (const pose of list) {
  await g.eval(([who, pose]) => {
    const T = G.THREE, P = G.player, p = window.home; G.game.setState('playing');
    if (who === 'tolly') {
      const D = { idle: [0, 0, 1, .6], look: [0, 0, 1, 1], run: [9, 0, 1, .55], skid: [6, 0, 1, .15], jump: [5, 11, 0, .08], fall: [4, -14, 0, .4], air: [5, 0, 0, .3], flutter: [3, 6, 0, .1], throw: [6, 0, 1, .05], zip: [26, 6, 0, .1], ring: [2, 13, 0, .06], bounce: [4, 11, 0, .2], slam: [2, -24, 0, .3], slide: [9, 0, 1, .3], longjump: [13, 4, 0, .2], wall: [0, -3, 0, .3], hurt: [-4, 5, 0, .12], dead: [0, 0, 1, .7], swim: [3, .5, 0, 1] }[pose] || [0, 0, 1, .5];
      const y = 0.0; P.yaw = y; P.facing.set(0, 0, 1); P.vel.set(0, D[1], D[0]); P.grounded = !!D[2]; P.state = pose === 'fall' ? 'air' : pose === 'look' ? 'idle' : pose; P.pos.copy(p); if (!P.grounded) P.pos.y += .9; P.clapper.state = 'home'; G.chars.tolly.reset();
      const start = P.pos.clone(), n = 40, mv = !(pose === 'wall'); for (let i = 0; i < n; i++) { const left = (n - 1 - i) / 60; P.pos.copy(start); if (mv) P.pos.addScaledVector(P.vel, -left); P.stateTime = Math.max(0, D[3] - left); if (pose === 'look') G.chars.tolly.fidget?.(1, .8 - left);
        if (pose === 'throw') { if (i === n - 4) { P.clapper.state = 'fly'; G.events.emit('player:throw', {}); } if (i >= n - 4) P.clapper.pos.copy(start).add(new T.Vector3(.2, 1.1, 1 + (i - n + 4) * .5)); }
        if (pose === 'zip') { P.clapper.state = 'latched'; P.clapper.pos.copy(start).add(new T.Vector3(0, 1.4, 2.2)); } if (pose === 'ring' && i === n - 4) { P.chain = 3; G.events.emit('ring', { pos: P.pos.clone(), radius: 4, power: 1, chain: 3, kind: 'zip', target: {}, dir: new T.Vector3(0, 1, 0) }); }
        if (pose === 'hurt' && i === n - 8) G.events.emit('player:hurt', { health: 3 }); G.test.run(1 / 60); }
      P.chain = 0; window.look = P.pos.clone(); window.look.y += .75; window.R = 3.1;
    } else {
      if (!window.cr || window.crT !== who) { window.cr?.dispose(); if (window.cr) G.scene.remove(window.cr.object); window.cr = who === 'gong' ? { ...G.chars.gong(), dims: { hitY: 0, radius: .8 }, set(o) { if (o.anim === 'attack' && !this.r && o.k > .4) { this.r = 1; this.ring(1); } } } : G.chars[who === 'hermit' ? 'hermit' : 'creature'](who); window.crT = who; G.scene.add(window.cr.object); P.pos.set(0, -900, 0); P.vel.set(0, 0, 0); }
      const [anim, k, open, crack] = pose.split(':'), c = window.cr, boss = who === 'hermit'; c.object.position.copy(p); if (['drifter', 'puffer', 'gong'].includes(who)) c.object.position.y += 1.2; const f = new T.Vector3(0, .1, 1).normalize();
      for (let i = 0; i < 50; i++) { c.set({ anim, t: +k * .6 - (49 - i) / 60 + (anim === 'idle' || anim === 'move' ? 3 : 0), k: Math.max(0, +k * (i / 49)), open: +open * Math.min(1, i / 20), crack: +crack, dir: f, speed: anim === 'move' ? 3 : 0, look: P.pos }); G.test.run(1 / 60); }
      window.look = c.object.position.clone(); window.look.y += boss ? 7 : c.dims.hitY || 0; window.R = boss ? 26 : 2.2 + c.dims.radius * 2.2; } }, [who, pose]);
  const row = []; for (const a of [.6, Math.PI + .35]) { await g.eval(a => { const l = window.look, C = G.camera, R = window.R; C.fov = 40; C.updateProjectionMatrix(); C.position.set(l.x + Math.sin(a) * R, l.y + R * .28, l.z + Math.cos(a) * R); C.lookAt(l); C.updateMatrixWorld(); G.test.draw(); }, a); row.push((await g.page.locator('#view').screenshot({ type: 'jpeg', quality: 88 })).toString('base64')); } imgs.push([pose, row]);
}
console.log('errors', JSON.stringify(await g.eval(() => G.errors.slice(0, 6)))); const cols = Math.min(imgs.length, 4);
await g.page.goto('about:blank'); await g.page.setViewportSize({ width: cols * 480, height: Math.ceil(imgs.length / cols) * 225 });
await g.page.setContent(`<body style="margin:0;background:#123;display:grid;grid-template-columns:repeat(${cols},480px)">${imgs.map(([n, r]) => `<div style="position:relative;height:225px;overflow:hidden;font:14px sans-serif;color:#fff">${r.map(x => `<img src="data:image/jpeg;base64,${x}" style="width:240px;height:225px;object-fit:cover">`).join('')}<b style="position:absolute;left:6px;top:4px">${n}</b></div>`).join('')}`);
const f = new URL(`../team/shots/${out}.png`, import.meta.url).pathname; await g.page.screenshot({ path: f }); console.log(f); await g.close();

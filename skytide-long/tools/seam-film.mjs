// node tools/seam-film.mjs <name> [part: first | after | end]   The passages in game time, a picture every 1/8 s, small; numbers say where a picture is black, white, stands still or jumps. (Moss)
import { openGame } from './lib.mjs'; import fs from 'fs'; import { execFileSync } from 'child_process'; const [name = 'Moss-seam', part = 'first', lv = 'mesas'] = process.argv.slice(2), g = await openGame({ level: part === 'first' ? '' : lv, params: part === 'first' ? 'intro=1' : '', q: 'low', w: 256, h: 144 }), p = g.page, dir = `/tmp/claude-0/s/813070407506/scratchpad/seam-${part}/`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
let n = 0, T = 0; const log = [], snap = async () => { await g.eval(() => G.test.draw()); await p.screenshot({ path: dir + String(n).padStart(4, '0') + '.png' }); log.push([n++, +T.toFixed(2), await g.eval(() => [G.game.state, G.game.levelId, G.ui.screen || '', G.cam.cinematic ? 'cine' : '', G.ride?.on ? 'ride' : '', G.chars.storyOn ? 'story' : ''].filter(Boolean).join(' '))]); };
const film = async (sec, until, dt = 1 / 8) => { for (let t = 0; t < sec; t += dt) { await g.eval(d => G.test.run(d, {}, 30), dt); T += dt; await snap(); await p.waitForTimeout(5); if (until && await g.eval(until)) break; } }, end = Date.now() + 1000 * (+process.env.SEC || 200), key = async k => { await p.keyboard.press(k); await g.run(.03); };
try {
  if (part === 'first') { await film(1); await key('Enter'); await film(34, () => !G.ride.opening && G.game.state !== 'ride' && G.chars.storyOn, 1 / 4); await film(3); await film(24, () => !G.chars.storyOn, 1 / 3); await film(5); }
  if (part === 'after') { await g.eval(() => { for (let i = 0; i < 100 && (G.cam.cinematic || G.game.state !== 'playing'); i++) G.test.run(.1, {}, 30); const t = [...G.targets.list].filter(t => t.kind === 'bell').sort((a, b) => b.radius - a.radius)[0], f = G.physics.groundAt(t.pos.x, t.pos.y - 1, t.pos.z, 40); G.player.teleport(new G.THREE.Vector3(t.pos.x, f ? f.point.y + .1 : t.pos.y - 4, t.pos.z), Math.PI); G.test.run(.4, {}, 30); window.TB = t; }); await film(.4); await g.eval(() => TB.onRing({})); await film(14, () => G.ride.on || G.game.state === 'ride'); await film(2); await film(30, () => G.game.state === 'clear', 1 / 3); await film(3); await p.waitForTimeout(1900); await film(1); await p.waitForTimeout(1500); await film(.5); const next = g.eval(() => G.ui.go(G.LEVELS[G.LEVELS.indexOf(G.game.levelId) + 1])); for (let i = 0; i < 4; i++) { await p.waitForTimeout(120); await snap(); } await next; await film(6); }
  if (part === 'end') { // the last blow, the bell from inside, four seas, the bay, the town, the credits, back to the title
    await g.eval(() => { for (let i = 0; i < 400 && G.game.state !== 'playing'; i++) G.test.run(.05, {}); const V = G.THREE.Vector3; G.player.teleport(new V(2, .1, 24), Math.PI); G.test.run(5, {}, 60, () => G.combat.boss.phase < 1); const B = G.combat.boss; B._skip(3); G.player.teleport(new V(0, 15, 1), Math.PI); for (let i = 0; i < 6 && !B.dead; i++) { B.claws[0].mode = 'tell'; B.claws[0].target.onRing({}); B.crown.onRing({}); } });
    for (let i = 0; i < 90 && !(await g.eval(() => G.ride.on)); i++) { await g.eval(i => G.test.run(.25, { throw: i % 2 === 0 }, 60), i); T += .25; if (i % 2 === 0) await snap(); } await film(3); await film(40, () => G.chars.storyOn, 1 / 2); await film(2); await film(40, () => G.ui.screen === 'ending', 1 / 2); await film(60, () => /Back to/.test(document.querySelector('.screen.on .f')?.textContent || ''), 1); await film(1); await p.keyboard.press('Enter'); for (let i = 0; i < 6; i++) { await p.waitForTimeout(300); await snap(); } await film(2); }
  if (part === 'tide') { // in, a while, pause, on, pause, title; and from the middle of a ride
    await g.eval(() => { for (let i = 0; i < 100 && (G.cam.cinematic || G.game.state !== 'playing'); i++) G.test.run(.1, {}, 30); }); await film(.4); const q = g.eval(id => G.ui.go(id, { tide: true }), lv); for (let i = 0; i < 4; i++) { await p.waitForTimeout(150); await snap(); } await q; await film(5); await p.keyboard.press('Escape'); await film(.6); await p.keyboard.press('Escape'); await film(.6); await g.eval(() => G.ui.go('mesas', { title: true })); await film(2); await g.eval(() => G.ui.go('mesas')); await film(3); await g.eval(() => { for (let i = 0; i < 60 && (G.cam.cinematic || G.game.state !== 'playing'); i++) G.test.run(.1, {}, 30); G.ride.start(new G.THREE.Vector3(0, 55, -108)); }); await film(4); await p.keyboard.press('Escape'); await film(.6); await g.eval(() => G.ui.go('mesas', { title: true })); await film(2); console.log('after quitting the ride:', JSON.stringify(await g.eval(() => ({ ride: G.ride.on, tide: G.tide.on, state: G.game.state, screen: G.ui.screen, base: G.cam.baseDist, fov: G.camera.fov })))); }
} catch (e) { console.log('stopped:', String(e).slice(0, 200)); }
console.log('errors', JSON.stringify(await g.eval(() => G.errors.slice(0, 3)).catch(() => 0))); await g.close(); fs.writeFileSync(dir + 'log.json', JSON.stringify(log));
execFileSync('python3', ['-c', `
import json,sys,numpy as np
from PIL import Image,ImageDraw
d='${dir}';L=json.load(open(d+'log.json'));A=[np.asarray(Image.open(d+'%04d.png'%i).convert('L').resize((128,72)),np.float32) for i,_,_ in L];out=[];still=0
for k,(i,t,s) in enumerate(L):
  m=A[k].mean();sd=A[k].std();df=abs(A[k]-A[k-1]).mean() if k else 0;f=[]
  if m<12: f.append('BLACK')
  if m>238: f.append('WHITE')
  if sd<4 and 12<=m<=238: f.append('EMPTY')
  if k and df<.15: still+=1
  else: still=0
  if still>=4: f.append('STILL')
  if df>45: f.append('CUT%d'%df)
  if k and s!=L[k-1][2]: f.append('> '+s)
  if f: out.append((k,t,' '.join(f)))
print('\\n'.join('%4d %6.2f s  %s'%o for o in out))
pick=[k for k in range(len(L)) if any(abs(k-o[0])<=1 for o in out)][:${+process.env.MAX || 60}]
W=Image.new('RGB',(6*320,((len(pick)+5)//6)*180));
for j,k in enumerate(pick):
  im=Image.open(d+'%04d.png'%k).convert('RGB').resize((320,180));ImageDraw.Draw(im).text((4,166),'%d  %.2f s %s'%(k,L[k][1],L[k][2]),fill=(255,255,0));W.paste(im,((j%6)*320,(j//6)*180))
W.save('team/shots/${name}.jpg',quality=82);print(len(L),'pictures,',len(pick),'on the sheet')`], { stdio: 'inherit' });

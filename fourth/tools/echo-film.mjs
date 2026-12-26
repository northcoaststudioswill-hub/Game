// A whole ten minute evening as contact sheets, words on screen included, plus a number for every picture: how big, how hidden, what is written. node tools/echo-film.mjs name a b [day] [seed] (Echo)
import { openGame } from './lib.mjs'; import { pairs } from './pair.mjs'; import { execFileSync } from 'child_process'; import fs from 'fs';
const [name = 'A', a = 'good', b = 'clumsy', day = '', seed = '11'] = process.argv.slice(2), g = await openGame({ level: 'town', q: 'medium', w: 1280, h: 720, seed, params: `secs=600${day && day !== 'plain' ? '&day=' + day : ''}` }); await pairs(g);
await g.eval(([a, b]) => { PAIR.start({ a, b }); window.KH = 0; }, [a, b]); const F = [], N = 48; let i = 0;
for (; i < N && await g.eval(() => G.game.state === 'playing'); i++) { await g.eval(s => G.test.run(s, PAIR.input, 60, () => G.game.state === 'playing'), 12.4); await g.page.waitForTimeout(250); F.push([await g.shot(`Echo-tmp-${name}-${i}`), await g.eval(() => { const V = G.THREE.Vector3, h = [G.duo.a, G.duo.b].map((q, i) => { const t = new V(q.pos.x, q.pos.y + (i ? 2.35 : 1.35), q.pos.z).project(G.camera), f = q.pos.clone().project(G.camera); return Math.round(Math.abs(t.y - f.y) * 360); }); return `${Math.floor(G.game.stats.time / 60)}:${String(Math.floor(G.game.stats.time % 60)).padStart(2, '0')} ${G.duo.a.state}/${G.duo.b.state} ${h.join('/')}px y${Math.round(G.duo.mid.y)}`; })]); }
console.log(name, a, b, day, i, 'pictures', JSON.stringify(await g.eval(() => PAIR.report())), 'wishes', await g.eval(() => G.day.wishes.done.map(w => w.id).join()), 'errors', JSON.stringify(await g.eval(() => G.errors.slice(0, 2)))); await g.close();
fs.writeFileSync(`/tmp/echo-film-${name}.json`, JSON.stringify(F)); execFileSync('python3', ['-c', `
import json,sys
from PIL import Image,ImageDraw
F=json.load(open(sys.argv[1])); W=Image.new('RGB',(4*400,225*((len(F)+3)//4)))
for i,(p,t) in enumerate(F):
    im=Image.open(p).convert('RGB').resize((400,225)); d=ImageDraw.Draw(im); d.rectangle((0,213,230,225),fill=(255,255,255)); d.text((3,213),str(i)+'  '+t,fill=(0,0,0)); W.paste(im,(i%4*400,i//4*225))
W.save(sys.argv[2])`, `/tmp/echo-film-${name}.json`, `team/shots/Echo-film-${name}.png`]);

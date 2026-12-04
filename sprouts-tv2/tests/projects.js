/* Sprouts TV 2: the six valley projects (Marcus's Waterworks, Erin's greenhouse, Thornback's den, Ranger's lookout,
   Scout's bug hotel, Marcus's lakefront), built with the controller's buttons: walk to the blueprint sign, A opens it,
   A sends the sprouts it needs. Every stage plays its scene, every finished project gives its hat and its morning perk,
   and the finished site takes ten more sprouts twice a day. The honest bot never builds these (they are after the
   story), so this is the only full check of them. The sprouts each stage needs are made for the test: the point is
   that the building works, not how long the crew takes to grow.
   node sprouts-tv2/tests/projects.js [build.html] [folder for screenshots] */
const { chromium } = require('playwright'); const path = require('path');
const BUILD = path.resolve(process.argv[2] || path.join(__dirname, '../games/sprouts-tv2.html'));
const SHOTS = process.argv[3] ? path.resolve(process.argv[3]) : null;
(async () => {
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + BUILD + '?dev'); await page.waitForTimeout(500);
  const E = s => page.evaluate(s => __g.ev(s), s);
  for (let i = 0; i < 60 && (await E('state')) !== 'menu'; i++) { await page.keyboard.press('Enter', { delay: 70 }); await page.waitForTimeout(200); }
  await E('HOLD=1;void 0');
  let fail = 0; const ok = (name, cond, info) => { if (!cond) fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  [' + JSON.stringify(info) + ']' : '')); };
  const step = (n, dt = 1 / 30) => E(`(()=>{for(let i=0;i<${n};i++){__g.update(${dt});for(const k in __g.keys)__g.prev[k]=__g.keys[k]}})()`);
  const tap = async k => { await E(`keys.${k}=1;void 0`); await step(1); await E(`keys.${k}=0;void 0`); await step(2); };
  const shot = async n => { if (!SHOTS) return; await E('g.setTransform(2,0,0,2,0,0);draw();void 0'); await page.locator('#screen').screenshot({ path: path.join(SHOTS, n + '.png') }); };
  /* everything after the story is open: every person done, Thornback awake, both lights lit; the valley's gates open */
  await E(`init();live=true;state='play';ZONES.forEach(z=>run.seen[z[0]]=1);run.pjSeen={};PJ.forEach(p=>run.pjSeen[p.id]=1);run.egg={};gates.forEach(g=>{if(g.sub!==4&&g.alive)openGate(g,true)});
    won=true;shards=4;run.boss=true;foes.forEach(f=>{if(f.boss)f.alive=false}); /* as when he is woken: the sleeping Thornback is no longer something to throw at */run.call=1;coastOpen();run.coastScn=1;run.leak=1;run.lens=1;run.lit=1;run.fin=1;run.rest=1;run.restDay=day;run.hum=1;run.end=1;gard.open=true;npcs.forEach(n=>{n.st='done';n.mi=n.ms.length});meta.petals=5000;sceneQ.length=0;void 0`);
  const ids = JSON.parse(await E('JSON.stringify(PJ.map(p=>p.id))'));
  ok('six projects, each open once the story is done', ids.length === 6 && await E('PJ.every(pjOpen)'), ids);
  let cines = 0;
  for (const id of ids) {
    const nst = await E(`PJ.find(p=>p.id==='${id}').st.length`);
    for (let k = 0; k < nst; k++) {
      /* the crew this stage asks for, following Will, who walks up to the sign */
      await E(`(()=>{const p=PJ.find(q=>q.id==='${id}'),need=p.st[pjS(p).s][1];const sd=[[0,16],[0,-16],[16,0],[-16,0]].find(([a,b])=>free(p.sx+a,p.sy+b,false));P.x=p.sx+sd[0];P.y=p.sy+sd[1];foes.forEach(f=>{if(!f.boss&&d2(f,p.sx,p.sy)<120*120)f.alive=false});bugs.forEach(q=>{if(d2(q,p.sx,p.sy)<120*120)q.alive=false});sprouts=sprouts.filter(q=>d2(q,p.sx,p.sy)>40*40); /* nothing nearer to aim at than the sign */buds.forEach(b=>{b.dead=true}); /* from whichever side Will can stand on (the Waterworks sign is at the water's edge) */buds=[];squad=[];for(const t in need)for(let i=0;i<need[t];i++){const b=mkBud(+t,2,P.x,P.y+2);b.st='follow'} /* beside Will: Waterworks' sign is at the water's edge */
        P.dx=-Math.sign(sd[0]);P.dy=-Math.sign(sd[1]);P.mv=false;LO.x=LO.sx=P.x+40;LO.y=LO.sy=P.y+30;LO.st='sit';LO.t=99;cam.x=P.x-VW/2;cam.y=P.y-VH/2;msg='';msgT=0})()`);
      await step(6); for (let i = 0; i < 6 && (await E('state')) !== 'play'; i++) { await tap('a'); await step(4); } /* a card that popped up on the way (a gold star, a new bug) is put away first */
      await tap('a');
      const opened = await E(`state==='build'&&bp&&bp.id==='${id}'`); if (!opened) console.log('   not opened: '+await E(`JSON.stringify([state,card&&card.title,flash,msg,P.x|0,P.y|0,P.dx,P.dy,cur.o&&(cur.o.kind+(cur.o.sub||'')),pjS(PJ.find(p=>p.id==='${id}')).s])`)); if (k === 0) await shot('pj-' + id + '-sign');
      await tap('a'); await step(3);
      const st = JSON.parse(await E(`JSON.stringify([state,pjS(PJ.find(p=>p.id==='${id}')).s])`));
      /* the stage's scene: walk through it with A, drawing every frame */
      let frames = 0, sawCine = false;
      for (let i = 0; i < 400 && (await E('state')) !== 'play'; i++) { const s = await E('state'); if (s === 'cine') { sawCine = true; await E('g.setTransform(2,0,0,2,0,0);draw();void 0'); if (frames === 30 && k === nst - 1) await shot('pj-' + id + '-done'); frames++; } await step(3); if (i % 10 === 9) await tap('a'); }
      if (sawCine) cines++;
      ok(`${id} stage ${k + 1}/${nst}: A at the sign opens it, A sends the crew, the stage is built and its scene plays`, opened && st[1] === k + 1 && sawCine && (await E('state')) === 'play', [opened, st, sawCine]);
    }
    const done = JSON.parse(await E(`(()=>{const p=PJ.find(q=>q.id==='${id}');return JSON.stringify([pjDone(p),meta.own.hat.includes(p.hat),pjObj()&&pjObj().text])})()`));
    ok(`${id}: finished, and its hat is in STYLE`, done[0] && done[1], done);
  }
  ok('every stage of every project has its own scene', cines === await E('PJ.reduce((a,p)=>a+p.st.length,0)'), cines);
  /* the morning after: each finished project pays its perk */
  const pet0 = await E('meta.petals'); await E(`dayT=DAYLEN-.01;void 0`); await step(4); for (let k = 0; k < 8 && (await E('state')) !== 'play'; k++) { await tap('a'); await step(4); }
  ok('the next morning the finished projects pay out', (await E('meta.petals')) > pet0 && await E('day===2'), [pet0, await E('meta.petals')]);
  /* a finished site takes ten more sprouts once a day */
  const more = JSON.parse(await E(`(()=>{const p=PJ[0];buds.forEach(b=>{b.dead=true});buds=[];squad=[];P.x=p.sx;P.y=p.sy-16;for(let i=0;i<32;i++){const b=mkBud(i%6,2,P.x,P.y+2);b.st='follow'}bp=p;state='build';
    const w0=pjS(p).w;pjSend(p);const a=pjS(p).w-w0;pjSend(p);const b=pjS(p).w-w0;pjSend(p);const c=pjS(p).w-w0;state='play';return JSON.stringify([a,b,c,/TOMORROW/.test(flash)])})()`));
  ok('a finished site takes ten more sprouts twice a day, then asks to come back tomorrow', more[0] === 10 && more[1] === 20 && more[2] === 20 && more[3], more);
  ok('the arrow has nothing left to build', await E('!pjObj()'));
  ok('no page errors', errs.length === 0, errs.slice(0, 3));
  console.log(fail ? fail + ' FAILED' : 'ALL PASS'); await browser.close(); process.exit(fail ? 1 : 0);
})();

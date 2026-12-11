// The Quiet Between: Tender's strike strips. She is frozen through each move in a studio, from the side and three-quarter;
// one image per move (S-<move>.png) shows the whole strike from stance back to stance. Look at them after touching FSTANCE/FMOVES.
//   cd quiet-between/prototype && python3 -m http.server 8765
//   node ../tests/fight-strips.cjs <outdir> [port] [jab,cross,knee,heavy,counter,shove,throw,takedown] [side,q34]
const {chromium}=require('playwright');const fs=require('fs');const DIR=process.argv[2]||'strk1',PORT=process.argv[3]||'8765';
const MOVES=(process.argv[4]||'jab,cross,knee,heavy,counter,shove,throw,takedown').split(','),VIEWS=(process.argv[5]||'side,q34').split(',');
const KS=[0,.08,.16,.24,.32,.42,.55,.75,.95];fs.mkdirSync(DIR,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:420,height:520}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto(`http://localhost:${PORT}/index.html?nocine`);await p.evaluate(()=>localStorage.setItem('qb-save',JSON.stringify({coldOpen:1,onboarded:1,tutDone:1,weekDone:1})));
await p.goto(`http://localhost:${PORT}/index.html?nocine#tug`);await p.waitForFunction(()=>window.QB&&!document.getElementById('start').disabled,null,{timeout:300000});await p.click('#start');await p.waitForFunction(()=>QB.G.phase==='play'&&QB.G.input,null,{timeout:300000});
const gt=async s=>{const t0=await p.evaluate('QB.G.t');await p.waitForFunction(t=>QB.G.t>t,t0+s,{timeout:300000,polling:30});};
await p.evaluate(()=>{const o=document.getElementById('onboard');if(o)document.getElementById('obGo').click();const P=QB.player;document.getElementById('hud').style.display='none';for(const id of ['hint','tip','tut','obj','cap','roomCard'])if(document.getElementById(id))document.getElementById(id).style.visibility='hidden';
 P.h.setHelmet(false);const keep=new Set();P.h.root.traverse(o=>keep.add(o));let a=P.h.root;while(a){keep.add(a);a=a.parent;}
 QB.scene.traverse(o=>{if(!keep.has(o)&&(o.isMesh||o.isPoints||o.isLine||o.isSprite))o.visible=false;});QB.scene.fog=null;const C=P.h.suitMat.color.constructor;QB.scene.background=new C(0xf2f2f2);P.h.shadow.visible=false;
 for(const e of QB.enemies)e.alive=false;QB.enemies.length=0;QB.G.input=false;
 const orig=P.h.pose.bind(P.h);window.__pose=orig;P.h.pose=()=>{};window.__X=P.x;window.__Z=P.z;QB.camera.fov=16;QB.camera.updateProjectionMatrix();});
const VA={side:Math.PI/2,q34:.7,front:0,back:Math.PI,rq:-.8};
for(const mv of MOVES)for(const v of VIEWS){let i=0;for(const k of KS){
  await p.evaluate(([mv,k,a])=>{const P=QB.player;P.yaw=0;P.state='idle';P.dur=0;P.x=__X;P.z=__Z;P.vx=P.vz=0;
    const t=QB.poseFor({tender:true,state:mv,t:QB.G.t,phase:0,speed:0,guard:true,k});window.__pose(t,1e4,1);window.__last=t;
    QB.G.photo={p:[__X+Math.sin(a)*7.2,1.0,__Z+Math.cos(a)*7.2],l:[__X,.92,__Z]};},[mv,k,VA[v]]);
  await gt(.06);await p.evaluate(([mv,k])=>{const t=QB.poseFor({tender:true,state:mv,t:QB.G.t,phase:0,speed:0,guard:true,k});window.__pose(t,1e4,1);},[mv,k]);await gt(.04);
  await p.screenshot({path:`${DIR}/${mv}-${v}-${i++}.png`});}}
await b.close();
const {execSync}=require('child_process');execSync(`python3 -c "
import glob
from PIL import Image,ImageDraw
for mv in '${MOVES.join(' ')}'.split():
  rows=[]
  for v in '${VIEWS.join(' ')}'.split():
    fs=sorted(glob.glob('${DIR}/'+mv+'-'+v+'-*.png'),key=lambda f:int(f.split('-')[-1][:-4]))
    rows.append([Image.open(f).crop((60,40,360,500)) for f in fs])
  W=Image.new('RGB',(300*len(rows[0]),460*len(rows)),'white')
  for r,row in enumerate(rows):
    for c,im in enumerate(row): W.paste(im,(c*300,r*460))
  d=ImageDraw.Draw(W);d.text((8,6),mv,fill=(0,0,0))
  W.save('${DIR}/S-'+mv+'.png')
"`);})();

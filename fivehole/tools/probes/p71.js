/* v0.71 polish: portraits show a face, bubbles stay on screen and apart, names never overlap, bodies at the lens go see-through */
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:480,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1200);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
/* a head in frame: the top rows of the picture are backdrop, not body. The old framing had the neck running out of the top */
const cut=await p.evaluate(()=>CH.filter(c=>c.side).map(c=>{const m=mug(c.id),d=m.getContext('2d').getImageData(0,0,64,64).data,at=(x,y)=>[d[(y*64+x)*4],d[(y*64+x)*4+1],d[(y*64+x)*4+2]],bg=at(1,1);let n=0;for(let x=22;x<42;x++){const q=at(x,0);if(Math.abs(q[0]-bg[0])+Math.abs(q[1]-bg[1])+Math.abs(q[2]-bg[2])>40)n++}return[c.id,n]}).filter(x=>x[1]>14).map(x=>x[0]));
chk('heads are inside the portraits',cut.filter(i=>!['ruby','saphhy','feed','algo','volt'/* hair */].includes(i)).length===0,cut);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);await p.clock.runFor(1500);
const r=await p.evaluate(()=>{const G=GM;aiStep=function(q){q.in.mx=q.in.mz=0};localInput=function(q){q.in.mx=q.in.mz=0};const y=G.P[G.you];G.P.forEach((q,i)=>{q.x=y.x+(i%3)*5;q.z=y.z+((i/3)|0)*6;q.vx=q.vz=0;q.sayS='THIS IS A LONG CHIRP ABOUT THE GROUP CHAT, HAL.';q.sayT=2});
 const names=[],bubs=[];const lf=lowFlush;lowFlush=function(){hx.fillText=function(s,cx,yy){names.push({s,x:cx,y:yy,w:hx.measureText(s).width/2})};for(const b of BUBS)bubs.push(b);lf();delete hx.fillText};CALLS.length=0;drawMatchHud(.016);lowFlush=lf;
 const hitN=[],hitB=[];for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++)if(Math.abs(names[i].x-names[j].x)<names[i].w+names[j].w&&Math.abs(names[i].y-names[j].y)<8)hitN.push([names[i].s,names[j].s]);
 const off=bubs.filter(b=>b.x<0||b.x+b.w>VW||b.y<30||b.y+b.h>VH).length;return{n:names.length,you:names[0]&&names[0].s,hitN,nb:bubs.length,off}});
chk('names are drawn, yours first',r.n>=2&&r.you==='YOU',[r.n,r.you]);chk('no two names overlap',r.hitN.length===0,r.hitN);chk('bubbles stay on screen',r.nb===6&&r.off===0,[r.nb,r.off]);
await p.clock.runFor(1200);const g=await p.evaluate(()=>{const G=GM,y=G.P[G.you],q=G.P.find(o=>o!==y),e=RN.eye;G.phase='live';G.puck.own=y;q.x=e[0]+(y.x-e[0])*.3;q.z=e[2]+(y.z-e[2])*.3;const near=ghostOf(q);q.x=y.x+tdir(y.team)*20;q.z=y.z;return[near,ghostOf(q),ghostOf(y)]});
chk('see-through at the lens, solid in the play',g[0]>0&&g[0]<.9&&g[1]===0&&g[2]===0,g.map(v=>+v.toFixed(2)));
chk('no caught frame errors',await p.evaluate(()=>(S.errs||[]).length===0));
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();

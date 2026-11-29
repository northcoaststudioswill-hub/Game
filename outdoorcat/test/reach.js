/* Flood-fills the city from HOME with the cat's own collision and checks that every container, mission
   item, bowl, way home and spawn can actually be walked to. usage: node test/reach.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage();await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForTimeout(400);
 const r=await pg.evaluate(()=>{const out=[];for(const[name,M,sx,sy]of[['city',CITY,CITY.home.x,CITY.home.y],['home',HOME,160,120]]){
   const G=4,cols=Math.ceil(M.w/G),rows=Math.ceil(M.h/G),seen=new Uint8Array(cols*rows),free=(c,r)=>!mapBlocked(M,c*G+G/2,r*G+G/2,5);
   const q=[[sx/G|0,sy/G|0]];seen[(sy/G|0)*cols+(sx/G|0)]=1;while(q.length){const[c,r]=q.pop();for(const[dc,dr]of[[1,0],[-1,0],[0,1],[0,-1]]){const C=c+dc,R=r+dr;if(C<0||R<0||C>=cols||R>=rows||seen[R*cols+C]||!free(C,R))continue;seen[R*cols+C]=1;q.push([C,R])}}
   const near=(x,y,rad)=>{for(let r=Math.max(0,(y-rad)/G|0);r<=Math.min(rows-1,(y+rad)/G|0);r++)for(let c=Math.max(0,(x-rad)/G|0);c<=Math.min(cols-1,(x+rad)/G|0);c++)if(seen[r*cols+c]&&Math.hypot(c*G+G/2-x,r*G+G/2-y)<=rad)return true;return false};
   const bad=[];let n=0;const chk=(what,x,y,rad)=>{n++;if(!near(x,y,rad))bad.push(what+' @'+Math.round(x)+','+Math.round(y))};
   for(const c of M.cont)chk(c.kind,c.x,c.y,(c.kind==='dump'||c.kind==='hoard'?27:19)-3);
   for(const k in M.quest)chk(k,M.quest[k].x,M.quest[k].y,8);for(const b of M.bowls)chk('bowl',b.x,b.y,13);for(const e of M.ext)chk('ext '+e.n,e.x,e.y,12);
   for(const s of M.spawns)chk('spawn '+s.kind,s.x,s.y,10);if(M.night)for(const p of M.night)chk('night',p[0],p[1],10);
   if(name==='home')for(const k in HOMEPT)chk('home '+k,HOMEPT[k].x,HOMEPT[k].y,name==='home'?18:8);
   out.push({name,checked:n,bad})}return out});
 let fail=0;for(const m of r){console.log(m.name+': '+m.checked+' places checked, '+m.bad.length+' unreachable');for(const b of m.bad){console.log('  UNREACHABLE '+b);fail++}}
 await br.close();process.exit(fail?1:0)})();

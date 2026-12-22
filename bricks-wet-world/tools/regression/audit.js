const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const r=await pg.evaluate(()=>{const W=__bww,out={inside:[],floatHi:[],water:[],npcIn:[],npcRoad:[],npcWater:[],npcFloat:[]};
 const solid=W.COLS.filter(c=>!c.floorOnly&&!c.jet&&c.y1-c.y0>.6);
 const inSolid=(x,y,z,pad=0)=>solid.find(c=>y>c.y0+.15&&y<c.y1-.15&&W.over(c,x,z,pad));
 const items=[...W.CASH.map(c=>['cash',c.ox,c.oy,c.oz,c.id]),...W.JT.list.map(j=>['J',j.x,j.y,j.z,j.id]),...W.PARTS.map(p=>['part',p.x??p.g.position.x,p.y??p.g.position.y,p.z??p.g.position.z,p.id])];
 for(const[k,x,y,z,id]of items){if(x>300)continue;const c=inSolid(x,y,z);if(c)out.inside.push([k,id,+x.toFixed(1),+y.toFixed(1),+z.toFixed(1),(c.name||c.k)+' '+c.y0.toFixed(1)+'-'+c.y1.toFixed(1)]);
  const g=W.supportAt(x,z,y+.2)[0];if(y-g>4.5)out.floatHi.push([k,id,+x.toFixed(1),+y.toFixed(1),+z.toFixed(1),'ground '+g.toFixed(1)]);}
 for(const n of [...W.TOWN,...W.CHARS]){if(n.dog||n.x>300||n.indoor)continue;const c=solid.find(c=>c!==n.col3&&n.y+1>c.y0&&n.y+.5<c.y1&&W.over(c,n.x,n.z,.1)&&c.k!=='cyl'||c!==n.col3&&c.k==='cyl'&&c.r>.6&&n.y+1>c.y0&&n.y+.5<c.y1&&W.over(c,n.x,n.z,.1));if(c)out.npcIn.push([n.id,+n.x.toFixed(1),+n.z.toFixed(1),c.k,c.x.toFixed(1),c.z.toFixed(1)]);
  if(W.roadD(n.x,n.z)<2.25+.3&&n.y-W.terrainH(n.x,n.z)<.5)out.npcRoad.push([n.id,+n.x.toFixed(1),+n.z.toFixed(1)]);
  const g=W.supportAt(n.x,n.z,n.y+.3)[0];if(Math.abs(n.y-g)>.3)out.npcFloat.push([n.id,n.y.toFixed(2),g.toFixed(2)])}
 return out});
console.log('moved',JSON.stringify(await pg.evaluate(()=>__bww.MOVED)));for(const k in r){console.log(k,r[k].length);for(const x of r[k].slice(0,40))console.log('  ',JSON.stringify(x))}
console.log(errs);await b.close()})();

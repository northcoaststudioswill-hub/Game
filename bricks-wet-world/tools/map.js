const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/v36/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:200000});await pg.waitForTimeout(3000);
const EXTRA={town:[[0,-40,'Inner ring road'],[-51,-51,'Outer road'],[0,58,'Lazy river (8 sections)'],[0,-95,'Causeway ↑ to the Bayfront'],[0,0,'The lake that isn\'t there']],whole:[[0,-150,'Causeway'],[-200,-220,'Bayfront boulevard'],[0,-300,'Back road'],[0,0,'The town (see the town map)']]};
const views=[['town',-104,104,-104,104,2000],['whole',-275,275,-520,115,1500]];
for(const [nm,x0,x1,z0,z1,px] of views){
 const out=await pg.evaluate(async([nm,x0,x1,z0,z1,px])=>{const W=__bww,T=W.THREE,R=W.renderer,S=W.scene;if(!W.LIFE.ready)W.lifeInit();
  const w=px,h=Math.round(px*(z1-z0)/(x1-x0));
  const cam=new T.OrthographicCamera(x0,x1,-z0,-z1,1,900);cam.position.set(0,400,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);cam.layers.enableAll();
  /* ortho with up=-z: screen x = world x, screen up = world -z. left/right = x0..x1, top/bottom = -z0.. -z1 in camera space */
  cam.left=x0;cam.right=x1;cam.top=-z0;cam.bottom=-z1;cam.updateProjectionMatrix();
  const fog=S.fog;S.fog=null;const sh=[];S.traverse(o=>{const m=o.material;if(m&&m.uniforms&&m.uniforms.fr){sh.push([m,m.uniforms.fr.value.clone()]);m.uniforms.fr.value.set(1e5,2e5)}});const vis=[];S.traverse(o=>{if(o.isSprite&&o.visible){vis.push(o);o.visible=false}});
  const ps=R.getPixelRatio(),sz=new T.Vector2();R.getSize(sz);R.setPixelRatio(1);R.setSize(w,h,false);
  R.render(S,cam);const url=R.domElement.toDataURL('image/png');
  R.setSize(sz.x,sz.y,false);R.setPixelRatio(ps);S.fog=fog;for(const o of vis)o.visible=true;for(const[m,v]of sh)m.uniforms.fr.value.copy(v);
  /* labels */
  const L=[];const add=(x,z,t,k)=>{if(x<x0||x>x1||z<z0||z>z1)return;if(L.some(q=>q.t===t&&Math.hypot(q.x-x,q.z-z)<12))return;L.push({x,z,t,k})};
  const name=id=>{const n=W.TOWN.find(q=>q.id===id)||W.CHARS.find(q=>q.id===id);return n?(n.label||n.name||id):id};
  for(const b of W.BLDS)if(b.sign)add(b.g.position.x,b.g.position.z,b.sign,'poi');
  for(const[p,t]of W.MARKS)add(p.x,p.z,t,'mark');
  for(const[t,p]of W.DESTS)if(p)add(p.x,p.z,t,'mark');
  const homes=new Map();for(const n of W.LIFE.folk){const hh=n.sc&&n.sc.home&&n.sc.home.house;if(hh){if(!homes.has(hh))homes.set(hh,[]);homes.get(hh).push(name(n.id))}}
  for(const hh of W.HOUSES){const who=homes.get(hh);add(hh.x,hh.z,who?who.join(' + ')+"'s":'Creek house (landmark)',who?'home':'mark')}
  add(W.YUKON.x,W.YUKON.z,"Trish's Yukon",'car');
  return{url,w,h,L}},[nm,x0,x1,z0,z1,px]);
 const fs=require('fs');fs.writeFileSync(D+'raw_'+nm+'.png',Buffer.from(out.url.split(',')[1],'base64'));fs.writeFileSync(D+'lab_'+nm+'.json',JSON.stringify(out.L));console.log(nm,out.w,out.h,out.L.length)}

const cp=await b.newPage();
for(const nm of['town','whole']){const fs=require('fs');const img='data:image/png;base64,'+fs.readFileSync(D+'raw_'+nm+'.png').toString('base64');const L=JSON.parse(fs.readFileSync(D+'lab_'+nm+'.json'));
 const V=views.find(v=>v[0]===nm);
 const url=await cp.evaluate(async([img,L,V,extra])=>{const [nm,x0,x1,z0,z1,px]=V;const im=new Image();im.src=img;await im.decode();const w=im.width,h=im.height,top=90,bot=120;
  const c=document.createElement('canvas');c.width=w;c.height=h+top+bot;const g=c.getContext('2d');g.fillStyle='#063a52';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,top);
  const sc=w/(x1-x0),X=x=>(x-x0)*sc,Y=z=>top+(z-z0)*sc;const fsz=nm==='town'?22:17;
  const COL={poi:['#ffc83d','#063a52'],mark:['#ff5fa2','#ffffff'],home:['#ffffff','#0f6b8c'],car:['#7a62d8','#ffffff'],road:['rgba(6,58,82,.78)','#ffffff']};
  const boxes=[];const hit=(r)=>boxes.some(q=>!(r[0]+r[2]<q[0]||q[0]+q[2]<r[0]||r[1]+r[3]<q[1]||q[1]+q[3]<r[1]));
  const lab=(x,y,t,k,size)=>{g.font='800 '+(size||fsz)+'px Nunito, Arial, sans-serif';const tw=g.measureText(t).width+18,th=(size||fsz)+12;
   let best=null;for(const[dx,dy]of[[12,-th/2],[-tw-12,-th/2],[-tw/2,-th-12],[-tw/2,12],[12,-th-6],[12,6],[-tw-12,-th-6],[-tw-12,6],[-tw/2,-th*2-14],[-tw/2,th+14],[24,-th*1.6],[-tw-24,th*.6]]){const r=[x+dx,y+dy,tw,th];if(r[0]<2||r[1]<top||r[0]+tw>w-2||r[1]+th>top+h)continue;if(!hit(r)){best=r;break}if(!best)best=r}
   if(!best)best=[x+12,y-th/2,tw,th];boxes.push(best);const[bg,fg]=COL[k];
   g.strokeStyle='rgba(6,58,82,.7)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(best[0]+tw/2,best[1]+th/2);g.stroke();
   g.fillStyle=bg;g.beginPath();g.roundRect(best[0],best[1],tw,th,th/2);g.fill();g.strokeStyle='#063a52';g.lineWidth=2;g.stroke();g.fillStyle=fg;g.textBaseline='middle';g.fillText(t,best[0]+9,best[1]+th/2+1)};
  for(const q of L){g.fillStyle='#063a52';g.beginPath();g.arc(X(q.x),Y(q.z),6,0,7);g.fill();g.fillStyle=COL[q.k][0];g.beginPath();g.arc(X(q.x),Y(q.z),4,0,7);g.fill()}
  for(const q of L.filter(q=>q.k!=='home'))lab(X(q.x),Y(q.z),q.t,q.k);for(const q of L.filter(q=>q.k==='home'))lab(X(q.x),Y(q.z),q.t,q.k,fsz-3);
  for(const[x,z,t]of extra[nm])lab(X(x),Y(z),t,'road',fsz-2);
  g.fillStyle='#fff';g.font='400 46px "Lilita One", Arial Black, sans-serif';g.textBaseline='middle';g.fillText(nm==='town'?"BRICK'S WET WORLD · THE TOWN":"BRICK'S WET WORLD · ALL OF MISTAKE BAY",24,top/2);
  g.font='800 20px Nunito, Arial';g.textAlign='right';g.fillText('↑ north: the causeway and the Bayfront',w-24,top/2);g.textAlign='left';
  const lg=[['poi','Named building'],['mark','Landmark / place'],['home','Cast home'],['car','Cast car'],['road','Road / feature']];let lx=24;g.font='800 20px Nunito, Arial';
  for(const[k,t]of lg){const tw=g.measureText(t).width+22;g.fillStyle=COL[k][0];g.beginPath();g.roundRect(lx,top+h+24,tw,34,17);g.fill();g.fillStyle=COL[k][1];g.fillText(t,lx+11,top+h+42);lx+=tw+12}
  g.fillStyle='#bfeaf0';g.font='700 17px Nunito, Arial';g.fillText('Build 36.6: every cast house shows who lives there; Main Street, the country and the island dressed. Same layout as 36.3.',24,top+h+90);
  return c.toDataURL('image/png')},[img,L,V,EXTRA]);
 fs.writeFileSync(D+'map_'+nm+'.png',Buffer.from(url.split(',')[1],'base64'))}
console.log(errs.slice(0,5));await b.close()})();

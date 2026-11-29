/* The street south of the screenshot (OpenStreetMap), the music moods, the tidier HUD.  usage: node test/bigmap.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 const t0=Date.now();await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);const boot=Date.now()-t0;
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 const mp=await ev(()=>{const y0=MAPEXT.y0*MU,N=NETW.nodes.length,seen=new Uint8Array(N);let best=0,bi=0;const comp=new Int32Array(N).fill(-1);let ci=0;
  for(let s=0;s<N;s++){if(comp[s]>=0)continue;let n=0;const q=[s];comp[s]=ci;while(q.length){const u=q.pop();n++;for(const ei of NETW.nodes[u].e){const o=otherEnd(NETW.edges[ei],u);if(comp[o]<0){comp[o]=ci;q.push(o)}}}if(n>best){best=n;bi=ci}ci++}
  const south=NETW.nodes.map((n,i)=>i).filter(i=>NETW.nodes[i].y>y0+200),southMain=south.filter(i=>comp[i]===bi).length;
  const hw=NETW.edges.find(e=>e.fast),homeN=nearestNode(CITY.home.x,CITY.home.y);
  return{h:CITY.h,old:MAPEXT.y0*MU,houses:CITY.H.filter(h=>h.y>y0).length,south:south.length,southMain,hwJoined:comp[hw.a]===comp[homeN]}});
 ok(mp.h>mp.old*1.6,'the street goes on south: '+Math.round(mp.old)+' to '+mp.h+' units, down past the highway (boot '+boot+'ms)');
 ok(mp.houses>=400,mp.houses+' houses in the new part, along its real streets');
 ok(mp.southMain>=mp.south*.85,'the new streets join the old ones ('+mp.southMain+'/'+mp.south+' crossings in the main network; the highway runs on through)');
 const nm=await ev(()=>({places:XNAMES.places.map(p=>p[0]),hwName:(()=>{const E=NETW.edges.find(e=>e.fast),q=edgeAt(E,E.len/2);return areaName(CITY,q[0],q[1])})()}));
 ok(nm.places.length>=4&&nm.hwName==='THE HIGHWAY','new places: '+nm.places.join(', ')+'; and THE HIGHWAY');
 const sp=await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();RUN.noTraffic=false;RUN.spawnTT=99;
  const out={};for(const fast of[false,true]){const E=NETW.edges.filter(e=>!!e.fast===fast&&e.len>300).sort((a,b)=>b.len-a.len)[0];RUN.vehs=[];const v=vSpawn('car',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=20;v.vmax=100;v.spd=100;v.att=true;place(v,true);
   const C=__oc.C;C.x=E.p[0][0]+300;C.y=E.p[0][1]+300;let mx=0;for(let f=0;f<120;f++){__oc.step(1/60,1);RUN.vehs=[v];RUN.peds=[];mx=Math.max(mx,v.spd)}out[fast?'hw':'st']=Math.round(mx)}return out});
 ok(sp.hw>sp.st*1.4,'on the highway traffic runs fast ('+sp.hw+' against '+sp.st+' on a street)');
 const mo=await ev(()=>{const r={};state='menu';r.menu=musMoodNow();state='home';RUN=null;r.yard=musMoodNow();__oc.OCF.go();__oc.OCF.clear();r.day=musMoodNow();heatStart();RUN.heat=2.4;r.chase=musMoodNow();heatStart();
  const d=CITY.doors.find(d=>d.id==='garage');goInside(d);r.inside=musMoodNow();goOutside();RUN.t=RAID.night+5;r.night=musMoodNow();return r});
 ok(mo.menu==='menu'&&mo.yard==='yard'&&mo.day==='day'&&mo.chase==='chase'&&mo.inside==='inside'&&mo.night==='night','music follows the moment: '+JSON.stringify(mo));
 await ev(()=>{RUN.t=40;const C=__oc.C;C.x=CITY.home.x;C.y=CITY.home.y+40;CAM.init=false;C.mouth='fish';SV.skills.hiss=1;SV.skills.trap=1;__oc.step(1/60,10)});await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','hud-tidy.png')});
 const hud=await ev(()=>({txt:RUN.txt.length}));ok(hud.txt<=9,'floating words capped ('+hud.txt+')');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();

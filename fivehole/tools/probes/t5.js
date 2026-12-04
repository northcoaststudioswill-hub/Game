const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:844,height:390}});const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);
const key=async(k,ms)=>{await p.keyboard.down(k);await p.waitForTimeout(ms||60);await p.keyboard.up(k);await p.waitForTimeout(130)};
const st=async l=>console.log(l,await p.evaluate(()=>JSON.stringify(__fh.state())));
await key('Enter');await key('Enter');await key('Enter');await st('hub');
// skate to PICK-UP station (-104,-52) from (0,30): TV cam: left = -x, up = -z
const me=()=>p.evaluate(()=>{const y=__fh.GM.P[__fh.GM.you];return[Math.round(y.x),Math.round(y.z),y.st]});
await p.keyboard.down('KeyA');await p.keyboard.down('KeyW');
for(let i=0;i<40;i++){await p.waitForTimeout(100);const m=await me();if(m[0]<-96||m[1]<-44)break}
await p.keyboard.up('KeyA');await p.keyboard.up('KeyW');console.log('me',await me(),await p.evaluate(()=>typeof HUBN!=='undefined'&&HUBN&&HUBN.id));
await p.waitForTimeout(400);await p.screenshot({path:'h_station.png'});
await key('KeyK');await st('setup');await p.screenshot({path:'setup.png'});
await key('KeyS');await key('KeyD');await key('KeyS');await key('KeyS');await key('KeyK');await st('draft');await p.waitForTimeout(200);await p.screenshot({path:'draft.png'});
await key('KeyK');await key('KeyD');await key('KeyK');await p.screenshot({path:'draft2.png'});await key('KeyL');await st('game');
await p.waitForTimeout(4300);await st('live');
// chase puck with simple controller
let shots=0;for(let i=0;i<220;i++){const s=await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you],pk=G.puck;return{x:y.x,z:y.z,px:pk.x,pz:pk.z,own:pk.own===y,st:y.st,ph:G.phase,sog:y.stats.sog,g:y.stats.g,sc:G.score}});
  if(s.ph==='over')break;const tx=s.own?124:s.px,tz=s.own?0:s.pz,dx=tx-s.x,dz=tz-s.z;
  for(const[k,on]of[['KeyD',dx>4],['KeyA',dx<-4],['KeyS',dz>4],['KeyW',dz<-4]]){if(on)await p.keyboard.down(k);else await p.keyboard.up(k)}
  if(s.own&&s.x>60&&s.st!=='wind'){await p.keyboard.down('KeyJ');await p.waitForTimeout(450);await p.keyboard.up('KeyJ');shots++}
  await p.waitForTimeout(90);if(i===60)await p.screenshot({path:'play.png'});if(i%55===0)console.log(JSON.stringify(s))}
console.log('shots tried',shots,await p.evaluate(()=>JSON.stringify(__fh.GM.P[__fh.GM.you].stats)));await st('end');
await key('Enter');await st('pause');await p.screenshot({path:'pause.png'});
console.log(errs.slice(0,8).join('\n'));await b.close()})();

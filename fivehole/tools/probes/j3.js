const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();enterHub();closeAll()});await p.waitForTimeout(1500);
const sl=ms=>p.waitForTimeout(ms);const key=async(k,h=120)=>{await p.keyboard.down(k);await sl(h);await p.keyboard.up(k)};
const R={};
// fight: ruby
await p.evaluate(()=>{const B=BANK.find(b=>b.id==='ruby'),y=GM.P[0];y.land=1;y.x=B.x;y.z=B.z-40;y.yaw=0;y.vx=y.vz=0;y.st='skate'});await sl(300);
await key('KeyJ');await sl(1100);await key('KeyJ');await sl(1100);R.fightOn=await p.evaluate(()=>SBF.on+' '+SBF.who);
for(let i=0;i<4;i++){await key('KeyJ');await sl(900)}await sl(2500);R.score=await p.evaluate(()=>SBF.me+'-'+SBF.them);
await p.screenshot({path:OUT+'/j3_fight.png'});
await p.evaluate(()=>{SBF.t=24.9});await sl(600);R.after=await p.evaluate(()=>SBF.on+' sfwins:'+(S.life.sfwins||0)+' '+TOAST.map(t=>t.s).join('|'));
// fishing
await p.evaluate(()=>{const y=GM.P[0];y.x=-200;y.z=205;openSpot('fish')});await sl(300);R.bucket=await p.evaluate(()=>MENUS.length&&MENUS[MENUS.length-1].title);
await p.evaluate(()=>{const m=MENUS[MENUS.length-1];const rows=typeof m.rows==='function'?m.rows():m.rows;rows[0].on()});await sl(300);
const caught=[];for(let round=0;round<4;round++){await p.evaluate(()=>{FSH.ph='wait';FSH.t=0;FSH.nx=.3});
 const t0=Date.now();let ph='';while(Date.now()-t0<20000){ph=await p.evaluate(()=>FSH.ph+' '+(FSH.rl?FSH.rt/FSH.rl:0));const [a,u]=ph.split(' ');
  if(a==='bite'){await key('KeyK',60)}else if(a==='reel'&&+u>.74&&+u<.9){await key('KeyK',60);await sl(80)}else if(a==='got'||a==='lost'){caught.push(a+':'+(await p.evaluate(()=>FSH.f&&FSH.f.n)));break}else if(!FS_on(a))break;await sl(25)}}
function FS_on(a){return a&&a!=='undefined'}
R.caught=caught.join(', ');R.fishLife=await p.evaluate(()=>S.life.fish||0);R.stillOn=await p.evaluate(()=>FSH.on);
await p.screenshot({path:OUT+'/j3_fish.png'});
await p.keyboard.down('KeyD');await sl(500);await p.keyboard.up('KeyD');R.left=await p.evaluate(()=>FSH.on);
// gifts and trophies
await p.evaluate(()=>{Object.assign(S.life,{jobs:10,jobdays:3,gperch:1,sfwins:3,fish:10});giftCheck()});R.gifts=await p.evaluate(()=>S.crib.gifts.join(','));R.ach=await p.evaluate(()=>['a25','a26','a27','a28','a29'].map(k=>S.ach[k]?1:0).join(''));
await p.evaluate(()=>{const y=GM.P[0];y.land=1;y.x=-130;y.z=192;y.yaw=Math.PI;GM.cam.yaw=Math.PI});await sl(2000);await p.screenshot({path:OUT+'/j3_crib.png'});
console.log(JSON.stringify(R,null,1));console.log(errs.join('\n')||'no errors');await b.close()})();

/* The restaged supers (AIR IS FREE, FIRST LIGHT, GOING LIVE, THERE IS ALWAYS ONE MORE, PATCH NOTES, LAZY RIVER, FOUR HUNDRED UNREAD) and the 23 shout and flash
   specials that each do their own thing now.  node test/finishers.js [shot dir] */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:process.env.VP?{width:+process.env.VP.split('x')[0],height:+process.env.VP.split('x')[1]}:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
const out=process.argv[2]||'/tmp/lanternbay-fin';require('fs').mkdirSync(out,{recursive:true});
const ev=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
/* specials, stepped by hand */
const sp=await ev(()=>{const L=__lb,out=[];window.__hold=1;for(const c of L.CH.concat([L.CHX.kaelg,L.CHX.vexa]))c.sp.forEach((s,slot)=>{if(s.k!=='burst')return;
 L.fight(c.id,c.id==='marcus'?'brick':'marcus','hall',{mode:'cpu',skip:1});const[a,v]=L.FT.f;a.ctl={type:'dummy',mode:0};v.ctl={type:'dummy',mode:0};a.x=-10;v.x=10;for(const q of[a,v]){q.st='idle';q.mv=null;q.t=0}L.step(1/60,5);a.yaw=1.5708;startSp(a,slot,v);L.step(1/60,120);
 out.push({n:s.n,own:!!BX[s.n],dmg:Math.round(v.max-v.hp),st:v.st,heal:a.hp>=a.max})});window.__hold=0;return out});
ok(sp.length===23&&sp.every(s=>s.own),'all 23 burst specials have their own script ('+sp.filter(s=>!s.own).map(s=>s.n).join()+')');
ok(sp.every(s=>s.n==='HI.'?s.dmg===0:s.dmg>=3&&s.dmg<=13),'every one lands from 10 away, 3 to 13 damage (HI. heals instead)');
/* the four supers, on screen */
const ONLY=process.argv[3]?process.argv[3].split(','):null;
for(const id of['gasguy','elder','nexx','algo','zeke','brick','volt','oracle','vern','mort','saphhy','ratchet','desmond','feed','vexa','corbin','trish','glenn','pappy','todd','mama','erin','ranger','thorn','derek','june','cache','louie','gary','beef','hank','merv','marcus','bottie','edric'].filter(x=>!ONLY||ONLY.includes(x))){
 await ev(id=>{__lb.SET.hazard=0;__lb.fight(id,'marcus','hall',{mode:'train',skip:1});const F=__lb.FT.f;F[0].meter=100;F[0].x=-18;F[1].x=18;F[0].z=F[1].z=0;window.__mn=F[1].hp;clearInterval(window.__iv);window.__iv=setInterval(()=>{window.__mn=Math.min(window.__mn,__lb.FT.f[1].hp)},16)},id);
 await p.waitForTimeout(300);await p.keyboard.down('KeyM');await p.waitForTimeout(90);await p.keyboard.up('KeyM');
 for(const[t,n]of[[1300,'a'],[700,'b'],[700,'c'],[600,'d']]){await p.waitForTimeout(t);await p.screenshot({path:out+'/su_'+id+'_'+n+'.png'})}
 await p.waitForTimeout(1500);const r=await ev(()=>({dmg:Math.round(__lb.FT.f[1].max-window.__mn),ov:!!__lb.FT.ov,flt:document.getElementById('gl').style.filter||'',ck:!!__lb.FT.clkfx,psc:__lb.FT.f[1].psc}));
 console.log('  '+id,JSON.stringify(r));ok(r.dmg>=20&&r.dmg<=45&&!r.ov&&!r.ck&&!r.flt&&(r.psc||1)===1,id+': 20-45 damage, the overlay is gone, sizes back to normal')}
ok(errs.length===0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' || '):''));await b.close()})();

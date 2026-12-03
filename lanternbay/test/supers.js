/* fires every fighter's super at their opposite and reports what it did; optional screenshots */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});const shots=process.argv[2]==='shots';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:640,height:360}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const ids=await p.evaluate(()=>__lb.CH.map(c=>c.id));
if(!shots){const res=await p.evaluate(()=>{window.__hold=1;const L=__lb,out=[];for(const c of L.CH){for(const guard of[0,1]){L.fight(c.id,c.opp,'hall',{mode:'cpu',skip:1});const[a,b]=L.FT.f;b.ctl={type:'dummy',mode:guard};a.ctl={type:'dummy',mode:0};a.x=-22;b.x=14;for(const q of[a,b]){q.st='idle';q.mv=null;q.t=0}L.step(1/60,5);startSuper(a,b);let n=0,mn=b.hp;while(n<60*8||((L.FT.cine||L.FT.pod)&&n<60*25)){L.step(1/60,1);n++;if(!isFinite(a.x+b.x+b.hp+a.z+b.z))throw new Error('NaN '+c.id)}
   out.push(c.id.padEnd(8)+(guard?'guard':'open ')+' dmg '+String(Math.round(b.max-b.hp)).padStart(3)+' vic '+b.st+(b.st==='out'?'(ring out)':'')+' own '+a.st+' vis '+a.vis+' haz '+L.FT.haz.length)}}return out});console.log(res.join('\n'))}
else for(const id of ids){await p.evaluate(id=>{window.__hold=0;const L=__lb;L.fight(id,L.CHX[id].opp,L.CHX[id].home,{mode:'train',skip:1});const[a,b]=L.FT.f;a.x=-24;b.x=16;a.meter=100},id);await p.waitForTimeout(250);await p.keyboard.down('KeyM');await p.waitForTimeout(200);await p.keyboard.up('KeyM');await p.waitForTimeout(1700);await p.screenshot({path:out+'/su_'+id+'.png'})}
console.log('ERR',errs.join('\n'));await b.close()})();

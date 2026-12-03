/* screenshots of what the last update added: the ten new fighters, the select screen, HASBARA's screens, the move list */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+(e.stack||'').split('\n').slice(0,3).join(' ')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const sets=[['kael','bobbys','byron','ruby','algo'],['edric','ratchet','kyron','saphhy','feed']];
for(let g=0;g<2;g++){await p.evaluate(a=>__lb.lineup(a,'hall',{yaw:.3}),sets[g]);await p.waitForTimeout(700);await p.screenshot({path:out+'/new'+g+'.png',clip:{x:0,y:120,width:1280,height:480}})}
await p.evaluate(()=>{__lb.G.mode='cpu';__lb.G.scr='select';__lb.G.t=0});await p.waitForTimeout(500);await p.screenshot({path:out+'/new_select.png'});
await p.evaluate(()=>{const L=__lb;L.fight('will','zeke','garden',{mode:'train',skip:1});const[a,b]=L.FT.f;a.x=-24;b.x=16;a.meter=100});await p.waitForTimeout(300);
await p.keyboard.down('KeyM');await p.waitForTimeout(200);await p.keyboard.up('KeyM');
for(const[n,w]of[['desk',1500],['mind',1700],['self',900],['prog',2200]]){await p.waitForTimeout(w);await p.screenshot({path:out+'/new_has_'+n+'.png'})}
await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.screenshot({path:out+'/new_pause.png'});
console.log(await p.evaluate(()=>JSON.stringify(__lb.G.pause)));
console.log('ERR',errs.join('\n'));await b.close()})();

const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(70);await p.keyboard.up(k);await p.waitForTimeout(w||150)};
const shot=n=>p.screenshot({path:out+'/'+n+'.png'});const st=async()=>JSON.stringify(await p.evaluate(()=>__lb.state()));
// supers and specials, player-driven with keys
const sup=async(a,bb,stg,name,wait)=>{await p.evaluate(x=>{__lb.fight(x[0],x[1],x[2],{mode:'train',skip:1});__lb.FT.f[0].meter=100;__lb.FT.f[0].x=-30;__lb.FT.f[1].x=20},[a,bb,stg]);await p.waitForTimeout(300);await key('KeyM',wait[0]);await shot(name+'a');await p.waitForTimeout(wait[1]);await shot(name+'b')};
await sup('will','zeke','data','hasbara',[500,1100]);await sup('bibi','glenn','hall','war',[500,1900]);await sup('erin','june','garden','erin',[500,1300]);await sup('oracle','mort','lantern','orc',[500,1300]);
// specials
await p.evaluate(()=>{__lb.fight('bibi','glenn','sunkeep',{mode:'train',skip:1})});await p.waitForTimeout(300);await key('KeyU',260);await shot('sp1');await p.waitForTimeout(900);await key('KeyN',200);await shot('sp2');
// throw + ring out on the pier: put victim near the edge
await p.evaluate(()=>{__lb.fight('marcus','brick','pier',{mode:'train',skip:1});const[a,b]=__lb.FT.f;a.x=-8;a.z=14;b.x=0;b.z=20;__lb.FT.cfg.mode='cpu';__lb.FT.f[1].ctl={type:'dummy',mode:0}});await p.waitForTimeout(400);
await p.keyboard.down('KeyS');await key('KeyI',700);await p.keyboard.up('KeyS');await shot('launch');for(let i=0;i<3;i++)await key('KeyJ',160);await p.waitForTimeout(900);await shot('ringout');console.log(await st());
// versus flow with 2 keyboards
await p.evaluate(()=>__lb.go('menu'));await p.waitForTimeout(200);await key('KeyK',400);await key('Numpad5',300);await shot('vsjoin');
await key('KeyK',200);await key('ArrowRight');await key('ArrowDown');await key('Numpad5',1200);console.log(await st());await key('KeyJ',300);await key('KeyK',800);await shot('vs2');console.log(await st());
// quick KO to result: 
await p.waitForTimeout(3500);await p.evaluate(()=>{__lb.FT.f[1].hp=1;__lb.FT.f[1].wins=0;__lb.FT.f[0].wins=1;__lb.FT.f[0].x=-10;__lb.FT.f[1].x=10;__lb.FT.f[0].z=__lb.FT.f[1].z=0});await p.waitForTimeout(200);for(let i=0;i<4;i++)await key('KeyL',200);await p.waitForTimeout(1200);await shot('ko');await p.waitForTimeout(2600);await shot('winq');await p.waitForTimeout(3800);await shot('result');console.log(await st());
// arcade
await p.evaluate(()=>__lb.go('menu'));await key('KeyS');await key('KeyS');await key('KeyK',400);await key('KeyY',200);await key('KeyK',1500);await shot('arcvs');console.log(await st(),await p.evaluate(()=>JSON.stringify(__lb.G.arc)));
console.log('ERR',errs.join('\n'));await b.close()})();

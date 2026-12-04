/* walks every screen at three window shapes and saves pictures to /tmp/lanternbay-ui */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-ui';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
/* node test/ui.js desk walks the same screens at desktop sizes: 1080p, a small laptop, an ultrawide */
const SIZES=process.argv[2]==='desk'?[['d',1920,1080],['l',1366,768],['u',2560,1080]]:[['w',960,540],['s',800,600],['p',844,390]];
for(const [tag,w,h] of SIZES){const p=await b.newPage({viewport:{width:w,height:h}});
 p.on('pageerror',e=>errs.push(tag+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(tag+': '+m.text())});
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
 const key=async(k,t)=>{await p.keyboard.down(k);await p.waitForTimeout(70);await p.keyboard.up(k);await p.waitForTimeout(t||160)};
 const shot=n=>p.screenshot({path:out+'/'+tag+'_'+n+'.png'});const ev=(f,a)=>p.evaluate(f,a);
 await shot('01title');await key('KeyK',400);await key('Numpad5',300);await shot('01who');await key('KeyK',200);await key('Numpad5',900);await shot('02menu');
 for(let i=0;i<3;i++)await key('KeyS');await shot('03menu_train');
 await ev(()=>__lb.go('how'));await p.waitForTimeout(250);await shot('04how');
 await ev(()=>__lb.go('opt'));await p.waitForTimeout(250);await shot('05opt');
 /* versus: nobody has joined, then both picking */
 await ev(()=>__lb.go('menu'));await p.waitForTimeout(200);await key('KeyK',500);await shot('06sel_vs');
 await ev(()=>{const G=__lb.G;G.p[0].cur=18;G.t=5});await p.waitForTimeout(300);await shot('07sel_cursor_byron');
 await ev(()=>{const G=__lb.G;G.p[0].cur=39;});await p.waitForTimeout(300);await shot('08sel_cursor_kyron');
 /* vs cpu: pick, see the opposite offered, then stage */
 await ev(()=>__lb.go('menu'));await p.waitForTimeout(200);await key('KeyS');await key('KeyK',500);
 await ev(()=>{__lb.G.p[0].cur=13});await p.waitForTimeout(200);await key('KeyK',400);await shot('09sel_p1_picked');await key('KeyK',1300);await shot('10stage');
 for(const i of[6,7,16,19]){await ev(i=>{__lb.G.stCur=i;__lb.G.t=1},i);await p.waitForTimeout(400);await shot('11stage_'+i)}
 await key('KeyK',900);await shot('12vs');
 await ev(()=>__lb.fight('byron','june','debate',{}));await p.waitForTimeout(700);await shot('13intro');await p.waitForTimeout(1500);await shot('14fight_callout');
 await ev(()=>{const F=__lb.FT.f;F[0].meter=100;F[1].meter=60;F[0].hp=40;F[1].hp=70});await p.waitForTimeout(300);await shot('15hud_meter');
 await key('Enter',300);await shot('16pause');await key('KeyS');await key('KeyK',300);await shot('17movelist_p1');await key('KeyD',300);await shot('18movelist_p2');await key('KeyL',200);await key('KeyL',200);
 await ev(()=>__lb.fight('will','zeke','garden',{mode:'train'}));await p.waitForTimeout(2500);await key('Enter',300);await shot('19pause_training');await key('Enter',200);
 /* a result, an arcade result, the ending */
 await ev(()=>{__lb.SET.rounds=1;__lb.fight('kael','edric','cinder',{cpu0:5,lvl:1,skip:1})});await p.waitForTimeout(600);await ev(()=>{__lb.FT.f[1].hp=1});await p.waitForTimeout(12000);await shot('20result');
 await ev(()=>{__lb.fight('gvir','todd','prison',{mode:'arcade',cpu0:5,lvl:1,skip:1});__lb.FT.f[1].hp=1});await p.waitForTimeout(9000);await shot('21result_arcade');
 await ev(()=>{__lb.go('ending')});await p.waitForTimeout(1200);await shot('22ending');
 /* the newer screens */
 await ev(()=>{__lb.go('arcmenu');__lb.G.sel=4});await p.waitForTimeout(400);await shot('23arcmenu');
 await ev(()=>{__lb.go('how');__lb.G.howP=3});await p.waitForTimeout(300);await shot('24how_modes');
 await ev(()=>{__lb.go('rec')});await p.waitForTimeout(300);await shot('25records');
 await ev(()=>{const G=__lb.G;G.mode='cage';G.p[0]={dev:__lb.DEV.kb1,ch:null,cur:0};G.p[1]={dev:null,ch:null,cur:5};__lb.go('select')});await p.waitForTimeout(500);await shot('26sel_cage');
 await ev(()=>{window.__hold=1;const L=__lb;L.SET.rounds=1;L.fight('marcus','louie','ribcage',{mode:'cage',skip:1});const[a,o]=L.FT.f;a.ctl={type:'dev',dev:L.DEV.kb1};o.ctl={type:'dummy',mode:0};o.ld=[20,8,14,0];a.ld=[10,0,0,22];L.step(1/60,4);window.__hold=0});await p.waitForTimeout(600);await shot('27cage_hud');
 await ev(()=>{window.__hold=1;const L=__lb,[a,o]=L.FT.f;o.lost=15;o.hp=0;let n=0;while(!L.FT.fin&&n<200){L.step(1/30,1);n++}L.step(1/30,8);window.__hold=0});await p.waitForTimeout(250);await shot('28cage_prompt');
 await ev(()=>{window.__hold=1});
 console.log(tag,await ev(()=>__lb.G.scr));await p.close()}
console.log('ERR',errs.slice(0,8).join('\n'));await b.close()})();

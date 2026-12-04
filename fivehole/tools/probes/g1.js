const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
await p.goto(GAME+'');await p.waitForTimeout(600);await p.evaluate(()=>frame(performance.now()));await p.keyboard.press('Enter');await p.waitForTimeout(100);
const r=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();S.set.ctl=0;startGame({mode:'s3',tier:3,mates:['erin','june'],bet:0,boost:-1});RS=1;layout();const G=GM,out=[];
 const st=n=>{for(let i=0;i<n;i++){pollInput(DT);__fh.step(1)}};st(220);G.phase='live';const y=G.P[G.you],o=G.P.find(q=>q.team!==y.team);G.puck.own=o;
 knock(y,o,30);out.push('hit '+y.st);st(130);out.push('after '+y.st+' can='+canScrap(y));
 __fh.KEYS.KeyI=true;st(2);__fh.KEYS.KeyI=false;st(10);out.push('phase '+G.phase+' fight='+(G.fight?G.P[G.fight.a].name+' v '+G.P[G.fight.b].name:'none'));
 // play it: mash jab, then a big one, a block, a grab, a special
 const press=(k,n)=>{__fh.KEYS[k]=true;st(2);__fh.KEYS[k]=false;st(n||20)};st(80);press('KeyJ');press('KeyJ',8);press('KeyJ');press('KeyK',50);__fh.KEYS.KeyL=true;st(40);const blk=y.st;__fh.KEYS.KeyL=false;press('ShiftLeft',60);press('KeyI',60);
 out.push('mid '+JSON.stringify(G.fight&&{hp:G.fight.hp,mt:G.fight.mt.map(v=>v|0),blk}));
 for(let i=0;i<60*40&&G.phase==='fight';i++){if(i%20===0){__fh.KEYS.KeyJ=!__fh.KEYS.KeyJ}if(G.fight&&G.fight.fin&&G.fight.fin.s===0&&i%7===0)__fh.KEYS.KeyI=!__fh.KEYS.KeyI;st(1)}
 out.push('end phase '+G.phase+' you box='+(y.box|0)+' fw='+(y.stats.fw|0)+' fins='+(S.life.fins|0));render(DT);return out.join('\n')});console.log(r);
console.log(errs.join('\n')||'no errors');await b.close()})();

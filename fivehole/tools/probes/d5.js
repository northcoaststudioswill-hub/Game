const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(400);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3});
console.log('ONE hold+aim',await p.evaluate(()=>{__fh.start({mode:'dr',drill:'one',tier:3});const ev=[];let last=0;for(let i=0;i<60*62&&__fh.GM.phase!=='over';i++){const G=__fh.GM,y=G.P[G.you],IN=__fh.IN,pk=G.puck;const side=(Math.floor(i/200)%2?1:-1);
 const hx=70-y.x,hz=12*side-y.z,hl=Math.hypot(hx,hz);if(pk.to===y||pk.own===y){IN.mx=side;IN.my=-.2}else{IN.mx=hl>6?hz/hl:0;IN.my=hl>6?-hx/hl:0}IN.cur.dash=false;IN.cur.b=pk.own!==y;__fh.step(1);if(y.stats.sog!==last&&ev.length<6){ev.push(i+':'+Math.round(pk.x)+','+Math.round(pk.z)+' v'+Math.round(pk.vx)+','+Math.round(pk.vz));last=y.stats.sog}}return __fh.GM.dr.pts+' goals, sog '+__fh.GM.P[0].stats.sog+' '+ev.join(' | ')}));
console.log(errs.join('\n')||'no errors');await b.close()})();

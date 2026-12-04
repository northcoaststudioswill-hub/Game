const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const out={booth:[],says:[],riv:0,res:[]};
 for(let k=0;k<3;k++){__fh.start({mode:'s3',tier:3,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;out.riv=G.rv.map(a=>a[0].name+'/'+a[1].name).join(',');let seen=0;
  for(let i=0;i<60*400&&__fh.SCR==='match'&&G.phase!=='over';i++){__fh.step(1);if(G.phase==='replay')rpEnd();
   for(;seen<G.ev.length;seen++){const e=G.ev[seen];if(e.k==='b')out.booth.push(e.a+' | '+e.b);if(e.k==='y'&&/\{T\}/.test(e.s))out.says.push('UNFILLED '+e.s);else if(e.k==='y')out.says.push(G.P[e.i].name+': '+e.s)}}
  for(let i=0;i<60*20&&__fh.SCR==='match';i++)__fh.step(1);
  out.res.push(JSON.stringify(__fh.S.rv));while(__fh.MENUS.length)__fh.MENUS.pop()}
 out.booth=out.booth.filter(s=>/PERSONAL|BAD BLOOD|SHIFT|WATCH|LEVELS/.test(s));out.says=out.says.slice(-25);return JSON.stringify(out,null,1)});console.log(r);
console.log(errs.join('\n')||'no errors');await b.close()})();

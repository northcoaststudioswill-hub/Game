const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const C={acts:{},res:{},fin:0,dur:[],hp:[]};
 const oP=pop;window.pop=function(w){C.res[w]=(C.res[w]||0)+1;return oP.apply(this,arguments)};const oK=fightKO;window.fightKO=function(){C.res.KO=(C.res.KO||0)+1;return oK.apply(this,arguments)};const oS=fStart;window.fStart=function(F,s,p,k){C.acts[k]=(C.acts[k]||0)+1;return oS.apply(this,arguments)};
 const cast=['will','erin','louie','bottie','gasguy','corbin','marcus','mama','zeke','brick'];
 for(let k=0;k<10;k++){__fh.start({mode:'s3',tier:3,mates:[cast[k],'june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;
  for(let i=0;i<200;i++)__fh.step(1);G.phase='live';const a=G.P.find(q=>q.team===0&&q.ch.id===cast[k])||G.P[1],bb=G.P.find(q=>q.team===1);G.fq={a:a.i,b:bb.i,t:G.t};
  let n=0;for(;n<60*40&&(G.phase==='fight'||n<5);n++){__fh.step(1);if(G.fight&&G.fight.fin&&G.fight.fin.done===2)C.fin++}
  C.dur.push((n/60).toFixed(1));while(__fh.MENUS.length)__fh.MENUS.pop()}
 return JSON.stringify(C)});console.log(r);
console.log(errs.join('\n')||'no errors');await b.close()})();

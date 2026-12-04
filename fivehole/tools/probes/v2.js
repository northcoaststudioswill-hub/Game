const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
// old save without badge fields still works
console.log('init',await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const S=__fh.S;delete S.bd;delete S.bp;delete S.bxp;__fh.hub();return JSON.stringify({bp:S.bp})}));
// earn: play a full AI game as you, see results lines
console.log('earn',await p.evaluate(()=>{__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;for(let i=0;i<60*600&&__fh.SCR==='match';i++)__fh.step(1);
 const m=__fh.MENUS[__fh.MENUS.length-1];const rows=m?m.rows.filter?m.rows:m.rows():[];const R=(typeof m.rows==='function'?m.rows():m.rows).filter(r=>/SMARTS|POINT/.test(r.t)).map(r=>r.t+' | '+r.r);return __fh.SCR+' '+JSON.stringify(R)+' xp '+JSON.stringify(__fh.S.bxp)+' pts '+JSON.stringify(__fh.S.bp)}));
// buy through the menu
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.hub();const S=__fh.S;S.bp={F:5,H:3,P:0,D:1};S.up.sht=6});
await p.evaluate(()=>{badgesMenu()});await p.evaluate(()=>__fh.render());await p.screenshot({path:'v_badges.png'});
console.log('buy',await p.evaluate(()=>{const m=__fh.MENUS[__fh.MENUS.length-1];const rows=m.rows();const f=n=>rows.find(r=>r.t===n);
 const out=[];f("SNIPER'S EYE").on();out.push(JSON.stringify(__fh.S.bd));const r2=m.rows();r2.find(r=>r.t==="SNIPER'S EYE").on();out.push(JSON.stringify(__fh.S.bd)+' F'+__fh.S.bp.F);
 m.rows().find(r=>r.t==='PICKPOCKET').on();out.push('pick '+JSON.stringify(__fh.S.bd)+' toast '+__fh.TOAST.map(t=>t.s).join('/'));
 m.rows().find(r=>r.t==='VISION').on();out.push('vision(no pts) '+(__fh.S.bd.vision|0));return out.join(' ; ')}));
// effects: spread with and without snipe, wind-up speed with quick
console.log('fx',await p.evaluate(()=>{const S=__fh.S;const run=(bd)=>{S.bd=bd;__fh.start({mode:'fs',tier:2});const G=__fh.GM;__fh.step(240);G.phase='live';const y=G.P[G.you];return [y.bd&&JSON.stringify(y.bd),bl(y,'snipe'),bl(y,'quick')]};
 const a=run({});const c=run({snipe:4,quick:3});const n=(()=>{S.bd={snipe:4};__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1,net:null});return __fh.GM.P.filter(q=>q.bd).length})();return JSON.stringify({a,c,carriers:n})}));
// statistical: wrist shot spread with snipe 0 vs 4 (shots from same spot, record where the puck crosses the goal line z)
console.log('spread',await p.evaluate(()=>{const S=__fh.S;S.set.ctl=0;const res={};for(const lv of [0,4]){S.bd={snipe:lv};const zs=[];for(let k=0;k<80;k++){__fh.start({mode:'fs',tier:2});const G=__fh.GM;__fh.step(240);G.phase='live';const y=G.P[G.you];if(G.G[1])G.G[1].x=999;if(G.G[0])G.G[0].x=999;
 const d=tdir(y.team);y.x=60*d;y.z=0;y.vx=y.vz=0;y.yaw=d*1.5708;y.st='skate';G.puck.own=y;y.chg=1;shoot(y,1);let z=null;for(let i=0;i<60;i++){__fh.step(1);if(Math.abs(G.puck.x)>=114&&z===null){z=G.puck.z}}if(z!==null)zs.push(z)}
 const m=zs.reduce((a,b)=>a+b,0)/zs.length;res[lv]=(Math.sqrt(zs.reduce((a,b)=>a+(b-m)**2,0)/zs.length)).toFixed(2)+' n'+zs.length}S.bd={};return JSON.stringify(res)}));
console.log(errs.join('\n')||'no errors');await b.close()})();

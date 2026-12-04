const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const W=+process.argv[2]||390,H=+process.argv[3]||844;
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(800);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:3,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForTimeout(3500);
const info=await p.evaluate(()=>{const q=id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return id+':'+[r.left,r.top,r.width,r.height].map(Math.round)+' '+getComputedStyle(e).display};
 return [document.body.className,q('pad'),q('stickzone'),q('rzone'),q('stage'),GM.phase,S.set.ctl].join(' | ')});console.log(info);
const cdp=await ctx.newCDPSession(p);
const touch=async(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
// left stick at lower-left
const lx=+(process.env.LX||150),ly=H-+(process.env.LY||200);
console.log('hit L', await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e&&(e.id||e.className)},[lx,ly]));
const me=await p.evaluate(()=>{const y=GM.P.find(q=>q.human);return [y.x|0,y.z|0]});
await touch('touchStart',[{x:lx,y:ly,id:1}]);for(let i=0;i<10;i++){await touch('touchMove',[{x:lx+40,y:ly-5,id:1}]);await p.waitForTimeout(80)}
console.log('TS',await p.evaluate(()=>JSON.stringify({x:TS.x,y:TS.y,id:TS.id,mx:IN.mx})),'me',me,'->',await p.evaluate(()=>{const y=GM.P.find(q=>q.human);return [y.x|0,y.z|0]}));
await touch('touchEnd',[]);
// right stick
const r=[W-+(process.env.RX||60),H-+(process.env.RY||230)];
console.log('hit R', await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e&&(e.id||e.className)},r));
await touch('touchStart',[{x:r[0],y:r[1],id:2}]);await touch('touchMove',[{x:r[0],y:r[1]-40,id:2}]);await p.waitForTimeout(100);
console.log('TSr',await p.evaluate(()=>JSON.stringify({rx:TS.rx,ry:TS.ry,rid:TS.rid,IRY:IN.ry})));
await touch('touchEnd',[]);

console.log(errs.join('\n')||'no errors');await b.close()})();

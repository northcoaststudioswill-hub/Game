const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const out=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;const K=__fh.KEYS,R={};
 const S1=n=>{for(let i=0;i<(n||1);i++){pollInput(1/60);__fh.step(1)}};const nm=()=>__fh.GM.P[__fh.GM.you].name;
 // default: off
 __fh.S.set.line=0;__fh.start({mode:'s3',tier:1,mates:['erin','june']});__fh.step(200);{const G=__fh.GM,y=G.P[G.you],m=G.P.find(q=>q.team===0&&q!==y);G.phase='live';G.puck.own=y;S1(2);pass(y,m);S1(30);R.offAfterPass=nm()}
 __fh.S.set.line=1;__fh.start({mode:'s3',tier:1,mates:['erin','june']});__fh.step(200);let G=__fh.GM;const me=G.me;G.phase='live';
 {const y=G.P[G.you],m=G.P.find(q=>q.team===0&&q!==y),pk=G.puck;for(const q of G.P)if(q.team===1){q.x=-tdir(0)*100;q.z=60}pk.own=y;pk.gown=null;S1(2);pass(y,m);S1(1);R.passSwitch={inFlight:nm(),to:pk.to&&pk.to.name};S1(30);R.passSwitch.after=nm()}
 // defense: opponent carries near a linemate far from you
 {const d=tdir(0),y=G.P[G.you],o=G.P.find(q=>q.team===1),ms=G.P.filter(q=>q.team===0&&q!==y),pk=G.puck;G.phase='live';y.x=d*100;y.z=50;ms[0].x=-d*40;ms[0].z=0;ms[1].x=d*60;ms[1].z=-50;o.x=-d*50;o.z=5;pk.own=o;pk.gown=null;S1(60);R.defSwitch={now:nm(),expect:ms[0].name}}
 // PASS without the puck: nearest to the puck
 {const d=tdir(0),y=G.P[G.you],o=G.P.find(q=>q.team===1),ms=G.P.filter(q=>q.team===0&&q!==y),pk=G.puck;G.swT=G.t;y.x=-d*60;y.z=0;ms[0].x=d*10;ms[0].z=40;ms[1].x=d*90;ms[1].z=10;o.x=d*80;o.z=10;pk.own=o;pk.x=o.x;pk.z=o.z;K.KeyK=true;S1(1);K.KeyK=false;S1(1);R.passKey={now:nm(),expect:ms[1].name}}
 // a minute of play, nobody touching anything: how often does control jump?
 {let sw=0,last=G.you;for(let f=0;f<3600;f++){S1(1);if(G.you!==last){sw++;last=G.you}}R.minute={switches:sw,score:G.score.join('-'),me:G.P[me].name}}
 // results follow your own skater
 {G.P[me].stats.g=2;G.score=[G.to+1,0];G.phase='over';G.pt=9;G.over={win:0};S1(5);matchDone&&0;R.results=__fh.SCR}
 return JSON.stringify(R)});
console.log(out);
// tap a teammate to switch (no puck)
const tb=await p.evaluate(()=>{__fh.S.set.line=1;__fh.start({mode:'s3',tier:1,mates:['erin','june']});__fh.step(200);const G=__fh.GM;G.phase='live';const y=G.P[G.you],m=G.P.find(q=>q.team===y.team&&q!==y),o=G.P.find(q=>q.team!==y.team);G.puck.own=o;G.swT=G.t+99;
 for(const q of G.P)if(q.team!==y.team){q.x=-tdir(y.team)*100;q.z=-60}m.x=y.x+tdir(y.team)*40;m.z=y.z+20;o.x=-tdir(y.team)*100;__fh.render();const h=26*SKS*(FM[m.ch.id]?FM[m.ch.id].s:1),q=project(m.x,h*.5,m.z),st=document.getElementById('stage').getBoundingClientRect();
 return {x:st.left+q.x/VW*st.width,y:st.top+q.y/VH*st.height,mate:m.name}});
await p.mouse.click(tb.x,tb.y);await p.waitForTimeout(120);tb.now=await p.evaluate(()=>__fh.GM.P[__fh.GM.you].name);console.log('tap',JSON.stringify(tb));
await p.waitForTimeout(400);await p.screenshot({path:OUT+'/line.png'});
console.log(errs.join('\n')||'no errors');await b.close()})();

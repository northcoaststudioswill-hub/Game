const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.53 penalty shots: a check from behind on a breakaway gives one (picture of the setup), it plays out and ends in a faceoff or
// a goal; not in RUCKUS; and how often it happens in 6 minutes of AI v AI 3 on 3
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:960,height:540}})).newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);const out={};
const setup=mode=>p.evaluate(mode=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();__fh.start({mode,tier:1,mates:['erin','june'],bet:0,boost:-1});__fh.step(240);
 const G=__fh.GM,pk=G.puck,y=G.P[G.you],d=tdir(y.team),foe=G.P.find(q=>q.team!==y.team&&!q.goalie);G.phase='live';
 for(const q of G.P)if(!q.goalie&&q!==y&&q!==foe){q.x=-d*80;q.z=40}y.x=d*30;y.z=0;y.vx=d*40;y.vz=0;pk.own=y;pk.x=y.x+d*3;pk.z=0;foe.x=y.x-d*25;foe.z=0;foe.vx=d*60;foe.vz=0;foe.box=0;foe.st='skate';foe.attr.chk=99;
 for(let i=0;i<3;i++)matchStep(1/60);const brk=!!G.brk;let tries=0;while(!G.ps&&tries<30){foe.x=y.x-d*6;foe.z=y.z;foe.hitDone=false;doCheck(foe);tries++}
 return{brk,ps:!!G.ps,tries,shooter:G.ps&&G.ps.p.name,fouler:foe.name,pen:foe.box,mode}},mode);
out.s3=await setup('s3');console.log(JSON.stringify(out.s3));await p.clock.runFor(700);await p.screenshot({path:OUT+'/ps1_setup.png'});
out.s3.parked=await p.evaluate(()=>{const G=__fh.GM;return G.P.filter(q=>!q.goalie&&(!G.ps||q!==G.ps.p)).map(q=>Math.round(q.z)).join(',')});
out.s3.end=await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you];y.human=null;let f=0;const sc=G.score.slice();while(G.ps&&f<60*12){matchStep(1/60);f++}return{secs:+(f/60).toFixed(1),phase:G.phase,goal:G.score[0]+G.score[1]>sc[0]+sc[1],ps:!!G.ps}});
out.r3=await setup('r3');
// natural: 6 minutes AI v AI
out.nat=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();closeAll();__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});const G=__fh.GM;G.P[G.you].human=null;G.to=99;
 let n=0,g=0,brk=0,lb=null;const f0=psStart;window.psStart=function(a,b){n++;return f0(a,b)};let wasPs=false;const sc=()=>G.score[0]+G.score[1];let s0=sc();
 for(let i=0;i<60*360;i++){matchStep(1/60);if(G.brk&&G.brk!==lb){brk++;lb=G.brk}if(wasPs&&!G.ps&&sc()>s0)g++;s0=sc();wasPs=!!G.ps;if(G.phase==='over')break}
 return{ps:n,psGoals:g,breakaways:brk,score:G.score}});
console.log(JSON.stringify(out,null,1));console.log(errs.length?errs:'no errors');await b.close()})();

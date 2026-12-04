const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const file=process.argv[2]||__P.resolve(__dirname,OUT+'/../index.html'),only=process.argv[3];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file://'+file);await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const out=await p.evaluate((only)=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;const K=__fh.KEYS,R={};
 const S1=n=>{for(let i=0;i<(n||1);i++){pollInput(1/60);__fh.step(1)}};
 __fh.start({mode:'s3',tier:2,mates:['erin','june']});__fh.step(200);
 if(!only){
 // 1. pass to a CPU mate in the slot: does he one-time it?
 let ot=0,tries=20;for(let k=0;k<tries;k++){const G=__fh.GM;G.phase='live';const d=tdir(0),y=G.P[G.you],m=G.P.find(q=>q.team===0&&q!==y),pk=G.puck;
  for(const q of G.P){q.st='skate';q.box=0;q.vx=q.vz=0;if(q.team===1){q.x=-d*60+k;q.z=60}}
  y.x=d*(GX-55);y.z=40;m.x=d*(GX-38);m.z=-12;pk.own=y;pk.gown=null;m.ai.t=0;S1(2);pass(y,m);let got=false;
  for(let f=0;f<50;f++){S1(1);if(pk.hot&&pk.shooter===m&&pk.onet){got=true;break}if(pk.own===m&&GM.t-m.recvAt>.1)break}if(got)ot++;S1(200)}
 R.cpuOneTimer={tries,ot};
 // 2. carry with room: do they shout?
 {const G=__fh.GM;G.phase='live';const d=tdir(0),y=G.P[G.you],pk=G.puck;for(const q of G.P){q.st='skate';q.box=0;if(q.team===1){q.x=-d*100;q.z=60}}y.x=d*20;y.z=0;pk.own=y;pk.gown=null;
  G.ev.length=0;let says=[];for(let f=0;f<300;f++){pk.own=y;y.vx=y.vz=0;for(const q of G.P)if(q.team===1){q.x=-d*100;q.z=60}S1(1);for(const e of G.ev)if(e.k==='y'&&!says.includes(e.n)){says.push(e.n)}}
  R.calls={in5s:says.length,lines:G.ev.filter(e=>e.k==='y').map(e=>e.s).slice(-3),pick:passPick(y)&&passPick(y).name,callers:G.P.filter(q=>q.team===0&&G.t-q.callT<1.2).map(q=>q.name)}}
 // 3. give and go
 let gg=0;tries=12;for(let k=0;k<tries;k++){const G=__fh.GM;G.phase='live';const d=tdir(0),y=G.P[G.you],m=G.P.find(q=>q.team===0&&q!==y),pk=G.puck;
  for(const q of G.P){q.st='skate';q.box=0;q.vx=q.vz=0;if(q.team===1){q.x=-d*80;q.z=70}}
  y.x=-d*10;y.z=-20;m.x=d*20;m.z=30;pk.own=y;pk.gown=null;S1(2);pass(y,m);let back=false;
  for(let f=0;f<170;f++){y.vx=d*55;y.vz=4;S1(1);if(pk.to===y||pk.own===y&&f>20){back=true;break}}if(back)gg++;S1(120)}
 R.giveAndGo={tries,back:gg};}
 // 4. room for the support men: an all-computer game, average distance from each off-puck attacker to the nearest defender
 __fh.auto();let sum=0,n=0,goals=0;const G=__fh.GM;for(let f=0;f<60*90;f++){__fh.step(1);const pk=G.puck,c=pk.own;if(G.phase==='live'&&c&&!c.goalie){for(const q of G.P)if(q.team===c.team&&q!==c&&q.box<=0){let od=1e9;for(const o of G.P)if(o.team!==c.team&&o.box<=0)od=Math.min(od,dist(q,o));sum+=od;n++}}}
 R.room={avgOpenDist:+(sum/n).toFixed(1),score:G.score.join('-'),sog:G.P.reduce((a,q)=>a+q.stats.sog,0)};
 return JSON.stringify(R)},only);
console.log(out);console.log(errs.join('\n')||'no errors');await b.close()})();

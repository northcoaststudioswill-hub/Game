const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// an Xbox pad, NHL 14 Skill Stick layout, every input the manual lists, through real frames
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:960,height:540}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.addInitScript(()=>{const gp={connected:true,id:'Xbox 360 Controller',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};window.__gp=gp;navigator.getGamepads=()=>[gp];
 window.__BT={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,BACK:8,START:9,LS:10,RS:11,UP:12,DOWN:13,LEFT:14,RIGHT:15};
 window.press=(k,on)=>{const b=gp.buttons[__BT[k]];b.pressed=on;b.value=on?1:0};window.axes=(lx,ly,rx,ry)=>{gp.axes=[lx,ly,rx,ry]}});
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;__fh.S.set.line=0;__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
const sl=ms=>p.waitForTimeout(ms);const P=(k,on)=>p.evaluate(([k,on])=>press(k,on),[k,on]);const A=(a)=>p.evaluate(a=>axes(...a),a);
const tap=async(k,ms=90)=>{await P(k,true);await sl(ms);await P(k,false);await sl(80)};
const clean=o=>p.evaluate(o=>{const G=GM,y=G.P[G.you],d=tdir(y.team);G.phase='live';G.fight=null;G.fq=null;G.score=[0,0];for(const q of G.P){q.st='skate';q.t=0;q.box=0;q.vx=q.vz=0;q.cdD=q.cdM=q.cdC=q.cdP=0;q.lax=0;q.stam=100;q.cutT=-9;q.fakeAt=0}
 y.x=(o.x||0)*d;y.z=0;y.yaw=d>0?1.5708:-1.5708;y.vx=d*(o.v||0);for(const q of G.P)if(q!==y){q.x=-d*130;q.z=q.team?70:-70}const pk=G.puck;pk.to=null;pk.sauce=false;
 if(o.mate){const m=G.P.find(q=>q.team===y.team&&q!==y);m.x=y.x+d*o.mate[0];m.z=o.mate[1]}
 if(o.opp){const c=G.P.find(q=>q.team!==y.team);c.x=y.x+d*o.opp[0];c.z=o.opp[1]||0;c.yaw=-y.yaw;window.__c=c}
 pk.own=o.puck===false?(o.opp?window.__c:null):y;y.mvName='';y.mvShowT=0;window.__s=[];window.__pk=[];window.__fl={};
 const f=()=>{const Y=GM.P[GM.you];if(__s[__s.length-1]!==Y.st)__s.push(Y.st);if(Y.mvShowT>0)__fl.mv=Y.mvName;if(Y.in.strafe)__fl.strafe=1;if(Y.in.vision)__fl.vision=1;if(Y.in.protect)__fl.protect=1;if(Y.in.turbo)__fl.turbo=1;if(GM.puck.sauce)__fl.sauce=1;if(Y.in.passK&&Y.in.a)__fl.passK=Y.in.passK;if(window.__on)requestAnimationFrame(f)};window.__on=1;f()},o);
const rd=()=>p.evaluate(()=>{window.__on=0;const pk=GM.puck,y=GM.P[GM.you];return __s.join('>')+' '+JSON.stringify(__fl)+' own:'+(pk.own?pk.own.name:'-')+(pk.to?' to:'+pk.to.name:'')+' yaw:'+y.yaw.toFixed(2)+' play:'+GM.playc});
const R={};
await clean({mate:[45,10]});await sl(150);await tap('RT',80);await sl(250);R['RT tap: pass (soft)']=await rd();
await clean({mate:[60,10]});await sl(150);await tap('RT',450);await sl(250);R['RT hold: hard pass']=await rd();
await clean({mate:[60,10]});await sl(150);await A([0,-1,0,0]);await tap('RB',90);await A([0,0,0,0]);await sl(250);R['RB tap + LS: saucer']=await rd();
await clean({mate:[-40,6],v:50});await sl(150);await tap('RB',90);await sl(250);R['RB tap, LS let go: drop pass']=await rd();
await clean({});await sl(150);await P('RB',true);await sl(80);await A([0,0,0,-1]);await sl(120);await A([0,0,0,0]);await P('RB',false);await sl(300);R['RB hold + RS up: dump']=await rd();
await clean({mate:[50,10]});await sl(150);await A([0,0,0,1]);await sl(300);await tap('RT',60);await A([0,0,0,0]);await sl(300);R['RS down + RT: slap pass']=await rd();
await clean({v:40});await sl(150);await tap('LT',90);await sl(400);R['LT tap: spin']=await rd();
await clean({});await sl(150);await A([1,0,0,0]);await P('LT',true);await sl(600);R['LT hold + LS side: vision']=await rd();await P('LT',false);await A([0,0,0,0]);
await clean({});await sl(150);await P('A',true);await sl(300);R['A hold: protect']=await rd();await P('A',false);
await clean({});await sl(150);await tap('RS',60);await sl(500);R['RS click: fake shot']=await rd();
await clean({});await sl(150);await A([0,-1,0,0]);await P('LS',true);await sl(300);R['LS click hold: hustle']=await rd();await P('LS',false);await A([0,0,0,0]);
await clean({});await sl(150);await A([0,0,0,-1]);await sl(120);await A([0,0,0,0]);await sl(300);R['RS up: snap']=await rd();
await clean({});await sl(150);await A([0,0,0,1]);await sl(350);await A([0,0,0,-1]);await sl(120);await A([0,0,0,0]);await sl(300);R['RS down, up: slap']=await rd();
await clean({v:40});await sl(150);await P('LB',true);await A([0,0,0,-1]);await sl(120);await A([0,0,0,0]);await P('LB',false);await sl(300);R['LB + RS up: jump-defender (chip)']=await rd();
await clean({v:40});await sl(150);await P('LB',true);await A([0,0,0,1]);await sl(120);await A([0,0,0,0]);await P('LB',false);await sl(300);R['LB + RS down: drop to skate']=await rd();
await clean({v:60});await sl(100);await A([0,-1,0,0]);await sl(500);await P('LB',true);await sl(80);await A([-1,0,0,0]);await sl(250);await P('LB',false);await A([0,0,0,0]);await sl(200);R['LB + LS flick: one-touch cut']=await rd();
await clean({v:30});await sl(150);await P('LB',true);await A([0,0,-1,0]);await sl(150);await A([0,0,0,0]);await P('LB',false);await sl(300);R['LB + RS side: deke']=await rd();
// defense
await clean({puck:false,opp:[16,0]});await sl(30);R.hasAtPokePress=await p.evaluate(()=>GM.puck.own?GM.puck.own.name:'-');await p.evaluate(()=>{const y=GM.P[GM.you];window.__pk0=y.stats.tk|0;window.__pd=0;const o=window.poke;});await tap('RB',60);await sl(250);R['no puck RB: poke']=await rd();
await clean({puck:false,opp:[12,0]});await sl(100);await tap('A',60);await sl(250);R['no puck A: stick lift']=await rd();
await clean({puck:false,opp:[40,0]});await sl(100);R.hasBeforeDive=await p.evaluate(()=>GM.puck.own?GM.puck.own.name:'-');await P('LB',true);await tap('RB',60);await P('LB',false);await sl(200);R['no puck LB+RB: dive/block']=await rd();
await clean({puck:false,opp:[60,0]});await sl(100);await P('LT',true);await sl(300);R['no puck LT hold: skate backwards']=await rd();await P('LT',false);
await clean({puck:false,opp:[60,0]});await sl(100);await P('LB',true);await sl(300);R['no puck LB hold: block pass']=await rd();await P('LB',false);
await clean({puck:false,opp:[22,0]});await sl(10);R.hasAtHipPress=await p.evaluate(()=>GM.puck.own?GM.puck.own.name:'-');await tap('RS',60);await sl(250);R['no puck RS click: hip check']=await rd();
await clean({puck:false,opp:[14,0]});await sl(100);await A([0,0,0,-1]);await sl(120);await A([0,0,0,0]);await sl(250);R['no puck RS at him: body check']=await rd();
await clean({});await sl(100);await tap('LEFT',60);await sl(150);R['D-pad left: quick play']=await rd();
await clean({});await sl(100);await tap('B',60);await tap('X',60);await sl(250);R['B and X: nothing']=await rd();
// a scrap
await p.evaluate(()=>{const G=GM;const a=G.P[G.you],c=G.P.find(q=>q.team!==a.team);a.x=0;a.z=0;c.x=10;c.z=0;G.puck.own=null;G.fq={a:a.i,b:c.i,t:G.t};startFight()});await p.waitForFunction(()=>GM.fight&&GM.fight.go!==false,null,{timeout:8000}).catch(()=>{});await sl(2600);
const fs=()=>p.evaluate(()=>{const F=GM.fight,y=GM.P[GM.you];return y.st+' bk:'+(F?(F.bk[F.a===y.i?0:1]>0?1:0):'-')});
await P('RT',true);await sl(200);R['fight RT hold: block']=await fs();await P('RT',false);await sl(500);
await A([0,0,0,-1]);await sl(100);await A([0,0,0,0]);await sl(150);R['fight RS up: overhand']=await fs();await sl(700);
await A([0,0,0,1]);await sl(100);await A([0,0,0,0]);await sl(150);R['fight RS down: uppercut/jab']=await fs();await sl(700);
await tap('LT',90);await sl(100);R['fight LT: grab']=await fs();await sl(800);
await tap('RT',60);await sl(80);R['fight RT tap: dodge']=await fs();
for(const k in R)console.log(k.padEnd(34),R[k]);console.log(errs.join('\n')||'no errors');await b.close()})();

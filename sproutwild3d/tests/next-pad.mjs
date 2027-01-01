/* The gamepad while you are your buddy: moves on RT RB LT LB, the cross still works, nothing fires when you step in or out with a finger down.
   node tests/next-pad.mjs [pictures] */
import {open} from '../tools/lab.mjs';
let fail=0;const ok=(n,c,i='')=>{if(!c)fail++;console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''))};
const L=await open('pad',{w:1280,h:720,touch:false,start:true}),ev=L.ev;
await ev(`G.ui.auto=true;window.pad={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[pad],configurable:true});
 window.NAMES=['A','B','X','Y','LB','RB','LT','RT','SEL','START','L3','R3','UP','DOWN','LEFT','RIGHT'];window.btn=(n,v)=>{const b=pad.buttons[NAMES.indexOf(n)];b.pressed=!!v;b.value=v?1:0};window.off=()=>{for(const b of pad.buttons){b.pressed=false;b.value=0}};
 window.run=n=>{for(let i=0;i<n;i++)G.step(1/30)};
 const d=G.save.d;Object.assign(d,{quest:'stone',shown:5});Object.assign(d.flags,{lit:1,bonded:1,trail:1,plucked:3});G.story&&G.story.jump&&G.story.jump('stone');d.party=[];d.party.push(G.party.make('FERNFANG',12));d.lead=0;
 G.wild.off=true;G.wild.clear();G.player.teleport(0,60,0);run(20);
 window.acts=()=>['act','throw','jump','dodge','bond','type','swap','lock','whistle','m1','m2','m3','m4'].filter(k=>G.input.held(k)).join();0`);
const press=async n=>ev(`off();run(2);btn('${n}',1);run(1);const a=acts();off();run(2);return a`);
/* on foot: as it always was */
const foot={};for(const n of['RT','RB','LT','LB','X','R3','UP','RIGHT','DOWN','LEFT'])foot[n]=await press(n);
ok('on foot nothing has changed',JSON.stringify(foot)===JSON.stringify({RT:'throw',RB:'swap',LT:'lock',LB:'type',X:'act',R3:'whistle',UP:'m1',RIGHT:'m2',DOWN:'m3',LEFT:'m4'}),foot);
await ev(`off();/* the cross opens his phone: put it away */if(G.phoneUI&&G.phoneUI.close)G.phoneUI.close();run(40);G.player.bondEnergy=1;G.player.bond();run(45);0`);ok('bonded',await ev('!!G.player.bonded'));
const me={};for(const n of['RT','RB','LT','LB','R3','UP','RIGHT','DOWN','LEFT','A','B'])me[n]=await press(n);
ok('as a buddy: RT RB LT LB are the four moves, R3 holds on to a foe, the cross still works',JSON.stringify(me)===JSON.stringify({RT:'m1',RB:'m2',LT:'m3',LB:'m4',R3:'lock',UP:'m1',RIGHT:'m2',DOWN:'m3',LEFT:'m4',A:'jump',B:'dodge'}),me);
/* a real move leaves the buddy, quick and strong */
const mv=await ev(`const o=[];const was=G.battle.useMove;G.battle.useMove=(i,s)=>{o.push([i,!!s]);return was.call(G.battle,i,s)};G.player.bondEnergy=1;for(const n of['RT','RB','LT','LB']){off();run(30);btn(n,1);run(2);off();run(3)}run(40);btn('RT',1);run(25);off();run(3);G.battle.useMove=was;return o`);
ok('tap is quick, hold is strong',JSON.stringify(mv.slice(0,4))==='[[0,false],[1,false],[2,false],[3,false]]'&&mv[4]&&mv[4][0]===0&&mv[4][1]===true,mv);
const tiles="[...document.querySelectorAll('.moves .mv .key')].map(e=>e.textContent)";const labels=await ev(`run(6);return ${tiles}`);ok('the buttons are called what they are',labels.join()==='RT,RB,LT,LB',labels);
/* two buttons for one move: letting go of one keeps it */
ok('RT and up together are one press',await ev(`off();run(2);btn('RT',1);run(1);btn('UP',1);run(1);btn('RT',0);run(1);const a=acts();off();run(2);return a==='m1'&&acts()===''||[a,acts()]`)===true);
/* step out with RT down: no sprout flies, the finger must come up first */
const out=await ev(`off();G.player.bondEnergy=1;if(!G.player.bonded){G.player.bond();run(45)}btn('RT',1);run(3);G.player.unbond();run(30);const a=[!!G.player.bonded,acts()];off();run(2);btn('RT',1);run(1);a.push(acts());off();run(2);return a`);
ok('stepping out with a finger down fires nothing',!out[0]&&!/throw/.test(out[1])&&out[2]==='throw',out);
const back=await ev(`run(6);return ${tiles}`);ok('back on foot the names are the old ones',back.join()==='\u25b2,\u25b6,\u25bc,\u25c0',back);
ok('no page errors',!L.errs.length,L.errs.slice(0,3));
if(process.argv[2]){await ev(`G.player.bondEnergy=1;G.player.bond();run(45);const w=G.wild.spawn('PEBBLIT',10,G.player.pos.x,G.player.pos.z+5);run(10);G.battle.engage?G.battle.engage(w):w.awareness=1;run(40);0`);await L.shot(process.argv[2]+'/pad-bonded.png')}
await L.close();console.log(fail?fail+' FAILED':'all good');process.exit(fail?1:0);

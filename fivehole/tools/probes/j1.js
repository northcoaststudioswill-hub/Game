const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// odd jobs on the bank: every job end to end, snowballs, the day's bonus, fixtures clear of obstacles
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();enterHub();closeAll()});await p.waitForTimeout(1500);
const sl=ms=>p.waitForTimeout(ms);const key=async k=>{await p.keyboard.down(k);await sl(150);await p.keyboard.up(k);await sl(250)};
const at=(x,z,yaw)=>p.evaluate(([x,z,yaw])=>{const y=GM.P[0];y.land=1;y.x=x;y.z=z;y.vx=y.vz=0;if(yaw!==undefined)y.yaw=yaw;y.st='skate'},[x,z,yaw]);
const near=async who=>{const q=await p.evaluate(w=>{const B=BANK.find(b=>b.id===w),q=bankPos(B);return[q.x,q.z]},who);await at(q[0],q[1]-9);await sl(250)};
const R={};
R.fixtures=await p.evaluate(()=>{shoreBuild();bankInit();const bad=[];const inOb=(x,z)=>SHOREOB.concat(cribObs()).some(q=>q.length===3?hyp(x-q[0],z-q[1])<q[2]+3:x>q[0]-3&&x<q[2]+3&&z>q[1]-3&&z<q[3]+3);
 for(const s of FINDSPOTS)if(inOb(s[0],s[1])||inCribAt(s[0],s[1])||onIce(s[0],s[1])||s[1]<RZ+6)bad.push('find'+s);for(const d of DRIFTS)if(inOb(d[0],d[1]))bad.push('drift'+d);if(inOb(FILMSPOT[0],FILMSPOT[1]))bad.push('film');
 for(const t of[[WOODPILE[0]+8,WOODPILE[1]],[BARREL[0]+9,BARREL[1]]])if(inOb(t[0],t[1]))bad.push('reach'+t);return bad.join(' ')||'ok'});
R.today=await p.evaluate(()=>jobsToday().on.join(','));
await p.evaluate(()=>{const J=jobsToday();J.on=JOBS.map(j=>j.id);J.st={};J.pr={};J.bonus=0;J.dr=[];J.cg=[];J.hold=0;J.lace=0});
const st=()=>p.evaluate(()=>{const J=jobsToday();return JOBS.map(j=>j.id+':'+(J.st[j.id]||0)+'/'+(J.pr[j.id]||0)).join(' ')});
const hc0=await p.evaluate(()=>S.hc);
// trish: shovel
await near('trish');R.trishLine=await p.evaluate(()=>SHORE.near&&SHORE.near.id+' '+jobLine(SHORE.near.id).b);await key('KeyK');
for(const d of await p.evaluate(()=>DRIFTS)){await at(d[0],d[1]);await sl(150)}await near('trish');R.trishReady=await p.evaluate(()=>jobLine('trish').b);await key('KeyK');
// ruby: coal
await near('ruby');await key('KeyK');for(const c of await p.evaluate(()=>jobsToday().coal)){await at(c[0],c[1]);await sl(150)}await near('ruby');await key('KeyK');
// gary: keys
await near('gary');await key('KeyK');{const k=await p.evaluate(()=>jobsToday().keys);await at(k[0],k[1]);await sl(150)}await near('gary');await key('KeyK');
// hank: wood (from the bench menu rows)
await p.evaluate(()=>{const r=jobRows('hank').find(r=>r.on);r.on()});for(let i=0;i<3;i++){await at(-74,184);await sl(200);await at(-12,172);await sl(200)}
R.woodRow=await p.evaluate(()=>jobRows('hank').map(r=>r.t).join('|'));await p.evaluate(()=>{const r=jobRows('hank').find(r=>r.on);r&&r.on()});
// desmond: laces via edric
await near('desmond');await key('KeyK');await p.evaluate(()=>{const r=jobRows('edric').find(r=>r.t==='LACES FOR DESMOND');r.on()});await near('desmond');await key('KeyK');
// nexx: film
await near('nexx');await key('KeyK');await at(52,128);await p.evaluate(()=>emote(GM.P[0],'dance'));await sl(2600);await near('nexx');await key('KeyK');
R.mid=await st();
// edric: cans
await p.evaluate(()=>{const r=jobRows('edric').find(r=>r.t.startsWith('ODD JOB:'));r.on()});
await at(160,200,0);await sl(200);for(let i=0;i<12;i++){await key('KeyJ');await sl(500);const n=await p.evaluate(()=>jobsToday().pr.cans||0);if(n>=5)break;await p.evaluate(()=>{const y=GM.P[0],c=BJ.cans.find(c=>c.up);if(c){y.x=c.x+3;y.z=200;y.yaw=Math.atan2(c.x-y.x,c.z-y.z)}})}
R.cans=await p.evaluate(()=>jobsToday().pr.cans);await p.evaluate(()=>{const r=jobRows('edric').find(r=>r.t.startsWith('HAND IN'));r&&r.on()});
R.end=await st();R.bonus=await p.evaluate(()=>jobsToday().bonus);R.hc=(await p.evaluate(()=>S.hc))-hc0;R.life=await p.evaluate(()=>JSON.stringify({j:S.life.jobs,d:S.life.jobdays,s:S.life.snowballs}));
// snowball at gary
await near('gary');await p.evaluate(()=>{const y=GM.P[0];y.z-=30;y.yaw=0});await sl(200);await key('KeyJ');await sl(900);R.hitGary=await p.evaluate(()=>BJ.flt.map(f=>f.s).join('|')+' hits:'+(S.life.snowhits||0));
// fresh day: screenshot with jobs offered
await p.evaluate(()=>{S.jobs=null;const J=jobsToday();J.on=['shovel','coal','film','cans'];for(const id of J.on)J.st[id]=1;const y=GM.P[0];y.land=1;y.x=20;y.z=118;y.yaw=0;GM.cam.yaw=0});await sl(1800);
await p.screenshot({path:OUT+'/j1_bank.png'});
await near('trish');await p.evaluate(()=>{S.jobs.st.shovel=0});await sl(600);await p.screenshot({path:OUT+'/j1_talk.png'});
console.log(JSON.stringify(R,null,1));console.log(errs.join('\n')||'no errors');await b.close()})();

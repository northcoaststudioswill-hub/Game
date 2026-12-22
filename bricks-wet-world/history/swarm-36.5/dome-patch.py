# 36.5 return jobs for the LUCKY DOME (key dome). Usage: python3 patch.py in.html out.html
# Every change is inside the dome BLV.def block (from its header comment to "BLV levels end"); each replacement is asserted to occur
# exactly once inside that block, so the other builders' patches to the same file can't collide with it.
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
A = '/* ---------- BLV level: LUCKY DOME, "THE HOUSE" (Madame Sum).'
Z = '/* ---------- BLV levels end ---------- */'
assert s.count(A) == 1 and s.count(Z) == 1
i, j = s.index(A), s.index(Z)
assert i < j
blk = s[i:j]
assert blk.count("BLV.def('dome',function(L){") == 1

JOBS = r'''/* ======================= 36.5: RETURN JOBS (JOBS.md section 6). Job 1 is the level as built =======================
   Job 2 TIE GOES TO THE HOUSE: the hall gets a glass vault (this build only) and a gold rib from the top chip tower up to the House box and its Seat.
   Job 3 CASHIER IS NEVER HAPPY: 75 s from the ladder to Sum's window; the TEMPORARY planks and chips drop in a quarter second (see the faller and TMP code).
   Job 4 IT HAS A LOT OF WATCH TIME: the Calliope again; its watch time fills twice as fast, never drains by itself, a stomp takes a third, full is a fail (bossUpd).
   Mine: the vault, the rib, the House box and the Seat, the 75 s, the quarter second, the watch-time rules, the briefs and write-up subjects (JOBS.md),
   the job 3 fee rows on a return payday, June's write-up lines for jobs 2 and 3. Every spoken line is canon (JOBS.md section 6 sources). See blv2/dome/REPORT.md. */
L.job(1,{name:'THE HOUSE'});
const ARENA=L.arenas[0],SEAT={x:29.5,y:33.6,z:30},RIB={x:9.4,z:35.2,x1:22.2,z1:31,y:30,rise:3.6};
if(L.jobN===2){/* ---- job 2's build: the glass vault over the hall, its wall-top stops, the rib's foot, the rib, the House box and the Seat ---- */
 const R=12.3,VZ=27.7,gl=new THREE.MeshStandardMaterial({color:'#bfe8ff',transparent:true,opacity:.14,roughness:.05,metalness:.3,depthWrite:false,side:THREE.DoubleSide});
 const vg=new THREE.Group();ad(new THREE.CylinderGeometry(R,R,60,LITE?12:24,1,true,0,PI),gl,vg,[30,30,VZ],[0,0,HP]);for(const x of[0,60])ad(new THREE.CircleGeometry(R,LITE?12:24,0,PI),gl,vg,[x,30,VZ],[0,HP,0]);
 for(const m of vg.children)m.renderOrder=3;L.dyn(vg);
 const rb=new THREE.Group();for(let x=5;x<60;x+=10)ad(new THREE.TorusGeometry(R,.2,6,LITE?14:28,PI),GOLD,rb,[x,30,VZ],[0,HP,0]);ad(CYL(.22,.22,60,6),GOLD,rb,[30,30+R,VZ],[0,0,HP]);
 for(const z of[15.4,40])ad(new THREE.BoxGeometry(60,.35,.5),GOLD,rb,[30,30,z]);ad(SPH(.9,10,8),GOLDG,rb,[30,30+R+.6,VZ]);L.dyn(new THREE.Mesh(bake(rb),VC));
 for(const[x,z,hx,hz]of[[30,15.1,30.6,.3],[30,40.3,30.6,.3],[-.3,27.7,.3,12.6],[60.3,27.7,.3,12.6]])L.colBox(x,z,hx,hz,30,44);/* he stays in the hall */
 L.zone(0,60,29.8,43,15.4,40);
 L.box(8.5,29.6,35.4,1.8,.4,1.8,GOLD);/* the rib's foot: a long double jump off the top chip tower */
 const dx=RIB.x1-RIB.x,dz=RIB.z1-RIB.z;L.ramp(RIB.x,RIB.y,RIB.z,1.2,Math.hypot(dx,dz),RIB.rise,Math.atan2(dx,dz),GOLD);
 L.box(28,33.2,30,12,.4,6,GOLD);L.box(28,33.6,30,11,.04,5,RED,{noCol:true});for(const z of[27.1,32.9])L.box(28,33.6,z,12,.8,.12,GOLD);L.box(33.9,33.6,30,.12,.8,6,GOLD);
 L.box(28,33.05,26.95,12,.15,.08,PINKG,{noCol:true,occ:false});L.sign(28,31.7,26.85,'THE HOUSE',{sub:'BEST SEAT IN THE HOUSE. THE HOUSE IS BRICK.',w:5,h:1.2,ry:PI,bg:'#5a1a24',edge:'#ffd23d'});
 const ch=new THREE.Group();for(const sx of[-.55,.55])for(const sz of[-.5,.5])ad(CYL(.07,.07,.6,6),GOLD,ch,[sx,.3,sz]);ad(new THREE.BoxGeometry(1.3,.18,1.2),GOLD,ch,[0,.66,0]);ad(new THREE.BoxGeometry(1.15,.16,1.05),RED,ch,[0,.83,.02]);
 ad(new THREE.BoxGeometry(1.3,1.7,.16),GOLD,ch,[0,1.5,-.55]);ad(new THREE.BoxGeometry(1.05,1.3,.06),RED,ch,[0,1.45,-.45]);for(const sx of[-.62,.62]){ad(new THREE.BoxGeometry(.14,.1,1.1),GOLD,ch,[sx,1.15,0]);ad(SPH(.13,8,6),GOLDG,ch,[sx,2.4,-.55])}
 ad(SPH(.22,10,8),GOLDG,ch,[0,2.5,-.55]);ch.position.set(SEAT.x+.4,SEAT.y,SEAT.z);ch.rotation.y=-HP;ch.scale.setScalar(1.3);L.deco(ch)}
L.job(2,{name:'TIE GOES TO THE HOUSE',brief:'Somewhere up in the dome is the best seat in the house. The house is Brick. Go sit in it.',pay:300,
 end:{line:'That is not in the bylaws.',wu:{subject:'Brick sat on the roof of his own casino. The house is Brick. The house is on the roof.',line:'The house sat down. The house is not a chair. Per my last email: get down.'}},
 intro(){say('Tie goes to the house. House rules, bro. I am the house.');L.after(3,()=>say("We're back, and nothing has improved.",'HAL · THE BOOTH'))},
 setup(L,J){J.off([gB,ARENA,trFelt]);let rib=0,seatT=0;J.onStart(()=>{rib=0;seatT=0});
  J.reach(SEAT.x,SEAT.y,SEAT.z,1.5,{name:'THE HOUSE SEAT',bh:7,color:'#ff7ad8',onReach:()=>{seatT=T;P.vx=P.vz=0;say('Bro! Welcome to the Lucky Dome, bro. My casino, bro. I supervise, bro.')}});
  J.custom(()=>seatT>0&&T-seatT>2.6);/* he gets to sit for a moment before the payday */
  J.tick(()=>{if(rib)return;const[px,py,pz]=lp();if(P.ground&&py>29.8&&px>RIB.x-1.5&&px<RIB.x1){rib=1;sumSay('Joy is for the common areas. This is not a common area.',.3)}})}});
L.job(3,{name:'CASHIER IS NEVER HAPPY',brief:"Sum's window closes in seventy-five seconds. The planks are in a hurry too.",pay:300,
 end:{line:'Your winnings have been reviewed. They do not balance.',wu:{subject:'Brick ran to a cashier. The cashier was not happy. Per my last email, nobody is.',line:'The cashier charged a fee for the fee. I have charged a write-up for the write-up.'}},
 intro(){sumSay('Cashier is open. Cashier is always open. Cashier is never happy.',.6)},
 setup(L,J){J.open(gW);J.timer(75,{line:'Grief is a luxury item, Brick. You will be invoiced.',who:SUM});
  J.reach(55.5,12,33.2,1.3,{name:"SUM'S WINDOW",bh:4});
  J.row('ATM FEE',-10);J.row('FEE FOR THE FEE',-10);J.onWin(()=>J.charge(20,'ATM FEE'))}});
/* job 3's payday: the card's TOTAL takes the two fees off, as job 1's does (the rows themselves are the engine's J.row), then Sum explains */
function job3Fee(C){if(C.ph!=='pay'||L._fee)return;const d=document.getElementById('blvPay'),tot=d&&[...d.querySelectorAll('span')].find(s=>/color:\s*(#2c8a43|rgb\(44, 138, 67\))/.test(s.getAttribute('style')||''));if(!tot)return;
 L._fee=1;tot.innerHTML=moneyTxt(C.pay+L.visit.s*10-20,'h');setTimeout(()=>{if(C.on)say('The ATM charges a fee for the fee. It is in the bylaws.',SUM)},2400)}
L.job(4,{name:'IT HAS A LOT OF WATCH TIME',brief:"The Calliope is back, and it's hungry for watch time. Don't stand still.",pay:400,spawn:[33.5,24,42,0],goal:'drain',
 end:{scene:0,seshMax:20,line:'Balanced.',wu:{subject:'The Calliope. Brick broke it twice. Brick invoiced Brick twice.'}},
 setup(L,J){J.unflag('boss');J.rearm(ARENA);J.defeat(ARENA,{name:'THE CALLIOPE'});J.onFail(()=>{B.on=false;B.lit=new Set();gridDraw(B.lit,false,0)})}});
'''

R = [
 # all jobs: the moat's floor reached x 9.4..50.6, the banks end at 9 and 51; in the strips between, the engine found no support
 # indoors (-500, no collider) and read it as water at -99 (above this level's oy -160), so a jump off the bank edge swam him 60 m up
 ("L.sludge(30,-1.6,7.7,41.2,15.4,{color:'#5a6a2a'});",
  "L.sludge(30,-1.6,7.7,41.2,15.4,{color:'#5a6a2a'});L.colBox(30,7.7,21.2,7.7,-15.6,-7.6,0,{floorOnly:true});/* 36.5: the moat floor under the bank edges too */"),
 # job 3: the TEMPORARY planks drop in a quarter second
 ("const PX=[12,17,22,27,32,37,42,47];for(const x of PX)L.faller(x,0,7.7,2.6,2.2,{delay:.5,back:3,h:.45,mat:PLANK});",
  "const PX=[12,17,22,27,32,37,42,47];for(const x of PX)L.faller(x,0,7.7,2.6,2.2,{delay:L.jobN===3?.25:.5,back:3,h:.45,mat:PLANK});/* 36.5 job 3: a quarter second (mine) */"),
 ("banner('TEMPORARY',\"(TRANSLATION: 'TEMPORARY planks drop half a second after you land. Do not stand there admiring them.')\");",
  "banner('TEMPORARY',L.jobN===3?\"(TRANSLATION: 'TEMPORARY planks drop half a second after you land.' Tonight, a quarter. Do not even look at them.)\":\"(TRANSLATION: 'TEMPORARY planks drop half a second after you land. Do not stand there admiring them.')\");"),
 # job 2: no ceiling over the hall (the vault replaces it)
 ("L.room(30,27.7,60,24.6,{h:30,floorMat:CARPET,",
  "L.room(30,27.7,60,24.6,{h:30,ceil:L.jobN!==2,floorMat:CARPET,"),
 # job 2 switches the Felt's how-to trigger off, so it needs a name
 ("L.trigger(55,0,17.5,6,5,3,()=>{banner('THE FELT · HIGH ROLL'",
  "const trFelt=L.trigger(55,0,17.5,6,5,3,()=>{banner('THE FELT · HIGH ROLL'"),
 # job 3: the TEMPORARY chips too
 ("if(P.ground&&P.gcol===t.c){t.st=1;t.t=.5;",
  "if(P.ground&&P.gcol===t.c){t.st=1;t.t=L.jobN===3?.25:.5;"),
 # job 4: the phase-2 kites from the start
 ("B.hb=P.blvHurt||0;",
  "B.hb=P.blvHurt||0;if(L.jobN===4)L.waveStart(21);/* 36.5 job 4: the phase-2 kites from the start */"),
 # job 4: a stomp takes a third off the meter
 ("function stomp(k){CAL.open[k]=0;B.pst++;B.stomps++;",
  "function stomp(k){CAL.open[k]=0;B.pst++;B.stomps++;if(L.jobN===4)B.watch*=2/3;"),
 # job 4: twice as fast, never drains by itself, full is a fail
 ("if(pz>42&&py>23)B.watch=sp<1&&P.ground?Math.min(20,B.watch+dt):Math.max(0,B.watch-dt*.6);",
  "if(pz>42&&py>23){const still=sp<1&&P.ground;if(L.jobN===4){/* 36.5 job 4 (mine) */if(still)B.watch=Math.min(20,B.watch+2*dt);if(B.watch>=20&&L.JB&&L.JB.st==='run')L.JB.fail('WATCH TIME',\"Good evening. Don't get up. You never do.\",'THE FEED')}\n   else B.watch=still?Math.min(20,B.watch+dt):Math.max(0,B.watch-dt*.6)}"),
 # job 4 never finds the Calliope folded (its own saved flag would fold it on a replay)
 ("if(L.flag('boss')){/* beaten before",
  "if(L.jobN!==4&&L.flag('boss')){/* beaten before"),
 # return jobs say their own hello
 ("if(ST0.visits>1){say(\"We're back, and nothing has improved.\"",
  "if(L.jobN>1){/* a return job: its intro says hello */}\n  else if(ST0.visits>1){say(\"We're back, and nothing has improved.\""),
 # a level is rebuilt per job: keep only the newest build's two intervals
 ("setInterval(()=>{const d=document.getElementById('domeBoss');if(d&&!L.active)d.style.display='none'},500);",
  "/* 36.5: the level is rebuilt for each job, so only the newest build's two intervals run (the old ones would hide the boss HUD) */\nconst IV=window.__domeIv||(window.__domeIv=[]);while(IV.length)clearInterval(IV.pop());\nIV.push(setInterval(()=>{const d=document.getElementById('domeBoss');if(d&&!L.active)d.style.display='none'},500));"),
 ("setInterval(()=>{const C=BLV.cel;if(!C.on||C.L!==L){if(!C.on)L._cel=0;return}if(!L._cel){L._cel=1;L._fee=0;L._said=0}\n",
  "IV.push(setInterval(()=>{const C=BLV.cel;if(!C.on||C.L!==L){if(!C.on)L._cel=0;return}if(!L._cel){L._cel=1;L._fee=0;L._said=0}\n  if(L.JB){const jh=document.getElementById('blvJob');if(jh)jh.style.display='none'}/* a drain ending leaves the job line up (engine ask) */\n  if(L.jobN===3){job3Fee(C);return}if(L.jobN>1)return;/* the fees, Sum's lines: job 1 (job 3 has its own fees) */\n"),
 ("setTimeout(()=>{if(C.on)say(\"I've reviewed this gathering. It does not balance.\",SUM)},3000)}},150);",
  "setTimeout(()=>{if(C.on)say(\"I've reviewed this gathering. It does not balance.\",SUM)},3000)}},150));"),
 # WHO'S THAT J? is job 1's last burn; wrapped once, not once per build
 ("{const _cj=callJ;callJ=function(n){const C=BLV.cel;if(!(C.on&&C.L===L&&n&&n.id==='zeke'))return _cj(n);",
  "if(!window.__domeCJ){window.__domeCJ=1;const _cj=callJ;callJ=function(n){const C=BLV.cel;if(!(C.on&&C.L&&C.L.key==='dome'&&(C.L.jobN||1)===1&&n&&n.id==='zeke'))return _cj(n);"),
 # a return job's HUD line sits at 158 px: the boss HUD moves down under it in job 4
 ("d.style.display=show?'':'none';if(!show)return;",
  "d.style.display=show?'':'none';if(!show)return;d.style.top=L.JB?'194px':'112px';"),
 # job 3's payday line is Sum's first-sheckel line, so job 3 doesn't spend it on the first sheckel
 ("if(L.visit.s>ST0.s){if(ST0.s===0){sumSay(",
  "if(L.visit.s>ST0.s){if(ST0.s===0&&L.jobN!==3){sumSay("),
 # the jobs, at the end of the block
 ("L._tm.push(['end',performance.now()]);window.__dome={",
  JOBS + "L._tm.push(['end',performance.now()]);window.__dome={ARENA,SEAT,"),
]
for a, b in R:
    n = blk.count(a)
    assert n == 1, ('not exactly once in the dome block', n, a[:80])
    blk = blk.replace(a, b)
s = s[:i] + blk + s[j:]
open(dst, 'w').write(s)
print('dome 36.5 jobs: ok,', len(R), 'replacements')

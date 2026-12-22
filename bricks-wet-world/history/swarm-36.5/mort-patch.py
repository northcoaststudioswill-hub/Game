import sys
R=[
[
"const stand=(x,y,z,ry,d)=>{",
"let SOLDM=null;const SOLD=()=>SOLDM||(SOLDM=new THREE.MeshBasicMaterial({map:canvasTex(256,96,(c,w,h)=>{c.fillStyle='#2e1c1c';c.fillRect(0,0,w,h);c.strokeStyle='#d8382f';c.lineWidth=8;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#f3e8cf';c.font='900 30px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('MINUTES · SOLD OUT',w/2,h/2+2)}),toneMapped:false}));\nconst stand=(x,y,z,ry,d)=>{"
],
[
"L.add(new THREE.PlaneGeometry(.84,.32),PLATE,",
"L.add(new THREE.PlaneGeometry(.84,.32),L.jobN===3?SOLD():PLATE,"
],
[
"L.prompt(x+fx*1,y,z+fz*1,'Buy a minute · '+moneyTxt(10),()=>buy(d),1.6)};",
"return L.jobN===3?null:L.prompt(x+fx*1,y,z+fz*1,'Buy a minute · '+moneyTxt(10),()=>buy(d),1.6)};"
],
[
"stand(28.1,0,22.4,-HP,D2);",
"const D2S=stand(28.1,0,22.4,-HP,D2);"
],
[
"let want=d.kind==='secret'?S.secOpen:(u<OPEN||d.hold>0);",
"let want=d.kind==='secret'?S.secOpen:(u<OPEN||d.hold>0);if(d.lock)want=false;\n  if(L.jobN===3&&d.kind==='door'&&L.JB){const sd3=(px-d.x)*d.n[0]+(pz-d.z)*d.n[1],nr=Math.abs(py-d.y)<2.5&&Math.abs((px-d.x)*d.n[1]-(pz-d.z)*d.n[0])<d.w/2+1.2&&sd3>.3&&sd3<3.6;\n   if(d.open&&nr)d.wait=(d.wait||0)+dt;else if(!d.open)d.wait=0;if(!want&&d.open&&nr&&d.wait>.9&&!cel){S.lastLate=T;L.JB.fail('LATE',\"You're late. You weren't due, and you're still late.\",'MORT')}}"
],
[
"S.secOpen=m>=3;",
"S.secOpen=m>=3&&L.jobN!==3;"
],
[
"const tx='CELLAR '+clk+(S.bought",
"if(L.jobN===3&&L.JB&&L.JB.left()!=null)clk='11:'+(37+Math.min(10,Math.floor((60-L.JB.left())/MIN)));const tx='CELLAR '+clk+(S.bought"
],
[
"const bHurt=(nx,nz)=>{if((P.blvHurt||0)>T||BLV.cel.on)return;P.blvHurt=T+1.2;",
"const bHurt=(nx,nz)=>{if((P.blvHurt||0)>T||BLV.cel.on)return;P.blvHurt=T+1.2;if(L.JB)L.JB.hit();"
],
[
"if(C.ph==='drain'&&!K.wu){",
"if(C.ph==='drain'&&!K.wu&&!L.JB){"
],
[
"if(!K.card&&d&&d.innerHTML&&S.bought){",
"if(!K.card&&d&&d.innerHTML&&S.bought&&!L.JB){"
],
[
"if(C.t>2.6&&!K.tri){",
"if(C.t>2.6&&!K.tri&&(!L.JB||L.jobN===4)){"
],
[
"if(C.ph==='sesh'&&C.z&&!K.swap){",
"if(C.ph==='sesh'&&C.z&&!K.swap&&!L.JB){"
],
[
"bossReset();stalkSync();doorSync();\n});",
"/* ======================= 36.5: return jobs (JOBS.md section 2). Job 1 is the level as built ======================= */\nL.job(1,{name:'ELEVEN FORTY-SEVEN'});\n\n/* Job 2: DO NOT PICK THE MINUTES (LORE:37). Twelve minutes grow in the garden, backwards: past 6 m they grow, inside 3 m they\n   shrink into the flower and are gone. Run in, jump in, grab. Each one costs ten on the spot (SCRIPT:1081). The garden's east door\n   stays shut, so the job is the garden. The minute's look, the charge and the watering rule are mine. */\nL.job(2,{name:'DO NOT PICK THE MINUTES',brief:\"Mort's garden grew minutes. Pick twelve. He'll charge you.\",pay:300,spawn:[17.5,0,16.2,0],\n end:{line:\"I sell minutes. Ten bucks a minute. You've already spent thirty listening to this.\",\n  wu:{subject:'Minutes.',line:'The sign said DO NOT PICK THE MINUTES. That is two signs now.'}},\n setup(L,J){D2.lock=true;J.off(D2S);\n  const byXZ=(x,z)=>ST.find(q=>Math.abs(q.x-x)<.01&&Math.abs(q.z-z)<.01);\n  /* seven riding stalk tops (the flower sinks as he comes in and takes its minute down with it: hop on before it closes), one blown off\n     the tallest flower toward the gallery (run off the gallery's edge through it), four in the beds */\n  const MN=[[10.5,19],[18.5,24],[3,19],[20,16.5],[27.5,17],[11.5,27.5],[24.5,30]].map(([x,z])=>{const q=byXZ(x,z);return{x,z,y:q.h0+.75,q}})\n   .concat([{x:6,z:31.2,y:8.6}],[[21.4,15.4],[4,28.5],[8.5,31],[26.5,29]].map(([x,z])=>({x,z,y:.9})));\n  const mk=g=>{const f=new THREE.Mesh(CYL(.42,.42,.1,LQ(20)),[VER,FACE,VER]);f.rotation.x=1.1;g.add(f);const p=new THREE.Mesh(new THREE.TorusGeometry(.46,.09,6,LQ(14)),petM);p.rotation.x=1.1-HP;g.add(p);\n   const st=new THREE.Mesh(CYL(.04,.04,.7,6),STEMM);st.position.y=-.5;g.add(st)};\n  const G=J.collect(MN.map(m=>[m.x,m.y,m.z]),{name:'MINUTES',make:mk,spin:false,r:1.3,onGet:(it,g)=>{if(J.st!=='run')return;/* the ending's walk can brush a minute: no bill after the payday */const c=J.charge(10);\n   banner('MINUTE · '+g.got+' OF '+g.need,(c?'−'+moneyTxt(c):'Nothing left to charge')+'. Mort bills on the spot.');\n   if(T-(S.tick2||-99)>30){S.tick2=T;L.after(.6,()=>mort('Tick. Tick. That is you, meat.',1))}\n   if(g.got===6)pair('g2','Mort, in his garden.','The minutes grow back, Hal. That is the whole point of a garden.')}});\n  /* presence: 1 is a full minute; inside 3 m it shrinks (gone in about 0.9 s), past 6 m it grows back. Watered, they shrink slower and grow faster */\n  J.onStart(()=>{for(const m of MN)m.p=1;L.after(1.2,()=>!L.wave(2).started&&L.waveStart(2));\n   if(!J.failN){L.after(.8,()=>mort(\"MORT'S GARDEN. Minutes, hours, the odd Tuesday. Do not pick the Tuesdays.\",1));L.after(4,()=>breaking('0.47.4: Time in the garden now grows. Water it.'))}});\n  J.tick(dt=>{const px=P.x-L.ox,pz=P.z-L.oz,w=SPR.on;G.items.forEach((it,i)=>{if(it.got)return;const m=MN[i],d=Math.hypot(px-m.x,pz-m.z);\n    if(d<3)m.p-=dt*(w?.6:1);else if(d>6)m.p+=dt*(w?1.6:.7);m.p=clamp(m.p,0,1);it.g.visible=m.p>.12;it.g.scale.setScalar(.25+.75*m.p);it.g.rotation.y+=dt*(.6+m.p);\n    if(m.q)it.g.position.y=m.q.h+.75})});\n  J.onWin(()=>J.row('MINUTES PICKED · '+G.got+' × 10',-J.charged))}});\n\n/* Job 3: KISS MY PUNCTUAL ASS (GAME:2963). From the hourglass foot to the clock chute's trapdoor before 11:47: ten cellar minutes,\n   60 s. Every stand is SOLD OUT, the 11:47 door stays shut, and standing at an open door without going through it is late. The 60 s,\n   the sold-out stands and the late rule are mine. */\nL.job(3,{name:'KISS MY PUNCTUAL ASS',brief:'Up the hourglass and through the Ticking Hall before 11:47. No minutes for sale.',pay:250,spawn:[34.4,0,23.4,.6],\n end:{line:\"I have never once been late. You're welcome, meat.\",\n  wu:{subject:'Punctuality.',line:'Brick was on time. I am documenting it because it will not happen again.'}},\n setup(L,J){TRAP.lock=true;J.off(secP);\n  J.timer(60,{why:'11:47',line:\"You're late. You weren't due, and you're still late.\",who:'MORT',\n   fmt:left=>{const m=Math.min(10,Math.floor((60-left)/MIN)),s=Math.ceil(left);return'CELLAR 11:'+(37+m)+' · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}});\n  J.reach(HX,HY,-22.7,2,{name:'THE CLOCK CHUTE',bh:4});\n  J.onStart(()=>{if(!J.failN)L.after(.8,()=>mort(\"Mort's here. On time. To the second. Kiss my punctual ass.\",1))})}});\n\n/* Job 4: IT COUNTED ME BACK (SCRIPT:1376). The Metronome again, one beat faster from the first count, and a hit counts him back:\n   the fight starts over from the room's door. Three stomps with no hit. The restart-on-hit is mine. */\nconst S9=SD.sesh.findIndex(s=>s.some(l=>/feel my/.test(l)));\nL.job(4,{name:'IT COUNTED ME BACK',brief:'The Metronome again. Take one hit and it counts you back to one.',pay:300,spawn:[36.6,0,-65.4,PI],goal:'drain',\n end:{scene:S9>=0?S9:9,seshMax:20,line:\"That happens Thursday. Don't wear white.\",\n  wu:{subject:'The Metronome.',line:'Brick was counted back. He came back. Nobody asked.'}},\n setup(L,J){J.unflag('boss');J.rearm(A);J.defeat(A,{name:'THE METRONOME'});\n  J.noHit({why:'COUNTED BACK',line:'Your minute. Gone. Lovely.',who:'MORT'});\n  J.onStart(()=>{bossReset();B.bd=.8/1.15;\n   if(J.failN){L.after(.6,()=>banner('IT COUNTED ME BACK','“Four. It always gets to four. Then it starts again.”'))}})}});\nbossReset();stalkSync();doorSync();\n});"
]
]
h=open(sys.argv[1],encoding='utf-8').read()
a=h.index("BLV.def('mort',");b=h.index("BLV.def('gas',")
blk=h[a:b]
for o,n in R:
    assert h.count(o)==1,('anchor not once in file',o[:60])
    assert blk.count(o)==1,('anchor not in the mort block',o[:60])
    blk=blk.replace(o,n)
assert "L.job(2,{name:'DO NOT PICK THE MINUTES'" not in h[a:b],'already patched'
h=h[:a]+blk+h[b:]
open(sys.argv[2],'w',encoding='utf-8').write(h)
print('mort return jobs patched:',len(R),'replacements')

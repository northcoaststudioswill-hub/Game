import sys
R=[
[
"const setTide=(to,how)=>{if(TD.to===to&&Math.abs(TD.y-to)<.01)",
"const setTide=(to,how)=>{if(L.jobN===2){tone(110,70,.25,'square',.08);noise(.2,900,2,.12);shake=.15;banner('JAMMED','The slushie machine won\\'t stop. Neither will the blue.');if(!TD.jamT||T>TD.jamT){TD.jamT=T+6;lines(['Price just went up while you were talking.','VERN'])}return}\n  if(TD.to===to&&Math.abs(TD.y-to)<.01)"
],
[
"const sw=TD.y>HI-.6?1:0;",
"const sw=TD.y>HI-.6&&L.jobN!==2?1:0;"
],
[
"if(brk.on&&TD.y<1&&!fight)tgate.opn();",
"if((brk.on||L.jobN===4)&&TD.y<1&&!fight)tgate.opn();"
],
[
"show((4.47+B.t*1.11+(3-B.hp)*4.47).toFixed(2),false)",
"show(L.JB&&L.jobN===4?moneyTxt(L.JB.pay,'n'):(4.47+B.t*1.11+(3-B.hp)*4.47).toFixed(2),false)"
],
[
"show((4.47+(T%60)*.01).toFixed(2),false)",
"show(L.JB&&L.jobN===4?moneyTxt(L.JB.pay,'n'):(4.47+(T%60)*.01).toFixed(2),false)"
],
[
"boss:{start(A){B.ph='wind';",
"boss:{start(A){if(L.jobN===4)L.waveStart(7);B.ph='wind';"
],
[
"L.endCfg.line=gx>=5?",
"if(!L.JB)L.endCfg.line=gx>=5?"
],
[
"L.after(3.4,()=>banner('THE DEEP END',",
"if(L.jobN===1)L.after(3.4,()=>banner('THE DEEP END',"
],
[
"L.onReset(()=>{TD.y=TD.to=MID;",
"L.onReset(()=>{TD.y=TD.to=MID;TD.sp=2;"
],
[
"hs+='<div style=\"margin-top:4px\">BRAIN FREEZE</div><div style=\"width:180px;height:10px;border-radius:6px;background:#063a52;margin:2px auto;overflow:hidden\">",
"hs+='<span style=\"display:inline-block;vertical-align:middle;margin-left:10px;text-align:left\">BRAIN FREEZE<div style=\"width:150px;height:10px;border-radius:6px;background:#063a52;margin:2px 0 0;overflow:hidden\">"
],
[
"(k<.3?'#ef4b4b':'#58c8ff')+'\"></div></div>'}",
"(k<.3?'#ef4b4b':'#58c8ff')+'\"></div></div></span>'}"
],
[
"const tn=TD.to===LO?'LOW':TD.to===MID?'MID':'HIGH',",
"const tn=L.jobN===2?TD.y.toFixed(1)+' M':TD.to===LO?'LOW':TD.to===MID?'MID':'HIGH',"
],
[
" L.dbg={TD,DV,B,AR,brk,SD,BEL,SX,dog,J2,PRM,tgate,setTide,ROLL};",
"  /* ---------- 36.5: return jobs (JOBS.md section 3). Job 1 is the level as built. Titles quote canon (GAME:2963, SCRIPT:354, SCRIPT:374);\n    briefs, pay, the job rules, the cans and the write-up subjects are mine (from JOBS.md); every line said is canon. ---------- */\n L.job(1,{name:'THE DEEP END'});\n const inBlue=()=>P.mode==='swim'||(inWell(P.x-L.ox,P.z-L.oz)&&P.y-L.oy<TD.y-.45);   /* in the slushie: swimming, or standing on the floor under it */\n /* Job 2: the tide rises on its own from LOW, the levers are jammed, and the blue must not get him: touch it and the job starts over.\n    Up the Air Line before each pump goes under, across the rollers, to the breaker. */\n L.job(2,{name:'THE SLUSHIE MACHINE NOW HAS A DEEP END',brief:\"The slushie machine won't stop. Get up to the breaker before the blue gets you.\",pay:250,\n  spawn:[29,0,28,-.85],\n  end:{line:'Fine. Two stars.',wu:{subject:'The slushie. Again. It is still blue. It is now higher.'}},\n  intro(){lines([\"The slushie machine has been 'blue' for nine years. Nobody knows what flavor blue is.\",'VERN']);note(1,'0.47.2: The slushie machine now has a deep end.')},\n  setup(L,J){\n   J.reach(40.5,24,21.4,1.5,{name:'THE BREAKER',bh:6,onReach:()=>{tone(300,500,.3,'square',.06);shake=.25}});\n   J.off(()=>{TD.y=TD.to=LO;TD.sp=0;pour.scale.x=pour.scale.z=1.7});\n   J.onStart(()=>{banner('THE BLUE IS COMING UP','In eight seconds. Every pump that goes under stops bouncing. Stay out of the blue.')});\n   J.tick((dt,J)=>{if(J.t>6&&J.t-dt<=6)tone(520,520,.12,'square',.06);if(J.t>7&&J.t-dt<=7)tone(520,520,.12,'square',.06);if(J.t>8&&TD.to!==HI){TD.to=HI;TD.sp=.25;tone(150,90,.8,'sawtooth',.05);noise(1.4,500,1,.18,'lowpass',120);shake=.15}\n    if(J.t>2.5&&inBlue()&&!BLV.cel.on)J.fail('THE BLUE GOT YOU',\"Welcome to Gas-N-Go. Don't.\",'VERN');\n    if(J.t>6&&P.ground)onceQ('lazy2',['You know what this town needs? A lazy river.'])})}});\n /* Job 3: ten spilled cans across every tide state; the levers work as shipped. He gets paid once he's out of the blue */\n const CANG=CYL(.2,.2,.52,10),CANB=CYL(.205,.205,.18,10),CANT=CYL(.07,.07,.12,8),CANM=L.mat('#c8a020',{shiny:true,metalness:.5}),CANL=L.glow('#ef4b4b',.8);\n L.job(3,{name:'CLEAN-UP ON AISLE EVERYTHING',brief:'Aisle three is on the floor. So is everything else. Pick up ten cans.',pay:200,\n  end:{line:\"I don't help people. I review them.\",wu:{subject:'Aisle three. Brick cleaned it. I have no form for that.'}},\n  intro(){lines(['Clean-up on aisle everything.','VERN']);onceQ('aisle',['Inside the mini-mart.','HAL \u00b7 THE BOOTH'],['Vern has stocked it, Hal. With what is the question.','NIGEL \u00b7 THE BOOTH'])},\n  setup(L,J){\n   const C=J.collect([[30,17.6,4.8],[31.7,15.9,9.5],[37,.75,22],[23.5,.75,25.5],[21.8,8.1,33.6],[21.8,15.6,28.6],[0,-60,0],[32.3,25.2,25.2],[41.4,23.7,13.2],[46,23.7,10.6]],{name:'SPILLED CANS',r:1.4,\n    make(g){const a=new THREE.Mesh(CANG,CANM),b=new THREE.Mesh(CANB,CANL),t=new THREE.Mesh(CANT,CANM);t.position.y=.32;g.add(a,b,t);g.rotation.z=.35},\n    onGet(it,g){banner('SPILLED CANS \u00b7 '+g.got+' OF 10',g.got>=10?'All ten. Get out of the blue to get paid.':it.i>=8?'One-for-two. Vern\\'s idea.':'Aisle three is also on the floor.')}});\n   J.custom(()=>C.got>=10&&P.ground&&P.mode==='walk'&&!inBlue(),{hud:()=>C.got>=10?'GET OUT OF THE BLUE':''});\n   J.tick(()=>{const it=C.items[6];if(!it.got)it.g.position.set(dog.p.x+1.3,dog.p.y+.95,dog.p.z)})}});\n /* Job 4: the rematch. LOW tide and the floodgate open from the start, the rim bellows awake, and the pay falls 10 every 5 s (floor 100).\n    Pump Four's display counts the pay down. Three minutes, or the job starts over */\n L.job(4,{name:'PUMP FOUR IS NOW LISTENING',brief:'Pump four again. The price goes up every five seconds you take.',pay:400,\n  spawn:[26.5,0,45.2,.44],goal:'drain',\n  end:{scene:1,seshMax:20,line:'Price just went up while you were talking.',wu:{subject:'Pump four. Brick jumped on it. Not gently.'}},\n  intro(){onceQ('pump4',['Pump four.','HAL \u00b7 THE BOOTH'],['It is doing a thing, Hal. It is doing it at us.','NIGEL \u00b7 THE BOOTH']);note(9,'0.46.2: Pump four is now listening.')},\n  setup(L,J){\n   J.unflag('boss');J.rearm(AR);J.defeat(AR,{name:'PUMP FOUR'});\n   J.off(()=>{TD.y=TD.to=LO});\n   J.timer(180,{why:'CLOSED',line:'It is doing a thing, Hal. It is doing it at us.',who:'NIGEL \u00b7 THE BOOTH',\n    fmt:left=>moneyTxt(J.pay)+' \u00b7 '+Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0')});\n   J.tick((dt,J)=>{const p=Math.max(100,400-10*Math.floor(J.t/5));if(p<J.pay&&!B.dead){J.pay=p;show(moneyTxt(p,'n'),false)}\n    if(J.t>30&&Math.floor(J.t/30)!==Math.floor((J.t-dt)/30)&&!B.dead)lines(['Price just went up while you were talking.','VERN'])});\n   J.onStart(()=>{J.pay=400;B.show='';show(moneyTxt(400,'n'),false)})}});\n L.dbg={TD,DV,B,AR,brk,SD,BEL,SX,dog,J2,PRM,tgate,setTide,ROLL};"
]
]
a,b=sys.argv[1],sys.argv[2];s=open(a).read()
h="BLV.def('gas',function(L){";assert s.count(h)==1,'gas def'
i=s.index(h);j=s.index("\nBLV.def(",i+10) if "\nBLV.def(" in s[i+10:] else s.index('/* ---------- BLV levels end ---------- */',i)
blk=s[i:j]
for o,n in R:
  assert blk.count(o)==1,('gas block',o[:60]);assert s.count(o)==1,('file',o[:60]);blk=blk.replace(o,n)
open(b,'w').write(s[:i]+blk+s[j:]);print('gas return jobs: %d replacements -> %s'%(len(R),b))

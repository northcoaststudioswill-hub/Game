import sys
s=open(sys.argv[1],encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
i=s.index("const INS_FN=['Doris'"); j=s.index("const INS_HOME_PAL=",i); s=s[:i]+s[j:]
i=s.index('const INS_HOME_LINES=['); j=s.index('/* ---------- each building: its theme',i); s=s[:i]+s[j:]
# whose door it is
r("""if(home){const k=HN.has(g)?HN.get(g):i;d.res=INS_FN[(k*5+1)%INS_FN.length]+' '+INS_LN[(k*7+3)%INS_LN.length];d.t='Knock: '+d.res+"'s house"}""",
"""if(home){/* 36.6: the cast member who lives here (it used to be a made-up name) */const h=HN.has(g)?HOUSES[HN.get(g)]:null;Object.defineProperties(d,{folk:{get:()=>h?LIFE.folk.filter(f=>f.sc.home.house===h).sort((a,b)=>(b.id==='glenn')-(a.id==='glenn')):[]},res:{get:()=>{const f=d.folk[0];return f?f.label.replace(/ \\(.*\\)$/,'')+"'s":''}},t:{get:()=>{const r=d.res;return r?'Knock: '+r+' house':'Go inside: empty house'}}})}""")
r("""R.title=C.res+"'s house";C.info={who:C.res.toUpperCase(),lines:INS_HOME_LINES};""","""R.title=C.res?C.res+' house':'Empty house';C.info={who:'BRICK',lines:[]};""")
# the owner: their own model, in bed, only when the town clock has them indoors
r("R.wi=1;R.wt=1.5;R.res.position.set(-1.5,0,1.2);R.res.rotation.set(0,0,0);R.asleep=false;insResPlace(R)}","insOwner(R,d.folk)}")
r("say(R.asleep?'(Snoring.)':C.leak?insLine(INS_LEAK_LINES,C.idx):insLine(INS_HOME_LINES,C.idx),C.res.toUpperCase())},900);","say(R.own?'(Snoring.)':\"Nobody's home.\",R.own?R.own.name:undefined)},900);")
i=s.index("function insResPlace(R){"); j=s.index("function insidePrompt(){",i)
s=s[:i]+"""/* 36.6: whoever the town clock has asleep in here is in the bed, as themselves. By day the house is empty: its owner is out in town. */
function insOwner(R,folk){insOwnerOff(R);const n=(folk||[]).find(f=>f.inside&&f.sc.cur==='home'&&f.rig&&f.rig.root);R.resCol.y0=FY-1e3;R.resCol.y1=FY-998;R.talkPt.z=1.5;
 if(!n){R.asleep=false;R.talkPt.x=R.ox+1e4;return}
 const r=n.rig.root;R.own=n;R.asleep=true;R.ownWas=[r.parent,r.position.clone(),r.rotation.clone()];R.res.add(r);r.position.set(0,0,0);r.rotation.set(0,0,0);r.visible=true;R.res.position.set(2.75,.95,3.3);R.res.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0)));R.talkPt.x=R.ox+2.6}
function insOwnerOff(R){const n=R&&R.own;if(!n)return;const r=n.rig.root,w=R.ownWas;R.own=null;R.asleep=false;if(w[0])w[0].add(r);else r.removeFromParent();/* far characters are streamed out of the scene: hand it back the way it was */r.position.copy(w[1]);r.rotation.copy(w[2]);r.visible=!n.inside;R.talkPt.x=R.ox+1e4}
function insResUpd(dt,R){const n=R.own;if(!n)return;if(!n.inside){insOwnerOff(R);n.rig.root.position.set(n.x,n.y,n.z);return}n.rig.root.visible=true;R.res.position.y=.95+Math.sin(T*1.3)*.015}
"""+s[j:]
r("function insExit(){const C=INSIDE.cur,d=C&&C.door;","function insExit(){const C=INSIDE.cur,d=C&&C.door;insOwnerOff(INSIDE.home);")
# talk: wake them, and they answer in their own canon words
i=s.index("function insHomeTalk(){"); j=s.index("/* ---------- the shop room and its themes",i)
s=s[:i]+"""function insHomeTalk(){const C=INSIDE.cur,R=INSIDE.home,n=R&&R.own;if(!C||!n)return;C.talk=(C.talk||0)+1;say(C.talk%2?line(n,['huh','hi']):'(Snoring.)',n.name);
 if(C.talk===1&&!insDayDone(C.key+':hi')){INSIDE.st.day[C.key+':hi']=CLK.day;repAdd(1,'inside')}}
"""+s[j:]
r("()=>{const C=INSIDE.cur;return C?(R.asleep?'Wake '+C.res.split(' ')[0]:'Talk to '+C.res):'Talk'}","()=>R.own?'Wake '+R.own.label:'Talk'")
r("insSleep(C?C.res+\"'s\":'a stranger\\'s')","insSleep(C&&C.res||'the empty house')")
i=s.index(" /* the resident */\n"); j=s.index(" R.resCol=colCyl(",i)
s=s[:i]+" R.res=new THREE.Group();g.add(R.res);R.resM=new THREE.MeshStandardMaterial({color:'#e86a5a',roughness:.7});   /* the bed's sleeper goes in here */\n"+s[j:]
r("R.wp=[[-1.5,1.2],[-3.4,.9],[.4,1.6]];R.wi=1;R.wt=2;R.hx={};","R.hx={};")
r('"No more drip. Dennis is at peace.",','')
r("for(let i=0;i<1+k%3;i++){c.fillStyle=col;c.fillRect(24+i*32,36,18,30);c.fillStyle='#f0c8a0';c.beginPath();c.arc(33+i*32,30,9,0,7);c.fill()}","c.fillStyle='#fbf8f0';c.fillRect(38,38,52,34);c.fillStyle=col;c.fillRect(34,32,60,8);c.fillRect(58,52,12,20);")
open(sys.argv[2],'w',encoding='utf-8').write(s)

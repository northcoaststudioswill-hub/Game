#!/usr/bin/env python3
"""Build 36.5: sheckels are the one currency, town and basement.
usage: python3 patch.py in.html out.html
Every edit is an exact string replacement asserted to match once, except the two counted regex sweeps (36 HUD writes,
30 shop/fix price labels), whose counts are asserted and documented in REPORT.md."""
import re, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
log = []

def R(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, (c, n, old[:120])
    s = s.replace(old, new)
    log.append((n, old[:70]))

def SWEEP(pat, rep, n):
    global s
    s2, c = re.subn(pat, rep, s)
    assert c == n, ('sweep', pat, c, n)
    s = s2
    log.append((n, 'sweep ' + pat))

# ---------------------------------------------------------------- 1. CSS: the coin glyph (HUD counter and inline .shk)
R("#cash{color:#2c8a43!important}",
  "#cash{color:#a8650a!important;display:inline-flex;align-items:center;gap:.16em}\n"
  "#cash::before{content:'';flex:none;width:.86em;height:.86em;border-radius:50%;background:var(--shk,radial-gradient(circle at 38% 34%,#fff6c0,#ffc83d 55%,#c07a08)) center/cover;box-shadow:0 1px 0 rgba(6,58,82,.3)}\n"
  "#blvHud img{border-radius:50%}\n"
  ".shk{display:inline-block;width:.9em;height:.9em;border-radius:50%;background:var(--shk,radial-gradient(circle at 38% 34%,#fff6c0,#ffc83d 55%,#c07a08)) center/cover;vertical-align:-.13em;margin-right:.14em}")
R('<b id="cash">$0</b>', '<b id="cash">0</b>')

# ---------------------------------------------------------------- 2. static help text
R("Drain snake: hooks a ledge ahead and pulls you up, or reels in cash<",
  "Drain snake: hooks a ledge ahead and pulls you up, or reels in sheckels<")
R("Earn cash with jobs and service calls and pay Gary to dig each section;",
  "Earn sheckels with jobs and service calls and pay Gary to dig each section;")

# ---------------------------------------------------------------- 3. the town pickups: the basement's sheckel coin, instanced
R("""/* cash: a green bill that spins */
const billTex=canvasTex(256,128,(c,w,h)=>{c.fillStyle='#3db35a';rrect(c,4,4,w-8,h-8,14);c.fill();c.strokeStyle='#e9ffe9';c.lineWidth=6;rrect(c,16,16,w-32,h-32,10);c.stroke();c.fillStyle='#e9ffe9';c.font='900 74px Nunito';c.textAlign='center';c.textBaseline='middle';c.fillText('$10',w/2,h/2+4)});
/* one material for the whole bill (the thin edges read the green border of the print): one draw per bill instead of six */
const billGeo=new THREE.BoxGeometry(1,.5,.04);{const uv=billGeo.attributes.uv;for(let i=0;i<16;i++)uv.setXY(i,.035,.5);billGeo.clearGroups()}
const billMat=vinyl('#ffffff',{map:billTex});
""",
"""/* cash: a gold sheckel that spins (build 36.5, Will: "shekels should just be the money around the whole game. The ones outside and
   inside, so we don't have an extra currency"). It is the basement levels' coin from 36.4: gold, the blue Drain Daddies drop stamped on
   it (that look is mine). One texture, one geometry, one material, shared with the basement levels (kit() reuses them). Still worth 10.
   coinPaint/coinText are function declarations, so the seeded signs built above this line can draw the coin too. Nothing here draws
   from Math.random, so the seeded town is unchanged. */
function coinPaint(c,x,y,r){c.save();c.translate(x-r,y-r);c.scale(r/64,r/64);const w=128,h=128;
 const g=c.createRadialGradient(w/2-14,h/2-16,6,w/2,h/2,66);g.addColorStop(0,'#fff6c0');g.addColorStop(.55,'#ffc83d');g.addColorStop(1,'#c07a08');
 c.fillStyle=g;c.beginPath();c.arc(w/2,h/2,62,0,TAU);c.fill();c.strokeStyle='#a06008';c.lineWidth=5;c.beginPath();c.arc(w/2,h/2,52,0,TAU);c.stroke();
 c.fillStyle='#2f6fdb';c.beginPath();c.moveTo(64,24);c.bezierCurveTo(70,40,92,58,92,76);c.arc(64,76,28,0,Math.PI);c.bezierCurveTo(36,58,58,40,64,24);c.fill();
 c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(54,74,5,10,-.3,0,TAU);c.fill();c.strokeStyle='#0b2b5a';c.lineWidth=3;c.beginPath();c.moveTo(64,24);c.bezierCurveTo(70,40,92,58,92,76);c.arc(64,76,28,0,Math.PI);c.bezierCurveTo(36,58,58,40,64,24);c.stroke();c.restore()}
/* a price on a canvas: the coin, then the number, laid out as one unit under the context's textAlign/textBaseline */
function coinText(c,txt,x,y){const fs=+((/(\\d+(?:\\.\\d+)?)px/.exec(c.font)||[0,20])[1]),r=fs*.4,gap=fs*.14,tw=c.measureText(txt).width,W=r*2+gap+tw,al=c.textAlign,bl=c.textBaseline;
 const x0=al==='center'?x-W/2:(al==='right'||al==='end')?x-W:x,cy=bl==='middle'?y:bl==='top'?y+fs*.5:bl==='bottom'?y-fs*.5:y-fs*.36;
 coinPaint(c,x0+r,cy,r);c.textAlign='left';c.fillText(txt,x0+r*2+gap,y);c.textAlign=al}
const coinTex=canvasTex(128,128,(c,w,h)=>{c.fillStyle='#b87008';c.fillRect(0,0,w,h);coinPaint(c,64,64,64)});
/* the rim samples the texture's edge colour, so the coin is one material and one draw for every coin in town */
const coinGeo=new THREE.CylinderGeometry(.42,.42,.09,LITE?14:22);coinGeo.rotateX(Math.PI/2);
{const uv=coinGeo.attributes.uv,gr=coinGeo.groups[0];for(let i=gr.start;i<gr.start+gr.count;i++){const v=coinGeo.index.getX(i);uv.setXY(v,.03,.5)}coinGeo.clearGroups()}
const coinMat=new THREE.MeshStandardMaterial({map:coinTex,metalness:.55,roughness:.32,emissive:'#7a5208',emissiveIntensity:.45,envMapIntensity:1.2});
""")
R("""/* Bills are drawn together: every bill is one copy in a single instanced mesh.""",
  """/* Sheckels (were bills until 36.5) are drawn together: every coin is one copy in a single instanced mesh.""")
R("const M=new THREE.InstancedMesh(billGeo,billMat,cap);", "const M=new THREE.InstancedMesh(coinGeo,coinMat,cap);")
# town coins read a touch bigger than basement ones (the town camera sits further back); same look, same ids, same pickup radius (mine)
R("function cash(x,z,y){const m=new THREE.Object3D();m.position.set(x,y,z);",
  "function cash(x,z,y){const m=new THREE.Object3D();m.position.set(x,y,z);m.scale.setScalar(1.2);")
# the pickup: gold sparkle instead of the green bill sparkle
R("$('cash').textContent='$'+money;++got;cashChime();burst(w.x,w.y,w.z,8,'#7fe39a',3,3,.5,.9,6);",
  "$('cash').textContent='$'+money;++got;cashChime();burst(w.x,w.y,w.z,8,'#ffd23d',3,3,.5,.9,6);")
# the basement kit reuses the town coin (same texture, geometry, material: the same coin in and out)
R("""  const tex=canvasTex(128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2-14,h/2-16,6,w/2,h/2,66);g.addColorStop(0,'#fff6c0');g.addColorStop(.55,'#ffc83d');g.addColorStop(1,'#c07a08');
  c.fillStyle='#b87008';c.fillRect(0,0,w,h);c.fillStyle=g;c.beginPath();c.arc(w/2,h/2,62,0,TAU);c.fill();c.strokeStyle='#a06008';c.lineWidth=5;c.beginPath();c.arc(w/2,h/2,52,0,TAU);c.stroke();
  /* the drop */c.fillStyle='#2f6fdb';c.beginPath();c.moveTo(64,24);c.bezierCurveTo(70,40,92,58,92,76);c.arc(64,76,28,0,Math.PI);c.bezierCurveTo(36,58,58,40,64,24);c.fill();
  c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(54,74,5,10,-.3,0,TAU);c.fill();c.strokeStyle='#0b2b5a';c.lineWidth=3;c.beginPath();c.moveTo(64,24);c.bezierCurveTo(70,40,92,58,92,76);c.arc(64,76,28,0,Math.PI);c.bezierCurveTo(36,58,58,40,64,24);c.stroke()});
 KIT.shTex=tex;
 const sg=new THREE.CylinderGeometry(.42,.42,.09,LITE?14:22);sg.rotateX(Math.PI/2);
 {const uv=sg.attributes.uv,gr=sg.groups[0];for(let i=gr.start;i<gr.start+gr.count;i++){const v=sg.index.getX(i);uv.setXY(v,.03,.5)}sg.clearGroups()}
 KIT.shGeo=sg;KIT.shMat=new THREE.MeshStandardMaterial({map:tex,metalness:.55,roughness:.32,emissive:'#7a5208',emissiveIntensity:.45,envMapIntensity:1.2});
""".replace('  const tex', ' const tex', 1),
""" /* 36.5: the town's sheckel (coinTex/coinGeo/coinMat, by the CASH code) is this coin; the basements reuse it */
 KIT.shTex=coinTex;KIT.shGeo=coinGeo;KIT.shMat=coinMat;
""")

# ---------------------------------------------------------------- 4. moneyTxt: the one formatter, top level right after the seed ends
R("\nMath.random=_MR;\n", """
Math.random=_MR;
/* ---------- build 36.5: one currency, the sheckel (Will, Dec 18: "shekels should just be the money around the whole game. The ones
   outside and inside, so we don't have an extra currency"). Every on-screen amount goes through moneyTxt:
     moneyTxt(n)      "10 sheckels" / "1 sheckel" / "1,250 sheckels"   sentences, banners, prompts, phone, prices
     moneyTxt(n,'n')  "1,250"                                          where a coin is already drawn (HUD counter, canvas coinText)
     moneyTxt(n,'h')  coin glyph + "1,250", HTML                       cards and other innerHTML spots
   Values never change: a coin is still worth 10. The format is mine. ---------- */
function moneyTxt(n,f){n=Math.round(+n||0);const a=Math.abs(n),sg=n<0?'\\u2212':'',s=a.toLocaleString('en-US');
 if(f==='n')return sg+s;
 if(f==='h')return sg+'<i class="shk" role="img" aria-label="sheckels"></i>'+s;
 return sg+s+(a===1?' sheckel':' sheckels')}
try{document.documentElement.style.setProperty('--shk','url('+coinTex.image.toDataURL()+')')}catch(e){}
/* the HUD counter shows coin + number whatever writes it (old dollar-style writes, cashTxt in the basements, a merged patch) */
{const c=$('cash'),d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');if(c&&d)Object.defineProperty(c,'textContent',{configurable:true,get(){return d.get.call(c)},
 set(v){const m=/-?[\\d,]+/.exec(String(v));d.set.call(c,m?moneyTxt(+m[0].replace(/,/g,''),'n'):String(v))}});if(c)c.textContent=money}
""")

# ---------------------------------------------------------------- 5. the HUD counter, everywhere it is written (counted sweep)
R("const cashTxt=()=>{$('cash').textContent='$'+money};", "const cashTxt=()=>{$('cash').textContent=moneyTxt(money,'n')};")
R("const cashSet=()=>{$('cash').textContent='$'+money;dirty=.5};", "const cashSet=()=>{$('cash').textContent=moneyTxt(money,'n');dirty=.5};")
R("const insCash=()=>{$('cash').textContent='$'+money;dirty=.5};", "const insCash=()=>{$('cash').textContent=moneyTxt(money,'n');dirty=.5};")
SWEEP(re.escape("$('cash').textContent='$'+money"), "$('cash').textContent=moneyTxt(money,'n')", 36)

# ---------------------------------------------------------------- 6. shop and fix prices: 'Thing · $N' -> 'Thing · '+moneyTxt(N) (counted sweep)
# Mort's minute plate (a canvas) is done separately below and is not in this sweep
R("c.fillText('MINUTES · $10',w/2,h/2+2)", "{const a='MINUTES · ',b=moneyTxt(10,'n'),wa=c.measureText(a).width,W=wa+34*.94+c.measureText(b).width,x0=w/2-W/2;c.textAlign='left';c.fillText(a,x0,h/2+2);coinText(c,b,x0+wa,h/2+2)}")
SWEEP(r"· \$(\d+)'", r"· '+moneyTxt(\1)", 30)

# ---------------------------------------------------------------- 7. everything else, one by one
# Mort's Wheel sign (town, seeded; the canvas only, no random draws): coin + 10, no money word (Mort's stand)
R("signPlane(tg,signTex('MINUTES','$10 EACH','#4a2c1a','#ffc83d','#ffffff'),0,2.3,.62,2.4);",
  "signPlane(tg,(()=>{const t=signTex('MINUTES',' ','#4a2c1a','#ffc83d','#ffffff'),c=t.image.getContext('2d');c.fillStyle='#ffffff';c.font='900 52px Nunito';c.textAlign='center';c.textBaseline='middle';coinText(c,moneyTxt(10,'n')+' EACH',512,238);t.needsUpdate=true;return t})(),0,2.3,.62,2.4);")
# tutorial / controls text
R("'G / LT: hooks a ledge ahead and pulls you up. No ledge? It reels in cash.'", "'G / LT: hooks a ledge ahead and pulls you up. No ledge? It reels in sheckels.'")
R("'Drain snake: up a ledge, reels in cash'", "'Drain snake: up a ledge, reels in sheckels'")
R("{id:'cash',h:'Cash on the ground',t:K('Grab 3 bills. They are everywhere: rooftops, ledges, the river.','Grab 3 bills. Rooftops, ledges, the river.')",
  "{id:'cash',h:'Sheckels on the ground',t:K('Grab 3 sheckel coins. They are everywhere: rooftops, ledges, the river.','Grab 3 sheckel coins. Rooftops, ledges, the river.')")
R("cash:'Grab 3 bills. Rooftops, ledges, the river.'", "cash:'Grab 3 sheckel coins. Rooftops, ledges, the river.'")
R("look at the gardens, then pay Gary to dig a section ($60).'", "look at the gardens, then pay Gary to dig a section ('+moneyTxt(60)+').'")
R("Then look at the gardens and pay Gary to dig a section ($60).'", "Then look at the gardens and pay Gary to dig a section ('+moneyTxt(60)+').'")
# Zeke's updates (the van menu)
R("{id:'magnet',name:'Cash magnet',cost:150,txt:'Bills near Brick fly to him.'}", "{id:'magnet',name:'Sheckel magnet',cost:150,txt:'Sheckels near Brick fly to him.'}")
R("txt:'The third plunger hit lands wider and pulls in cash from further off.'", "txt:'The third plunger hit lands wider and pulls in sheckels from further off.'")
R("""textContent="Zeke's updates · $"+money;""", """textContent="Zeke's updates · "+moneyTxt(money);""")
R("' · '+(p.cost?'$'+p.cost:'free')", "' · '+(p.cost?moneyTxt(p.cost):'free')")
# save slot line, pause board, finale stats
R("(typeof d.mo==='number'?' · $'+d.mo:'')", "(typeof d.mo==='number'?' · '+moneyTxt(d.mo):'')")
R("t.textContent=r.short+' from '+r.shop+' · $'+r.pay+", "t.textContent=r.short+' from '+r.shop+' · '+moneyTxt(r.pay)+")
R("+' pallets','$'+money,'Service calls: '", "+' pallets',moneyTxt(money),'Service calls: '")
R("parts','$'+money+' of $'+CASH.length*10,clock(playT)]", "parts',moneyTxt(money,'n')+' of '+moneyTxt(CASH.length*10),clock(playT)]")
R("$('pmSub').textContent='PAUSED · '+clockStr()+' · $'+money;", "$('pmSub').textContent='PAUSED · '+clockStr()+' · '+moneyTxt(money);")
# the river dig
R("return{t:'Pay Gary to dig this section · $'+c,", "return{t:'Pay Gary to dig this section · '+moneyTxt(c),")
R("banner('NOT ENOUGH CASH','Digging this section costs $'+c+'. Do jobs, service calls and supply runs.')",
  "banner('NOT ENOUGH SHECKELS','Digging this section costs '+moneyTxt(c)+'. Do jobs, service calls and supply runs.')")
# WHO'S THAT J? quiz
R("banner(\"WHO'S THAT J? · 3 OF 3\",'+$100. Brick keeps the trophy.')", "banner(\"WHO'S THAT J? · 3 OF 3\",'+'+moneyTxt(100)+'. Brick keeps the trophy.')")
# service calls
R("'. $'+callPay()+' and dropping. Call the van (V).'", "'. '+moneyTxt(callPay())+' and dropping. Call the van (V).'")
R("banner('CALL DONE · +$'+pay,", "banner('CALL DONE · +'+moneyTxt(pay).toUpperCase(),")
R("[['Call: burst pipe near '+CALL.on.where+' · $'+callPay(),", "[['Call: burst pipe near '+CALL.on.where+' · '+moneyTxt(callPay()),")
R("c.where.toUpperCase()+' · $'+pay}}", "c.where.toUpperCase()+' · '+moneyTxt(pay).toUpperCase()}}")
# the old one-room job end (motel rooms path)
R("banner('JOB DONE · +$'+J.pay,", "banner('JOB DONE · +'+moneyTxt(J.pay).toUpperCase(),")
# supply runs
R("['Run: '+r.short+' ← '+r.shop+' · $'+r.pay,", "['Run: '+r.short+' ← '+r.shop+' · '+moneyTxt(r.pay),")
R("(fast?' · under par! +$'+(r.pay+bonus):' · par '+clock(par)+' · +$'+r.pay)", "(fast?' · under par! +'+moneyTxt(r.pay+bonus):' · par '+clock(par)+' · +'+moneyTxt(r.pay))")
# Channel Six ticker
R('"SWEAR JAR: $250 A SWEAR"', '"SWEAR JAR: 250 SHECKELS A SWEAR"')
R("'BRICK: $'+money+' EARNED'", "'BRICK: '+moneyTxt(money).toUpperCase()+' EARNED'")
# the spawn copy filing line (game line, only the money word changes)
R('"Copy filed. Five bucks. Drain Daddies bills by the head, bro."', '"Copy filed. Five sheckels. Drain Daddies bills by the head, bro."')
# leaks, Glenn's signs, district card
R("'+$50 · '+used.toFixed(1)+'s'", "'+'+moneyTxt(50)+' · '+used.toFixed(1)+'s'")
R("'+$2 each · '+(SIGNS.length-n)+' still up'", "'+'+moneyTxt(2)+' each · '+(SIGNS.length-n)+' still up'")
R("g+' of '+cs.length+' bills'+", "moneyTxt(g*10,'n')+' of '+moneyTxt(cs.length*10)+")
# RED BILLS -> RED SHECKELS: red coins, same game, same pay (mine)
R("signTex('RED BILLS','POUND IT · 8 BILLS · 75 SECONDS','#b01818','#ffffff',.8)", "signTex('RED SHECKELS','POUND IT · 8 RED COINS · 75 SECONDS','#b01818','#ffffff',.8)")
R("const redMat=new THREE.MeshStandardMaterial({color:0xe02828,emissive:0x701010,roughness:.4});",
  "const redMat=new THREE.MeshStandardMaterial({map:coinTex,color:0xff3a3a,emissive:0x701010,roughness:.35,metalness:.3});   /* the sheckel, tinted red (36.5, mine) */")
R("const m=new THREE.Mesh(billGeo,redMat);m.position.set(x,y,z);m.scale.setScalar(1.5);", "const m=new THREE.Mesh(coinGeo,redMat);m.position.set(x,y,z);m.scale.setScalar(1.6);")
R("banner('RED BILLS','Eight on the water tower. 75 seconds.')", "banner('RED SHECKELS','Eight on the water tower. 75 seconds.')")
R("banner('RED BILLS · ALL EIGHT','+$'+pay+' · '", "banner('RED SHECKELS · ALL EIGHT','+'+moneyTxt(pay)+' · '")
R("$('leakHUD').textContent='RED BILLS · '+o.n+'/8 · '", "$('leakHUD').textContent='RED SHECKELS · '+o.n+'/8 · '")
# rides, events, work orders
R("'. Call the van (V) and get in with them close by. $15.')", "'. Call the van (V) and get in with them close by. '+moneyTxt(15)+'.')")
R("banner('RIDE GIVEN · +$15',", "banner('RIDE GIVEN · +'+moneyTxt(15).toUpperCase(),")
R("banner('YOU WERE THERE · +$10',", "banner('YOU WERE THERE · +'+moneyTxt(10).toUpperCase(),")
R("cash:{t:n=>'Pick up $'+n+' in bills',", "cash:{t:n=>'Pick up '+moneyTxt(n),")
R("banner('ALL ORDERS DONE · +$65',", "banner('ALL ORDERS DONE · +'+moneyTxt(65).toUpperCase(),")
R("else banner('ORDER DONE · +$25',", "else banner('ORDER DONE · +'+moneyTxt(25).toUpperCase(),")
# the dab run
R("banner('DAB RUN OVER',DAB.sold+' sold · $'+DAB.earned)", "banner('DAB RUN OVER',DAB.sold+' sold · '+moneyTxt(DAB.earned))")
R("xtSay('SOLD · +$'+pay)", "xtSay('SOLD · +'+moneyTxt(pay).toUpperCase())")
R("'SOLD '+DAB.sold+' · $'+DAB.earned", "'SOLD '+DAB.sold+' · '+moneyTxt(DAB.earned)")
# phone: today's work (the BASEMENTS row is the jobs agent's; see patch_jobtext.py)
R("row(MJT[o.type].name+' · $'+o.pay,", "row(MJT[o.type].name+' · '+moneyTxt(o.pay),")
R("row('Burst pipe · $'+callPay(),", "row('Burst pipe · '+moneyTxt(callPay()),")
R("row('Ride · $'+Math.round(15*repMul()),", "row('Ride · '+moneyTxt(Math.round(15*repMul())),")
# the day's close-out
R("'$'+made+' made · '+bits.join(' · ')", "moneyTxt(made)+' made · '+bits.join(' · ')")
R("'Drain Daddies made $'+made+' today. Gary drove the van.'", "'Drain Daddies made '+moneyTxt(made)+' today. Gary drove the van.'")
# mini jobs
R("o.where+' · $'+o.pay+'. On your phone and the van.'", "o.where+' · '+moneyTxt(o.pay)+'. On your phone and the van.'")
R("banner('MINI JOB DONE · +$'+o.pay,", "banner('MINI JOB DONE · +'+moneyTxt(o.pay).toUpperCase(),")
R("' · '+o.where+' · $'+o.pay,{x:o.x,z:o.z}]", "' · '+o.where+' · '+moneyTxt(o.pay),{x:o.x,z:o.z}]")
# flyers
R("banner('EVERY FLYER IS DOWN','+$100. Nobody knows who put them up.')", "banner('EVERY FLYER IS DOWN','+'+moneyTxt(100)+'. Nobody knows who put them up.')")
# inside the buildings: game lines with an amount (only the money word changes)
R('"Fixed. That\'ll be twenty bucks and a good review."', '"Fixed. That\'ll be twenty sheckels and a good review."')
R("say('Found $'+n+' in a jacket. Finders keepers, bro.')", "say('Found '+moneyTxt(n)+' in a jacket. Finders keepers, bro.')")
R("say('$'+money+' in the drawer. '+", "say(moneyTxt(money)+' in the drawer. '+")
R('"Court fines you one dollar for a wet hat. Suspended. Dry off."', '"Court fines you one sheckel for a wet hat. Suspended. Dry off."')
R("say(win>=bet*20?'JACKPOT! $'+win+'! The house is me now!':'Won $'+win+'. I knew it. I always know it.')",
  "say(win>=bet*20?'JACKPOT! '+moneyTxt(win)+'! The house is me now!':'Won '+moneyTxt(win)+'. I knew it. I always know it.')")
R('say("STRIKE! Ten pins, ten bucks back. Bea\'s crying.")', 'say("STRIKE! Ten pins, ten sheckels back. Bea\'s crying.")')
R("'Fix '+info.fix+' · $'+info.pay}", "'Fix '+info.fix+' · '+moneyTxt(info.pay)}")
R("say('Won $'+w+'! '+(w>=20?", "say('Won '+moneyTxt(w)+'! '+(w>=20?")
R('"I\'m up eleven dollars. Down four hundred. Up eleven, though."', '"I\'m up eleven sheckels. Down four hundred. Up eleven, though."')
R('"Frank\'s money. It\'s four dollars. It\'s a start."', '"Frank\'s money. It\'s four sheckels. It\'s a start."')
R("'. A yellow marker hangs over the door. $15 when you get there.'", "'. A yellow marker hangs over the door. '+moneyTxt(15)+' when you get there.'")
R("' made it to '+C.name+'. +$15 · errands run: '", "' made it to '+C.name+'. +'+moneyTxt(15)+' · errands run: '")
R('"Town versus a raccoon. Fined twelve bucks. Paid in quarters. From the fountain."', '"Town versus a raccoon. Fined twelve sheckels. Paid in quarters. From the fountain."')
# Drain Daddies wall of fame: the first sheckel, framed (game line + prop)
R("c.fillStyle='#f4efe0';c.fillRect(0,0,w,h);c.fillStyle='#7ab07a';c.fillRect(22,30,148,70);c.fillStyle='#2a5a2a';c.font='bold 30px serif';c.textAlign='center';c.fillText('$1',w/2,76);c.fillStyle='#3a2a1a';c.font='14px sans-serif';c.fillText('FIRST DOLLAR · DO NOT SPEND',w/2,126)",
  "c.fillStyle='#f4efe0';c.fillRect(0,0,w,h);c.fillStyle='#2a4a3a';c.fillRect(46,18,100,92);coinPaint(c,w/2,64,38);c.fillStyle='#3a2a1a';c.textAlign='center';let fz=14;c.font=fz+'px sans-serif';while(c.measureText('FIRST SHECKEL · DO NOT SPEND').width>w-12&&fz>9){fz--;c.font=fz+'px sans-serif'}c.fillText('FIRST SHECKEL · DO NOT SPEND',w/2,130)")
R('"First dollar Drain Daddies ever made. Gary wanted to spend it on a pretzel.', '"First sheckel Drain Daddies ever made. Gary wanted to spend it on a pretzel.')
# outdoor finds
R("banner('CAUGHT','The valve mystery is solved. +$20')", "banner('CAUGHT','The valve mystery is solved. +'+moneyTxt(20))")
R("'Rung for the first time since the Dome went up. +$10')", "'Rung for the first time since the Dome went up. +'+moneyTxt(10))")
R("'All '+n+' markers read. +$50. The Historical Society is one lady. She is thrilled.'", "'All '+n+' markers read. +'+moneyTxt(50)+'. The Historical Society is one lady. She is thrilled.'")
R("+' lot is dry. +$15. Somebody will park in it someday.'", "+' lot is dry. +'+moneyTxt(15)+'. Somebody will park in it someday.'")
R("(first?' +$2':'')", "(first?' +'+moneyTxt(2):'')")
R("'Not one cup left on the water walk. +$20. The gulls are furious.'", "'Not one cup left on the water walk. +'+moneyTxt(20)+'. The gulls are furious.'")
R("(first?' +$1':'')", "(first?' +'+moneyTxt(1):'')")
# map labels and totals
R("(n?'$'+n*10+' LEFT':'CLEANED OUT')", "(n?moneyTxt(n*10,'h')+' LEFT':'CLEANED OUT')")
R("return['Bills: $'+g*10+' of $'+all*10,", "return['Sheckels found: '+moneyTxt(g*10,'n')+' of '+moneyTxt(all*10,'n'),")
R("return 'FOUND · $'+g*10+' OF $'+all*10+' ON THE GROUND", "return 'FOUND · '+moneyTxt(g*10,'n')+' OF '+moneyTxt(all*10).toUpperCase()+' ON THE GROUND")
# North Coast Knockout (phone): stakes, results, the card
R("'Last night\\'s fights went unwatched. $'+back+' back.'", "'Last night\\'s fights went unwatched. '+moneyTxt(back)+' back.'")
R("\"TONIGHT'S CARD · YOU HAVE $\"+money+(KO.net?' · '+(KO.net>0?'UP $':'DOWN $')+Math.abs(KO.net):'')",
  "\"TONIGHT'S CARD · YOU HAVE \"+moneyTxt(money).toUpperCase()+(KO.net?' · '+(KO.net>0?'UP ':'DOWN ')+moneyTxt(Math.abs(KO.net),'n'):'')")
R("const b=el('button',KO.stake===s?'on':'','$'+s);", "const b=el('button',KO.stake===s?'on':'');b.innerHTML=moneyTxt(s,'h');")
R("' · PAID $'+Math.round(m.amt*(m.res==='a'?m.oa:m.ob)):' · LOST $'+m.amt", "' · PAID '+moneyTxt(Math.round(m.amt*(m.res==='a'?m.oa:m.ob))).toUpperCase():' · LOST '+moneyTxt(m.amt).toUpperCase()")
R("row.append(el('div','koRes','$'+m.amt+' ON '+", "row.append(el('div','koRes',moneyTxt(m.amt).toUpperCase()+' ON '+")
R("'NEW CARD EVERY DAY. ODDS FROM 80 REAL FIGHTS PER MATCHUP: $20 AT 2.50 PAYS $50. THE FIGHTS ARE THE REAL GAME, CPU VS CPU.'",
  "'NEW CARD EVERY DAY. ODDS FROM 80 REAL FIGHTS PER MATCHUP: '+moneyTxt(20).toUpperCase()+' AT 2.50 PAYS '+moneyTxt(50,'n')+'. THE FIGHTS ARE THE REAL GAME, CPU VS CPU.'")
R("'YOUR BET: $'+m.amt+' ON '", "'YOUR BET: '+moneyTxt(m.amt).toUpperCase()+' ON '")
R("ok?'PAID $'+Math.round(m.amt*(m.res==='a'?m.oa:m.ob)):'LOST $'+m.amt,120,KOH/2+14)", "ok?'PAID '+moneyTxt(Math.round(m.amt*(m.res==='a'?m.oa:m.ob))).toUpperCase():'LOST '+moneyTxt(m.amt).toUpperCase(),120,KOH/2+14)")
# Vern's receipts, the springs
R("banner(\"ALL TWELVE OF VERN'S RECEIPTS\",'+$'+(pay+100)+'.", "banner(\"ALL TWELVE OF VERN'S RECEIPTS\",'+'+moneyTxt(pay+100)+'.")
R("banner(\"VERN BUYS THE RECEIPTS\",owed.length+' × $15 = $'+pay)", "banner(\"VERN BUYS THE RECEIPTS\",owed.length+' × '+moneyTxt(15)+' = '+moneyTxt(pay))")
R("what='+$200 (Brick already has the springs).'", "what='+'+moneyTxt(200)+' (Brick already has the springs).'")
# the debug panel's give button
R("btn(s,'+$100',()=>", "btn(s,'+'+moneyTxt(100),()=>")

# ---------------------------------------------------------------- 8. the basements: falls, the payday card, Mort, Vern's pump, the Dome
R("banner('RETRIEVAL · −$'+lose,", "banner('RETRIEVAL · −'+moneyTxt(lose).toUpperCase(),")
R("${row('JOB',(CEL.replay?'(again, half) ':'')+'$'+pay)}${row('SHECKELS',n+' × $10 = $'+n*10)}",
  "${row('JOB',(CEL.replay?'(again, half) ':'')+moneyTxt(pay,'h'))}${row('SHECKELS',n+' × '+moneyTxt(10,'h')+' = '+moneyTxt(n*10,'h'))}")
R("'<span style=\"font-size:1.6rem;color:#2c8a43\">$'+(pay+n*10)+'</span>'", "'<span style=\"font-size:1.6rem;color:#2c8a43\">'+moneyTxt(pay+n*10,'h')+'</span>'")
# Mort's cellar: the minute stands show the coin and the number; Mort's own lines are untouched
R("banner('ONE MINUTE · −$10',", "banner('ONE MINUTE · −'+moneyTxt(10).toUpperCase(),")
R("<span>${S.bought} × $10 = −$${S.bought*10}</span>", "<span>${S.bought} × ${moneyTxt(10,'h')} = −${moneyTxt(S.bought*10,'h')}</span>")
R("if(tot)tot.textContent='$'+(C.pay+L.visit.s*10-S.bought*10)}}", "if(tot)tot.innerHTML=moneyTxt(C.pay+L.visit.s*10-S.bought*10,'h')}}")
R('The minute stands say "$10", never the money word.', 'The minute stands show the coin and 10 (36.5: one currency), never the money word.')
# Vern's Pump Four: the pump display shows the number only (no dollar sign)
R("drawDisp('$4.47');", "drawDisp('4.47');")
R("show('$4.47',false)", "show('4.47',false)")
R("show(B.hp?'$'+(B.hp===2?'8.94':'13.41'):'0.00',true)", "show(B.hp?(B.hp===2?'8.94':'13.41'):'0.00',true)")
R("show('$'+(4.47+B.t*1.11+(3-B.hp)*4.47).toFixed(2),false)", "show((4.47+B.t*1.11+(3-B.hp)*4.47).toFixed(2),false)")
R("show('$'+(4.47+(T%60)*.01).toFixed(2),false)", "show((4.47+(T%60)*.01).toFixed(2),false)")
# the Lucky Dome: Brick's Books ledger page (numbers only), the ATM fee rows and total on the payday card
R("['$1,250','$40','3/8\"','$10','$10','$1,230']", "['1,250','40','3/8\"','10','10','1,230']")
R("r.lastElementChild.textContent='−$10';", "r.lastElementChild.innerHTML='−'+moneyTxt(10,'h');")
R("if(tot)tot.textContent='$'+(C.pay+L.visit.s*10-20);", "if(tot)tot.innerHTML=moneyTxt(C.pay+L.visit.s*10-20,'h');")

assert "'$'+" not in s.replace("typeof moneyTxt==='function'?moneyTxt(n):'$'+n", ''), [m.start() for m in re.finditer(re.escape("'$'+"), s)][:5]
open(dst, 'w', encoding='utf-8').write(s)
print('ok', len(log), 'edits')

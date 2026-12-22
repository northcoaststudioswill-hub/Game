/* ---------------- v0.83 out the back: your yard, and Bobby Ratchet's night market ----------------
   The yard is bought from Edric like anything else for the crib, and then there are things to put in it. They live in CRIB with yard:1. */
const BYD={x0:-234,x1:-84,z0:245,z1:326};
const HOMEX={};EMOTES.push({id:'pad',n:'PAD',dur:99,hide:1});
CRIB.push({id:'yd_lot',n:'THE BACK YARD',cost:600,rank:0,d:'All that snow behind the crib. Yours, with a fence round it. Room for seven more things.'},
 {id:'yd_pad',n:'THE SHOOTING PAD',cost:450,rank:0,yard:1,d:'A net, five targets and a bucket of pucks. Thirty seconds a go. First go of the day pays.'},
 {id:'yd_fire',n:'THE FIRE PIT',cost:400,rank:0,yard:1,d:'Three logs round it. Sit down and see who turns up. Once a night it is worth +20 RESPECT.'},
 {id:'yd_flags',n:'THE FLAG FENCE',cost:250,rank:0,yard:1,d:'Every rink you hold on the Coast gets a flag on it.'},
 {id:'yd_lights',n:'YARD LIGHTS',cost:300,rank:0,yard:1,d:'Pole to pole. You can see where the pucks went.'},
 {id:'yd_juke',n:'THE JUKEBOX',cost:700,rank:1,yard:1,d:'Pick what is playing at the Pond, and in your games. Three records you will not hear anywhere else.'},
 {id:'yd_snow',n:'SNOW YOU',cost:350,rank:1,yard:1,d:'RUBY MADE IT. RUBY SAYS IT IS YOU. RUBY SAYS HOLD STILL.'},
 {id:'yd_igloo',n:'THE IGLOO',cost:900,rank:2,yard:1,d:'It is very quiet in there. You start to see where everybody is. +2 PASSING.',buff:{pas:2}});
const yardOn=()=>cribHas('yd_lot'),inYard=(x,z)=>yardOn()&&z>BYD.z0-4&&x>BYD.x0-2&&x<BYD.x1+2;
BANKSPOT.push({id:'pad',n:'THE SHOOTING PAD',x:-140,z:304,c:'#e84a5f',r:9,say:'FIVE TARGETS. THIRTY SECONDS.',need:'yd_pad'},{id:'fire',n:'THE FIRE',x:-112,z:268,c:'#ff8a3a',r:9.5,say:'SIT DOWN. SOMEBODY ALWAYS TURNS UP.',need:'yd_fire'},
 {id:'juke',n:'THE JUKEBOX',x:-166,z:256,c:'#f078a8',r:9,say:'IT TAKES REQUESTS. YOURS.',need:'yd_juke'},{id:'market',n:'NIGHT MARKET',host:'ratchet',x:100,z:219,c:'#c08aff',r:13});
HOSTSAY.ratchet='I READ YOUR STATEMENT. YOU CAN AFFORD THIS.';
BANK.push({id:'ratchet',x:100,z:233,yaw:3.1416,st:'stand',say:'FOUR THINGS. TONIGHT ONLY. TOMORROW, FOUR OTHER THINGS.'});

/* ---- the shooting pad. You move the ring, the lit target moves on. In the middle is worth more, and so is not missing ---- */
const PDX=-222,PDZ=304,PADT=[[2.2,-9.6],[8,-9.6],[8,9.6],[2.2,9.6],[2.4,0]];
HOMEX.pad={hold:1,open(y,at){at(-134,PDZ,-1.5708,'pad');GM.cam.yaw=-1.5708;Object.assign(ACT,{ax:0,ay:5,sc:0,co:0,tg:4,tgT:0,fly:null,sh:0,hitN:0,flT:[0,0,0,0,0]})},
 quit(){if(ACT.sc>0&&!ACT.end)homeScore('pad',ACT.sc,'THE PAD:')},
 step(dt,y,go){if(ACT.t>30){if(!ACT.end){ACT.end=1;homeScore('pad',ACT.sc,'THE PAD:')}if(ACT.t>32)homeStop();return}
  const sp=17;ACT.ax=clamp(ACT.ax+IN.mx*dt*sp,-13,13);ACT.ay=clamp(ACT.ay-IN.my*dt*sp,1,10.4);for(let i=0;i<5;i++)if(ACT.flT[i]>0)ACT.flT[i]-=dt;
  ACT.tgT+=dt;const life0=Math.max(1.15,2.3-ACT.t*.035);if(ACT.tgT>life0){ACT.co=0;padNext()}
  if(ACT.fly){ACT.fly.t+=dt;if(ACT.fly.t>=.2){const f=ACT.fly;ACT.fly=null;const T=PADT[f.tg],d=hyp(f.z-T[1],f.y-T[0]);if(d<3.1&&f.tg===ACT.tg){ACT.co++;ACT.hitN++;const v=(d<1.3?3:1)*(ACT.co>=5?2:1);ACT.sc+=v;ACT.fb=d<1.3?(ACT.co>=5?'DOUBLE! +'+v:'DEAD CENTRE +3'):'+'+v;ACT.flT[f.tg]=.3;sfx('hit');snd(1180,.25,1150,'triangle',.05);life('padHits');padNext()}else{ACT.co=0;ACT.fb=Math.abs(f.z)>GW-.8||f.y>GH-.8?'IRON':'MISSED';sfx('tick')}ACT.fbT=.6}}
  else if(go&&ACT.t>.4){ACT.fly={t:0,z:ACT.ax,y:ACT.ay,tg:ACT.tg};ACT.pt=0;ACT.sh++;noise(.06,.07,1800)}},
 hud(A){const l=Math.max(1.15,2.3-ACT.t*.035);ctext(String(ACT.sc),36,4,'#fff');ctext(ACT.end?'BEST '+lifeN('padBest'):Math.max(0,Math.ceil(30-ACT.t))+' · '+(ACT.co>=5?'DOUBLES ON':ACT.co>1?ACT.co+' IN A ROW':'BEST '+lifeN('padBest')),62,1,ACT.co>=5?'#58d078':'#a8a0c0');if(ACT.fbT>0)ctext(ACT.fb,VH*.3,3,ACT.fb[0]==='M'||ACT.fb[0]==='I'?'#e84a5f':'#58d078');ctext((IN.touch?'LEFT STICK AIMS · ':'AIM WITH THE LEFT STICK · ')+A+' SHOOTS · '+(IN.touch?'TURBO':PAD()?'B':'SHIFT')+' LEAVES',VH-22,1,'#e8e4f5')}};
function padNext(){let n=ACT.tg;while(n===ACT.tg)n=(Math.random()*5)|0;ACT.tg=n;ACT.tgT=0}
function padDraw(){mPush();mT(PDX,0,PDZ);mRY(3.1416);draw(RK.goal);drawT(NSTR.o||(NSTR.o=twine(0,5,0)),{c:[1,1,1],a:.6,nocull:true,unlit:true});mPop();mPush();mT(-150,.3,PDZ);mS(16,1,7);draw(MESH.disc,{c:[.72,.86,.96]});mPop();
 const on=ACT.on==='pad';PADT.forEach((T,i)=>{const lit=on&&!ACT.end&&i===ACT.tg,h=on&&ACT.flT[i]>0;mPush();mT(PDX+.9,T[0],PDZ+T[1]);mRZ(1.5708);const s=h?3.5:2.7;mS(s,.4,s);draw(MESH.cyl,{c:h?[1,1,1]:lit?[1,.3,.25]:[.42,.38,.46],unlit:lit||h});mS(.45,1.3,.45);draw(MESH.cyl,{c:h?[1,1,1]:lit?[1,.95,.6]:[.6,.56,.62],unlit:lit||h});mPop();if(lit)sprite(PDX+2,T[0],PDZ+T[1],14,[1,.3,.2],.5,true)});
 for(let i=0;i<6;i++){mPush();mT(-146+(i%3)*2.4,.5+(i>2?.8:0),PDZ+9+((i*7)%3));draw(RK.puck);mPop()}
 if(!on)return;const y=GM.P[0],zz=PDZ-ACT.ax;/* (looking down -x, right is -z) */
 for(const r0 of[1.5,.5]){mPush();mT(PDX+2.2,ACT.ay,zz);mRZ(1.5708);mS(r0,1,r0);draw(MESH.ring,{c:[1,.95,.4],unlit:true});mPop()}
 if(ACT.fly){const u=ACT.fly.t/.2,x=lerp(y.x-7,PDX+1,u);mPush();mT(x,lerp(.6,ACT.fly.y,u)+Math.sin(u*3.14)*1.5,lerp(PDZ,PDZ-ACT.fly.z,u));mRX(time*20);draw(RK.puck);mPop()}else{mPush();mT(y.x-7,.5,PDZ-3.6);draw(RK.puck);mPop()}}

/* ---- the fire: two of the cast, a different two every night, and what they say ---- */
const FIRES={erin:['EVERYTHING I PLANTED IS ASLEEP. I CHECK ANYWAY.','YOU CAN TELL A LOT ABOUT A PERSON BY HOW THEY LOSE A PUCK.'],marcus:['THIS PIT IS BURIED GAS LINE. I DID NOT RUN IT. I AM JUST SAYING.','BRICK STILL HAS MY LADDER. NINE YEARS.'],mama:['I SAT DOWN. WRITE THE DATE.','SOMEBODY PUT A HAT ON. ANYBODY.'],louie:['WOOF.','(HE HAS PUT A STICK IN THE FIRE. IT WAS A HOCKEY STICK.)'],
 corbin:['do you think the fire knows we are looking at it','can i get a. marshmallow'],derek:['YEP.','I HAVE NEVER SEEN THE SEA. GARY HAS. HE SAID IT WAS FINE.'],ranger:['THE ROADS ARE QUIET. THAT IS EITHER GOOD OR IT IS NOT.','I COUNTED FOUR SETS OF TRACKS COMING IN. THERE ARE THREE OF US.'],kael:['...BALANCED.','ELEVEN LEVELS DOWN YOU FORGET FIRE IS ORANGE.'],
 bottie:['BEEP. WARM.','MY BATTERY LIKES THIS. I DO NOT KNOW IF I LIKE THIS. I THINK I DO.'],june:['I GROW IT. I COOK IT. TONIGHT I AM JUST SITTING NEXT TO IT.','ERIN AND I HAVE THE SAME WATERING CAN. SHE DOES NOT KNOW.'],trish:['I WILL BE UP IN FOUR HOURS. THIS IS MY EVENING.','THE PATH IS ALREADY FILLING IN. I CAN HEAR IT.'],vern:['TWO STARS. THE FIRE. NOT ME. I AM TWO STARS EVERYWHERE.','FOUR DOLLARS A LOG AT THE LOT. FREE HERE. DISGUSTING.'],
 hank:['THAT BOULDER WAS NOT THERE YESTERDAY.','A FIRE IS JUST A SLOW BOULDER. THINK ABOUT IT. DO NOT ANSWER.'],todd:['I SHOULD ASK IF YOU HAVE A PERMIT. I AM NOT GOING TO.','THE DOME HUMS AT NIGHT. NOBODY TOLD ME IT WOULD HUM.'],desmond:['QUICK QUESTION. IS THIS THE HOT PART.','I THOUGHT IT WAS THE LEFT SKATE. IT WAS NEVER THE LEFT SKATE.'],oracle:['YOU WERE ABOUT TO SAY SOMETHING. IT WAS GOOD.','I HAVE SEEN HOW THIS FIRE ENDS. LEAVE IT. IT IS NICE NOW.']};
const fireWho=()=>{const L=Object.keys(FIRES).filter(i=>CHX[i]&&i!==S.ch),h=hashS('fire'+dayKey()),a=L[h%L.length],r=L.filter(i=>i!==a);return[a,r[(h>>>7)%r.length]]};
HOMEX.fire={open(y,at){at(-112,277,3.1416,'sit');y.seat=1;GM.cam.yaw=2.2;const H=homeS();if(H.fire!==dayKey()){H.fire=dayKey();S.rep+=20;life('fires');if(!S.hm)S.hm={};for(const i of fireWho())S.hm[i]=(S.hm[i]|0)+1;save();toast('A NIGHT BY THE FIRE · +20 RESPECT','#ff8a3a');sfx('coin');homeTrophies()}},
 step(){},hud(){const W=fireWho(),n=Math.floor(ACT.t/5.5),who=W[n%2],L=FIRES[who],s=L[(n>>1)%L.length],w=Math.min(VW-16,330),x=(VW-w)/2,q=wrapPx(s,w-18,2);if(ACT.t%5.5>.4){panel(x,VH-40-q.length*13,w,16+q.length*13,'rgba(29,21,48,.88)','#ff8a3a');text(CHX[who].n,x+8,VH-36-q.length*13,1,'#ffd94d');q.forEach((l,i)=>text(l,x+8,VH-25-q.length*13+i*13,2,'#fff'))}ctext('MOVE TO GET UP',VH-14,1,'#e8e4f5')}};
function fireDraw(){const X=-112,Z=268;for(let i=0;i<9;i++){const a=i/9*6.283;mPush();mT(X+Math.cos(a)*4.6,.9,Z+Math.sin(a)*4.6);mRY(a);mS(2,1.8,2.6);draw(MESH.cube,{c:[.42,.42,.5]});mPop()}for(const a of[.5,1.6,2.7]){mPush();mT(X,1.6,Z);mRY(a);mS(6.6,1.1,1.1);draw(MESH.cube,{c:[.3,.18,.12]});mPop()}
 for(const[lx,lz,ry]of[[-112,277.4,0],[-122,267,1.5708],[-102,267,1.5708]]){mPush();mT(lx,1.4,lz);mRY(ry);mS(8.4,2.8,2.8);draw(MESH.cube,{c:[.4,.26,.18]});mPop()}
 if(RN.mir)return;for(let i=0;i<7;i++){const u=(time*(.8+i*.07)+i/7)%1;sprite(X+Math.sin(i*2.4+time*2)*1.6*(1-u),1.8+u*8,Z+Math.cos(i*1.9+time*1.7)*1.5*(1-u),7.5*(1-u*.7),[1,.55-.3*u,.12],.75*(1-u),true)}for(let i=0;i<5;i++){const u=(time*.35+i/5)%1;sprite(X+Math.sin(i*3+time)*3*u,6+u*22,Z+Math.cos(i*4+time)*3*u,1.1,[1,.7,.3],.8*(1-u),true)}sprite(X,4,Z,44,[1,.5,.18],.3+.06*Math.sin(time*11),true);
 fireWho().forEach((id,i)=>{drawSkater({id:'fr'+i,ch:skCh(CHX[id],'st0'),x:i?-102:-122,z:267,yaw:i?-1.5708:1.5708,st:'bank',bk:'sit',t:time+i*3,spd:0,land:1,nowpn:1},{nokit:1})})}

/* ---- the jukebox. Two old ones, three new ---- */
Object.assign(SONGS,{
 slow:{bpm:78,bass:[40,0,0,47,0,0,52,0,36,0,0,43,0,0,48,0,43,0,0,50,0,0,55,0,38,0,0,45,0,0,50,0],lead:[76,0,0,0,79,0,0,83,0,0,0,0,81,0,79,0,76,0,0,0,72,0,0,76,0,0,0,0,0,0,0,0,74,0,0,0,79,0,0,83,0,0,86,0,83,0,79,0,78,0,0,0,74,0,0,78,0,0,0,0,0,0,0,0],drum:'k..k....s.....h.'},
 lot:{bpm:122,bass:[33,33,45,33,0,33,45,0,31,31,43,31,0,31,43,0,29,29,41,29,0,29,41,0,31,31,43,31,0,43,44,0],lead:[69,0,72,0,76,76,0,74,0,72,0,69,0,0,67,0,67,0,71,0,74,74,0,72,0,71,0,67,0,0,64,0,65,0,69,0,72,72,0,71,0,69,0,65,0,0,69,0,67,0,71,0,74,0,79,0,78,0,74,0,71,0,0,0],drum:'k.hhs.hkk.hhs.h.'},
 light:{bpm:92,bass:[48,0,55,0,60,0,55,0,45,0,52,0,57,0,52,0,41,0,48,0,53,0,48,0,43,0,50,0,55,0,50,0],lead:[84,0,83,79,0,76,0,79,0,0,84,0,88,0,86,0,84,0,83,79,0,76,0,72,0,0,76,0,79,0,0,0,81,0,79,76,0,72,0,76,0,0,81,0,84,0,83,0,83,0,79,74,0,71,0,74,0,0,79,0,83,0,86,0],drum:'k...h.h.s...h...'}});
const JUKE=[['menu','THE POND AT NIGHT'],['game','DROP THE PUCK'],['slow','MERV\'S WALTZ. IT IS NOT A WALTZ.'],['lot','TWO STARS, CASH ONLY'],['light','FIRST LIGHT']];
const jukeOf=k=>{const j=S.juke&&S.juke[k];return cribHas('yd_juke')&&SONGS[j]?j:k==='hub'?'menu':'game'};
HOMEX.juke={menu:1};function jukeMenu(){if(!S.juke)S.juke={};const cyc=k=>d=>{const L=JUKE.map(j=>j[0]);S.juke[k]=L[(L.indexOf(jukeOf(k))+(d||1)+L.length)%L.length];save();music(jukeOf(k))},nm=k=>JUKE.find(j=>j[0]===jukeOf(k))[1];
 openMenu({title:'THE JUKEBOX',sub:'IT REMEMBERS.',onClose:()=>music(jukeOf('hub')),rows:()=>[{t:'AT THE POND',r:nm('hub'),adj:1,on:cyc('hub'),d:'What is on when you are out here.'},{t:'IN YOUR GAMES',r:nm('game'),adj:1,on:cyc('game'),d:'What is on when the puck drops.'},{t:'THAT ONE',col:'#58d078',on:closeMenu}]})}

/* ---- the night market: four things a night, cheaper, and he'll haggle once on each ---- */
function mktPool(){const rk=rankOf(S.rep)+2,out=[],ok=it=>it.cost>1&&!it.need&&(it.rank||0)<=rk;
 for(const[k,L]of GKEYS)for(const it of L)if(ok(it)&&!gearHas(it))out.push({k:'g',id:it.id,g:k,n:it.n,cost:it.cost,d:it.d||''});for(const it of STICKS)if(ok(it)&&!S.owned.includes(it.id))out.push({k:'st',id:it.id,n:it.n,cost:it.cost,d:buffTxt(it)});
 for(const it of DRIP)if(ok(it)&&!dripOwned(it.id))out.push({k:'dr',id:it.id,n:it.n,cost:it.cost,d:it.say||''});for(const it of CELLYS)if(ok(it)&&!it.road&&!S.owned.includes(it.id))out.push({k:'ce',id:it.id,n:'CELLY: '+it.n,cost:it.cost,d:''});return out}
function mktToday(){shoreSave();gearS();earnS();const k=dayKey();if(!S.mkt||S.mkt.k!==k){const P=mktPool(),L=[];let h=hashS('mkt'+k);for(let i=0;i<4&&P.length;i++){h=Math.imul(h^(h>>>13),16777619)>>>0;const it=P.splice(h%P.length,1)[0];L.push({k:it.k,id:it.id,g:it.g,n:it.n,c:it.cost,d:it.d,off:.3,hg:0,got:0})}S.mkt={k,L};save()}return S.mkt.L}
const mktPr=q=>Math.max(5,Math.round(q.c*(1-q.off)/5)*5);
function mktBuy(q){const pr=mktPr(q);if(q.got||S.hc<pr){sfx('no');return}S.hc-=pr;q.got=1;if(q.k==='g')earnS().own.push(q.id);else if(q.k==='dr'){S.drip.own.push(q.id);kitClear()}else S.owned.push(q.id);life('mkt');sfx('buy');save();homeTrophies();toast(q.n+' · '+pr+' HC','#58d078')}
const MKNO=['NO. AND NOW IT IS FULL PRICE.','THAT IS WHAT MY LAST WIFE SAID.','I SAW WHAT YOU SPENT AT THE SHACK. NO.'],MKYES=['FINE. DO NOT TELL VERN.','YOU GOT THAT FROM YOUR MOTHER.','GONE. TAKE IT. GO.'];
function marketMenu(){mktToday();openMenu({title:'NIGHT MARKET',sub:()=>'BOBBY RATCHET · '+S.hc+' HC',rows:()=>{const R=[];for(const q of mktToday()){const pr=mktPr(q),own=q.got||q.k!=='dr'&&S.owned.includes(q.id)||q.k==='dr'&&dripOwned(q.id)||q.k==='g'&&earnS().own.includes(q.id);R.push({t:q.n,r:own?'YOURS':pr+' HC'+(q.off?' (WAS '+q.c+')':''),rc:own?'#58d078':'#ffd94d',dis:own||S.hc<pr,why:own?'YOU HAVE IT':'NOT ENOUGH HC',d:(q.d||'He will not say where it came from.')+' '+(q.off>.4?'He came down.':q.off?'Tonight only.':'You pushed your luck.'),peek:1,on:()=>mktBuy(q)});
   if(!own&&!q.hg)R.push({t:'   HAGGLE',col:'#c08aff',r:'ONCE',d:'He comes down to half, or he goes back up to full price. He has read your statement.',on:()=>{q.hg=1;const w=Math.random()<.5;q.off=w?.5:0;if(w)life('hag');save();sfx(w?'coin':'no');toast(pick(w?MKYES:MKNO),w?'#58d078':'#e84a5f')}})}
  if(!R.length)R.push({t:'YOU HAVE EVERYTHING',d:'"I HAVE NEVER SAID THIS TO ANYBODY. I HAVE NOTHING FOR YOU."',on:closeMenu});return R}})}
HOMEX.market={menu:1};

/* you, in snow: the same shape and the same hair, out of the only thing there is plenty of */
function snowMe(){const m=myCh(),k=m.id+JSON.stringify(m.look||0);if(snowMe.k===k)return CHX.snowme0;snowMe.k=k;const L=Object.assign({},m.look),W=['skin','hc','top','top2','bot','boot','sleeve','hatc','beardc','hood','glc','pc','flc'];for(const q of W)if(L[q]||q==='skin'||q==='top'||q==='bot'||q==='hc'||q==='boot')L[q]=q==='skin'?'#f4fafe':q==='hc'||q==='hatc'?'#cfe0f0':q==='bot'||q==='boot'?'#dceaf6':'#e8f2fb';L.eyec='#1c1a24';if(L.head){delete L.head;L.hair=L.hair||'buzz'}const c=Object.assign(Object.create(Object.getPrototypeOf(m)),m,{id:'snowme0',look:L,lh:0,stn:0});FM.snowme0=buildFighter(c);CHX.snowme0=c;return c}
/* ---- what it all looks like ---- */
function yardBuild(){if(SH.yfence)return;const Y=BYD;let b=new MB();const wd='#5a3c2c',w2='#7a5038';const run=(x0,z0,x1,z1)=>{const n=Math.round(hyp(x1-x0,z1-z0)/11);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;b.box(x,4,z,1.5,8,1.5,wd,w2);b.box(x,8.3,z,2,.8,2,'#e8f0fb')}for(const y of[3,6]){b.box((x0+x1)/2,y,(z0+z1)/2,Math.abs(x1-x0)+.8,1,Math.abs(z1-z0)+.8,w2)}};run(Y.x0,Y.z0,Y.x0,Y.z1);run(Y.x0,Y.z1,Y.x1,Y.z1);run(Y.x1,Y.z1,Y.x1,Y.z0);SH.yfence=b.done();
 b=new MB();for(const[x,z]of[[Y.x0+4,Y.z0+6],[Y.x0+4,Y.z1-4],[Y.x1-4,Y.z1-4],[Y.x1-4,Y.z0+6]]){b.cyl(x,0,z,.7,.6,24,6,'#3a3c4c','#5a5c6e')}SH.ypole=b.done();
 b=new MB();b.box(0,6,0,8,12,5,'#7a2050','#b03a7a');b.cyl(0,12,0,4,4,.01,12,'#b03a7a');b.xf(0,12,-2.5,1.5708,0,0).cyl(0,0,0,4,4,5,14,'#7a2050','#e85aa0').rst();b.box(0,2.6,2.6,6.4,3.4,.4,'#24180f');SH.yjuke=b.done();b=new MB();b.box(0,9.5,2.7,6.2,5,.3,'#ffe8b0','#ff9ac0');for(const s of[-1,1])b.box(s*3.6,8,2.7,.6,11,.4,'#7de3ff','#c08aff');SH.yjukeG=b.done();
 b=new MB();b.sph(0,0,0,12,11,12,14,8,'#dcecf8','#ffffff');b.xf(0,0,0,0,0,0).box(0,3.4,-11,7,7,7,'#cfe2f2','#f4faff').rst();b.box(0,3,-14.6,4.4,6,.4,'#16202e');for(let i=0;i<4;i++)b.cyl(0,1.5+i*2.4,0,12.1-i*i*.55,12.05-i*i*.55,.3,16,'#b8cfe2');SH.yigloo=b.done();
 b=new MB();b.box(0,3,0,30,6,5,'#4a3478','#6a4a9a');b.box(0,6.3,0,32,.8,7,'#8a6448','#a88058');for(const x of[-15,15])b.box(x,10,2,1.2,20,1.2,'#3a2a30');for(let i=0;i<8;i++)b.box(-14+i*4,20-(i%2?0:.3),-1,4,1,10,i%2?'#f4e8ff':'#8a48c8');for(const[x,c]of[[-11,'#e84a5f'],[-6,'#ffd94d'],[0,'#7de3ff'],[6,'#58d078'],[11,'#f078a8']])b.box(x,7.8,0,3,2.4,3,c,'#ffffff');SH.ymkt=b.done()}
function yardDraw(inC){yardBuild();mPush();mT(100,0,226);draw(SH.ymkt);mPop();sprite(100,14,222,34,[.7,.45,1],.3,true);if(!yardOn())return;SKALE=SKS;yardStuff();SKALE=1}
function yardStuff(){draw(SH.yfence);
 if(cribHas('yd_lights')){draw(SH.ypole);const P=[[BYD.x0+4,BYD.z0+6],[BYD.x0+4,BYD.z1-4],[BYD.x1-4,BYD.z1-4],[BYD.x1-4,BYD.z0+6]];for(let s=0;s<4;s++){const a=P[s],b=P[(s+1)%4];for(let i=1;i<10;i++){const u=i/10,x=lerp(a[0],b[0],u),z=lerp(a[1],b[1],u),y=23-Math.sin(u*3.14)*5,c=[[1,.8,.4],[1,.5,.6],[.5,.9,1]][i%3];mPush();mT(x,y,z);mS(.9);draw(MESH.sph,{c,unlit:true});mPop();if(i%2)sprite(x,y,z,5,c,.28,true)}}}
 if(cribHas('yd_flags')){const C=S.coast||{h:[]};let n=0;CREWS.forEach((q,i)=>{if(C.h&&C.h[i])flagAt(BYD.x0+18+(n++)*20,BYD.z1-1,hex(q.c),17,1)})}
 if(cribHas('yd_juke')){mPush();mT(-166,0,250);draw(SH.yjuke);const k=.75+.25*Math.sin(time*3);draw(SH.yjukeG,{unlit:true,c:[k,k,1]});mPop();sprite(-166,9,254,26,[1,.4,.75],.3+.1*Math.sin(time*3),true)}
 if(cribHas('yd_igloo')){mPush();mT(-215,0,268);draw(SH.yigloo);mPop();sprite(-215,4,253,10,[1,.75,.4],.35,true)}
 if(cribHas('yd_snow')){const c=snowMe();drawSkater({id:'snowme',ch:c,x:-188,z:262,yaw:Math.PI,st:'stand',t:1,spd:0,nowpn:1},{frozen:1,scale:1.15,nobreath:1,nokit:1});mPush();mT(-188,.8,262);mS(9,1.6,9);draw(MESH.cyl,{c:[.86,.92,1]});mPop()}
 if(cribHas('yd_pad'))padDraw();if(cribHas('yd_fire'))fireDraw()}
function yardObs(o){o.push([84,221,116,229]);if(!yardOn())return o;const Y=BYD;if(cribHas('yd_pad')&&ACT.on!=='pad')o.push([PDX-10,PDZ-15,PDX+3,PDZ+15]);if(cribHas('yd_fire')&&ACT.on!=='fire')o.push([-112,268,5.4],[-126,264,-118,270],[-106,264,-98,270]);if(cribHas('yd_juke'))o.push([-171,246.5,-161,253]);if(cribHas('yd_igloo'))o.push([-215,266,12]);if(cribHas('yd_snow'))o.push([-188,262,4.4]);return o}
/* how far you can go: the yard only opens up behind the crib */
function yardClamp(p){if(!yardOn()||p.z<BYD.z0)return false;if(p.x<BYD.x0-6||p.x>BYD.x1+6)return false;let n=null;if(p.z>BYD.z1-5){p.z=BYD.z1-5;if(p.vz>0)p.vz=0;n=[0,-1]}if(p.x<BYD.x0+5){p.x=BYD.x0+5;if(p.vx<0)p.vx=0;n=[1,0]}if(p.x>BYD.x1-5){p.x=BYD.x1-5;if(p.vx>0)p.vx=0;n=[-1,0]}return{n}}
ACH.push({id:'y1',n:'BIGGER THAN IT LOOKS',d:'Put all seven things in the back yard.',k:'yardN',t:7,hc:600},{id:'y2',n:'BUCKET OF PUCKS',d:'Score 60 in a go on the shooting pad.',k:'padBest',t:60,hc:250},{id:'y3',n:'REGULAR AT THE FIRE',d:'Sit by the fire on 5 different nights.',k:'fires',t:5,hc:250},{id:'y4',n:'DO NOT TELL VERN',d:'Win 5 haggles with Bobby Ratchet.',k:'hag',t:5,hc:200});

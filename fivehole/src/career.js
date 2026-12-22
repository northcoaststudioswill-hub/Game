/* ---------------- v0.81 your own skater, the way GOT NEXT and ON TWO do it ----------------
   A TYPE says what you can become (a ceiling for each number), your size moves the ceilings, a SIGNATURE and where you come from push a couple of them,
   and a few points are yours to place. HC buys each number up to its ceiling in ten steps. Gear still goes on top.
   Skaters off the roster, and anyone built before v0.81, keep the old rules until they choose to rebuild.
   S.mp = {t type, h inches, w -3..3, sig, org, pts} */
const MPCAP=[[92,99,96,88,82,90],[96,90,99,92,78,92],[99,90,93,86,82,97],[86,95,82,86,99,99],[93,86,97,99,80,92],[92,91,90,90,92,92],[88,98,88,84,98,91],[92,86,86,86,99,98]];
const MPTAG=['Certified from the blue line.','The puck is on a string. You are holding the string.','They get a good look at your number.','Everybody knows where you are on the ice. Everybody.','Everybody eats. You hold the menu.','No holes. No headlines. Wins.','The front of the net is your address.','Whatever is in the corner is yours.'];
const MPH=[62,80],MPPTS=12,MPMAX=5;
const ORGS=[{id:'hill',n:'LANTERN HILL',d:'Boots for goalposts, till it got too dark to see the boots.',perk:'+3 HANDS and +3 PASSING ceiling.',cap:{hnd:3,pas:3}},
 {id:'bay',n:'MISTAKE BAY',d:'You learned to skate by being pushed.',perk:'+3 CHECKING and +3 SHOT ceiling.',cap:{chk:3,sht:3}},
 {id:'crew',n:'THE VALVE WORKS',d:'Twelve-hour shifts, then hockey. Your lungs filed a complaint.',perk:'+4 STAMINA and +2 SPEED ceiling.',cap:{sta:4,spd:2}},
 {id:'gas',n:'NIGHTS AT THE GAS-N-GO',d:'Vern still has you on the rota.',perk:'Shops charge you 10% less.',shop:.9},
 {id:'walk',n:'WALK-ON',d:'Nobody picked you. You wrote that down.',perk:'+15% Respect from every game.',rep:1.15},
 {id:'merv',n:"MERV'S PROJECT",d:'He saw something. He would not say what.',perk:'+15% RINK SMARTS from every game.',xp:1.15},
 {id:'neph',n:"THE MAYOR'S NEPHEW",d:'Uncle Glenn put in a word. In writing.',perk:'Start with 400 extra HC. Everybody knows.',hc:400}];
const ORGX={};for(const o of ORGS)ORGX[o.id]=o;
const mpOn=()=>S.ch==='custom'&&!!S.mp&&!!S.mp.t0;
const mpOrg=()=>mpOn()?ORGX[S.mp.org]||{}:{};
const fmtH=h=>Math.floor(h/12)+"'"+h%12+'"',fmtW=(h,w)=>Math.round((h-60)*5.2+120+w*11)+' LB';
function mpCaps(m){const c={},T=MPCAP[m.t]||MPCAP[5],hh=(m.h-72)/8,w=m.w/3,o=ORGX[m.org]||{},B={spd:-4*hh-4*w,sht:3*hh+w,hnd:-4*hh,pas:hh,chk:4*hh+5*w,sta:-2*w};
 ATTR.forEach((k,i)=>{c[k]=clamp(Math.round(T[i]+B[k]+(o.cap&&o.cap[k]||0)+(m.sig===k?4:0)),60,99)});return c}
function mpStart(m){const c=mpCaps(m),a={};for(const k of ATTR)a[k]=Math.min(c[k],Math.round(52+(c[k]-78)*.55)+(m.sig===k?3:0)+((m.pts&&m.pts[k])|0));return a}
/* what you are right now, before gear */
function mpAttr(){const m=S.mp,c=mpCaps(m),a=mpStart(m);for(const k of ATTR)a[k]=Math.round(a[k]+(c[k]-a[k])*Math.min(10,S.up[k]|0)/10);return a}
const mpLeft=m=>MPPTS-ATTR.reduce((s,k)=>s+((m.pts&&m.pts[k])|0),0);
/* certain picks together earn a name: type, then where from, then the signature. The closest match wins */
const MPNAMES=[[0,'gas',null,'THE NIGHT SHIFT SNIPER'],[0,null,'sht','TOP CORNER, HAL'],[0,'crew',null,'THE PRESSURE GAUGE'],[1,'hill',null,'THE POND MAGICIAN'],[1,null,'hnd','THE PICKPOCKET'],[1,'bay',null,'THE PRETTY PROBLEM'],
 [2,'crew',null,'THE EXPRESS VALVE'],[2,null,'spd','THE BLUR'],[2,'walk',null,'THE ONE YOU MISSED'],[3,'bay',null,'THE WELCOME COMMITTEE'],[3,null,'chk','THE WALL WITH LEGS'],[3,'neph',null,'DIPLOMATIC IMMUNITY'],
 [4,'hill',null,'THE LAMPLIGHTER'],[4,null,'pas','THE WAITER'],[4,'merv',null,"BIG MERV'S BRAIN"],[5,'merv',null,'THE GOOD STUDENT'],[5,'walk',null,'THE ONE THEY KEPT'],[5,null,'sta','OPEN ALL HOURS'],
 [6,'gas',null,'THE DELIVERY VAN'],[6,null,'sht','THE FRONT DOOR'],[6,'crew',null,'THE BOILER'],[7,'gas',null,'MINIMUM WAGE'],[7,null,'sta','THE SECOND SHIFT'],[7,'walk',null,'THE LAST ONE OUT'],
 [null,'neph',null,'THE FAVOUR'],[null,'merv',null,'THE PROJECT'],[null,'walk',null,'THE LIST KEEPER']];
const MPNT=['THE SHARPSHOOTER','THE STRING ON THE PUCK','THE HEAD START','THE BODYGUARD','THE MENU','THE HONEST DAY','THE BATTERING RAM','THE CORNER OFFICE'];
function mpName(m){let b='',bs=0;for(const[t,o,s,n]of MPNAMES){if(t!==null&&t!==m.t||o&&o!==m.org||s&&s!==m.sig)continue;const v=(t!==null?4:0)+(o?2:0)+(s?1:0);if(v>bs){bs=v;b=n}}if(!b)b=MPNT[m.t]||MPNT[5];
 return m.h<=65&&m.t>=6?'THE SMALL '+b.replace(/^THE /,''):m.h>=79&&m.t<3?'THE TALL '+b.replace(/^THE /,''):b}

/* the card: six bars. The bright part is now, the faint part is how far it goes */
function mpCard(m,now,x,y,w){const c=mpCaps(m),a=now||mpStart(m),h=20+ATTR.length*11;panel(x,y,w,h,'rgba(20,14,34,.93)','#7de3ff');fitText(mpName(m),x+6,y+4,1,w-12,'#ffd94d');
 ATTR.forEach((k,i)=>{const yy=y+16+i*11,bx=x+56,bw=w-56-44;text(ATTRN[k],x+6,yy,1,m.sig===k?'#ffd94d':'#d8d4e6',null);r('#2a2040',bx,yy+1,bw,5);r('#46618a',bx,yy+1,Math.max(1,bw*(c[k]-40)/59),5);r('#7de3ff',bx,yy+1,Math.max(1,bw*(Math.min(a[k],c[k])-40)/59),5);
  fitText(a[k]+' / '+c[k],x+w-5,yy,1,40,'#ffffff','right')});return h}
const mpCardAt=(m,now)=>(x,y,W,H)=>{if(SHOW){const q=MENUS[MENUS.length-1],r=q&&rowsOf(q)[q.sel];SHOW.sk=!!r&&r.t==='SKATES LIKE'}if(portrait)mpCard(m,now&&now(),Math.max(6,VW/2-120),8,Math.min(VW-12,240));else mpCard(m,now&&now(),8,VH-94,Math.min(210,VW-W-24))};

/* ---- the builder: body, game, points ---- */
function creator(){const re0=!!S.ch,m=S.mp&&S.mp.t0?JSON.parse(JSON.stringify(S.mp)):{t0:1,t:S.style|0,h:72,w:0,sig:STYLES[S.style|0][1],org:'hill',pts:{}},L=Object.assign(newLook(),S.look||{});let side=S.side;
 if(!S.mp&&S.look)m.h=clamp(Math.round(60+(L.s%11)*2),MPH[0],MPH[1]);if(!S.mp&&S.look)m.w=clamp((L.w%7)-3,-3,3);
 const re=()=>{L.s=(m.h-60)/2;L.w=m.w+3;buildCustom('me',L,S.name,side)},cyc=(k,n)=>d=>{L[k]=(L[k]+d+n)%n;re()},cyc0=(k,n)=>d=>{L[k]=((L[k]|0)+(d||1)+n)%n;re()},nm=k=>()=>String(L[k]+1);re();
 const pers0=S.pers;const open=()=>{SHOW={id:'me',t:0}},quit=()=>{if(S.look)buildCustom('me',S.look,S.name,S.side);SHOW=null},keep=o=>openMenu(Object.assign({low:true,card:mpCardAt(m)},o));
 const step1=()=>{open();keep({title:'1 OF 3 · THE BODY',sub:'What they see coming.',card:null,onClose:()=>{if(!step1.go)quit();step1.go=0},rows:()=>[
  {t:'NAME',r:S.name||'ROOKIE',on:()=>askName(re)},{t:'SIDE',r:sideName(side),adj:1,on:()=>{side=side==='PL'?'MB':'PL';re()},d:'Who you skate for. The other side is who you play.'},
  {t:'HEIGHT',r:fmtH(m.h),adj:1,on:d=>{m.h=clamp(m.h+(d||1),MPH[0],MPH[1]);re()},d:'Tall: shot, checking and reach. Short: speed and hands. It moves your ceilings.'},
  {t:'WEIGHT',r:fmtW(m.h,m.w),adj:1,on:d=>{m.w=clamp(m.w+(d||1),-3,3);re()},d:'Heavy: harder to move, harder to miss. Light: quicker, and it lasts longer.'},
  {t:'SKIN',r:nm('skin'),adj:1,on:cyc('skin',SKINS.length)},{t:'HAIR',r:HAIRS[L.hair].toUpperCase(),adj:1,on:cyc('hair',HAIRS.length)},{t:'HAIR COLOUR',r:nm('hc'),adj:1,on:cyc('hc',HAIRC.length)},
  {t:'HAT',r:(HATS[L.hat]||'NONE').toUpperCase(),adj:1,on:cyc('hat',HATS.length)},{t:'HAT COLOUR',r:nm('hatc'),adj:1,on:cyc('hatc',COLS.length)},{t:'JERSEY',r:nm('top'),adj:1,on:cyc('top',COLS.length)},{t:'PANTS',r:nm('bot'),adj:1,on:cyc('bot',COLS.length)},
  {t:'FACE',r:nm('face'),adj:1,on:cyc('face',MOUTHS.length*BROWS.length)},{t:'BEARD',r:BEARDS[L.bd|0][0],adj:1,on:cyc0('bd',BEARDS.length)},{t:'EXTRAS',r:EXTRAS[L.ex|0][0],adj:1,on:cyc0('ex',EXTRAS.length)},{t:'NEXT: THE GAME',col:'#58d078',on:step2}]})};
 const step2=()=>keep({title:'2 OF 3 · THE GAME',sub:()=>mpName(m),rows:()=>{const o=ORGX[m.org];return[
  {t:'TYPE',r:STYLES[m.t][0],adj:1,on:d=>{const was=STYLES[m.t][1];m.t=(m.t+(d||1)+STYLES.length)%STYLES.length;if(m.sig===was)m.sig=STYLES[m.t][1]},d:MPTAG[m.t]+' Sets your ceilings, how you skate and how you carry it.'},
  {t:'SIGNATURE',r:ATTRN[m.sig],adj:1,on:d=>{m.sig=ATTR[(ATTR.indexOf(m.sig)+(d||1)+6)%6]},d:'The one thing they warn each other about. +4 ceiling, +3 from day one.'},
  {t:'FROM',r:o.n,adj:1,on:d=>{m.org=ORGS[(ORGS.indexOf(o)+(d||1)+ORGS.length)%ORGS.length].id},d:o.d+' '+o.perk},
  {t:'SHOOTS',r:L.lh?'LEFT':'RIGHT',adj:1,on:()=>{L.lh=L.lh?0:1;re()},d:'Which side the blade is on. Every move works both ways: a leftie is a mirror of a rightie.'},
  {t:'SKATES LIKE',r:L.sks?STYLES[L.sks-1][0]:'THEIR TYPE',adj:1,on:cyc0('sks',STYLES.length+1),d:'The stride, the lean, the arms. It changes how you look out there, not how good you are.'},
  {t:'STANDS',r:STANCES[L.stn|0],adj:1,on:cyc0('stn',STANCES.length),d:'What you do when nothing is happening.'},
  {t:'PERSONALITY',r:S.pers&&PERSNX[S.pers]?PERSNX[S.pers].n:'NONE',adj:1,on:d=>{const P=[null].concat(PERSN.map(q=>q.id));S.pers=P[(Math.max(0,P.indexOf(S.pers||null))+(d||1)+P.length)%P.length]},d:S.pers&&PERSNX[S.pers]?PERSNX[S.pers].d:'Just skate. You can change this any time in the locker room.'},
  {t:'NEXT: YOUR POINTS',col:'#58d078',on:step3}]}});
 const finish=()=>{const first=!re0,had=!!(S.mp&&S.mp.t0),was=S.mp&&S.mp.org;S.mp=m;S.style=m.t;S.side=side;S.look=L;S.ch='custom';if(!S.name)S.name='ROOKIE';if(m.org==='neph'&&!S.nephew){S.nephew=1;S.hc+=400;toast('UNCLE GLENN SENT 400 HC','#58d078')}re();save();step1.go=1;SHOW=null;closeAll();
  if(first)firstStop();else{if(SCR==='hub')refreshMe();else enterHub()}toast('YOU ARE '+mpName(m),'#ffd94d');homeTrophies()};
 const step3=()=>keep({title:'3 OF 3 · YOUR POINTS',sub:()=>{const n=mpLeft(m);return n?n+' LEFT TO PLACE · UP TO '+MPMAX+' ON ONE':'ALL PLACED. '+mpName(m)},rows:()=>ATTR.map(k=>({t:ATTRN[k],r:mpStart(m)[k]+(m.pts[k]?' (+'+m.pts[k]+')':''),adj:1,rc:m.pts[k]?'#58d078':undefined,d:MPWHAT[k],
   on:d=>{const v=(m.pts[k]|0)+(d||1);if(v<0||v>MPMAX||d>=0&&!mpLeft(m)){sfx('no');return}m.pts[k]=v}})).concat([{sep:1},{t:'LACE UP',col:'#58d078',d:'HC in the locker room takes each one the rest of the way.',on:()=>{const n=mpLeft(m);if(n)confirmMenu(n+' POINT'+(n>1?'S':'')+' NOT PLACED','They are only on offer now.','GO WITHOUT THEM',finish);else finish()}}])});
 step1()}
const MPWHAT={spd:'Top speed, and how hard the first steps are.',sht:'How fast it leaves and how close to the corner it goes.',hnd:'Dekes, keeping the puck, and taking it off somebody.',pas:'How quick and how true your passes are.',chk:'Hits that land, and standing up to theirs.',sta:'How long the turbo lasts, and how soon it is back.'};

/* the page about you */
function mySkater(){if(!mpOn()){openMenu({title:'BUILD YOUR SKATER',sub:'The way GOT NEXT and ON TWO do it.',rows:[{t:'HEIGHT, WEIGHT, TYPE',r:'YOUR CEILINGS',d:'What you are decides how far each number can go.'},{t:'A SIGNATURE',r:'YOUR THING',d:'The one thing they warn each other about.'},{t:'WHERE YOU CAME FROM',r:'A PERK FOR LIFE',d:'Seven places. One perk each.'},{t:'TWELVE POINTS',r:'YOURS TO PLACE'},{sep:1},
   {t:'BUILD MINE',col:'#58d078',d:S.ch==='custom'?'Your HC, Respect, gear and upgrade levels all stay.':'You stop being '+myCh().n+'. HC, Respect, gear and upgrade levels all stay.',on:()=>{closeMenu();creator()}}],sel:5});return}
 const m=S.mp,o=ORGX[m.org]||ORGS[0],c=mpCaps(m);SHOW={id:'me',t:0};openMenu({title:S.name||'ROOKIE',low:true,onClose:()=>{SHOW=null},card:mpCardAt(m,mpAttr),sub:mpName(m)+' · '+fmtH(m.h)+' · '+fmtW(m.h,m.w),rows:()=>[
  {t:STYLES[m.t][0],r:'TYPE',d:MPTAG[m.t]},{t:ATTRN[m.sig],r:'SIGNATURE',d:'+4 ceiling, +3 from day one.'},{t:o.n,r:'FROM',d:o.d+' '+o.perk},
  {t:'OVERALL',r:ovrOf(myAttr())+' NOW · '+ovrOf(c)+' BEFORE GEAR AT BEST',d:'Upgrades take you to your ceilings. Gear, skates and sticks go on top.'},{sep:1},
  {t:'UPGRADES AND GEAR',col:'#58d078',on:()=>{closeMenu();lockerMenu()}},
  {t:'REBUILD',col:'#ff8a3a',r:S.rebuilt?'500 HC':'FIRST ONE FREE',dis:!!S.rebuilt&&S.hc<500,why:'NOT ENOUGH HC',d:'New body, new type, new points. Everything you bought and earned stays with you.',on:()=>confirmMenu('REBUILD?','You keep HC, Respect, gear and upgrade levels.',S.rebuilt?'PAY 500 HC':'DO IT',()=>{if(S.rebuilt)S.hc-=500;S.rebuilt=1;save();closeAll();creator()})}]})}

/* ================= TAKE THE COAST =================
   ON TWO's Run the City, on ice. Seven crews hold the rinks. Beat one at home and it is yours: your flag goes up, and you learn their captain's trick.
   Once a day one of them comes back for it. */
const CTRICK=[
 {id:'zoom',who:'louie',n:'ZOOMIES',d:'Carrying it with ice in front of you: two seconds of legs nobody has.',c:(p,X)=>X.has&&X.gap>38,go:p=>{p.fx.turbo=2}},
 {id:'fill',who:'vern',n:'FILL HER UP',d:'Legs nearly gone: the tank is full again.',c:p=>p.stam<30,go:p=>{p.stam=100;p.fat=Math.max(0,(p.fat||0)-.4);p.lock=false}},
 {id:'drain',who:'brick',n:'THE BIG WRENCH',d:'Closing on the carrier: three seconds twice the size.',c:(p,X)=>X.foe&&X.fd<62&&X.fd>18,go:p=>{p.fx.giant=3}},
 {id:'light',who:'volt',n:'GOOD LIGHTING',d:'Somebody coming at you with the puck on your stick: he gets the ring light in the eyes.',c:(p,X)=>X.has&&X.near&&X.nd<26&&X.nd>9,go:(p,X)=>{X.near.fx.frozen=Math.max(X.near.fx.frozen||0,.9)}},
 {id:'measure',who:'glenn',n:'A TEMPORARY MEASURE',d:'They carry it into your end: everything slows down for them. Temporarily.',c:(p,X)=>X.foe&&X.foe.x*tdir(p.team)<-BLX,go:(p,X)=>{X.foe.fx.frozen=Math.max(X.foe.fx.frozen||0,1)}},
 {id:'blow',who:'kael',n:'PRESSURE RELEASE',d:'In range with the puck: the next one comes off the stick like a valve letting go.',c:(p,X)=>X.has&&X.net<96&&X.net>26,go:p=>{p.fx.cannon=3}},
 {id:'told',who:'mort',n:'THE ICE BRINGS IT',d:'Loose puck nearby: the ice slides it over to you.',c:(p,X)=>X.loose&&X.pd<75&&X.pd>16,go:p=>{const k=GM.puck,dx=p.x-k.x,dz=p.z-k.z,l=hyp(dx,dz)||1,v=Math.max(95,l*2);k.vx=dx/l*v;k.vz=dz/l*v;k.vy=0;k.hot=false;k.noPick=null}}];
const CTX={};for(const t of CTRICK)CTX[t.id]=t;
const CREWS=[
 {n:'THE REGULARS',cap:'louie',f:['erin','zeke'],tier:'pond',ovr:-8,ai:.44,hc:200,rep:60,tr:'zoom',c:'#58d078',d:'Out here every night. Nobody asked them to be.',a:['WOOF.','(HE HAS BROUGHT THE PUCK TO CENTRE ICE.)','(HE WOULD LIKE IT BACK AFTER.)'],w:['WOOF?','(HE GIVES YOU THE PUCK. IT IS A LOT, FROM HIM.)']},
 {n:'TWO STARS',cap:'vern',f:['trish','hank'],tier:'lot',ovr:-3,ai:.58,hc:350,rep:90,tr:'fill',c:'#c83030',d:'Two stars is the rating. They are proud of both.',a:['THIS LOT IS MINE.','I FLOODED IT. ON PURPOSE.','CUSTOMERS SKATE AROUND THE BACK.'],w:['FINE. YOU CAN HAVE THE LOT.','PUMP THREE STILL STICKS.']},
 {n:'DRAIN DADDIES',cap:'brick',f:['gary','beef'],tier:'lot',ovr:1,ai:.68,hc:500,rep:120,tr:'drain',c:'#3a78c8',d:'Three of them and one van. All gas, bro.',a:['ALL GAS, BRO.','YOU KNOW WHAT IS UNDER THIS ICE? PIPES.','OUR PIPES.'],w:['BRO.','I HAD MONEY ON THAT, BRO.']},
 {n:'THE CONTENT HOUSE',cap:'volt',f:['nexx','kyron'],tier:'cage',ovr:5,ai:.8,hc:700,rep:160,tr:'light',c:'#ff4f8b',d:'They filmed the last crew that came in. It did numbers.',a:['OK WE ARE ROLLING.','WALK IN AGAIN BUT SCARED.','PERFECT. LINK IN BIO.'],w:['CUT. CUT.','WE ARE NOT POSTING THAT.']},
 {n:'THE ADMINISTRATION',cap:'glenn',f:['todd','edric'],tier:'dome',ovr:4,ai:.86,hc:950,rep:220,tr:'measure',c:'#8a78d8',d:'The Mayor, his guard and his clerk. The paperwork alone.',a:['THE DOME IS TEMPORARY.','MY HOLDING IT IS NOT.','EDRIC, WRITE THAT DOWN.'],w:['THIS RESULT IS TEMPORARY.','EDRIC. DO NOT WRITE THAT DOWN.']},
 {n:'CREW THREE',cap:'kael',f:['bottie','cache'],tier:'valve',ovr:11,ai:.96,hc:1300,rep:300,tr:'blow',c:'#ff7a20',d:'They work down here. You are on their lunch break.',a:['KEEP CLEAR OF THE VENTS.','OR DO NOT. I AM NOT YOUR FOREMAN.','TWENTY MINUTES. THEN WE ARE BACK ON.'],w:['...BALANCED.','WE NEVER HAD A CREW FOUR. THERE IS A LOCKER FREE.']},
 {n:'THE LONG MEMORY',cap:'mort',f:['oracle','byron'],tier:'first',ovr:16,ai:1.04,hc:2000,rep:450,tr:'told',c:'#58f0b0',d:'Two oracles and forty feet of opinions, on the oldest ice there is.',a:['I KNEW YOU WOULD COME.','I KNEW WHICH SKATE FIRST.','I HAVE NOT LOOKED AT THE END. DAVID HAS.'],w:['AH. SO THAT IS WHY HE WOULD NOT TELL ME.','IT IS YOUR ICE. IT SAYS SO.']}];
function coastS(){if(!S.coast||typeof S.coast!=='object')S.coast={h:[],mv:[],eq:null,ch:null};const C=S.coast;if(!Array.isArray(C.h))C.h=[];if(!Array.isArray(C.mv))C.mv=[];return C}
const coastN=()=>CREWS.filter((c,i)=>coastS().h[i]).length,coastNext=()=>{const h=coastS().h,b=coastS().b|0;for(let i=0;i<CREWS.length;i++)if(!h[i]&&i<=b)return i;return-1};
/* who wants theirs back today. b is how far down the coast you've ever got */
function coastBack(){const C=coastS(),k=dayKey();if(C.ch&&C.ch.k===k)return C.ch;const H=CREWS.map((c,i)=>i).filter(i=>C.h[i]);if(!H.length)return null;if((C.last||0)===k)return null;C.ch={k,i:H[hashS('cb'+k)%H.length],done:0};return C.ch}
const crewMen=q=>{const me=myCh().id,sw=[q.cap].concat(q.f);if(!sw.includes(me))return sw;const sub=['marcus','june','ranger','corbin'].find(i=>!sw.includes(i)&&i!==me);return sw.map(i=>i===me?sub:i)};
function coastPlay(i,back){const q=CREWS[i],M=crewMen(q),cap=CHX[M[0]],tier=TIERS.findIndex(t=>t.id===q.tier);
 const go=()=>{const list=ROSTER().filter(c=>c.id!==myCh().id&&!M.includes(c.id)&&!GOALIES.includes(c.id)).sort((a,b)=>hmLv(b.id)-hmLv(a.id)||ovrOf(chAttr(b))-ovrOf(chAttr(a))).map(c=>c.id);
  pickMenu({title:'WHO IS WITH YOU?',sub:q.n+' · '+TIERS[tier].n,list,count:2,go:'LET\'S GO',on:ids=>{closeAll();startGame({mode:'s3',tier,mates:ids,foes:M.slice(1),cap:M[0],bet:0,boost:-1,diff:1,crew:i,back:back?1:0})}})};
 openMenu({title:cap.n,sub:q.n+' · HOLD '+TIERS[tier].n,rows:q.a.map(s=>({t:s[0]==='('?s:'"'+s+'"',col:'#ffffff'})).concat([{sep:1},{t:back?'COME AND GET IT':'TAKE IT OFF THEM',col:'#58d078',d:(back?'Hold it and it pays half as much again. Lose and their flag goes back up.':'First to 5, win by 2. Win and the rink is yours.')+' '+cap.n+' has '+CTX[q.tr].n+'.',on:go},{t:'NOT YET',on:closeMenu}]),sel:q.a.length+1})}
function coastMenu(){const C=coastS();openMenu({title:'TAKE THE COAST',sub:()=>coastN()+' OF '+CREWS.length+' RINKS ARE YOURS',rows:()=>{const nx=coastNext(),bk=coastBack(),R=[];
  if(bk&&!bk.done&&C.h[bk.i])R.push({t:CREWS[bk.i].n+' WANT IT BACK',col:'#ff8a3a',r:'TODAY',d:'Hold it and it pays half as much again. Leave it and nothing happens. They will talk, though.',on:()=>coastPlay(bk.i,1)},{sep:1});
  CREWS.forEach((q,i)=>{const h=C.h[i],op=i===nx||i<=(C.b|0);R.push({t:(i+1)+'. '+q.n,col:h?'#58d078':i===nx?'#ffd94d':op?undefined:'#6a6280',r:h?'YOURS':op?q.hc+' HC':'NOT YET',rc:h?'#58d078':op?'#ffd94d':'#6a6280',dis:!op&&!h,why:'BEAT THE CREW BEFORE THEM',d:q.d+' '+CHX[q.cap].n+(h?' lost it to you.':' holds '+TIERS.find(t=>t.id===q.tier).n+'.'),on:()=>h?toast('IT\'S ALREADY YOURS','#58d078'):coastPlay(i,0)})});
  R.push({sep:1},{t:'TRICK',col:'#9ff5ff',r:C.eq&&CTX[C.eq]?CTX[C.eq].n:C.mv.length?'NONE':'BEAT A CREW',adj:C.mv.length?1:0,on:d=>{if(!C.mv.length)return;const L=[null].concat(C.mv);C.eq=L[(Math.max(0,L.indexOf(C.eq))+(d||1)+L.length)%L.length];save()},d:C.eq&&CTX[C.eq]?CTX[C.eq].d+' Goes off by itself, about twice a minute at most.':'Take a rink and you learn what its captain does. One at a time. It goes off by itself when the moment comes.'});return R},sel:0})}
/* after the game */
function crewEarn(G,win,L){const i=G.cfg.crew;if(i===undefined||G.net)return[0,0];const q=CREWS[i],C=coastS(),k=dayKey();
 if(G.cfg.back){C.last=k;if(C.ch)C.ch.done=1;if(win){life('coastD');const h=Math.round(q.hc*.5);L.push([q.n+' GO HOME','+'+h+' HC','#58d078']);return[h,Math.round(q.rep*.5)]}C.h[i]=0;L.push([q.n+' HAVE '+TIERS.find(t=>t.id===q.tier).n+' BACK','','#e84a5f']);return[0,0]}
 if(!win){L.push([q.n+' STILL HOLD IT','THEY WILL WAIT','#a8a0c0']);return[0,0]}
 const first=!C.mv.includes(q.tr);C.h[i]=1;C.b=Math.max(C.b|0,i+1);C.last=k;lifeMax('coast',coastN());L.push([TIERS.find(t=>t.id===q.tier).n+' IS YOURS',first?'+'+q.hc+' HC · +'+q.rep+' RESPECT':'','#ffd94d']);for(const s of q.w)L.push([CHX[crewMen(q)[0]].n+(s[0]==='('?' '+s:': "'+s+'"'),'','#c8c0e0']);
 if(first){C.mv.push(q.tr);if(!C.eq)C.eq=q.tr;L.push(['LEARNED '+CTX[q.tr].n,C.eq===q.tr?'IT\'S ON':'TAKE THE COAST','#9ff5ff']);return[q.hc,q.rep]}return[Math.round(q.hc*.25),Math.round(q.rep*.25)]}
/* the tricks go off by themselves: a captain's about every quarter of a minute, yours half as often */
function crewStep(dt){const G=GM;if(G.net||G.phase!=='live'||G.fight||G.so||G.dr||G.cfg.mode==='hub'||G.cfg.mode==='fs')return;G.crT=(G.crT||0)-dt;if(G.crT>0)return;G.crT=.2;
 const pk=G.puck,run=(p,T,cd)=>{if(!p||!T||p.box>0||p.st!=='skate'||p.goalie||G.t<(p.crCd===undefined?7:p.crCd))return;const d=tdir(p.team),own=pk.own,has=own===p,foe=own&&!own.goalie&&own.team!==p.team?own:null;let near=null,nd=1e9,gap=1e9;for(const q of G.P){if(q.team===p.team||q.box>0||q.goalie)continue;const l=dist(p,q);if(l<nd){nd=l;near=q}if((q.x-p.x)*d>0)gap=Math.min(gap,l)}
  const X={has,foe,fd:foe?dist(p,foe):1e9,near,nd,gap,net:hyp(d*GX-p.x,p.z),loose:!own&&!pk.gown&&!pk.hot&&pk.y<3,pd:hyp(pk.x-p.x,pk.z-p.z)};if(!T.c(p,X)||Math.random()>.3)return;p.crCd=G.t+cd;T.go(p,X);life('tricks',p.human==='local'?1:0);pop(T.n,p.x,20,p.z,p.human==='local'?'#9ff5ff':'#ff8a3a');fxs('super')};
 if(G.cfg.crew!==undefined){const q=CREWS[G.cfg.crew];run(G.P.find(p=>p.team!==G.P[G.you].team&&p.ch.id===crewMen(q)[0]),CTX[q.tr],15)}
 const C=S.coast;if(C&&C.eq&&!couchOn())run(G.P[G.you],CTX[C.eq],30)}
/* flags: yours over a rink you hold, all seven along the far side of the Pond */
function flagAt(x,z,c,h,on){mPush();mT(x,h/2,z);mS(.7,h,.7);draw(MESH.cube,{c:[.45,.4,.42]});mPop();const w=on?Math.sin(time*3+x*.2)*.22:0;for(let i=0;i<4;i++){mPush();mT(x+1.6+i*2.9,h-3.2+(on?Math.sin(time*4-i*.9+x)*.35*i*.5:-i*.5),z+w*i*2);mS(3,5.4-i*.5,.35);draw(MESH.cube,{c:on?c:[.24,.23,.3],unlit:!!on});mPop()}}
function coastFlags(hub){const C=S.coast;if(!C||!C.h)return;const my=hex(sideCol(S.side));if(hub){if(!C.h.some(Boolean))return;CREWS.forEach((q,i)=>flagAt(-96+i*31,-RZ-13,C.h[i]?my:hex(q.c),24,!!C.h[i]));return}
 const i=CREWS.findIndex((q,j)=>C.h[j]&&GM.tier&&q.tier===GM.tier.id);if(i<0)return;for(const s of[-1,1])flagAt(s*(RX-40),-RZ-9,my,26,1)}
TITLES.push({id:'cst1',n:'HAS A RINK',how:'Take one rink on the Coast.',ok:()=>coastS().mv.length>=1},{id:'cst7',n:'HOLDS THE COAST',how:'All seven at once.',ok:()=>lifeN('coast')>=7});
ACH.push({id:'q1',n:'THIS IS OURS NOW',d:'Take a rink off a crew.',k:'coast',t:1,hc:200},{id:'q2',n:'HALF THE COAST',d:'Hold four rinks at once.',k:'coast',t:4,hc:600},{id:'q3',n:'THE WHOLE COAST',d:'Hold all seven at once.',k:'coast',t:7,hc:3000},{id:'q4',n:'STILL OURS',d:'Send five crews home when they come back for it.',k:'coastD',t:5,hc:500});
COLL.push(['RINKS TAKEN',()=>coastS().mv.length,()=>CREWS.length]);

/* ================= MESSAGES =================
   The cast text you when something happens. Each once. Some come with something */
const MSGS=[
 {id:'g1',who:'mama',ok:()=>lifeN('games')>=1,s:'SAW YOU PLAYED. DID YOU EAT. THERE IS SOUP. THERE IS ALWAYS SOUP.',hc:30},
 {id:'w1',who:'will',ok:()=>lifeN('wins')>=1,s:'First win. Logged it. Also the scoreboard was off by one for an hour. That was me. Fixed.'},
 {id:'gl10',who:'june',ok:()=>lifeN('goals')>=10,s:'TEN GOALS. I KEEP COUNT. I KEEP COUNT OF EVERYTHING.'},
 {id:'cst1',who:'zeke',ok:()=>coastS().mv.includes('zoom'),s:'you beat LOUIE?? ok. new feature idea. what if we had you on our side'},
 {id:'cst2',who:'vern',ok:()=>coastS().mv.includes('fill'),s:'YOU STILL OWE FOR THE AIR. FIFTY CENTS. I DO NOT FORGET.'},
 {id:'cst3',who:'marcus',ok:()=>coastS().mv.includes('drain'),s:'YOU BEAT BRICK. I AM BUYING. DEREK IS BUYING. SOMEBODY IS BUYING.',hc:150},
 {id:'cst4',who:'nexx',ok:()=>coastS().mv.includes('light'),s:'ok so the video of you beating us is our most watched video. this is so awkward'},
 {id:'cst5',who:'todd',ok:()=>coastS().mv.includes('measure'),s:'Mayor says I have to give you a ticket for something. I looked. There is nothing. Here is a blank one.'},
 {id:'cst6',who:'edric',ok:()=>coastS().mv.includes('blow'),s:'Regarding Mr. Brennick. I have read the report. He used the word "balanced". I thought you should know what that means, from him.',hc:300},
 {id:'cst7',who:'elder',ok:()=>coastS().mv.includes('told'),s:'I SAW THE FLAGS FROM THE HILL. ALL THE WAY DOWN. IT LOOKED LIKE THE FIRST NIGHT.',hc:1000},
 {id:'rk2',who:'trish',ok:()=>rankOf(S.rep)>=2,s:'HEARD YOUR NAME AT 4 IN THE MORNING. SO EVERYBODY KNOWS IT.'},
 {id:'rk4',who:'glenn',ok:()=>rankOf(S.rep)>=4,s:'CONGRATULATIONS FROM THE OFFICE OF THE MAYOR. PLEASE STOP SCORING ON THE MAYOR.'},
 {id:'rk6',who:'corbin',ok:()=>rankOf(S.rep)>=6,s:'legend. can i get a. actually no. just. legend.',hc:250},
 {id:'hat',who:'ruby',ok:()=>lifeN('bestG')>=3,s:'THREE! RUBY SAYS THREE. THE OTHER RUBY ALSO SAYS THREE.'},
 {id:'fgt',who:'gasguy',ok:()=>lifeN('scraps')>=3,s:'THREE SCRAPS. AND THEY CUT ME FROM THE FIGHTING ONE.'},
 {id:'bld',who:'merv',ok:()=>!!(S.mp&&S.mp.org==='merv'),s:'SMALL ONE. I SAID NOTHING TO ANYBODY. BUT I TOLD THEM.',hc:50}];
function msgS(){if(!Array.isArray(S.msg))S.msg=[];return S.msg}
function msgCheck(){const M=msgS(),n0=M.length;let who=null;for(const q of MSGS)if(!M.some(e=>e[0]===q.id)&&q.ok()){M.push([q.id,0]);who=q.who;if(M.length-n0>=2)break}if(M.length>n0){save();toast('TEXT FROM '+CHX[who].n+(M.length-n0>1?' AND '+(M.length-n0-1)+' MORE':''),'#9ff5ff')}}
const msgNew=()=>msgS().filter(e=>!e[1]).length;
function msgMenu(){openMenu({title:'MESSAGES',sub:()=>msgS().length?msgNew()+' NEW':'NOBODY HAS YOUR NUMBER YET',rows:()=>msgS().length?msgS().slice().reverse().map(e=>{const q=MSGS.find(m=>m.id===e[0]);return q?{t:CHX[q.who].n,col:e[1]?undefined:'#ffd94d',r:e[1]?'':'NEW',d:e[1]?q.s:'Press to read it.',on:()=>{if(!e[1]&&q.hc){S.hc+=q.hc;toast('+'+q.hc+' HC','#58d078')}e[1]=1;save();infoMenu(CHX[q.who].n,wrapPx(q.s,Math.min(VW-12,330)-34,2).map(s=>[s,'','#ffffff']).concat(q.hc?[['','+'+q.hc+' HC','#58d078']]:[]))}}:{sep:1}}):[{t:'PLAY A GAME',d:'They will hear about it.',on:closeMenu}]})}

/* who in the cast shoots left */
for(const id of['erin','corbin','bottie','june','desmond','mort','ruby','ranger','nexx','trish','hank','cache'])if(CHX[id])CHX[id].lh=1;

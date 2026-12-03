/* =====================================================================
   PHONE 2.0: a SHOP app (furniture, dropped off by Derek in the van),
   phone themes you unlock by playing, more FaceTimes from Marcus (from
   the truck, at a job, with every dog in frame), and meme coin 2.0:
   more than one coin, pumps and crashes, and Marcus wants in on all of it.
   ===================================================================== */
PTABS.push('SHOP','THEME');
/* ---------- themes ---------- */
const PAW=(x,y,w,h,c)=>{for(let j=0;j<6;j++)for(let i=0;i<5;i++){const px=x+12+i*46+(j%2)*22,py=y+30+j*36;if(px>x+w-10||py>y+h-20)continue;r(c,px,py,4,4);r(c,px-3,py-4,2,2);r(c,px+1,py-5,2,2);r(c,px+5,py-4,2,2)}};
const THEMES=[{k:'night',n:'NIGHT',bg:'#0c0a14',ac:'#f8e060',me:'#2f7fd0',why:'THE ORIGINAL',ok:()=>true},
 {k:'lantern',n:'LANTERN',bg:'#1c1208',ac:'#f8c040',me:'#a86020',why:'10 DAYS ON THE STREET',ok:()=>S.day>=10,deco:(x,y,w,h)=>{g.globalAlpha=.18;r('#f8c040',x+w/2-20,y+h-60,40,40);g.globalAlpha=1}},
 {k:'louie',n:'LOUIE',bg:'#2a1608',ac:'#e89040',me:'#c05828',why:'TEACH LOUIE 3 TRICKS',ok:()=>(S.tricks||[]).length>=3,deco:(x,y,w,h)=>PAW(x,y,w,h,'rgba(232,144,64,.14)')},
 {k:'sprout',n:'SPROUT',bg:'#0c1c10',ac:'#78d860',me:'#3a8a3a',why:'BUILD THE SPROUT HOUSE',ok:()=>!!S.sproutHome},
 {k:'flow',n:'FLOW PROS',bg:'#0c1428',ac:'#e88020',me:'#284878',why:'BACK ONE OF MARCUS\'S IDEAS',ok:()=>(S.bizLog||[]).length>=1||(S.biz||[]).some(b=>b.backed)},
 {k:'moon',n:'MOONBLOOM',bg:'#141028',ac:'#a8c8ff',me:'#6050a8',why:'HARVEST A MOONBLOOM',ok:()=>!!(S.garden&&S.garden.moonbloom)},
 {k:'sav',n:"SAV'S TAPE",bg:'#101418',ac:'#f4e4b0',me:'#22344e',why:'MAKE A BEAT WITH SAV',ok:()=>(S.stats.beats||0)>=1}];
function phoneTheme(){return THEMES.find(t=>t.k===(S&&S.theme))||THEMES[0];}
on('tick',()=>{for(const t of THEMES)if(t.k!=='night'&&t.ok()&&!(S.themes||{})[t.k]){(S.themes||(S.themes={}))[t.k]=1;toast('NEW PHONE THEME: '+t.n);break}});
/* ---------- the new apps ---------- */
const tabName=m=>PTABS[m.tab];
on('phoneUpdate',m=>{const k=tabName(m),back=()=>{if(m.back)menu={k:m.back,i:2};else closeMenu()};
 if(k==='SESH'){if(pressed('a')){menu=null;randomSesh();return true}if(pressed('b')||pressed('pocket')||pressed('menu'))back();return true}
 if(k==='SHOP'){const L=PHONE_SHOP();m.i=m.i||0;if(pressed('up'))m.i=(m.i+L.length-1)%L.length;if(pressed('down'))m.i=(m.i+1)%L.length;if(pressed('a')){orderDecor(L[m.i].k)}if(pressed('b')||pressed('pocket')||pressed('menu'))back();return true}
 if(k==='THEME'){m.i=m.i||0;if(pressed('up'))m.i=(m.i+THEMES.length-1)%THEMES.length;if(pressed('down'))m.i=(m.i+1)%THEMES.length;
  if(pressed('a')){const t=THEMES[m.i];if(t.k==='night'||(S.themes||{})[t.k]){S.theme=t.k;SFX.ok();toast('THEME: '+t.n)}else{SFX.back();toast('LOCKED: '+t.why)}}if(pressed('b')||pressed('pocket')||pressed('menu'))back();return true}
 return false;});
on('phoneDraw',(m,x,y,w,h,top,bot)=>{const k=tabName(m),TH=phoneTheme();
 if(k==='SESH'){const got=S.seshSpots||{},avail=SPOTKEYS.filter(q=>!SPOTS[q].req||SPOTS[q].req());text('SESH SPOTS '+Object.keys(got).length+' / '+avail.length,x+10,top+2,1,TH.ac,null);const rows=Math.ceil(avail.length/2),rh=Math.min(11,Math.floor((bot-top-34)/rows));
  avail.forEach((q,i)=>{const yy=top+14+(i%rows)*rh,xx=x+10+((i/rows)|0)*106;r(got[q]?'#3aa858':'#2c2440',xx,yy+1,6,6);text(SPOTS[q].n,xx+9,yy-1,1,got[q]?'#fff8e0':'#6a6078',null)});
  r('#3aa858',x+10,bot-14,w-20,13);text(gl('a')+': CALL A RANDOM SESH',x+16,bot-14,1,'#ffffff',null);return true}
 if(k==='SHOP'){const L=PHONE_SHOP(),rows=Math.max(3,Math.floor((bot-top-30)/11)),t0=clamp((m.i||0)-rows+1,0,Math.max(0,L.length-rows));text('FURNITURE. DEREK DELIVERS.',x+10,top+2,1,TH.ac,null);rtext('₪ '+S.shek,x+w-10,top+2,1,'#fff8e0',null);
  L.slice(t0,t0+rows).forEach((it,j)=>{const i=j+t0,yy=top+15+j*11,sel=i===m.i;if(sel)r('rgba(248,224,96,.18)',x+6,yy-1,w-12,11);r(DECOR[it.k].c,x+10,yy+1,6,6);text(it.n+(DECOR[it.k].yard?' (YARD)':''),x+20,yy-1,1,sel?TH.ac:'#d8d4e8',null);rtext('₪'+it.p,x+w-10,yy-1,1,'#f8e060',null)});
  const due=(S.orders||[]).length;text(due?due+' ON THE WAY IN THE VAN':gl('a')+': ORDER',x+10,bot-12,1,due?'#78e0c8':'#a098b0',null);return true}
 if(k==='THEME'){text('PHONE THEMES',x+10,top+2,1,TH.ac,null);const sp=Math.min(14,Math.max(11,Math.floor((bot-top-30)/THEMES.length))),rows=Math.max(3,Math.floor((bot-top-30)/sp)),t0=clamp((m.i||0)-rows+1,0,Math.max(0,THEMES.length-rows));if(t0>0)rtext('^',x+w-10,top+2,1,TH.ac,null);if(t0+rows<THEMES.length)rtext('v MORE',x+w-10,bot-12,1,TH.ac,null);THEMES.slice(t0,t0+rows).forEach((t,j)=>{const i=j+t0,yy=top+15+j*sp,sel=i===(m.i||0),own=t.k==='night'||(S.themes||{})[t.k];if(sel)r('rgba(248,224,96,.18)',x+6,yy-2,w-12,13);
   r(t.bg,x+10,yy,10,9);r(t.ac,x+12,yy+2,6,2);r(t.me,x+12,yy+5,6,2);text(t.n,x+26,yy-1,1,own?(sel?TH.ac:'#fff8e0'):'#6a6078',null);rtext(S.theme===t.k||(t.k==='night'&&!S.theme)?'ON':own?'':'LOCKED',x+w-10,yy-1,1,own?'#58d878':'#6a6078',null)});
  const st=THEMES[m.i||0],own=st.k==='night'||(S.themes||{})[st.k];text(own?gl('a')+': USE THIS THEME':'UNLOCK: '+st.why,x+10,bot-12,1,own?'#a098b0':'#f8a060',null);return true}
 return false;});

/* ---------- more FaceTimes ---------- */
const answerCall0=answerCall;answerCall=function(){answerCall0();const f=ft,h=hour();f.where=f.atJob?pick(['job','job','truck']):pick(['couch','dogs','dogs','truck']);
 const V={truck:[["Bro. I'm driving. I'm hands-free. My hands are on the phone.","Yo. I'm in the truck. The dogs are in the back. Say hi. They can't hear you. Say it anyway."],["You hear that? That's the truck. That's the sound of business."]],
  job:[["Bro. I'm at a job. This guy's pipes. You gotta see this.","Quick one. I'm under a sink. Derek's holding the phone. Say hi to Derek."],["Derek says hi. Derek didn't say hi. I'm saying it for him."]],
  dogs:[["BRO. Look. LOOK. All six. On the couch. Nobody told them they could.","Yo. You're on speaker. The dogs are listening. Prince is judging you."],["CHEECH is asleep on my leg. My leg is asleep. We're all asleep."]],
  couch:[["Bro. BRO. You up?","Yo. You busy? Doesn't matter."],["Anyway."]]}[f.where];
 f.lines[0]=['MARCUS',pick(V[0])];f.lines[2]=['MARCUS',pick(V[1])];if(f.where==='dogs'&&Math.random()<.5)later(()=>SFX.bark(true),900);};
function ftTruck(mh,hit,t){const X=36,Z=-2.4,B='#284878',B2='#5080b8';render3D({sc:'out',cam:[X+1.15,1.72,Z+1.25,X,1.42,Z,50],stage:()=>{
 c3Box(X-.4,.35,Z-.42,X+.4,1.55,Z-.24,'#383048','#585068');c3Box(X-.4,.35,Z-.4,X+.4,.5,Z+.2,'#383048','#585068');c3Person(X,Z,0,Object.assign({},C3MARC,{y:.45,sit:1,arms:hit?.9:.6,up:.2}));
 c3Push();c3T(X,1.2,Z+.6);c3RX(1.1);c3Cyl(10,.22,.22,-.02,.02,'#202028','#383848');c3Pop();c3Box(X-.9,.85,Z+.8,X+.9,1.15,Z+1.2,B,B2);c3Box(X-.9,1.95,Z-.5,X+.9,2.02,Z+1.15,B,B2);
 for(const s2 of[-1,1])c3Box(X+s2*.86-.04,1.1,Z+1.05,X+s2*.86+.04,1.95,Z+1.13,B,B2);c3Box(X-.92,.5,Z-.5,X-.86,1.05,Z+1.1,B,B2);if(hit)c3Glow(X-.25,1.65,Z+.3,.2,'#ff9040',.9);
 DOGS.slice(1,3).forEach((d,i)=>c3Dog(X-.3+i*.6,Z-1.3,0,{y:.6,col:d.col,col2:d.col2,band:d.band,s:d.s*.8,sit:1,up:.3}))}});}
function ftDogs(mh,hit,t){render3D({sc:'in:marcus',night:hour()>=19,cam:[1.4,1.25,3,3.25,1.25,3,46],stage:()=>{c3Person(3.25,3,-1.5708,Object.assign({},C3MARC,{y:.22,sit:1,arms:hit?.9:0,up:.3}));if(hit)c3Glow(2.85,1.05,3,.22,'#ff9040',.9);
 DOGS.slice(1).forEach((d,i)=>{const sp=[[3.2,2.2,.5],[3.2,3.85,.5],[3.4,4.5,.5],[2.3,2.4,0],[2.2,3.7,0],[2.5,4.6,0]][i];c3Dog(sp[0],sp[1],-1.5708+(i%2?.4:-.4),{y:sp[2],col:d.col,col2:d.col2,band:d.band,s:d.s,sit:1,up:.25+Math.sin(time*2+i)*.05})})}});}

/* ---------- meme coin 2.0 ---------- */
on('load',()=>{if(S.coin&&!S.coins)S.coins=[S.coin];if(S.coins&&S.coins.length)S.coin=S.coins[clamp(S.coinI||0,0,S.coins.length-1)]});
coinDay=function(){if(!S.coins||!S.coins.length)return;S.coins.forEach(c=>{const ev=Math.random();let k=Math.exp((Math.random()+Math.random()-1)*.9+.03),tag='';
  if(ev<.07){k=R(3,5);tag='PUMP'}else if(ev<.13){k=R(.12,.25);tag='CRASH'}else if(ev<.16){k=R(1.6,2.2);tag='MARCUS'}
  const was=c.p;c.p=Math.max(.02,c.p*k);c.hist.push(c.p);if(c.hist.length>14)c.hist.shift();const pc=Math.round((c.p/was-1)*100);c.last=tag;
  if(tag==='PUMP'){chatPost('MARCUS','BRO '+c.name+' UP '+pc+'%. WE ARE SO BACK');later(()=>chatPost('MARCUS','i want in. how do i get more in. i am already in. MORE in'),900)}
  else if(tag==='CRASH'){chatPost('MARCUS','bro. '+c.name+'. bro. who sold');later(()=>{chatPost('MARCUS','was it u. its ok if it was u. it was u wasnt it');jCall('the '+c.name+' crash')},900)}
  else if(tag==='MARCUS'){chatPost('MARCUS','i bought a LOT more '+c.name+'. like a LOT. up '+pc+'% bro. thats me. i did that')}
  else chatPost('MARCUS',pc>=0?c.name+' up '+pc+'% bro':c.name+' down '+(-pc)+'%. HOLDING. diamond paws')});S.coin=S.coins[clamp(S.coinI||0,0,S.coins.length-1)];};
const openPC0=openPC;openPC=function(){if(!S.coin)return openPC0();const n=(S.coins||[S.coin]).length;
 choose('WILL-OS',[{l:'CHECK YOUR COINS',r:n+' COIN'+(n>1?'S':''),f:()=>{menu={k:'coin',i:0}}},{l:'LAUNCH ANOTHER COIN',r:'₪20',off:n>=3?'THREE COINS IS ENOUGH. MARCUS DISAGREES.':0,f:launchMenu},{l:'WORK ON A PROJECT',r:'1 HR',f:workProject},{l:'LOG OFF',f:()=>{}}]);};
on('menu',m=>{if(m.k!=='coin'||!S.coins||S.coins.length<2)return;if(pressed('left')||pressed('right')){S.coinI=((S.coinI||0)+(pressed('left')?S.coins.length-1:1))%S.coins.length;S.coin=S.coins[S.coinI];SFX.blip()}});
const drawCoin0=drawCoin;drawCoin=function(){drawCoin0();const n=(S.coins||[]).length,c=S.coin,w=250,x=W/2-w/2,y=Math.max(6,H/2-150/2-14);if(n>1){const s='< '+((S.coinI||0)+1)+' / '+n+' >';rtext(s,x+w-8,y+30,1,'#78e0c8',null)}
 if(c.last){const col=c.last==='CRASH'?'#f05868':'#58d878';text(c.last==='MARCUS'?'MARCUS BOUGHT IN':c.last,x+8+tw(c.name,3)+8,y+20,1,col,null)}};
ACH.push(['PORTFOLIO','Hold 3 meme coins at once',()=>(S.coins||[]).length>=3,20],['NEW LOOK','Unlock a phone theme',()=>Object.keys(S.themes||{}).length>=1,5]);

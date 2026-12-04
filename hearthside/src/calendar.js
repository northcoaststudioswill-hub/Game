/* =====================================================================
   THE CALENDAR: a phone tab that shows what's happening today (with
   times, places, and what's on right now) and the big stuff coming up
   this week. Everything on the street already runs on a schedule; this
   just writes it down. Also says how long is left in the day.
   ===================================================================== */
PTABS.push('DAYS');const CALT=PTABS.length-1;
const has=f=>typeof f==='function';
const CALEV=[
 [d=>weekend(d)?[8,10]:[17.8,19],"RANGER WALKS RIVER","AROUND THE BLOCK"],
 [d=>weekend(d)?[10,16]:null,"TREE WORK WITH RANGER","THE MEADOW"],
 [d=>[19,22],"RANGER'S FIRE","HIS BACKYARD"],
 [d=>has(walkDay)&&walkDay(d)?[18.4,19.4]:null,"MARCUS WALKS THE DOGS","THE STREET"],
 [d=>has(bakeDay)&&bakeDay(d)?[18.5,22]:null,"COOKOUT BAKE-OUT","MARCUS'S YARD"],
 [d=>has(standDay)&&standDay(d)?[15,18.2]:null,"FLOW PROS STAND","THE SIDEWALK"],
 [d=>has(karaokeDay)&&karaokeDay(d)?[19,23.5]:null,"KARAOKE NIGHT","THE HANGOUT"],
 [d=>has(dogParkDay)&&dogParkDay(d)?[14,17]:null,"DOG PARK DAY","THE MEADOW"],
 [d=>has(hallDay)&&hallDay(d)?[17.5,20.5]:null,"TOWN HALL MEETING","TOWN HALL"],
 [d=>has(openHouseDay)&&openHouseDay(d)?[13,16]:null,"OPEN HOUSE","WEST END"],
 [d=>has(pitchDay)&&pitchDay(d)?[19,21.5]:null,"MARCUS HAS A PITCH","YOUR PORCH"],
 [d=>has(gameNightDay)&&gameNightDay(d)?[17,23]:null,"GAME NIGHT","YOUR PLACE"],
 [d=>has(raceDay)&&raceDay(d)?[15,19]:null,"SPROUT RACE","THE MEADOW"],
 [d=>has(cgDay)&&cgDay(d)?[15,17.5]:null,"GARDEN WORK DAY","COMMUNITY GARDEN"],
 [d=>has(visitDay)&&visitDay(d)?(visitKind(d)==='home'?[13.3,17]:[14,17]):null,d=>has(parkDay)&&parkDay(d)?"PICNIC WITH MAMA + RUBY":"MAMA AND RUBY VISIT",d=>visitKind(d)==='home'?'YOUR PLACE':'THE PLAZA'],
 [d=>has(sleepDay)&&sleepDay(d)?[17,24]:null,"RUBY SLEEPOVER","YOUR PLACE"],
 [d=>has(electionDay)&&electionDay(d)?[19.2,21]:null,"ELECTION RESULTS","THE PLAZA"],
 [d=>has(campDay)&&campDay(d)&&!electionDay(d)?[9,21]:null,"CAMPAIGN SEASON","MAYOR'S OFFICE"],
 [d=>has(lotHas)&&lotHas('screen')?[19,24]:null,"MOVIE NIGHT","THE HANGOUT"],
 [d=>[18.5,22],"MOONBLOOMS OPEN","YOUR BACKYARD"],
 [d=>[19.5,26],"STARGAZING","TELESCOPE, PLAZA"],
 [d=>[20,24],d=>heroErin()?"YOUR GAMES ON THE COUCH":"ERIN PLAYS HER GAMES","THE COUCH"],
];
const BIG=new Set(["COOKOUT BAKE-OUT","FLOW PROS STAND","KARAOKE NIGHT","DOG PARK DAY","TOWN HALL MEETING","OPEN HOUSE","MARCUS HAS A PITCH","GAME NIGHT","SPROUT RACE","GARDEN WORK DAY","MAMA AND RUBY VISIT","PICNIC WITH MAMA + RUBY","RUBY SLEEPOVER","ELECTION RESULTS"]);
const fmtH=h=>{h=((h%24)+24)%24;const hh=Math.floor(h),mm=Math.round((h-hh)*60/5)*5%60,ap=hh<12?'AM':'PM';return((hh%12)||12)+(mm?':'+String(mm).padStart(2,'0'):'')+' '+ap};
function calDay(d){const out=[];for(const [w,t,p] of CALEV){const r0=w(d);if(!r0)continue;out.push({a:r0[0],b:r0[1],t:typeof t==='function'?t(d):t,p:typeof p==='function'?p(d):p})}
 if(d===S.day&&S.wx&&S.wx.day===d&&S.wx.k==='rain')out.push({a:S.wx.a,b:S.wx.b,t:'RAIN',p:'EVERYWHERE. GARDENS WATER THEMSELVES'});return out.sort((x,y)=>x.a-y.a)}
on('phoneUpdate',m=>{if(m.tab!==CALT)return false;if(pressed('b')||pressed('pocket')||pressed('menu')){if(m.back)menu={k:m.back,i:2};else closeMenu();return true}
 const L=calDay(S.day);if(m.cs===undefined){const hr=hour();m.cs=Math.max(0,L.findIndex(e=>hr<e.b));}if(pressed('down'))m.cs=Math.min(L.length-1,m.cs+1);if(pressed('up'))m.cs=Math.max(0,m.cs-1);if(pressed('a'))m.week=!m.week;return true});
on('phoneDraw',(m,x,y,w,h,top,bot)=>{if(m.tab!==CALT)return false;const TH=phoneTheme(),hr=hour(),RH=11;
 const left=Math.max(0,26-hr),real=Math.round(left*DAYSECS[opts.day]);
 if(!m.week){text('TODAY  DAY '+S.day,x+10,top+2,1,TH.ac,null);rtext(fmtH(hr),x+w-10,top+2,1,'#f8e060',null);
  const L=calDay(S.day),rows=Math.floor((bot-38-(top+14))/RH),cs=clamp(m.cs||0,0,Math.max(0,L.length-1)),s0=clamp(cs-Math.floor(rows/2),0,Math.max(0,L.length-rows));
  L.slice(s0,s0+rows).forEach((e,i)=>{const yy=top+14+i*RH,k=s0+i,now=hr>=e.a&&hr<e.b,past=hr>=e.b;if(k===cs)r('rgba(248,224,96,.16)',x+6,yy-2,w-12,RH);else if(now)r('rgba(88,216,120,.12)',x+6,yy-2,w-12,RH);
   text(fmtH(e.a),x+10,yy,1,past?'#5a5068':now?'#58d878':'#f8e060',null);text(e.t,x+60,yy,1,past?'#5a5068':now?'#ffffff':'#fff8e0',null)});
  const e=L[cs];if(e){const st=hr>=e.b?'DONE':hr>=e.a?'ON NOW':'UNTIL '+fmtH(e.b);text(e.p,x+10,bot-36,1,'#a8d8a0',null);rtext(hr<e.a?fmtH(e.a)+' TO '+fmtH(e.b):st,x+w-10,bot-36,1,hr>=e.a&&hr<e.b?'#58d878':'#8a80a0',null)}
  text(left>0?'~'+real+' REAL MIN OF DAY LEFT':'',x+10,bot-24,1,'#7a7090',null);text(gl('a')+': THIS WEEK',x+10,bot-12,1,'#a098b0',null);return true}
 text('THIS WEEK',x+10,top+2,1,TH.ac,null);let yy=top+14;for(let k=1;k<=7&&yy<bot-26;k++){const d=S.day+k,L=calDay(d).filter(e=>BIG.has(e.t));
  text(k===1?'TMRW':'DAY '+d,x+10,yy,1,weekend(d)?'#f8a0c8':'#f8e060',null);const lines=wrapPx(L.length?L.map(e=>e.t).join(', '):'A QUIET ONE.',w-64,1).slice(0,2);
  lines.forEach((l,j)=>text(l,x+54,yy+j*9,1,L.length?'#d8d4e8':'#5a5068',null));yy+=Math.max(1,lines.length)*9+3}
 text(gl('a')+': TODAY   PINK = WEEKEND',x+10,bot-12,1,'#a098b0',null);return true});
on('tick',()=>{if(!S||!S.seen||!S.seen.opening||S.seen.calTip||S.day<2||hour()<9||cut||modalOn())return;S.seen.calTip=1;toast("NEW ON YOUR PHONE: DAYS. WHAT'S ON TODAY, AND WHEN.")});

/* =====================================================================
   SEE ONE, SEND ONE: THE OPENING.
   A cold open in the slopverse: everything glitchy and melting. Will, Erin
   and Louie escape through a portal; Marcus and Derek drive the van through
   it at full speed; Sav beams down from the sky; the sprouts, Thornback and
   everyone else fly in behind. They land on a quiet street nobody knows.
   Louie claims a house. Everybody picks one. That night, the first sesh,
   and Marcus's big speech. Then it's just life: getting back to normal.
   ===================================================================== */
let introBeep=-1;
/* the title, in two lines */
function titleWords(t,y0,sc){const L=['SEE ONE,','SEND ONE'];L.forEach((T,li)=>{const wT=tw(T,5)*sc;let cx=Math.round((W-wT)/2);
 for(let i=0;i<T.length;i++){const d=li*.45+i*.07,k=Math.max(0,Math.min(1,(t-.4-d)/.35)),b=k<1?0:Math.max(0,Math.sin((t-.75-d)*9))*Math.max(0,1-(t-.75-d)*1.6)*5,y=Math.round(-60+(y0+li*27*sc+60)*k-b);
  if(k>0){g.save();g.translate(cx,y);g.scale(sc,sc);text(T[i],1.5,1.5,5,'#281408',null);text(T[i],0,0,5,li?'#f8a030':'#f8e060','#783010');g.restore()}cx+=tw(T[i],5)*sc}});}
function introTitle(t){if(t>5)return;const al=t<.6?t/.6:t>4?Math.max(0,(5-t)):1;g.globalAlpha=al;titleWords(t,Math.round(H*.14),1.3);g.globalAlpha=1;}

/* ---------- the slopverse: a melting, glitching place ---------- */
function slopEnv(){const E=c3Env('gold');E.sky=[c3C('#e040c0'),c3C('#40f0a0')];E.fog=c3C('#a050d0');E.fn=10;E.ff=46;E.amb=[.9,.7,.95];E.sun=[.5,.6,.3];E.stars=0;}
function slopWorld(t){for(let i=-8;i<8;i++)for(let k=-8;k<4;k++){const w=Math.sin(t*2+i*.7+k*.9)*.25;c3Box(i*2,-.3+w,k*2,i*2+2,-.1+w,k*2+2,(i+k)%2?'#f048c8':'#40e8a8',(i+k)%2?'#f8a0e8':'#a0fff0')}
 for(let n=0;n<14;n++){const x=-12+((n*37)%24),z=-12+((n*53)%12),m=1+Math.sin(t*1.7+n)*.6,h=1+((n*7)%4);c3Push();c3T(x,0,z);c3RY(t*.4+n);c3Box(-.6,0,-.6,.6,h*m,.6,['#f8e060','#60a0f8','#f86030','#a060f8'][n%4],'#ffffff');c3Pop();
  c3Push();c3T(x,h*m,z);c3Ball(.7,.25+Math.abs(Math.sin(t*3+n))*.6,.7,'#f8f0f0','#ffffff',6,3);c3Pop()}
 for(let n=0;n<6;n++){const a=t*.3+n;c3Push();c3T(Math.cos(a)*7,4+Math.sin(t+n)*1.5,-6+Math.sin(a)*3);c3RX(t+n);c3RY(t*1.3);c3Box(-.4,-.4,-.4,.4,.4,.4,'#40f8f8','#ffffff',.6);c3Pop()}}
function portal(x,y,z,r,t,ang){c3Push();c3T(x,y,z);c3RY(ang||0);for(let i=0;i<16;i++){const a=i/16*6.283+t*2,c=i%2?'#a060ff':'#60f0ff';c3Push();c3T(Math.cos(a)*r,Math.sin(a)*r,0);c3RZ(a);c3Box(-.18,-.08,-.08,.18,.08,.08,c,'#ffffff',1);c3Pop()}c3Pop();
 c3Glow(x,y,z,r*1.5,'#a060ff',.55);c3Glow(x,y,z,r*.9,'#e0f8ff',.7);}
on('cutFrame',s=>{if(s.flash){const k=Math.max(0,1-cut.t/.7);if(k>0)r('rgba(255,255,255,'+k.toFixed(2)+')',0,0,W,H)}if(!s.slop)return;
 g.save();g.setTransform(1,0,0,1,0,0);const n=6+((time*20)|0)%5;for(let i=0;i<n;i++){const y=((i*97+((time*60)|0)*31)%cv.height)|0,h=4+((i*13)%14),dx=((i*29+((time*30)|0))%40)-20;try{g.drawImage(cv,0,y,cv.width,h,dx,y,cv.width,h)}catch(e){}}g.restore();
 for(let i=0;i<5;i++){const x=((i*71+((time*25)|0)*17)%W),y=((i*43+((time*25)|0)*11)%(H-BOT));r(['rgba(255,0,200,.35)','rgba(0,255,200,.35)','rgba(255,255,0,.3)'][i%3],x,y,8+i*4,3)}});
const slopShot=(who,s,cam,st)=>({cap:[who,s],sc:'slop',slop:1,cam,stage:st});

/* ---------- the opening ---------- */
CUTS.opening=()=>{const P0=[0,1.6,-3];
 const crewS=(t,run)=>{const k=run?smooth(0,4,t):0,zz=1.4-k*4.4,sh=run&&k>.7?Math.max(.05,1-(k-.7)*3):1;slopWorld(t);portal(P0[0],P0[1],P0[2],1.6,t);
  if(sh>.06){c3Push();c3T(0,0,zz);c3S(sh,sh,sh);c3Person(-.7,0,Math.PI,Object.assign({},WILL_LOOK,{y:0,walk:run?t*1.4:0}));c3Person(.7,0,Math.PI,Object.assign({},C3ERIN,{y:0,walk:run?t*1.4:0}));c3Dog(0,.6,Math.PI,{y:0,walk:run?t*1.6:0,band:DOGS[0].band});c3Pop()}};
 const SKYP=[2,7,2],fall=(t,t0,x,z)=>Math.max(0,lerp(SKYP[1],0,smooth(t0,t0+1.4,t)));
 const land=t=>{portal(SKYP[0],SKYP[1],SKYP[2],1.6,t,0);[[-.8,2.2],[.8,2.2]].forEach(([x,z],i)=>{const y=fall(t,.2+i*.15),k=smooth(.2,1.6,t);c3Person(lerp(SKYP[0],x+2,k),lerp(SKYP[2],z,k),0,Object.assign({},i?C3ERIN:WILL_LOOK,{y,up:y>.1?.4:.1}))});c3Dog(lerp(SKYP[0],2.2,smooth(.5,2,t)),lerp(SKYP[2],3,smooth(.5,2,t)),0,{y:fall(t,.5),band:DOGS[0].band})};
 const L=[
  slopShot('',"Somewhere that isn't anywhere: the slopverse. Nothing loads right. Everything melts. Everyone has six fingers.",t=>[Math.sin(t*.3)*3,2.4,6,0,1,-3,58],t=>crewS(t,0)),
  slopShot('WILL',"Erin. ERIN. The portal's open. We're going. We're going NOW.",t=>[2.4,1.6,4.4,0,1.4,-1.6,50],t=>crewS(t,0)),
  slopShot('ERIN',"Louie, run! ...Louie. Louie, it's a portal. It is not a nap spot.",t=>[0,1.4,5.4-t*.3,0,1.2,-2.6,52],t=>crewS(t,1)),
  slopShot('DEREK',"I drive the van. That's my whole part.",t=>{const x=lerp(-14,-8,smooth(0,4,t));return[x+2.6,1.5,1.6,x-.4,1.2,-1.4,42]},t=>{slopWorld(t);portal(P0[0],P0[1],P0[2],1.6,t);c3Van(1,.3,time,{pos:[lerp(-14,-8,smooth(0,4,t)),-1.4,0]})}),
  slopShot('MARCUS',"DEREK. FULL SPEED. SEE ONE, SEND ONE!",t=>{const x=lerp(-8,0,smooth(0,2.4,t));return[x+3.4,1.7,3.6,x+.6,1.1,-1.4,52]},t=>{slopWorld(t);portal(P0[0],P0[1],P0[2],1.6,t);const x=lerp(-8,0,smooth(0,2.4,t)),sh=t>2.2?Math.max(.05,1-(t-2.2)*2):1;if(sh>.06){c3Push();c3T(x,0,-1.4);c3S(sh,sh,sh);c3Van(1,.3,time,{pos:[0,0,0]});c3Pop()}}),
  {cap:['',"Then, quiet. A street nobody knows. Empty houses. A big old lantern. Morning."],env:'dawn',flash:1,noCar:1,noTruck:1,noVan:1,cam:t=>[-20+t*3,7,13,2,1,-4,54]},
  {cap:['',"Will, Erin and Louie come out of the sky in a heap. Louie lands on his feet. Nobody else does."],env:'dawn',noCar:1,noTruck:1,noVan:1,cam:t=>[6.4,2.2,9,2,2.4,2,50],stage:land},
  {cap:['MARCUS',"BRO. We're OUT. WE'RE OUT. Derek. Derek, you can stop now. ...Derek, the brake."],env:'dawn',noCar:1,noTruck:1,noVan:1,cam:t=>[-2,3,7,-4,1.6,-2,54],stage:t=>{portal(SKYP[0],SKYP[1],SKYP[2],1.6,t,0);const k=smooth(0,1,t),x=t<1?lerp(SKYP[0],SKYP[0]-2,k):lerp(SKYP[0]-2,VAN[0],smooth(1,3,t)),z=t<1?lerp(SKYP[2],-.8,k):lerp(-.8,VAN[1],smooth(2.3,3,t));c3Van(1,0,time,{pos:[x,z,0],yo:t<1?(1-k)*SKYP[1]:0});
   DOGS.slice(1).forEach((d,i)=>{if(t>3)c3Dog(VAN[0]+1.4+i*.5,VAN[1]+1.6+(i%2)*.5,Math.sin(t*3+i),{col:d.col,col2:d.col2,band:d.band,s:d.s,walk:t})})}},
  {cap:['SAV',"Yo. You good? For real? ...I took the beam. The beam was faster."],env:'dawn',noCar:1,noTruck:1,cam:t=>[-28,1.8,4,-31.5,2.2,-2.6,50],stage:t=>{const y=Math.max(0,8-t*3.2);for(let i=0;i<6;i++)c3Glow(-31.5,i*1.6,-2.6,1.1,'#fff8c0',.35);c3Box(-31.9,0,-3,-31.1,10,-2.2,'#fff8d0','#ffffff',1,2,.18);c3Person(-31.5,-2.6,0,Object.assign({},LOOK.SAV,{y,arm:y>0?.3:.6}))}},
  {cap:['',"Then the sprouts, all of them, with Ranger hanging onto the last one. Then Thornback, who lands by the Lantern, curls up, and goes right to sleep."],env:'day',noCar:1,noTruck:1,cam:t=>[5.4,3.6,17,4,2,8,56],thornUp:1,
   stage:t=>{for(let k=0;k<14;k++){const tt=clamp((t-k*.18)/2.2,0,1),a=k*.45,x=lerp(SKYP[0],LANTERN[0]+Math.cos(a)*4.2,tt),z=lerp(SKYP[2],LANTERN[1]+Math.sin(a)*3.4,tt),y=Math.sin(tt*Math.PI)*4+(1-tt)*SKYP[1]*.6;c3Sprout(x,z,k,{y,ang:a,hop:0});if(k===13)c3Person(x,z+.1,a,Object.assign({},C3RANG,{y:Math.max(0,y-1.1),arm:2.8}))}portal(SKYP[0],SKYP[1],SKYP[2],1.6,t)}},
  {cap:['',"Louie walks straight to the nicest house on the block. He lies down on the porch. It is decided."],env:'day',noCar:1,noTruck:1,cam:t=>[5.4,1.6,1.6,2,.6,-4.4,46],stage:t=>{const k=smooth(0,3,t);c3Dog(lerp(4,2,k),lerp(2,-4.6,k),k<1?Math.PI:0,{walk:k<1?t*1.5:0,sit:k>=1,up:k>=1?-.5:0,band:DOGS[0].band});c3Person(3.4,1.6,Math.PI,Object.assign({},WILL_LOOK));c3Person(4.4,1.8,Math.PI,Object.assign({},C3ERIN))}},
  {cap:['ERIN',"...Okay. I guess that one's ours."],env:'day',noCar:1,noTruck:1,cam:t=>[3.9,1.7,6.4,3.9,1.2,1.6,44],stage:t=>{c3Person(3.4,1.6,Math.PI,Object.assign({},WILL_LOOK,{eyes:'happy'}));c3Person(4.4,1.8,Math.PI+.3,Object.assign({},C3ERIN,{arm:.5}))}},
  {cap:['MARCUS',"I'm taking the one with the big yard. Six dogs, bro. They need acreage."],env:'day',noCar:1,noTruck:1,cam:t=>[20,1.8,1.6,16,1,-4.4,48],stage:t=>{c3Person(16.6,-3.6,.3,Object.assign({},C3MARC,{arm:.6+Math.sin(t*3)*.4}));DOGS.slice(1).forEach((d,i)=>{const k=smooth(i*.3,2+i*.3,t);c3Dog(lerp(17,13+i*1.2,k),lerp(-2,-8,k),Math.PI,{col:d.col,col2:d.col2,band:d.band,s:d.s,walk:k<1?t*1.6:0})})}},
  {cap:['SAV',"I'll take this one. Three bed, two bath. No portals. I'd sell it. I'd sell it to me."],env:'day',noCar:1,noTruck:1,cam:t=>[-30,1.6,1.2,-33,1.1,-3,46],stage:t=>{c3Person(-32.6,-3,.4,Object.assign({},LOOK.SAV,{arm:.4}))}},
  {cap:['DEREK',"I'll park here. ...The van's my house. It was always my house."],env:'gold',cam:t=>[VAN[0]+2.6,1.6,VAN[1]+5.6,VAN[0]-.6,1,VAN[1]+.5,46],van:2},
  {cap:['MARCUS',"First night in a real place. Real couch. You know the rule."],sc:'in:home',night:1,cam:t=>[.75,1.5,5.4-t*.05,3,.8,3.4,50],stage:couchStage(HB.home,['ERIN','MARCUS'])},
  {cap:['',"Everybody sends one. A big one. Louie supervises from the floor."],sc:'in:home',night:1,cam:t=>[1.5,2.1,6.6,2.6,.85,3.4,50],stage:t=>{couchStage(HB.home,['ERIN','MARCUS'],{up:(t2,i)=>t2>.6&&t2<2.4?-.2:.05})(t);c3Glow(1.95,.62,3.6,.22,'#ff9040',t>.6&&t<2.4?.9:0);for(let i=0;i<10;i++){const q=((t*.25+i/10)%1);c3Puff(1.9+Math.sin(i*2.3)*.9,1+q*2.2,3.6+Math.cos(i*1.7)*.9,.25+q*.8,.45*(1-q))}}},
  ...["Bro. I'm glad we're back. Real ground. Real pipes. Real dogs.",
   "But let's be honest. You did this, Will. Always messing with the code. Messing with the narratives. Pushing to main. That's how we ended up in the slop.",
   "You're a J. A total J. You deserve whatever's coming to you.",
   "...But I got an idea. A real one. One that makes money. And I'm gonna need you.",
   "I appreciate you, bro. And I will always supervise any job."].map(s=>({cap:['MARCUS',s],sc:'in:home',night:1,cam:t=>[1.45,1.35,4.1,3.25,1.15,4.45,40],stage:t=>{couchStage(HB.home,['ERIN','MARCUS'],{up:(t2,i)=>i===2?.12:.02})(t)}})),
  {cap:['ERIN',"That's the nicest thing he's ever said."],sc:'in:home',night:1,cam:t=>[1.4,1.3,3.3,3.25,1.15,3.6,40],stage:couchStage(HB.home,['ERIN','MARCUS'])},
  {cap:['WILL',"...GG."],sc:'in:home',night:1,cam:t=>[1.4,1.3,2.45,3.25,1.15,2.75,38],stage:couchStage(HB.home,['ERIN','MARCUS'])},
  {cap:['',"A new town. A real street. Time to get back to normal."],env:'dawn',titleCard:1,cam:t=>[-30+t*4.4,8.5,13,-24+t*4.4,1,-6,52]},
  {cap:['',"Everybody unpacks. Everybody settles in. The van does not move."],env:'day',bigCard:'A FEW WEEKS LATER',cam:t=>[2+Math.sin(t*.2)*4,6,14,2,1,-4,54]}];
 return L;};

on('cutFrame',s=>{if(!s.bigCard)return;const k=Math.min(1,cut.t/.6);r('rgba(6,5,12,'+(.55*k).toFixed(2)+')',0,0,W,H-BOT);g.globalAlpha=k;const sc=1.1,w=tw(s.bigCard,5)*sc;g.save();g.translate(Math.round((W-w)/2),Math.round((H-BOT)/2-16));g.scale(sc,sc);text(s.bigCard,1.5,1.5,5,'#281408',null);text(s.bigCard,0,0,5,'#f8e060','#783010');g.restore();g.globalAlpha=1});

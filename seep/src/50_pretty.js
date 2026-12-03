/* =====================================================================
   THE SEEP: dressing. Every map gets ground cover, light and props, and
   each gets the things that say where it is FROM (Sprouts, Rootdeep,
   Knockout, Sproutwild, Drawerbound, Guttercrown, the For-You Page) and
   how it sits in THIS game: half-buried cartridge shells where a world
   fell in, his brass and clocks where David has been, and slop stains
   that spread as the seep gets worse.
   ===================================================================== */
{const RNG=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
 const free=(B,x,z,r)=>{for(const s of B.solids){if(s.r){if(Math.hypot(x-s.x,z-s.z)<s.r+r)return false}else if(Math.abs(x-s.x)<s.w/2+r&&Math.abs(z-s.z)<s.d/2+r)return false}return true};
 const strew=(B,n,x0,z0,x1,z1,seed,fn,skip)=>{const R=RNG(seed);for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0);if(skip&&skip(x,z))continue;if(free(B,x,z,3))fn(x,z,R)}};
 const D={
  tuft:(B,x,z,R,c)=>{const b=B.b;b.rst();for(let i=0;i<3;i++)b.box(x+(i-1)*1.2,1.6+R()*1.2,z+(R()-.5)*1.5,.7,3.2+R()*2,.7,c||'#3f9a44',c?shade(c,1.3):'#7ed070')},
  flower:(B,x,z,R,cols)=>{const b=B.b,c=cols[(R()*cols.length)|0];b.rst();b.box(x,2,z,.5,4,.5,'#2f7a34','#58c048');b.sph(x,4.6,z,1.5,1.2,1.5,5,3,c,'#ffffff')},
  bush:(B,x,z,R,c)=>{const b=B.b,s=3+R()*2.5;b.rst();b.sph(x,s*.7,z,s,s*.8,s,6,4,c||'#2f7a3c','#62b860');b.sph(x+s*.7,s*.5,z+s*.3,s*.7,s*.6,s*.7,5,4,c||'#2a6a34','#58a850')},
  stone:(B,x,z,R,c)=>{const s=1.4+R()*1.8;B.b.rst();B.b.sph(x,s*.4,z,s,s*.6,s*.9,5,3,c||'#8a8a94','#b8b8c0')},
  shroom:(B,x,z,R,cap)=>{const b=B.b,s=.7+R()*.9;b.rst();b.cyl(x,0,z,.6*s,.5*s,3*s,5,'#e8e0d0','#ffffff');b.sph(x,3*s,z,2.2*s,1.2*s,2.2*s,6,3,cap||'#d04848','#ffb0a0')},
  reed:(B,x,z,R)=>{const b=B.b;b.rst();for(let i=0;i<3;i++){const h=7+R()*5;b.box(x+i*1.1,h/2,z+(R()-.5),.5,h,.5,'#5a8a48','#9ac070');b.box(x+i*1.1,h+.8,z,.9,2,.9,'#6a4a2a','#8a6a40')}},
  log:(B,x,z,R)=>{const b=B.b;b.rst();b.xf(x,2,z,0,R()*3,1.5708);b.cyl(0,-7,0,2,2,14,6,'#6a4a2a','#8a6a40');b.rst()},
  crate:(B,x,z,R,c)=>{const s=5+R()*2;B.box(x,z,s,s,s,c||'#9a7a48','#c8a468')},
  barrel:(B,x,z)=>{B.b.rst();B.b.cyl(x,0,z,3,3,7,8,'#7a5a38','#a8804c');B.round(x,z,3)},
  lamp:(B,A,x,z,c)=>{const b=B.b;b.rst();b.cyl(x,0,z,.8,.6,20,5,'#2a2e38','#5a5e68');b.box(x,20.5,z,4,1.2,4,'#2a2e38','#5a5e68');b.sph(x,19,z,1.8,1.6,1.8,5,3,c||'#fff6b8','#ffffff');B.round(x,z,1.2);A.glows=A.glows||[];A.glows.push([x,19,z,12,c||'#ffd94d'])},
  bunting:(B,x0,z0,x1,z1,y,cols)=>{const b=B.b;b.rst();const n=Math.max(4,Math.hypot(x1-x0,z1-z0)/7|0);for(let i=0;i<=n;i++){const t=i/n,sag=Math.sin(t*3.1416)*3;b.box(x0+(x1-x0)*t,y-sag,z0+(z1-z0)*t,2.2,2.6,.4,cols[i%cols.length],'#ffffff')}},
  flag:(B,x,z,c,h)=>{const b=B.b;h=h||22;b.rst();b.cyl(x,0,z,.6,.5,h,5,'#8a6a40','#c8a468');b.box(x+4.5,h-3.5,z,8,6,.5,c,shade(c,1.4));B.round(x,z,1)},
  crystal:(B,x,z,R,c)=>{const b=B.b,s=1+R()*1.6;b.rst();b.cyl(x,0,z,1.6*s,0,7*s,5,c,'#ffffff');b.cyl(x+2*s,0,z+s,1*s,0,4*s,4,c,'#ffffff')},
  spike:(B,x,z,R,c)=>{const s=1+R()*2;B.b.rst();B.b.cyl(x,0,z,2.2*s,0,6*s,5,c,shade(c,1.4))},
  screen:(B,x,z,R,c)=>{const b=B.b,w=10+R()*10,h=w*.62;b.rst();b.xf(x,0,z,0,(R()-.5)*1.2,(R()-.5)*.3);b.box(0,h/2+8,0,w,h,1.4,'#1a1020','#3a2a50');b.box(0,h/2+8,.8,w-2,h-2,.3,c,'#ffffff');b.box(0,4,0,1.2,8,1.2,'#1a1020','#3a2a50');b.rst()},
  clock:(B,x,z,R)=>{const b=B.b,h=10+R()*8;b.rst();b.box(x,h/2,z,5,h,3,'#3a2408','#c8a040');b.box(x,h-3,z+1.6,3.6,3.6,.4,'#fff6d8','#ffffff')},
  pipe:(B,x,z,len,ry,c)=>{const b=B.b;b.rst();b.xf(x,5,z,0,ry||0,1.5708);b.cyl(0,-len/2,0,1.6,1.6,len,6,c||'#b08a3a','#f0d880');b.rst()},
  torch:(B,A,x,z)=>{const b=B.b;b.rst();b.box(x,7,z,1,14,1,'#5a4428','#7a5a38');b.sph(x,15,z,1.6,2.2,1.6,5,3,'#f07830','#ffe890');A.glows=A.glows||[];A.glows.push([x,15,z,14,'#f0a040'])},
  hedge:(B,x,z,w,d)=>{B.box(x,z,w,9,d,'#2a6a34','#58a850')},
  statue:(B,x,z,c)=>{const b=B.b;b.rst();b.box(x,3,z,8,6,8,'#b8b0a0','#d8d0c0');b.cyl(x,6,z,2.4,1.8,12,6,c||'#c8c0b0','#e8e4dc');b.sph(x,20,z,2.6,2.8,2.6,6,4,c||'#c8c0b0','#e8e4dc');B.solid(x,z,8,8)},
  shell:(B,x,z,R)=>{B.b.rst();B.b.sph(x,.8,z,1.6,.9,1.3,5,3,['#f8d8c8','#f0b8d0','#ffffff'][(R()*3)|0],'#ffffff')},
  umbrella:(B,x,z,c)=>{const b=B.b;b.rst();b.cyl(x,0,z,.5,.5,16,5,'#e8e4e0','#ffffff');b.cyl(x,14,z,11,0,5,8,c,'#ffffff');b.box(x+6,.3,z+5,8,.4,14,c,shade(c,1.3))},
  boat:(B,x,z,ry,c)=>{const b=B.b;b.rst();b.xf(x,0,z,0,ry,0);b.box(0,2,0,8,3,20,c,shade(c,1.4));b.box(0,3.6,0,6,.6,16,'#3a2a1c','#5a4230');b.box(0,4.4,2,7,.8,2,'#c8a468','#e8c888');b.rst()},
  root:(B,x,z,R)=>{const b=B.b,h=20+R()*26;b.rst();b.xf(x,46,z,(R()-.5)*.5,0,(R()-.5)*.5);b.cyl(0,-h,0,.5,1.6,h,5,'#3a2a1c','#6a4a2a');b.rst()},
  coin:(B,x,z,R)=>{B.b.rst();B.b.cyl(x,.2,z,5+R()*3,5,1,10,'#c8a040','#f0d880')},
  clip:(B,x,z,R)=>{const b=B.b;b.rst();b.xf(x,.6,z,0,R()*3,0);b.box(0,0,0,16,1,1,'#c0c4d0','#ffffff');b.box(0,0,5,16,1,1,'#c0c4d0','#ffffff');b.box(8,0,2.5,1,1,6,'#c0c4d0','#ffffff');b.box(-6,0,2.5,1,1,4,'#c0c4d0','#ffffff');b.rst()},
  tent:(B,x,z,c)=>{const b=B.b;b.rst();b.cyl(x,0,z,14,0,18,6,c,'#ffffff');b.box(x,18.5,z,.6,5,.6,'#8a6a40','#c8a468');b.box(x+2.4,20,z,4,2.4,.4,'#f0c020','#ffe880');B.round(x,z,9)},
  post:(B,x,z,c)=>{B.b.rst();B.b.box(x,4,z,2,8,2,c||'#e8e4e0','#ffffff');B.round(x,z,1.4)}};
 const FL=['#f8e060','#f078c0','#ffffff','#e03040','#b890e8'],dress=(id,fn)=>{const old=AREAS[id];if(!old)return;AREAS[id]=B=>{const A=old(B);A.things=A.things||[];A.labels=A.labels||[];A.glows=A.glows||[];const extra=fn(A,B)||null;if(extra){const od=A.draw;A.draw=t=>{od&&od(t);extra(t)}}return A}};
 /* a cartridge shell, half buried: this place fell out of that game */
 const shell=(A,x,z,i,ry)=>{A.labels.push(['FELL OUT OF: '+CARTS[i][0],x,40,z]);return()=>{mPush();mT(x,-22,z);mRY(ry||.5);mRZ(.35);mS(1.5);draw(MESH.cart,{c:hex(CARTS[i][1])});mPop()}};
 /* slop stains: more of them, and bigger, the worse the seep gets */
 const seep=(pts)=>t=>{const lv=(G&&G.flags.seep)||0;if(F('ended'))return;pts.forEach((p,i)=>{if(lv*2.2<=i)return;const s=(10+i*2+lv*4)*(1+Math.sin(t*1.3+i)*.06);mPush();mT(p[0],.25,p[1]);mS(s,.2,s*.8);drawT(MESH.ball,{c:hex(i%2?'#f048c8':'#40e8a8'),a:.5,unlit:true,nocull:true});mPop();
   sprite(p[0]+Math.sin(t*2+i)*4,4+((t*9+i*5)%16),p[1],2.2,hex(i%2?'#40e8a8':'#f048c8'),.8,true)})};
 const flies=(n,x0,z0,x1,z1,c,y)=>t=>{for(let i=0;i<n;i++){const a=i*2.399,x=x0+(((i*97.3)%100)/100)*(x1-x0)+Math.sin(t*.7+a)*8,z=z0+(((i*61.7)%100)/100)*(z1-z0)+Math.cos(t*.6+a)*8;sprite(x,(y||8)+Math.sin(t*1.7+a)*4,z,1.8,hex(c),.5+.5*Math.sin(t*3+a),true)}};
 const both=(...f)=>t=>{for(const g of f)g&&g(t)};

 /* ---- HOME ---- */
 dress('home',(A,B)=>{strew(B,5,-80,-56,80,56,3,(x,z,R)=>{B.b.rst();B.b.cyl(x,0,z,2.4,3,4,6,'#c86030','#f0a040');B.b.sph(x,7,z,3.4,3.6,3.4,6,4,'#2f7a3c','#62b860');B.round(x,z,3)},(x,z)=>Math.abs(x)<64&&Math.abs(z)<42);
  B.b.rst();B.b.box(-86,22,0,1,10,14,'#f8f0d8','#ffffff');B.b.box(-86,22,24,1,8,8,'#f0c95a','#ffffff');B.b.box(0,24,-63,40,12,1,'#12021f','#f0c020');
  A.labels.push(['NORTH COAST KNOCKOUT (POSTER)',0,34,-62]);
  return t=>{for(let i=0;i<14;i++)sprite(-80+i*12.3,30+Math.sin(i*1.3)*2,-62,1.6,hex(['#ffd94d','#f078c0','#58c8f0','#58d078'][i%4]),.6+.4*Math.sin(t*2+i),true)}});

 /* ---- HEARTHSIDE STREET (Sprouts, and home) ---- */
 dress('hearth',(A,B)=>{const road=(x,z)=>Math.abs(z+60)<26||Math.hypot(x,z-100)<70;
  strew(B,260,-340,-222,340,222,5,(x,z,R)=>D.tuft(B,x,z,R),road);strew(B,120,-340,-222,340,222,7,(x,z,R)=>D.flower(B,x,z,R,FL),road);strew(B,26,-340,-222,340,222,9,(x,z,R)=>D.bush(B,x,z,R),road);strew(B,22,-340,-222,340,222,11,(x,z,R)=>D.stone(B,x,z,R),road);
  for(let i=0;i<8;i++){const x=-300+i*86;if(free(B,x,-30,2))D.lamp(B,A,x,-30);}
  for(let i=0;i<6;i++){const a=i/6*6.283,b=(i+1)/6*6.283;D.bunting(B,Math.cos(a)*64,100+Math.sin(a)*48,Math.cos(b)*64,100+Math.sin(b)*48,17,['#e23b5e','#f2c230','#3d7be0','#3fb35a','#e8e4f5']);B.b.rst();B.b.box(Math.cos(a)*64,9,100+Math.sin(a)*48,1,18,1,'#8a6a40','#c8a468')}
  for(const p of[[-140,-96],[-60,-96],[60,-96],[150,-96],[230,-96]]){if(free(B,p[0],p[1],2)){B.b.rst();B.b.box(p[0],4,p[1],1,8,1,'#8a6a40','#c8a468');B.b.box(p[0],8.5,p[1],4,3,6,['#e23b5e','#3d7be0','#f2c230'][(p[0]&3)%3],'#ffffff')}}
  B.patch(150,10,24,60,'#f8f0d8','#f8f0d8',.14);for(let i=0;i<5;i++)B.patch(150,-14+i*12,20,1,'#f078c0','#f078c0',.16);
  A.labels.push(['HOPSCOTCH',150,10,10]);
  const hop=t=>{for(let i=0;i<14;i++){const a=i*2.4,x=250+Math.cos(a+t*.2)*(18+i%5*6),z=150+Math.sin(a*1.3+t*.25)*(14+i%4*5),y=1+Math.abs(Math.sin(t*3+i))*3,c=['#58c048','#58a8e0','#f07830','#b8b8c0','#f8e060','#f078c0'][i%6];mPush();mT(x,y,z);mS(1.5,1.7,1.5);drawT(MESH.ball,{c:hex(c)});mPop();sprite(x,y+3.2,z,.9,hex('#58c048'),1)}};
  return both(hop,flies(16,-70,50,70,150,'#ffd94d',12),seep([[-84,78],[-200,-140],[220,60],[0,160],[-260,120],[120,-170],[300,-150],[-20,-180]]))});

 /* ---- THE TOWN ---- */
 dress('town',(A,B)=>{const road=(x,z)=>Math.abs(z+60)<26;
  strew(B,160,-340,-212,340,212,21,(x,z,R)=>D.tuft(B,x,z,R),road);strew(B,50,-340,-212,340,212,23,(x,z,R)=>D.flower(B,x,z,R,FL),road);
  for(let i=0;i<9;i++){const x=-320+i*80;if(free(B,x,-30,2))D.lamp(B,A,x,-30);if(free(B,x+40,-92,2))D.lamp(B,A,x+40,-92)}
  strew(B,14,-330,-200,330,200,25,(x,z,R)=>R()<.5?D.crate(B,x,z,R):D.barrel(B,x,z),road);
  for(const p of[[-200,60],[-40,120],[120,60],[260,120]])if(free(B,p[0],p[1],6)){B.box(p[0],p[1],12,14,1.5,'#f8f0d8','#3d7be0');A.labels.push(['"NEXT QUESTION." — KING BIBI',p[0],22,p[1]])}
  for(let i=0;i<10;i++){const a=i/10*6.283;D.pipe(B,-120+Math.cos(a)*86,120+Math.sin(a)*86,30,-a+1.57,'#787c88')}
  return both(seep([[276,-2],[-120,120],[100,-160],[-280,60],[200,150],[-60,-190]]),t=>{for(let i=0;i<6;i++)sprite(-120+Math.cos(i+t*.3)*90,30+Math.sin(t+i)*6,120+Math.sin(i+t*.3)*90,2.4,hex('#98a0b0'),.5,true)})});

 /* ---- THE MEADOW (Grok / Fable / Astra) ---- */
 dress('meadow',(A,B)=>{const road=(x,z)=>Math.abs(z+60)<26||Math.abs(x)<20&&z<-60;
  strew(B,300,-340,-222,340,222,31,(x,z,R)=>D.tuft(B,x,z,R),road);strew(B,220,-340,-222,340,222,33,(x,z,R)=>D.flower(B,x,z,R,FL),road);strew(B,30,-340,-222,340,222,35,(x,z,R)=>D.bush(B,x,z,R),road);
  for(const[p,c]of[[[150,-170],'#e23b5e'],[[260,-150],'#3d7be0'],[[290,-70],'#f2c230']])if(free(B,p[0],p[1],10))D.tent(B,p[0],p[1],c);
  for(let i=0;i<6;i++){const a=i/6*6.283;D.flag(B,200+Math.cos(a)*70,-120+Math.sin(a)*56,['#8d867c','#e8d9a8','#b890e8'][i%3])}
  B.b.rst();B.b.xf(120,0,170,0,.6,0);B.b.box(-16,14,0,3,28,3,'#c0c4d0','#ffffff');B.b.box(16,14,0,3,28,3,'#c0c4d0','#ffffff');B.b.box(0,28,0,35,3,3,'#c0c4d0','#ffffff');B.b.rst();
  A.labels.push(['THE STAPLE',120,36,170],['PROMPT PLAZA',200,30,-120]);
  return both(seep([[-282,2],[200,-120],[120,170],[-100,-180],[300,160],[0,60]]),flies(10,100,-200,320,-40,'#b890e8',20),t=>{for(let i=0;i<8;i++){mPush();mT(200+Math.cos(i*.8+t*.2)*50,26+Math.sin(t+i)*6,-120+Math.sin(i*.8+t*.2)*40);mRY(t+i);mS(3);drawT(MESH.cube,{c:hex(i%2?'#b890e8':'#e8d9a8'),a:.5,unlit:true});mPop()}})});

 /* ---- THE WOODS ---- */
 dress('woods',(A,B)=>{strew(B,200,-230,-262,230,262,41,(x,z,R)=>D.tuft(B,x,z,R,'#2a6a3c'));strew(B,70,-230,-262,230,262,43,(x,z,R)=>D.shroom(B,x,z,R,R()<.3?'#b890e8':'#d04848'));strew(B,18,-230,-262,230,262,45,(x,z,R)=>D.log(B,x,z,R));strew(B,40,-230,-262,230,262,47,(x,z,R)=>D.bush(B,x,z,R,'#245a30'));strew(B,24,-230,-262,230,262,49,(x,z,R)=>D.stone(B,x,z,R,'#6a7a70'));
  for(let i=0;i<7;i++){const a=i/7*6.283,x=150+Math.cos(a)*34,z=40+Math.sin(a)*30;if(free(B,x,z,3))D.clock(B,x,z,RNG(i+3))}
  D.hedge(B,150,84,70,5);
  return both(flies(26,-220,-250,220,250,'#c8f080',10),seep([[44,228],[-140,-120],[150,60],[-60,100],[80,-200]]),t=>{for(let i=0;i<10;i++){const x=-200+((i*83)%400),z=-240+((i*57)%480);sprite(x,40-((t*8+i*9)%40),z,2,hex('#e8a040'),.7)}})});

 /* ---- THE FOR-YOU PAGE ---- */
 dress('slop',(A,B)=>{strew(B,34,-210,-380,210,380,51,(x,z,R)=>D.screen(B,x,z,R,['#f048c8','#40e8a8','#f0c020','#58a8f0'][(R()*4)|0]),(x,z)=>Math.abs(x)<40);
  strew(B,26,-210,-380,210,380,53,(x,z,R)=>D.spike(B,x,z,R,R()<.5?'#f048c8':'#40e8a8'),(x,z)=>Math.abs(x)<36);
  for(let i=0;i<9;i++)D.pipe(B,(i%2?1:-1)*46,330-i*80,60,0,'#b08a3a');
  A.labels.push(['BRASS PIPES, GOING DOWN',46,14,170]);
  return t=>{for(let i=0;i<22;i++){const x=-190+((i*89)%380),z=-360+((i*131)%720),y=14+((t*10+i*17)%50);sprite(x,y,z,3.2,hex(i%3?'#f048c8':'#ffffff'),.8-y/70,true)}
   for(let i=0;i<8;i++){mPush();mT(-180+((i*97)%360),30+Math.sin(t+i)*8,-300+((i*173)%600));mRY(t*.6+i);mRX(t*.4);mS(5);drawT(MESH.cube,{c:hex(i%2?'#40e8a8':'#f0c020'),a:.45,unlit:true});mPop()}}});

 /* ---- THE NORTH COAST (Sprouts) ---- */
 dress('coast',(A,B)=>{const sea=(x,z)=>z<-140||Math.hypot(x+170,(z-60)/.8)<80;
  strew(B,150,-340,-140,340,222,61,(x,z,R)=>D.shell(B,x,z,R),sea);strew(B,40,-340,-140,340,222,63,(x,z,R)=>D.stone(B,x,z,R,'#a8a090'),sea);strew(B,14,-340,-140,340,222,65,(x,z,R)=>D.log(B,x,z,R),sea);
  strew(B,60,-330,90,330,222,67,(x,z,R)=>D.tuft(B,x,z,R,'#8aa858'),sea);
  for(let i=0;i<22;i++){const a=i/22*6.283,x=-170+Math.cos(a)*80,z=60+Math.sin(a)*66;if(free(B,x,z,2))D.reed(B,x,z,RNG(i+70))}
  for(const[p,c]of[[[-20,-100],'#e23b5e'],[[60,-90],'#3d7be0'],[[-70,-70],'#f2c230']])D.umbrella(B,p[0],p[1],c);
  D.boat(B,-132,-176,.3,'#e8e4e0');D.boat(B,-88,-190,-.2,'#3d7be0');B.b.rst();
  for(let i=0;i<5;i++){B.b.rst();B.b.cyl(-190+i*18,.3,40+((i*37)%50),5,5,.5,8,'#3f9a44','#7ed070')}
  for(let i=0;i<4;i++)D.lamp(B,A,150,-64-i*12,'#fff6b8');
  B.b.rst();B.b.cyl(40,0,-108,6,4,5,6,'#e8d8a8','#f8ecc8');B.b.cyl(40,5,-108,3,2,4,5,'#e8d8a8','#f8ecc8');B.b.box(40,11,-108,.4,4,.4,'#8a6a40','#c8a468');B.b.box(41.6,12,-108,3,2,.3,'#58c048','#a8f080');
  A.labels.push(['A SAND LANTERN',40,16,-108]);
  const sh=shell(A,300,180,0,.4);
  return both(sh,t=>{for(let i=0;i<7;i++){const a=t*.25+i*.9;sprite(Math.cos(a)*260,70+Math.sin(t+i)*8,-120+Math.sin(a*1.3)*70,3,hex('#ffffff'),.9);sprite(Math.cos(a)*260+3,70+Math.sin(t+i)*8,-120+Math.sin(a*1.3)*70,1.6,hex('#c8c8d0'),.9)}
   for(let i=0;i<40;i++){const x=-340+((i*53)%680);sprite(x,.6,-146+Math.sin(t*1.2+i)*4,4,hex('#ffffff'),.5)}},seep([[282,30],[240,130],[0,40]]))});

 /* ---- THE ROOTDEEP ---- */
 dress('deep',(A,B)=>{strew(B,90,-130,112,130,380,71,(x,z,R)=>D.shroom(B,x,z,R,'#b890e8'));strew(B,34,-130,112,130,380,72,(x,z,R)=>D.root(B,x,z,R));
  strew(B,60,-130,-138,130,112,73,(x,z,R)=>D.crystal(B,x,z,R,'#58c8f0'));strew(B,30,-130,-138,130,112,74,(x,z,R)=>D.reed(B,x,z,R));
  strew(B,70,-130,-380,130,-138,75,(x,z,R)=>D.spike(B,x,z,R,R()<.4?'#f07830':'#5a2418'),(x,z)=>Math.hypot(x,z+320)<50);strew(B,20,-130,-380,130,-138,76,(x,z,R)=>D.crystal(B,x,z,R,'#f8a040'),(x,z)=>Math.hypot(x,z+320)<50);
  for(let i=0;i<12;i++)D.torch(B,A,(i%2?1:-1)*104,340-i*62);
  const sh=shell(A,90,350,2,-.4);
  return both(sh,flies(30,-120,112,120,380,'#b890e8',9),flies(30,-120,-138,120,112,'#58c8f0',7),t=>{for(let i=0;i<30;i++){const x=-110+((i*71)%220),z=-370+((i*53)%230);sprite(x,((t*14+i*11)%44),z,1.6,hex('#f8a040'),.8,true)}
   for(let i=0;i<10;i++)sprite(-120+((i*61)%240),50-((t*20+i*13)%50),-100+((i*47)%200),1.2,hex('#a8e0ff'),.7)})});

 /* ---- THE ROOFTOP (Knockout) ---- */
 dress('roof',(A,B)=>{B.patch(-60,-20,24,5,'#e23b5e','#e23b5e',.34);B.patch(60,-20,24,5,'#3d7be0','#3d7be0',.34);B.patch(-52,-88,60,7,'#f2c230','#58d078',.34);B.patch(52,-88,60,7,'#58d078','#f2c230',.34);
  A.labels.push(['P1',-60,8,-20],['P2',60,8,-20],['K.O.',0,12,-88]);
  for(let i=0;i<4;i++){const x=(i%2?1:-1)*96,z=(i<2?1:-1)*84-20;B.b.rst();B.b.cyl(x,0,z,1.4,1,30,5,'#2a2e38','#6a6e78');B.b.box(x,31,z,6,4,6,'#1a1e2c','#f0c020');B.round(x,z,2);A.glows.push([x,30,z,16,'#fff6b8'])}
  strew(B,10,-160,-130,160,130,81,(x,z,R)=>D.crate(B,x,z,R,'#5a5e68'),(x,z)=>Math.abs(x)<100&&Math.abs(z+20)<90);
  for(let i=0;i<5;i++){B.b.rst();B.b.cyl(-150+i*20,0,120,1.4,1.4,10+((i*7)%14),5,'#787c88','#c0c4d0');B.b.box(-150+i*20,12+((i*7)%14),120,8,.6,.6,'#787c88','#c0c4d0')}
  const sh=shell(A,-150,-40,1,.9);
  return both(sh,t=>{for(let i=0;i<12;i++)sprite(-56+i*10.2,40,-131,2.2,hex((((t*4)|0)+i)%3?'#f0c020':'#ffffff'),.9,true);
   for(let i=0;i<2;i++){const a=t*.7+i*3.14;mPush();mT(Math.cos(a)*60,.4,-20+Math.sin(a)*50);mS(26,.2,22);drawT(MESH.ball,{c:hex('#fff6b8'),a:.16,unlit:true,nocull:true});mPop()}
   for(let i=0;i<18;i++){const s=i%2?1:-1,x=s*(215+((i*13)%30)),z=-140+i*16;mPush();mT(x,96+((i*37)%50)+Math.abs(Math.sin(t*5+i))*3,z);mS(4,7,4);drawT(MESH.ball,{c:hex('#0a0c14'),unlit:true});mPop()}})});

 /* ---- SUNKEEP (Sproutwild) ---- */
 dress('peak',(A,B)=>{const path=(x,z)=>Math.abs(x)<22||z<-110&&Math.abs(x)<140;
  strew(B,220,-290,-110,290,262,91,(x,z,R)=>D.tuft(B,x,z,R,'#6a8a44'),path);strew(B,80,-290,-110,290,262,92,(x,z,R)=>D.flower(B,x,z,R,['#f8e060','#ffffff','#f07830']),path);strew(B,40,-290,-262,290,262,93,(x,z,R)=>D.stone(B,x,z,R),path);
  for(let i=0;i<8;i++){const s=i%2?1:-1;D.flag(B,s*26,220-((i/2)|0)*90,['#3aa858','#f0c020','#e23b5e','#3d7be0'][i%4],26)}
  strew(B,26,-150,-262,150,-120,94,(x,z,R)=>{B.b.rst();B.b.sph(x,.6,z,5+R()*5,.8,4+R()*4,6,3,'#f4f8ff','#ffffff')});
  for(let i=0;i<6;i++)D.pipe(B,-100+i*40,-210,34,1.57,'#3a3e48');
  for(const p of[[160,90],[220,90],[160,30],[220,30]])if(free(B,p[0],p[1],4)){B.b.rst();B.b.cyl(p[0],0,p[1],5,5,3,8,'#8a6a40','#c8a468');B.b.cyl(p[0],3,p[1],4.4,4.4,.4,8,'#3a86c8','#88c8f8');B.round(p[0],p[1],5)}
  A.labels.push(['WATER BOWLS, FULL',190,12,60]);
  const sh=shell(A,-250,220,4,.2);
  return both(sh,t=>{for(let i=0;i<8;i++){const s=i%2?1:-1,x=s*26,z=220-((i/2)|0)*90;for(let k=0;k<5;k++)sprite(x+5+k*3,24+Math.sin(t*4+k*.8+i)*1.6,z,1.4,hex('#ffffff'),.5)}
   for(let i=0;i<24;i++){const x=-280+((t*30+i*61)%560),z=-250+((i*83)%500);sprite(x,30+Math.sin(i)*14,z,1.3,hex('#ffffff'),.4)}},flies(12,-140,-260,140,-180,'#40a0ff',16))});

 /* ---- THE JUNK DRAWER (Drawerbound) ---- */
 dress('drawer',(A,B)=>{strew(B,10,-130,-100,130,100,101,(x,z,R)=>D.clip(B,x,z,R),(x,z)=>Math.hypot(x/1.3,z)<70);strew(B,8,-130,-100,130,100,103,(x,z,R)=>D.coin(B,x,z,R),(x,z)=>Math.hypot(x/1.3,z)<74);
  for(const[p,c]of[[[-110,90],'#f8e060'],[[110,90],'#f078c0'],[[120,-10],'#58c8f0']])B.patch(p[0],p[1],26,26,c,shade(c,1.2),.2);
  B.b.rst();B.b.xf(-30,2.4,-96,0,1.5708,1.5708);B.b.cyl(0,-50,0,2.4,2.4,100,6,'#f0c020','#ffe880');B.b.cyl(0,50,0,2.4,0,8,6,'#e8c898','#3a3a44');B.b.rst();
  for(let i=0;i<5;i++){B.b.rst();B.b.cyl(60+i*9,0,96,1,1,.8,6,'#c0c4d0','#ffffff');B.b.cyl(60+i*9,.8,96,.3,0,4,4,'#c0c4d0','#ffffff')}
  B.b.rst();B.b.xf(-120,.8,-30,0,.4,0);B.b.box(0,0,0,5,1,22,'#c8a040','#f0d880');B.b.cyl(0,-.5,-14,6,6,1,8,'#c8a040','#f0d880');B.b.rst();
  A.labels.push(['A PENCIL, ERIN\'S',-30,10,-96],['STICKY NOTE: "FIX DRAWER"',-110,8,90],['THE SPARE KEY',-120,8,-30]);
  const sh=shell(A,120,60,0,1.2);A.labels.pop();A.labels.push(['FELL OUT OF: DRAWERBOUND',120,40,60]);
  return both(sh,t=>{for(let i=0;i<20;i++)sprite(-130+((i*67)%260),10+((t*3+i*7)%40),-100+((i*41)%200),.9,hex('#fff6d8'),.35)})});

 /* ---- THE ORACLE'S TUNNELS (Guttercrown) ---- */
 dress('tunnels',(A,B)=>{for(let i=0;i<20;i++){const s=i%2?1:-1;D.torch(B,A,s*132,460-i*46)}
  for(let i=0;i<12;i++)D.pipe(B,(i%2?1:-1)*150,420-i*76,70,0,'#b08a3a');
  strew(B,40,-150,90,150,400,111,(x,z,R)=>D.stone(B,x,z,R,'#4a3a2a'));strew(B,16,-150,90,150,400,113,(x,z,R)=>R()<.5?D.crate(B,x,z,R,'#5a4428'):D.barrel(B,x,z),(x,z)=>Math.abs(x)<40);
  strew(B,12,-150,-380,150,60,115,(x,z,R)=>D.clock(B,x,z,R),(x,z)=>Math.abs(x)<84);
  B.patch(0,430,60,60,'#c8a040','#f0d880',.22);B.patch(0,430,50,50,'#2a1c14','#3a2a1c',.24);B.patch(0,442,26,3,'#c8a040','#f0d880',.26);B.patch(0,418,26,3,'#c8a040','#f0d880',.26);B.patch(0,430,3,20,'#c8a040','#f0d880',.26);
  A.labels.push(['HIS SEAL: AN HOURGLASS IN A RING',0,14,400],['THE DEEP GUILD WAS HERE FIRST',-140,30,140]);
  for(let i=0;i<6;i++){B.b.rst();B.b.box(-150,18,120+i*8,1,6,5,'#c8b088','#e8d8b8')}
  return t=>{for(let i=0;i<18;i++){const x=-140+((i*71)%280),z=-360+((i*113)%800);mPush();mT(x,14+((t*4+i*7)%26),z);mRY(t+i);mRX(.6);mS(3,.1,4);drawT(MESH.cube,{c:hex('#e8d8b8'),a:.7,unlit:true,nocull:true});mPop()}
   for(let i=0;i<24;i++)sprite((i%2?1:-1)*(60+((i*7)%14)),6+((t*6+i*9)%30),70-i*15,1.2,hex('#f0c95a'),.5,true)}});

 /* ---- THE HOUR GARDEN (Guttercrown) ---- */
 dress('garden',(A,B)=>{const path=(x,z)=>Math.abs(x)<24||z>196||z<-200&&Math.abs(x)<90;
  strew(B,320,-250,-370,250,190,121,(x,z,R)=>D.tuft(B,x,z,R),path);strew(B,300,-250,-370,250,190,123,(x,z,R)=>D.flower(B,x,z,R,['#ffd0e8','#ffffff','#f078c0','#f0c95a']),path);
  for(let i=0;i<8;i++){const z=160-i*44;D.hedge(B,-34,z,6,30);D.hedge(B,34,z,6,30)}
  for(const p of[[-110,120],[110,120],[-110,-60],[110,-60]])if(free(B,p[0],p[1],6))D.statue(B,p[0],p[1],'#f0d880');
  B.b.rst();B.b.cyl(0,0,-150,12,12,2,12,'#e8dcc0','#ffffff');B.b.xf(0,2,-150,.6,0,0);B.b.box(0,5,0,.8,10,5,'#c8a040','#f0d880');B.b.rst();B.round(0,-150,6);
  B.patch(0,-262,80,80,'#3a2408','#5a3a10',.42);B.patch(0,-262,70,70,'#c8a040','#f0d880',.44);B.patch(0,-262,60,60,'#3a2408','#5a3a10',.46);
  for(let i=0;i<6;i++){const s=i%2?1:-1,z=140-((i/2)|0)*110;B.b.rst();B.b.box(s*26,12,z,2,24,2,'#e8dcc0','#ffffff');B.b.box(-s*0+s*13,24,z,28,2,2,'#e8dcc0','#ffffff')}
  for(let i=0;i<10;i++){const s=i%2?1:-1;D.torch(B,A,s*146,370-((i/2)|0)*36)}
  strew(B,26,-240,-360,240,180,125,(x,z,R)=>D.clock(B,x,z,R),path);
  A.labels.push(['THE SUNDIAL (IT IS 7:02)',0,16,-150],['"THE DAY IS MINE." — CUT IN GOLD',0,10,-222]);
  return both(flies(20,-230,-360,230,180,'#fff6b8',14),t=>{sealAt(0,-262,t)})});
 function sealAt(x,z,t){mPush();mT(x,.7,z);mRY(-t*.4);mS(24,.2,1.2);drawT(MESH.cube,{c:hex('#f0d880'),a:.8,unlit:true});mPop();mPush();mT(x,.7,z);mRY(-t*4.8);mS(16,.2,.8);drawT(MESH.cube,{c:hex('#fff6b8'),a:.8,unlit:true});mPop()}

 /* ---- the new country ---- */
 dress('north',(A,B)=>{const keep=(x,z)=>Math.abs(z+60)<22||Math.abs(z+150)<12||(Math.abs(x+60)<16||Math.abs(x-560)<16||Math.abs(x+760)<16)&&z>-60;
  strew(B,700,-1100,-266,1100,266,131,(x,z,R)=>D.tuft(B,x,z,R),keep);strew(B,520,-1100,-266,1100,266,133,(x,z,R)=>D.flower(B,x,z,R,FL),keep);strew(B,80,-1100,-266,1100,266,135,(x,z,R)=>D.bush(B,x,z,R),keep);strew(B,70,-1100,-266,1100,266,137,(x,z,R)=>D.stone(B,x,z,R),keep);
  for(let x=-1090;x<1100;x+=22){const R=RNG(x+2000|0);if(Math.min(Math.abs(x+760),Math.abs(x+60),Math.abs(x-560))<26)continue;D.reed(B,x,-40+R()*3,R);if(R()<.6)D.reed(B,x+9,-80-R()*3,R)}
  for(let i=0;i<9;i++){const x=-940+i*230;B.b.rst();B.b.cyl(x,.2,-60+((i*7)%10)-5,4,4,.6,7,'#8a8a94','#b8b8c0')}
  for(let i=0;i<6;i++){B.b.rst();B.b.cyl(40+i*40,0,224,5,5,7,8,'#e8c860','#f8e8a0')}
  B.b.rst();B.b.box(700,9,236,1.4,18,1.4,'#8a6a40','#c8a468');B.b.box(700,14,236,14,1.4,1.4,'#8a6a40','#c8a468');B.b.sph(700,20,236,3,3,3,6,4,'#e8c898','#f8e0b8');B.b.cyl(700,21.6,236,5,0,3,6,'#c8a040','#f0d880');
  D.flag(B,380,-216,'#f0a040');for(const p of[[-320,-150],[-280,-246],[-240,-170]])D.statue(B,p[0],p[1]);
  A.labels.push(['A SCARECROW IN A SAILOR CAP',700,30,236],['HAY, FOR THE BUDDIES',140,14,224]);
  return both(flies(40,-1000,-250,1000,250,'#ffd94d',9),seep([[-300,-200],[140,130],[-900,-130],[600,-230],[-600,200],[1000,60]]),t=>{for(let i=0;i<8;i++){const x=-1000+((i*263)%2000),k=(t*.5+i*.37)%1;if(k<.25)sprite(x,Math.sin(k*12.566)*7,-60,2.2,hex('#58a8e0'),.9)}
   for(let i=0;i<12;i++){const a=i*.52+t*.05;sprite(600+Math.cos(a)*90,22+Math.sin(t*2+i)*3,130+Math.sin(a)*60,2.6,hex('#fff6b8'),.6,true)}})});
 dress('south',(A,B)=>{const keep=(x,z)=>Math.abs(z-20)<24;
  strew(B,620,-1640,-132,1640,132,141,(x,z,R)=>D.tuft(B,x,z,R),keep);strew(B,260,-1640,-132,1640,132,143,(x,z,R)=>D.flower(B,x,z,R,FL),keep);strew(B,70,-1640,-132,1640,132,145,(x,z,R)=>D.bush(B,x,z,R),keep);
  for(let x=-1600;x<1640;x+=130){if(free(B,x,-8,2))D.lamp(B,A,x,-8,'#ffe8b0');B.b.rst();B.b.box(x+60,10,52,1.4,20,1.4,'#6a4a2a','#8a6a40');B.b.box(x+60,19,52,8,1,1,'#6a4a2a','#8a6a40')}
  for(let x=-1600;x<1640;x+=16){B.b.rst();B.b.box(x,3,44,14,1,1,'#c0c4d0','#e8e8f0')}
  for(let i=0;i<6;i++){const x=-1300+i*90;B.patch(x,20,30+i*10,34,'#c8d0e0','#e8ecf4',.2+i*.01)}
  A.labels.push(['THE ROAD GOES NOWHERE FROM HERE',-1420,14,20]);
  return both(seep([[-560,20],[820,-10],[105,90],[-1100,-60],[1300,60]]),t=>{for(let i=0;i<26;i++){const x=-1640+((i*23+t*6)%260);sprite(x,6+((i*7)%22),-120+((i*31)%260),8+((i*5)%8),hex('#e8ecf4'),.35)}
   for(let i=0;i<4;i++){const x=-1500+((t*40+i*800)%3100);sprite(x,3,30+i*2,3,hex('#c8b890'),.6)}})});
 dress('foot',(A,B)=>{strew(B,220,-240,-226,240,226,151,(x,z,R)=>D.tuft(B,x,z,R,'#6a8a44'));strew(B,90,-240,-226,240,226,153,(x,z,R)=>D.stone(B,x,z,R,'#8a8478'));strew(B,60,-240,-226,240,226,155,(x,z,R)=>D.flower(B,x,z,R,['#f07830','#f8e060','#ffffff']));
  for(let i=0;i<6;i++){const x=(i%2?150:-150),z=190-i*76;B.b.rst();for(let k=0;k<4;k++)B.b.sph(x,1.6+k*2.6,z,3.2-k*.6,1.6,3.2-k*.6,5,3,'#8a8478','#c0b8a8');B.round(x,z,3)}
  strew(B,14,100,10,240,120,157,(x,z,R)=>D.spike(B,x,z,R,'#3a2a48'),(x,z)=>Math.hypot(x-170,z-60)<34);
  A.labels.push(['CAIRNS, ONE PER TURN',150,16,114]);
  return both(seep([[170,60],[-130,0],[0,-160]]),t=>{for(let i=0;i<24;i++)sprite(-190+((i*37)%120),((t*16+i*9)%40),-60+((i*53)%120),1.6,hex('#f8a040'),.8,true);
   for(let i=0;i<12;i++)sprite(-240+((t*24+i*90)%480),40+Math.sin(i)*20,-220+((i*71)%440),14,hex('#f4f0e8'),.18)})})}

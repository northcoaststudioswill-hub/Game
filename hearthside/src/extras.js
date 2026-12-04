/* =====================================================================
   BATCH 4: the rest of the list.
   - North Coast Knockout on the TV (the real cartridge, src/knockout.js):
     play it, play it against a friend, or bet shekels on a CPU fight
   - fixing up the house: furniture from town that you place yourself
   - the record player and the tracks; Marcus's speaker; the van radio
   - Flow Pros jobs: three quick mini-games on a job with Marcus
   - dogs: walk any of Marcus's dogs on a leash; teach Louie tricks
   - Louie's routines: breakfast pate, his walk, his nap spot, the mail
   - sprouts that help, lightly
   ===================================================================== */

/* ---------- 1. Knockout on the TV ---------- */
function mk(rows,pal){const c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const x=c.getContext('2d');rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const p=pal[row[i]];if(p){x.fillStyle=p;x.fillRect(i,j,1,1)}}});return c;}
function flip(s){const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const x=c.getContext('2d');x.translate(s.width,0);x.scale(-1,1);x.drawImage(s,0,0);return c;}
function noise(d=.05,vol=.2,freq=2000,type='highpass'){if(!ac||!opts.sfx)return;try{const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),ga=ac.createGain();s.buffer=b;f.type=type;f.frequency.value=freq;ga.gain.value=vol*Math.pow(opts.sfx/10,1.4);s.connect(f);f.connect(ga);ga.connect(ac.destination);s.start()}catch(e){}}
const koKeys={up:0,down:0,left:0,right:0,a:0,b:0,x:0,y:0,sel:0,start:0},KOMAP={sel:'pocket',start:'menu'};
const koPressed=k=>pressed(KOMAP[k]||k);
let ko=null,koInst=null,koCv=null,koG=null;
function koGet(){if(koInst)return koInst;koCv=document.createElement('canvas');koG=koCv.getContext('2d');
 koInst=window.KO_CART({g:koG,H:()=>H,snd,noise,keys:koKeys,pressed:koPressed,mk,flip,ac:()=>ac,meta:()=>({mus:opts.music,sfx:opts.sfx}),eject:()=>koExit(),hasTracks:()=>false,fkeys:i=>koFkeys(i),fpressed:(i,k)=>koFpressed(i,k)});return koInst;}
const koIdx=id=>koGet()._.CH.findIndex(c=>c.id===id);
const FIGHTER={ERIN:'erin',MARCUS:'marcus',WILL:'will'};
function koStart(mode,o){const K=koGet(),G=K._.G;ko=Object.assign({mode,t:0,done:0},o||{});SFX.ok();
 if(mode==='free'){K.start();return}
 if(mode==='vs2'){G.mode='vs';G.stage=RI(0,K._.ST.length-1);G.p1=koIdx('will');G.p2=koIdx('erin');K._.startMatch();G.f[1].cpu=false;return}
 G.mode='vs';G.stage=RI(0,K._.ST.length-1);
 if(mode==='night'){G.p1=koIdx('will');G.p2=koIdx(FIGHTER[o.who]);K._.startMatch()}
 else{G.p1=o.a;G.p2=o.b;K._.startMatch();G.f[0].cpu=true;G.f[1].cpu=true}}
function koExit(){const m=ko;ko=null;camPos=null;if(!m)return;SFX.back();}
function koUpdate(dt){const K=koGet(),G=K._.G;for(const k of['up','down','left','right','a','b','x','y'])koKeys[k]=held[k]?1:0;koKeys.sel=held.pocket?1:0;koKeys.start=held.menu?1:0;
 K.update(dt);if(!ko)return;ko.t+=dt;hook('koTick',ko,G,dt);if(ko.mode==='free')return;
 if(G.scr==='title'||G.scr==='sel'){/* backed out of the fight */if(ko.mode==='bet'){S.shek+=ko.stake;toast('BET CANCELLED. REFUNDED.')}koExit();return}
 if(G.scr==='res'){ko.done+=dt;if(ko.done<2.2)return;const m=ko;ko=null;camPos=null;const win=G.win?G.win.ci:-1;
  hook('koEnd',m,G);
  if(m.mode==='vs2'){const w=win===0?'WILL':win===1?'ERIN':null;S.stats.games++;addHeart('ERIN',1);say(w==='ERIN'?'ERIN':w==='WILL'?'WILL':null,w==='ERIN'?pick(["ERIN IS NOT HAVING IT. Again. Run it back.","Babe. Babe. You can't block every time."]):w==='WILL'?pick(["GG. Pushing to main.","...That was the Hasbara. You saw it."]):'A draw. Nobody admits it.');return}
  if(m.mode==='night'){const who=m.who,name=who[0]+who.slice(1).toLowerCase(),won=!!G.won;S.stats.games++;
   if(won){say(who,who==='MARCUS'?"...Rematch. Tomorrow. You're a J for that last move.":"ERIN IS NOT HAVING IT. Rematch.");if(who==='MARCUS')jCall('won the rematch');}
   else{say(who,who==='MARCUS'?"BRO. Too easy. I supervise the controller.":"Good game, babe. A slow game is still a good game.");addHeart(who,1)}}
  else{const right=win===m.side,names=koGet()._.CH;if(win<0){S.shek+=m.stake;say(null,'A draw. Your bet comes back.')}
   else if(right){S.shek+=m.stake*2;S.stats.betsWon=(S.stats.betsWon||0)+1;say(null,names[win].n+' wins. You called it. +₪'+m.stake*2);chatPost('MARCUS','how did u know bro');}
   else{say(null,names[win].n+' wins. Your ₪'+m.stake+' is gone.');chatPost('MARCUS','should have asked me. J');jCall('bet on the wrong fighter')}}}}
function koDraw(){koGet();if(koCv.width!==480||koCv.height!==H*2){koCv.width=480;koCv.height=H*2}koG.setTransform(2,0,0,2,0,0);koG.imageSmoothingEnabled=false;koInst.draw();
 r('#1c1410',0,0,W,H);r('#2a2018',36,0,248,H);g.drawImage(koCv,0,0,480,H*2,40,0,240,H);r('#101010',36,0,4,H);r('#101010',280,0,4,H);
 text('TV',8,6,1,'#806040',null);rtext(ko.mode==='bet'?'BET ₪'+ko.stake:ko.mode==='night'?'VS '+ko.who:ko.mode==='vs2'?'2P':'',W-4,6,1,'#f8e060',null);hook('koDraw');
}
function betMenu(){const K=koGet(),CH=K._.CH,a=RI(0,CH.length-1);let b=RI(0,CH.length-2);if(b>=a)b++;const opt=(side,st)=>({l:'₪'+st+' ON '+CH[side].n,off:S.shek<st?'NOT ENOUGH SHEKELS':0,f:()=>{S.shek-=st;koStart('bet',{a,b,side,stake:st})}});
 choose(CH[a].n+'  VS  '+CH[b].n,[opt(a,10),opt(a,25),opt(b,10),opt(b,25),{l:'NOT TONIGHT',f:()=>{}}]);}
function tvMenu(){const f=friendsHere(),O=[];
 if(f.length)O.push({l:'GAME NIGHT (THE CREW)',f:gameNight});
 const rival=f.find(id=>FIGHTER[id]);if(rival)O.push({l:'KNOCKOUT VS '+rival,f:()=>koStart('night',{who:rival})});
 O.push({l:'PLAY KNOCKOUT',f:()=>koStart('free')});O.push({l:'BET ON A CPU FIGHT',f:betMenu});
 if(f.length===1&&f[0]==='ERIN')O.push({l:'COUCH NIGHT WITH ERIN',f:couchNight});else if(!f.length)O.push({l:'BOOT UP A FEW ROUNDS (SOLO)',f:gameNight});
 choose('THE TV',O);}

/* ---------- 2. fixing up the house ---------- */
const DECOR={lavalamp:{n:'LAVA LAMP',p:15,c:'#f05888',sz:[.4,.4]},beanbag:{n:'BEANBAG',p:20,c:'#3878c0',sz:[.8,.8],use:'SIT'},aquarium:{n:'AQUARIUM',p:45,c:'#48a0f0',sz:[1.3,.55]},
 monstera:{n:'MONSTERA',p:12,c:'#3c9848',sz:[.6,.6]},arcade:{n:'ARCADE CABINET',p:80,c:'#6030b0',sz:[.8,.7],use:'PLAY KNOCKOUT'},recordp:{n:'RECORD PLAYER',p:30,c:'#c89050',sz:[.9,.5],use:'PICK A RECORD'},
 kposter:{n:'KNOCKOUT POSTER',p:10,c:'#f8e060',wall:1},lights:{n:'STRING LIGHTS',p:18,c:'#fff0a0',wall:1}};
for(const k in DECOR)ITEMS[k]={n:DECOR[k].n,c:DECOR[k].c,decor:1,desc:'Furniture. Use it at home to place it yourself.'};
SHOPS.push({id:'furn',n:'FURNITURE',x:18,c:['#a86838','#e8b878'],items:Object.keys(DECOR).map(k=>({n:DECOR[k].n,p:DECOR[k].p,give:[k,1]}))});
function decorMesh(k,x,z,a,y){c3Push();c3T(x,y||0,z);if(a)c3RY(a);switch(k){
 case 'lavalamp':c3Cyl(6,.12,.16,0,.15,'#383048','#585068');c3Cyl(6,.1,.06,.15,.65,'#f05888','#f8a0c8',.8,0,0,2,.75);c3Push();c3T(0,.35+Math.sin(time)*.05,0);c3Ball(.05,.06,.05,'#f8e060','#fff8a0',4,2,1);c3Pop();c3Cyl(6,.06,.04,.65,.72,'#383048');break;
 case 'beanbag':c3Ball(.42,.32,.42,'#2850a0','#78a8f0',7,3,0,0,.75);break;
 case 'aquarium':c3Box(-.65,0,-.27,.65,.6,.27,'#5a3820','#8a5a34');c3Box(-.62,.6,-.25,.62,1.2,.25,'#4890e0','#a8d8ff',.3,2,.45);for(let i=0;i<3;i++){const fx=Math.sin(time*.7+i*2)*.45;c3Box(fx-.06,.75+i*.13,-.03,fx+.06,.8+i*.13,.03,['#f8a030','#f85888','#f8e060'][i],0,.9)}c3Box(-.62,.62,-.23,.62,.66,.23,'#d8c080');break;
 case 'monstera':c3Cyl(7,.25,.3,0,.45,'#e8e0d0','#ffffff',0,1);c3T(0,.45,0);for(let i=0;i<5;i++){c3Push();c3RY(i*1.25);c3RZ(.6);c3Ball(.28,.06,.18,'#286838','#58a868',6,2,0,0,1);c3T(0,0,0);c3Pop()}c3Box(-.03,0,-.03,.03,.5,.03,'#2c6030');c3T(0,.5,0);c3Ball(.25,.22,.25,'#286838','#58a868',6,3);break;
 case 'arcade':c3Box(-.4,0,-.35,.4,1.7,.35,'#402080','#6030b0');c3Box(-.32,1.05,.3,.32,1.5,.37,'#101830','#3878d0',.8);c3Box(-.36,.85,.28,.36,.95,.5,'#282038','#383048');c3Box(-.2,.95,.38,-.15,1.02,.43,'#e23b5e','#e23b5e',.8);c3Box(.1,.95,.38,.16,1,.43,'#3aa858','#3aa858',.8);c3Box(-.42,1.6,.3,.42,1.75,.37,'#f8e060','#f8e060',.6);break;
 case 'recordp':c3Box(-.45,0,-.25,.45,.6,.25,'#5a3820','#8a5a34');c3Box(-.4,.6,-.22,.4,.7,.22,'#383048','#585068');c3Push();c3T(-.06,.7,0);c3RY(time*2);c3Cyl(10,.17,.17,0,.02,'#101010','#282028');c3Cyl(6,.05,.05,.02,.025,'#e23b5e');c3Pop();c3Box(.18,.7,-.12,.22,.76,.12,'#c8c0d0');break;
 case 'kposter':c3Box(-.5,1.3,0,.5,2.3,.05,'#f8e060','#fff0a0');c3Box(-.45,1.9,.04,.45,2.1,.07,'#c02848');c3Box(-.35,1.4,.04,.35,1.8,.07,'#3878d0');break;
 default:decorMesh2(k);break;
 case 'lights':for(let i=0;i<9;i++){const lx=-1.6+i*.4,ly=2.7-Math.sin(i/8*Math.PI)*.25;c3Push();c3T(lx,ly,.08);c3Ball(.05,.06,.05,['#f8e060','#f85888','#60d8a8','#60b8f8'][i%4],'#ffffff',4,2,1);c3Pop()}c3Box(-1.6,2.68,.05,1.6,2.7,.07,'#383048');break;
 }c3Pop();}
function decorInRoom(coll){for(const d of S.decor||[]){decorMesh(d.k,d.x,d.z);const D=DECOR[d.k];if(!D.wall)coll.push([d.x-D.sz[0]/2,d.z-D.sz[1]/2,d.x+D.sz[0]/2,d.z+D.sz[1]/2])}}
function decorObjs(h,out){if(!h.home)return;(S.decor||[]).forEach((d,i)=>{const D=DECOR[d.k];out.push({k:'decor',x:d.x,z:D.wall?.6:d.z,r:D.wall?1.2:1.1,label:D.use||D.n,h,di:i})})}
function startPlace(k){if(P.scene!=='in:home'){say(null,'Furniture goes in your house. Take it home first.');return}P.place={k};toast('PLACING: '+DECOR[k].n);}
function placeSpot(){const D=DECOR[P.place.k];if(D.wall)return{x:clamp(Math.round(P.x*4)/4,1,10),z:.06};const a=P.ang;return{x:Math.round((P.x+Math.sin(a)*1.1)*4)/4,z:Math.round((P.z+Math.cos(a)*1.1)*4)/4};}
function placeOk(){const D=DECOR[P.place.k],p=placeSpot();if(D.wall)return!(S.decor||[]).some(d=>DECOR[d.k].wall&&Math.abs(d.x-p.x)<1.4);const w=D.sz[0]/2,d2=D.sz[1]/2;
 if(p.x-w<.3||p.x+w>10.7||p.z-d2<.4||p.z+d2>6.6||(p.x>4.3&&p.x<6.7&&p.z+d2>5.6))return false;const RM=roomMesh(curHouse(),isNight());
 for(const b of RM.coll)if(p.x+w>b[0]&&p.x-w<b[2]&&p.z+d2>b[1]&&p.z-d2<b[3])return false;return Math.hypot(p.x-P.x,p.z-P.z)>.5;}
function placeTick(){if(!P.place)return false;if(P.scene!=='in:home'){P.place=null;return false}
 if(pressed('b')){P.place=null;SFX.back();toast('PUT IT BACK IN YOUR POCKET');return true}
 if(pressed('a')){if(!placeOk()){SFX.back();toast("IT DOESN'T FIT THERE");return true}const p=placeSpot();take(P.place.k);(S.decor||(S.decor=[])).push({k:P.place.k,x:p.x,z:p.z});S.decorV=(S.decorV||0)+1;SFX.ok();toast('PLACED '+DECOR[P.place.k].n);
  if(erinHome()&&Math.random()<.6)later(()=>say('ERIN',pick(["Oh, I like that there.","Hm. Okay. It's growing on me.","That's a Marcus couch, Will. ...Fine, it stays."])),300);P.place=null;return true}return false;}
function drawGhost(){if(!P.place)return;const p=placeSpot(),ok=placeOk();decorMesh(P.place.k,p.x,p.z);c3Disc(p.x,.04,p.z,.55,ok?[80,220,120]:[240,80,90],.5,2);}
function decorUse(o){const d=S.decor[o.di],D=DECOR[d.k],pickUp={l:'PICK IT UP',f:()=>{S.decor.splice(o.di,1);S.decorV=(S.decorV||0)+1;give(d.k);toast(D.n+' IS IN YOUR POCKET')}};
 const use={recordp:{l:'PICK A RECORD',f:recordMenu},arcade:{l:'PLAY KNOCKOUT',f:()=>koStart('free')},beanbag:{l:'SIT',f:()=>{P.sit={x:d.x,z:d.z};P.x=d.x;P.z=d.z}},
  aquarium:{l:'LOOK',f:()=>say(null,'Three fish. Louie has named them all. You do not know the names.')},lavalamp:{l:'LOOK',f:()=>say(null,chill>0?'You watch the blobs for a while. A long while.':'Blob goes up. Blob comes down.')},
  monstera:{l:'WATER IT',f:()=>{SFX.water();say(null,'The monstera drinks. It looks smug.')}},kposter:{l:'LOOK',f:()=>say(null,'NORTH COAST KNOCKOUT. Signed by nobody.')},lights:{l:'LOOK',f:()=>say(null,'String lights. Erin says they make it feel like a cafe.')}}[d.k];
 choose(D.n,[use,pickUp,{l:'LEAVE IT',f:()=>{}}]);}

/* ---------- 3. music in the house ---------- */
const TRACKS=[{n:'LANTERN LO-FI',ch:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],bpm:78,lead:'triangle'},
 {n:'COUCH NIGHT',ch:[[50,53,57,62],[47,50,55,59],[45,48,52,57],[43,47,50,55]],bpm:64,lead:'sine'},
 {n:'BAKE-OUT FUNK',ch:[[40,47,52,55],[43,50,55,58],[45,52,57,60],[38,45,50,53]],bpm:100,lead:'square'},
 {n:'VAN RADIO',ch:[[45,52,57,60],[48,55,60,64],[43,50,55,59],[41,48,53,57]],bpm:90,lead:'sawtooth'}];
function curTrack(){const cs=cut&&cut.shots[cut.i];if(cs&&cs.radio)return TRACKS.find(t=>t.n==='CAR RADIO')||TRACKS[3];if(musicOverride)return musicOverride;if(P&&state==='play'){if(P.scene==='in:marcus')return TRACKS[2];if(P.scene==='out'&&Math.hypot(P.x-VAN[0],P.z-VAN[1])<6&&!asleep('DEREK',hour()))return TRACKS[3]}return TRACKS[(S&&S.track)||0];}
function recordMenu(){choose('THE RECORD PLAYER',TRACKS.slice(0,(S.savTape||[]).length?5:3).filter((t,i)=>i!==3).map((t,i0)=>{const i=TRACKS.indexOf(t);return t}).map((t)=>{const i=TRACKS.indexOf(t);return({l:t.n,r:(S.track||0)===i?'ON':'',f:()=>{S.track=i;toast('NOW PLAYING: '+t.n);if(dogs[0].scene===P.scene)dogs[0].say={s:i===1?'zzz':'♪',t:2}}})}).concat([{l:'TURN THE MUSIC DOWN',f:()=>{opts.music=Math.max(0,opts.music-3);setVol();saveOpts()}}]));}

/* ---------- 4. Flow Pros jobs ---------- */
let job=null;
const JOBTYPES={LEAK:'STOP THE CURSOR ON THE LEAK',UNCLOG:'MASH '+'A'+' TO CLEAR THE PIPE',SEND:'STOP THE NEEDLE IN THE GREEN'};
function vanMenu(){const h=hour(),O=[];if(!asleep('DEREK',h))O.push({l:'HANG IN THE VAN',f:vanHang});
 if(h>=9&&h<16)O.push({l:'HELP ON A FLOW PROS JOB',off:S.talked.job?'ONE JOB A DAY. MARCUS HAS LIMITS.':0,f:startJob});
 if(!O.length){say(null,"Derek's asleep in the van. The windows are fogged from the inside.");return}if(O.length===1&&O[0].f===vanHang)return vanHang();choose('THE VAN',O);}
function startJob(){S.talked.job=1;const T=['LEAK','UNCLOG','SEND'].sort(()=>Math.random()-.5);job={i:0,T,t:0,ph:'intro',ok:0,pay:0,m:0,L:R(.15,.85),gz:R(.25,.75)};SFX.ok();}
function updateJob(dt){const j=job,ty=j.T[j.i];j.t+=dt;
 if(j.ph==='intro'){if(j.t>1.8||pressed('a')){j.ph='play';j.t=0;j.m=0;j.L=R(.15,.85);j.gz=R(.25,.75)}return}
 if(j.ph==='play'){let res=null;if(ty==='LEAK'){const c=(Math.sin(j.t*2.4)+1)/2;if(pressed('a'))res=Math.abs(c-j.L)<.075}
  else if(ty==='UNCLOG'){j.m=Math.max(0,j.m-dt*.32);if(pressed('a')){j.m+=.1;snd(R(150,220),.05,90,'square',.03)}if(j.m>=1)res=true}
  else{const c=(Math.sin(j.t*3.1)+1)/2;if(pressed('a'))res=Math.abs(c-j.gz)<.1}
  if(res===null&&j.t>5)res=false;if(res!==null){j.ph='res';j.t=0;j.last=res;if(res){j.ok++;j.pay+=12;SFX.ok()}else SFX.back()}return}
 if(j.ph==='res'&&(j.t>1.5||pressed('a'))){j.i++;j.t=0;if(j.i<3){j.ph='intro';return}
  const bonus=j.ok===3?10:0;S.shek+=j.pay+bonus;S.stats.jobs=(S.stats.jobs||0)+1;S.min+=90;if(j.ok>=2)addHeart('MARCUS',1);job=null;camPos=null;
  say('MARCUS',j.ok===3?"Perfect job, bro. See one, send one. Here's your cut. (+₪"+(j.pay+bonus)+")":j.ok?"Not bad. I supervised the whole thing. Here's your cut. (+₪"+j.pay+")":"Bro. The client is crying. You're a J. (+₪0)");
  if(!j.ok)jCall('botched the Flow Pros job');}}
function drawJob(){const j=job,ty=j.T[j.i];
 render3D({sc:'out',env:hour()<16?'day':'gold',cam:[-19.6,1.8,-1.4,-22,1,-5.2,48],stage:t=>{c3Person(-20.6,-4.2,-1,Object.assign({},C3MARC,{arm:.5+Math.sin(time*3)*.3}));c3Person(-22.4,-4.5,Math.PI+.3,Object.assign({},WILL_LOOK,{sit:1,y:0,arms:.8+(ty==='UNCLOG'&&j.ph==='play'?Math.sin(time*30)*.15:0)}));
  c3Push();c3T(-22.6,.3,-5.15);c3RZ(1.5708);c3Cyl(8,.12,.12,-1.4,1.4,'#b0b8c8','#e0e8f0');c3Pop();if(ty==='LEAK'&&j.ph!=='res')for(let i=0;i<3;i++){const q=((time*1.5+i/3)%1);c3Box(-22.6+(j.L-.5)*2.6-.03,.3-q*.3,-5.1,-22.6+(j.L-.5)*2.6+.03,.34-q*.3,-5.04,'#60b8f8','#a8d8ff',.6)}}});blit3D();
 r('rgba(6,5,12,.6)',0,0,W,18);text('FLOW PROS JOB  '+(j.i+1)+' / 3',8,3,2,'#f8e060');rtext('₪'+j.pay,W-8,5,1,'#fff8e0');
 const px=40,py=H-BOT-46,pw=W-80;r('rgba(6,5,12,.85)',px-6,py-6,pw+12,40);
 if(ty==='LEAK'){r('#585068',px,py+8,pw,10);r('#60b8f8',px+j.L*pw-5,py+6,10,14);const c=j.ph==='play'?(Math.sin(j.t*2.4)+1)/2:j.L;r('#f8e060',px+c*pw-1,py+2,3,22)}
 else if(ty==='UNCLOG'){r('#383048',px,py+8,pw,12);r('#58c048',px,py+8,pw*Math.min(1,j.m),12);text(j.ph==='play'?'MASH '+gl('a')+'!':'',px+pw/2-20,py+22,2,'#fff8e0',null)}
 else{r('#383048',px,py+8,pw,10);r('#3aa858',px+(j.gz-.1)*pw,py+8,pw*.2,10);const c=j.ph==='play'?(Math.sin(j.t*3.1)+1)/2:j.gz;r('#f8e060',px+c*pw-1,py+2,3,22)}
 const line=j.ph==='intro'?(ty==='LEAK'?'Find the leak, bro. Stop on it.':ty==='UNCLOG'?'Clog. Big one. Get in there.':'Pressure test. Send it, but not too much.')+'  ('+JOBTYPES[ty]+')':j.ph==='res'?(j.last?pick(['Clean.','That is what I am talking about.','I supervised that.']):pick(['Bro.','Crime scene.','We will tell the client it was like that.'])):JOBTYPES[ty];
 caption('MARCUS',line,9);}

/* ---------- 5. dogs: leashes and tricks ---------- */
const TRICKS=['SIT','SPIN','HIGH FIVE','PLAY DEAD','SEND ONE'];
function dogMenu(d){if(d.owner==='WILL'){const known=S.tricks||[],O=[{l:'PET',f:()=>petDog(d)}];known.forEach(k=>O.push({l:'TRICK: '+k,f:()=>doTrick(d,k)}));
  if(known.length<TRICKS.length)O.push({l:'TEACH A TRICK',r:'1 TREAT',off:!S.inv.treat?'NEED A DOG TREAT':0,f:()=>teach(d)});if(O.length===1)return false;choose('LOUIE',O);return true}
 if(d.scene!=='out')return false;
 if(d.leash){choose(d.name,[{l:'PET',f:()=>petDog(d)},{l:'BRING '+d.name+' HOME',f:()=>unleash(d)}]);return true}
 choose(d.name,[{l:'PET',f:()=>petDog(d)},{l:'TAKE '+d.name+' FOR A WALK',off:dogs.some(q=>q.leash)?'ONE DOG AT A TIME':0,f:()=>{d.leash=true;d.walkT=0;d.st='follow';toast(d.name+' IS ON THE LEASH. '+(d.spd?'HE IS NOT IN A HURRY.':'LET\'S GO.'))}}]);return true;}
function unleash(d){d.leash=false;d.x=R(12,23);d.z=R(-19,-11);toast(d.name+' IS BACK IN THE YARD');}
function teach(d){take('treat');const k=TRICKS[(S.tricks||(S.tricks=[])).length];S.tricks.push(k);toast('LOUIE LEARNED '+k+'. HE ACTS LIKE HE ALWAYS KNEW IT.');doTrick(d,k);}
function doTrick(d,k){d.trick={k,t:0};d.hold=2.4;SFX.heart();
 if(k==='SEND ONE'){d.say={s:'-_-',t:2.2};later(()=>toast('LOUIE DECLINES. HE IS JUDGING YOU.'),400)}else{d.say={s:k==='HIGH FIVE'?'HI5':k==='PLAY DEAD'?'x_x':'!',t:1.6};heartFx(d.x,.9,d.z);if(!S.talked['trick'+k]){S.talked['trick'+k]=1;bumpDog(d,1)}}}
function dogPose(d){const T=d.trick;if(!T)return{ang:d.ang,up:d.pet>0?.3:0,sit:d.st==='sit'};
 if(T.k==='SPIN')return{ang:d.ang+T.t*10,up:.2,sit:false};if(T.k==='HIGH FIVE')return{ang:d.ang,up:.7,sit:true};if(T.k==='PLAY DEAD')return{ang:d.ang,up:-.7,sit:true};return{ang:d.ang,up:.25,sit:true};}
function leashFollow(d,dt,mvTo){if(P.scene!=='out'){unleash(d);return}const side=P.ang-2.2,tx=P.x+Math.sin(side)*1.2,tz=P.z+Math.cos(side)*1.2,l=Math.hypot(tx-d.x,tz-d.z);
 if(l>.5){mvTo(tx,tz,Math.min(l*3,(P.run?5.6:3.6)));d.mv=1}else d.mv=0;if(l>7){d.x=P.x-1;d.z=P.z}
 if(P.mv){d.walkT+=dt;if(d.walkT>40&&!S.talked['walk'+d.id]){S.talked['walk'+d.id]=1;bumpDog(d,2);toast(d.name+' HAD A GREAT WALK')}}
 if(P.x>26&&!S.talked['park'+d.id]&&P.z<0){S.talked['park'+d.id]=1;d.say={s:'!!!',t:1.5};toast('THE MEADOW: '+d.name+' LOSES IT. DOG PARK ZOOMIES.');d.zoom=5}}
function drawLeash(){for(const d of dogs)if(d.leash&&d.scene===P.scene){const hx=P.x+Math.sin(P.ang-1.2)*.35,hz=P.z+Math.cos(P.ang-1.2)*.35;
 for(let i=0;i<8;i++){const k=i/8,x=lerp(hx,d.x,k),z=lerp(hz,d.z,k),y=lerp(.75,.6*d.s,k)-Math.sin(k*Math.PI)*.25;c3Box(x-.02,y-.02,z-.02,x+.02,y+.02,z+.02,'#c02838','#e04050')}}}

/* ---------- 6. Louie's routines ---------- */
function louieTick(dt){const L=dogs[0],h=hour();if(L.trick){L.trick.t+=dt;if(L.trick.t>2.3)L.trick=null}
 if(L.zoom>0)L.zoom-=dt;for(const d of dogs)if(d.zoom>0)d.zoom-=dt;
 if(h>=6.5&&h<11&&!S.talked.pate&&L.scene===P.scene&&!L.say&&Math.random()<dt*.06)L.say={s:'PATE?',t:2.2};
 if(h>=11&&!S.talked.pate&&!S.talked.pateMiss){S.talked.pateMiss=1;S.dogH.louie=Math.max(0,(S.dogH.louie||0)-1);toast('LOUIE MISSED BREAKFAST. HE WILL REMEMBER THIS.')}
 if(L.scene==='out'&&P.scene==='out'&&P.mv&&h>=12&&h<21){S.talked.walkT=(S.talked.walkT||0)+dt;if(S.talked.walkT>45&&!S.talked.walked){S.talked.walked=1;bumpDog(L,1);toast('LOUIE GOT HIS WALK. HE APPROVES OF THE ROUTE.')}}
 if(h>=15&&h<20&&!S.talked.walked&&P.scene==='in:home'&&!L.say&&Math.random()<dt*.05)L.say={s:'WALK?',t:2};
 if(false&&P.scene==='in:home'&&L.scene==='in:home'&&h>=13&&h<15&&!P.mv&&!L.trick&&(L.hold||0)<=0&&Math.hypot(P.x-8.4,P.z-3.8)>1.5){L.x=8.4;L.z=3.8;L.hold=4;L.st='sit';if(!L.say)L.say={s:'zzz',t:3}}}
function feedLouie(){const L=dogs[0];if(S.talked.pate){say(null,"Louie's bed. Louie's bowl. Both are judged daily.");return}if(hour()>=11){say(null,"Breakfast was hours ago. Louie has not forgotten.");return}
 S.talked.pate=1;bumpDog(L,1);{const db=HB.home.furn.find(f=>f[0]==='dogbed');L.x=db?db[1]+.05:1.25;L.z=db?db[2]-.7:5.4}L.hold=4;L.ang=0;L.say={s:'nom',t:2};SFX.heart();toast('LOUIE ATE HIS PATE. HE ALLOWS YOU TO LIVE HERE.');}

/* ---------- 7. sprouts that help ---------- */
function sproutHelp(b){const once=(k,s)=>{if(!S.talked['sp'+k]){S.talked['sp'+k]=1;toast(s)}};const plots=HB.home.yard.filter(y=>y[0]==='plot');
 if(b.type===2){plots.forEach(([k,x,z],i)=>{const p=S.plots[i];if(p.st>0&&!p.wet&&Math.hypot(b.x-x,b.z-z)<1.3){p.wet=true;SFX.water();once('dew','A DEW SPROUT WATERED A BED FOR YOU')}});const G=S.grow;if(G&&G.st>0&&G.st<4&&!G.wet&&Math.hypot(b.x-GROW[0],b.z-GROW[1])<1.6){G.wet=true;once('dew2','A DEW SPROUT WATERED THE GROW TENT')}}
 else if(b.type===4){plots.forEach(([k,x,z],i)=>{const p=S.plots[i];if(p.st>0&&p.st<3&&Math.hypot(b.x-x,b.z-z)<1.3){p.leaf=1;once('leaf','A LEAF SPROUT IS HELPING THE BEDS GROW')}})}
 else if(b.type===0){if(Math.hypot(b.x-C3TUB[0],b.z-C3TUB[1])<2.6){S.talked.emberTub=1;once('ember','AN EMBER SPROUT WARMED UP THE HOT TUB')}}
 else if(b.type===3){for(let i=0;i<4;i++){const bx=28+i*3.4,bz=-6.5-(i%2)*2.5;if(S.berries[i]&&Math.hypot(b.x-bx,b.z-bz)<1.6){S.berries[i]=0;give('berry',2);once('zip','A ZIP SPROUT PICKED BERRIES FOR YOU (+2)')}}}}

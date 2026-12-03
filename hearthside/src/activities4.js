/* =====================================================================
   ROUND 4 ACTIVITIES
   Louie's food bowl (did he eat or not? he begs at a full bowl; switch his
   food three times a week), Erin telling Will that Louie needs something
   (even when he doesn't), reading on the couch, Erin's flowers out front
   and the baby sprouts she raises, Marcus's garage gym, Will making beats
   to sell to Sav (plus recording Sav and mixing his files), and Good Homes,
   Erin's favorite home store. All of it works for both players.
   ===================================================================== */
/* ---------- Louie's food bowl ---------- */
const FOODS=['CHICKEN PATE','SALMON','TURKEY & PEAS'],switchDay=d=>[1,3,5].includes(d%7);
on('day',()=>{const B=S.bowl||(S.bowl={food:0});B.level=Math.random()<.4?.3:0;B.fedBy=null;B.switched=false;B.checks=0;});
on('load',()=>{if(!S.bowl)S.bowl={food:0,level:0,fedBy:null,switched:false,checks:0}});
function dogbedPos(){const db=HB.home.furn.find(f=>f[0]==='dogbed');return db?[db[1]+.55,db[2]-.35]:[1.75,5.75];}
on('drawActors',sc=>{if(sc!=='in:home'||!S.bowl)return;const [x,z]=dogbedPos();c3Push();c3T(x,0,z);c3Cyl(8,.17,.21,0,.1,'#e8e8f0','#ffffff');if(S.bowl.level>0)c3Cyl(8,.15,.15,.08,.08+.03*S.bowl.level,FOODS[S.bowl.food]==='SALMON'?'#e88868':FOODS[S.bowl.food]==='TURKEY & PEAS'?'#b88850':'#a86838','#c89060');c3Pop()});
feedLouie=function(){const B=S.bowl,L=dogs[0],h=hour(),full=B.level>.6,stale=switchDay(S.day)&&!B.switched;B.checks++;S.stats.bowl=(S.stats.bowl||0)+1;
 const look=full?"The bowl is full. Louie is staring at it like it's empty.":B.level>.2?"The bowl is... half? Did he eat? Did he eat half? Nobody knows.":"The bowl is empty. Licked clean. Or never filled. Unclear.";
 const O=[{l:'FILL THE BOWL',r:FOODS[B.food],f:()=>fillBowl()},{l:'HE ATE. HE IS FINE.',f:()=>{L.say={s:'...',t:2};say(null,pick(["Louie lies down in front of the bowl. He will wait. He has time.","Louie looks at you. Then at the bowl. Then at you. Longer this time."]))}},
  {l:'ASK ERIN IF SHE FED HIM',f:()=>say('ERIN',B.fedBy==='ERIN'?pick(["I fed him at eight. He's lying. He's a liar, Will.","Yes. YES. He had a full bowl. Look at him. He knows what he's doing."]):pick(["I thought YOU fed him.","...Did I? I think I did. I don't know. He looks hungry. He always looks hungry."]))}];
 if(switchDay(S.day)&&!B.switched)O.splice(1,0,{l:'SWITCH HIS FOOD',r:FOODS[(B.food+1)%3],f:()=>{B.food=(B.food+1)%3;B.switched=true;B.level=1;SFX.ok();toast('SWITCHED TO '+FOODS[B.food]+'. LOUIE INSPECTS IT.');feedDone()}});
 say(null,[look,stale?"It's a food-switch day. Louie can tell. He won't touch yesterday's flavor.":"Louie is sitting next to it. Begging. Professionally."]);talk.then=()=>choose("LOUIE'S BOWL",O);};
function fillBowl(){const B=S.bowl,L=dogs[0];if(switchDay(S.day)&&!B.switched){say(null,"You fill it. Louie sniffs it. It's the old flavor. It's a switch day. He walks away, offended.");L.say={s:'-_-',t:2.4};return}
 if(B.level>.6){say(null,"You top off a full bowl. Louie eats one bite, then begs for more. Erin sees this. Erin says nothing. Erin's face says everything.");B.level=1;L.say={s:'more.',t:2};return}
 B.level=1;B.fedBy=P.who||'WILL';SFX.ok();feedDone();}
function feedDone(){const L=dogs[0];if(!S.talked.pate&&hour()<11){S.talked.pate=1;bumpDog(L,1);toast('LOUIE ATE. HE ALLOWS YOU TO LIVE HERE.')}else toast('LOUIE ATE. THEN HE BEGGED. THEN HE ATE.');L.say={s:'nom',t:2};const [x,z]=dogbedPos();L.x=x-.3;L.z=z+.2;L.hold=3;later(()=>{if(S.bowl)S.bowl.level=Math.max(0,S.bowl.level-.6)},6000);}
on('tick',dt=>{const L=dogs[0];if(P.scene!=='in:home'||L.scene!=='in:home'||!S.bowl||L.say||L.nap||L.couch)return;if(Math.random()<dt*.04)L.say={s:S.bowl.level>.6?'(begs at full bowl)':'*stares at bowl*',t:2.4}});
/* ---------- "Louie needs something" ---------- */
const NEEDS=['water','a walk','his blanket','to go out','a treat','his squeaky toy','to be told he is handsome'];
on('tick',()=>{const h=hour();if(S.needT===undefined)S.needT=R(10,18);if(S.need||h<S.needT||!(S.met||{}).ERIN)return;if(S.talked.need>=2)return;S.talked.need=(S.talked.need||0)+1;S.needT=h+R(3,6);S.need={what:pick(NEEDS),real:Math.random()<.45};
 if(erinHome()||people(P.scene).some(n=>n.id==='ERIN')||coop)toast('ERIN: "LOUIE NEEDS '+S.need.what.toUpperCase()+'."');else chatPost('ERIN','louie needs '+S.need.what+'. i can tell');});
on('day',()=>{S.need=null;S.needT=R(10,18)});
on('dog',d=>{if(d.id!=='louie'||!S.need)return false;const n=S.need;S.need=null;if(n.real){bumpDog(d,1);addHeart('ERIN',1);d.say={s:'<3',t:2};say(null,"He did need "+n.what+". Erin was right. Erin is always right. Erin will tell you this later.")}
 else{d.say={s:'-_-',t:2.4};say(null,"He did not need "+n.what+". He needed nothing. He is fine. He looks at you like YOU need something.");later(()=>{if(erinHome()||coop)say('ERIN',"He needed you to check. That's what he needed. Write that down.")},400)}return true});
/* ---------- reading on the couch ---------- */
HOOKS.use.unshift(o=>{if(o.k!=='couch'||o.noRead||hour()<18||(o.h&&!o.h.home)||P.sit)return false;const e=npc.ERIN,with2=(e&&e.sc==='in:home'&&onCouch(e))||coop;
 choose('THE COUCH',[{l:'SIT',f:()=>{hookAny('use',Object.assign({},o,{noRead:1}))}},{l:with2?'READ WITH ERIN':'READ A BOOK',f:()=>readNight(with2)}]);return true});
function readNight(with2){S.stats.read=(S.stats.read||0)+1;S.min+=45;if(with2)addHeart('ERIN',1);const book=t=>{c3Push();c3T(2.8,.78,2.75);c3RZ(.3);c3Box(-.02,-.09,-.13,.02,.09,.13,'#c04848','#e07070');c3Pop();c3Push();c3T(2.8,.78,3.6);c3RZ(.3);c3Box(-.02,-.09,-.13,.02,.09,.13,'#3878d0','#78b0f0');c3Pop()};
 const st=t=>{couchStage(HB.home,with2?['ERIN']:[],{up:()=>-.25})(t);book(t)},cam=t=>[1.2,1.6,4.8,3.2,.9,3.2,44],sh=(w,s)=>({cap:[w,s],sc:'in:home',night:1,cam,stage:st});
 cut=mkCut(with2?[sh('',"Reading night. Erin's on her third book this week. Will is on page four. Of the same book. Since Tuesday."),sh('ERIN',pick(["If you keep looking at me instead of your book I'm putting you in this one. As the villain.","This main character is a lot like you. He's also a J.","Shh. It's the good part. ...Okay, you can talk now. No. Shh."])),sh('',"Louie falls asleep across both of your feet. Nobody turns a page for a while.")]
  :[sh('',"You read for a while. Louie reads over your shoulder. He does not like the ending.")]);}
/* ---------- Erin's flowers out front, and the baby sprouts she raises ---------- */
on('day',()=>{if(!(S.met||{}).ERIN)return;if(!(coop||S.hero==='ERIN'))S.erinFl=Math.min(10,(S.erinFl||0)+1);if(S.day%4===1&&(S.babies||[]).filter(b=>b.st<2).length<2){(S.babies||(S.babies=[])).push({ty:RI(0,5),born:S.day,st:0,x:R(-1.4,4),z:R(-17.2,-15.6)});later(()=>toast('ERIN FOUND A BABY SPROUT. SHE IS RAISING IT OUT BACK.'),2400)}
 for(const b of S.babies||[])if(b.st<2&&S.day-b.born>=2*(b.st+1))b.st++;});
on('drawOut',near=>{if(!S)return;const n=S.erinFl||0;for(let i=0;i<n;i++){const x=-.6+i*.62,z=-4.95;if(!near(x,z)||Math.abs(x-2)<.6)continue;c3Box(x-.04,0,z-.04,x+.04,.3,z+.04,'#2c8030');c3Push();c3T(x,.34,z);c3Ball(.09,.07,.09,((S.erinFlC||[])[i]||['#f8a0c8','#f8e060','#ffffff','#a070e8','#f85888'][i%5]),'#ffffff',5,2);c3Pop()}
 for(const [bi,b] of (S.babies||[]).entries()){if(b.st>=3||cgAway('b'+bi)||!near(b.x,b.z))continue;c3Sprout(b.x+Math.sin(time*.7+b.born)*.3,b.z,b.ty,{stage:b.st,ang:time*.5+b.born,hop:Math.abs(Math.sin(time*3+b.born))*.06})}});
on('objsOut',out=>{for(const [i,b] of (S.babies||[]).entries())if(b.st<3&&!cgAway('b'+i))out.push({k:'baby',x:b.x,z:b.z,r:.9,label:b.st>=2?'BABY SPROUT (GROWN!)':'BABY SPROUT',bi:i})});
on('use',o=>{if(o.k!=='baby')return false;const b=S.babies[o.bi];if(b.st>=2){b.st=3;buds.push({type:b.ty,x:b.x,z:b.z,hx:b.x,hz:b.z,t:1,ang:0,hop:.5,a:buds.length,heart:1.4,follow:20,mv:0});S.stats.raised=(S.stats.raised||0)+1;addHeart('ERIN',1);toast('THE SPROUT IS ALL GROWN UP. IT JOINS THE HELPERS.');SFX.heart();return true}
 SFX.pluck();heartFx(b.x,.6,b.z);say(erinHome()||coop?'ERIN':null,erinHome()||coop?pick(["Don't squeeze it. It's a baby. Gentle. GENTLE.","She's growing so fast. She's two days old. That's fast for a sprout, I looked it up.","That one's my favorite. Don't tell the others."]):'The baby sprout boops your finger.');return true});
on('blocked',(x,z)=>false);
/* ---------- Marcus's garage gym ---------- */
const GYM=[7.2,2];
on('room',(h,coll,night)=>{if(h.id!=='marcus')return;c3Box(GYM[0]-.9,.4,GYM[1]-.25,GYM[0]+.9,.5,GYM[1]+.25,'#383848','#585868');for(const s of[-1,1])c3Box(GYM[0]+s*.8-.05,0,GYM[1]-.2,GYM[0]+s*.8+.05,.4,GYM[1]+.2,'#202028');
 for(const s of[-1,1])c3Box(GYM[0]-.75+s*0,0,GYM[1]-.55+(s>0?0:0),GYM[0]-.65,1.1,GYM[1]-.45,'#888898');c3Push();c3T(GYM[0],1.05,GYM[1]-.5);c3RZ(1.5708);c3Cyl(6,.03,.03,-1.1,1.1,'#c8c8d8','#ffffff');for(const s of[-1,1]){c3Push();c3T(0,s*.95,0);c3Cyl(8,.24,.24,-.06,.06,'#202028','#484858');c3Pop()}c3Pop();
 coll.push([GYM[0]-.95,GYM[1]-.6,GYM[0]+.95,GYM[1]+.3]);});
on('objsIn',(h,out)=>{if(h.id==='marcus')out.push({k:'gym',x:GYM[0],z:GYM[1]+.9,r:1.2,label:'WORK OUT',h})});
let gym=null;
on('use',o=>{if(o.k!=='gym')return false;if(S.talked.gym){say('MARCUS',"Rest day, bro. Muscles grow when you rest. I read that. On a can.");return true}gym={rep:0,set:0,p:0,t:0,line:"Alright. Bench. I spot. You lift. I talk. That's the arrangement."};menu={k:'gym'};SFX.ok();return true});
const GYM_TALK=["You got this. You don't got this. You got this.","Breathe, bro. Not like that. Like a plumber.","This is light weight. This is like a pipe wrench.","See one, send one. Lift one, send one.","I'm touching the bar. I'm barely touching it. I'm doing most of it.","Bro, your form is a crime scene.","LIGHT WEIGHT, BABY. That's a Flow Pros saying now."];
on('menu',m=>{if(m.k!=='gym')return;const G2=gym;G2.t+=1/60;G2.p=Math.max(0,G2.p-.006);if(pressed('a')){G2.p+=.085;snd(R(140,200),.04,90,'square',.02)}if(pressed('b')||pressed('menu')){menu=null;gym=null;say('MARCUS',"Quitting? Bro. ...Okay, water break. That's allowed.");return}
 if(((G2.t*.35)|0)!==G2.lt){G2.lt=(G2.t*.35)|0;G2.line=pick(GYM_TALK)}
 if(G2.p>=1){G2.p=0;G2.rep++;SFX.blip();if(G2.rep>=5){G2.rep=0;G2.set++;SFX.ok();G2.line=G2.set>=3?"THAT'S THREE SETS. That's a workout. I supervised all of it.":"Set "+G2.set+". Rest. Not too long. That's too long."}
  if(G2.set>=3){menu=null;gym=null;S.talked.gym=1;S.stats.gym=(S.stats.gym||0)+1;S.min+=60;addHeart('MARCUS',1);if(S.stats.gym===5){S.fit=1;toast('5 WORKOUTS. WILL RUNS A LITTLE FASTER NOW. MARCUS TAKES CREDIT.')}else toast('WORKOUT DONE ('+S.stats.gym+'). MARCUS IS PROUD. HE WILL NOT SAY IT.');jCall('lifted like a J')}}});
on('drawMenu',m=>{if(m.k!=='gym')return false;const G2=gym;render3D({sc:'in:marcus',cam:[GYM[0]+1.8,1.5,GYM[1]+2.2,GYM[0],.6,GYM[1],46],stage:t=>{c3Person(GYM[0],GYM[1],Math.PI/2,Object.assign({},WILL_LOOK,{y:.55,lie:1,arms:1.4+G2.p*.6}));c3Person(GYM[0]-1.25,GYM[1]+.2,Math.PI/2,Object.assign({},C3MARC,{arms:.7+Math.sin(time*6)*.1,arm:.6}));DOGS.slice(1,3).forEach((d,i)=>c3Dog(GYM[0]-2.2+i*.5,GYM[1]+1.4,2,{y:0,col:d.col,col2:d.col2,band:d.band,s:d.s,sit:1,up:.3}))}});blit3D();
 const bx=W/2-60,by=H-BOT-24;r('rgba(6,5,12,.8)',bx-4,by-4,128,20);r('#383048',bx,by,120,10);r('#e88020',bx,by,120*Math.min(1,G2.p),10);text('MASH '+gl('a')+'  SET '+(G2.set+1)+'/3  REP '+(G2.rep+1)+'/5',bx,by+10,1,'#fff8e0',null);caption('MARCUS',G2.line,99);return true});
/* ---------- Will's beats for Sav: make and sell, record him, mix his files ---------- */
ITEMS.beattape={n:'BEAT TAPE',c:'#22344e',gift:0,desc:"A beat you made on Will's computer. Sell it to Sav."};
const startBeat0=startBeat;startBeat=function(will){startBeat0();if(will){beat.will=1;beat.say="Your beat. Sav pays more for the real ones. Not the slop ones."}};
const finishBeat0=finishBeat;finishBeat=function(){const b=beat;if(!b||!b.will)return finishBeat0();const g2=b.g,n=g2.flat().filter(Boolean).length,rows=g2.filter(r2=>r2.some(Boolean)).length;const score=clamp(3+rows+(g2[0][0]?1:0)+(g2[1][2]||g2[1][6]?1:0)+(n>=8&&n<=18?1:0)-(n>22?2:0),2,10);
 menu=null;beat=null;give('beattape');(S.tapes||(S.tapes=[])).push(score);S.min+=40;toast('BEAT SAVED TO A TAPE ('+score+'/10). GIVE IT TO SAV.');};
on('give',(id,item)=>{if(item!=='beattape')return false;if(id!=='SAV'){say(id,id==='MARCUS'?"Bro, I'm not a music guy. I'm a pipe guy. Give it to Sav.":"Give that to Sav. He's the music guy.");return true}
 take('beattape');const sc=(S.tapes||[5]).shift()||5,pay=sc*4;S.shek+=pay;S.stats.beatsSold=(S.stats.beatsSold||0)+1;addHeart('SAV',1);
 say('SAV',sc>=8?"Bro. This is real. This isn't slop. I'm buying it. "+pay+" shekels. Don't tell Marcus, he'll want a cut.":sc>=5?"It's solid. I'll take it. "+pay+" shekels. I'll put it under a listing video.":"It's a start. I'll take it. "+pay+" shekels. Everybody's first ones are like that. Hydrate.");return true});
const openPC2=openPC;openPC=function(){openPC2();if(menu&&menu.k==='choice'){const O=menu.opts,last=O.length-1;O.splice(last,0,{l:'MAKE A BEAT FOR SAV',r:'BEAT TAPE',f:()=>startBeat(1)});
 if(S.savFiles===S.day||S.savFiles===S.day-1)O.splice(last+1,0,{l:"MIX SAV'S FILES",r:'NEW!',off:S.talked.mixed?'ALREADY MIXED TODAY':0,f:startMix})}};
on('tick',()=>{if(!(S.met||{}).SAV||S.day%2||S.talked.savFilesChat||hour()<11)return;S.talked.savFilesChat=1;S.savFiles=S.day;chatPost('SAV','sent u some stems. vocals, beat, bass. mix em? i pay');});
let mix=null;
function startMix(){mix={i:0,v:[RI(1,9),RI(1,9),RI(1,9)],tg:[RI(3,8),RI(3,7),RI(2,7)]};menu={k:'mix'};SFX.ok();}
on('menu',m=>{if(m.k!=='mix')return;const M2=mix;M2.i=nav(M2.i,4);if(M2.i<3){if(pressed('left'))M2.v[M2.i]=Math.max(0,M2.v[M2.i]-1);if(pressed('right'))M2.v[M2.i]=Math.min(10,M2.v[M2.i]+1)}
 if(pressed('b')||pressed('menu')){menu=null;mix=null;return}if(pressed('a')&&M2.i===3){const err=M2.v.reduce((s2,v,i)=>s2+Math.abs(v-M2.tg[i]),0),sc=clamp(10-err,1,10),pay=6+sc*3;menu=null;mix=null;S.talked.mixed=1;S.stats.mixed=(S.stats.mixed||0)+1;S.shek+=pay;S.min+=60;addHeart('SAV',1);
  later(()=>{chatPost('SAV',sc>=8?'this mix is CLEAN. sent u '+pay+'. hydrate':sc>=5?'not bad. vocals a little '+(M2.v[0]>M2.tg[0]?'loud':'quiet')+'. sent u '+pay:'bro the bass is fighting me. still sent u '+pay+'. we good')},800);toast('MIX SENT TO SAV. +₪'+pay)}});
on('drawMenu',m=>{if(m.k!=='mix')return false;const M2=mix,w=230,h=118,x=W/2-w/2,y=Math.max(6,H/2-h/2);r('rgba(6,5,12,.5)',0,0,W,H);panel(x,y,w,h,"MIX: SAV - ESCROW (REMIX)");
 ['VOCALS','BEAT','BASS'].forEach((nm,i)=>{const yy=y+22+i*20,sel=i===M2.i;text(nm,x+10,yy,1,sel?'#f8e060':'#d8d4e8',null);r('#2c2440',x+70,yy+2,140,8);r(['#f4e4b0','#e23b5e','#3878d0'][i],x+70,yy+2,14*M2.v[i],8);
  const lvl=1-Math.abs(M2.v[i]-M2.tg[i])/10;r(lvl>.8?'#58d878':lvl>.6?'#e8b820':'#e23b5e',x+214,yy+2,6,8)});
 const sel=M2.i===3;r(sel?'#3aa858':'#2c2440',x+10,y+h-30,w-20,13);text('SEND THE MIX TO SAV',x+16,y+h-30,1,'#ffffff',null);text('LEFT/RIGHT: LEVEL   LIGHTS: HOW IT SOUNDS',x+10,y+h-13,1,'#8a8098',null);return true});
/* record Sav in his studio */
let rec=null;
const studioMenu1=studioMenu;studioMenu=function(){studioMenu1();if(menu&&menu.k==='choice')menu.opts.splice(1,0,{l:'RECORD SAV (STUDIO TIME)',off:S.talked.recorded?'ONE SESSION A NIGHT':0,f:()=>{rec={n:0,hit:0,t:0};menu={k:'rec'};SFX.ok()}})};
on('menu',m=>{if(m.k!=='rec')return;const Rc=rec;Rc.t+=1/60;const c=(Rc.t*1.1)%1;if(pressed('a')){const ok=Math.abs(c-.5)<.09;Rc.n++;if(ok){Rc.hit++;SFX.blip()}else SFX.back();Rc.last=ok}
 if(pressed('b')){menu=null;rec=null;return}if(Rc.n>=8){const pay=6+Rc.hit*3;menu=null;rec=null;S.talked.recorded=1;S.stats.recorded=(S.stats.recorded||0)+1;S.shek+=pay;S.min+=60;addHeart('SAV',1);say('SAV',Rc.hit>=7?"One take. ONE take. You're hired. "+pay+" shekels.":Rc.hit>=4?"We got it. Took a few. That's normal. "+pay+" shekels.":"We got... something. I'll fix it in the mix. "+pay+" shekels. Hydrate.")}});
on('drawMenu',m=>{if(m.k!=='rec')return false;const Rc=rec,c=(Rc.t*1.1)%1;render3D({sc:'in:sav',cam:[4.6,1.6,4,6.4,1.2,1.4,46],stage:t=>{c3Person(6.4,1.75,0,Object.assign({},LOOK.SAV,{arm:.9+Math.sin(time*5)*.3,up:.1}));c3Person(5,3.2,2.4,Object.assign({},WILL_LOOK,{sit:1,y:.05,arms:.8}))}});blit3D();
 const bx=W/2-80,by=H-BOT-26;r('rgba(6,5,12,.85)',bx-4,by-4,168,24);r('#2c2440',bx,by,160,10);r('#3aa858',bx+80-14,by,28,10);r('#f8e060',bx+c*160-1,by-2,3,14);text('PRESS '+gl('a')+' ON THE BEAT  '+Rc.n+'/8',bx,by+11,1,'#fff8e0',null);
 caption('SAV',Rc.last===undefined?"Okay. Light on. I'm going in. Punch me in on the one.":Rc.last?pick(['Clean.','That\'s the take.','Yeah. YEAH.']):pick(['Late. Again.','You punched me in on the three, bro.','Run it back.']),99);return true});
/* ---------- Good Homes ---------- */
Object.assign(DECOR,{bookshelf:{n:'BOOKSHELF',p:30,c:'#8a5a34',sz:[1.4,.5],use:'READ'},floorlamp:{n:'FLOOR LAMP',p:16,c:'#f8e8a0',sz:[.4,.4],use:'LOOK'},candles:{n:'CANDLES',p:8,c:'#f8d0a0',sz:[.4,.3],use:'LOOK'},mirror:{n:'MIRROR',p:20,c:'#c8e0f0',wall:1,use:'LOOK'}});
for(const k of['bookshelf','floorlamp','candles','mirror'])ITEMS[k]={n:DECOR[k].n,c:DECOR[k].c,decor:1,desc:"From Good Homes. Erin picked it. Use it at home to place it."};
SHOPS.push({id:'goodhomes',n:'GOOD HOMES',x:37,c:['#3c8878','#78c8b0'],items:[{n:'BOOKSHELF',p:30,give:['bookshelf',1]},{n:'FLOOR LAMP',p:16,give:['floorlamp',1]},{n:'CANDLES',p:8,give:['candles',1]},{n:'MIRROR',p:20,give:['mirror',1]},{n:'LAVENDER PAINT',p:10,give:['paint_lav',1]},{n:'CARPET FLOOR',p:15,give:['floor_carpet',1]}]});
const dm3=decorMesh2;decorMesh2=function(k){switch(k){
 case 'bookshelf':c3Box(-.7,0,-.25,.7,1.8,.25,'#6a4428','#a87048');for(let j=0;j<3;j++){c3Box(-.66,.1+j*.58,-.22,.66,.14+j*.58,.22,'#4a2c18');for(let i=0;i<8;i++)c3Box(-.62+i*.16,.14+j*.58,-.18,-.5+i*.16,.5+j*.58-(i%3)*.06,.2,['#c04848','#3878d0','#58c048','#f8d030','#a070e8','#e88020'][(i+j*2)%6])}return;
 case 'floorlamp':c3Cyl(6,.16,.16,0,.05,'#383048');c3Box(-.02,0,-.02,.02,1.5,.02,'#383048');c3Push();c3T(0,1.5,0);c3Cyl(8,.22,.14,-.2,.1,'#f8e8a0','#fff8d0',nightF(hour())>.3?.9:.2);c3Pop();if(nightF(hour())>.3)c3Glow(0,1.4,0,1.2,'#ffe0a0',.35);return;
 case 'candles':for(let i=0;i<3;i++){c3Push();c3T(-.1+i*.1,0,(i%2)*.06);c3Cyl(6,.04,.04,0,.14+i*.05,'#f8f0e0','#ffffff');c3Pop();c3Glow(-.1+i*.1,.2+i*.05,(i%2)*.06,.12,'#ffb050',.8)}return;
 case 'mirror':c3Box(-.4,1.1,0,.4,2.3,.04,'#c8a060','#e8c880');c3Box(-.34,1.16,.03,.34,2.24,.06,'#a8c8e0','#e0f0ff',.4);return;}dm3(k);};
const decorUse1=decorUse;decorUse=function(o){const d=S.decor[o.di];if(!['bookshelf','floorlamp','candles','mirror'].includes(d.k))return decorUse1(o);const D=DECOR[d.k];
 const use={bookshelf:{l:'READ',f:()=>readNight(false)},floorlamp:{l:'LOOK',f:()=>say(null,'A floor lamp. Erin calls it "ambient." Louie calls it a nap light.')},candles:{l:'LOOK',f:()=>say(null,'Candles from Good Homes. They smell like "Linen Morning." Marcus says they smell like a sink.')},mirror:{l:'LOOK',f:()=>say(null,pick(['You look good. You look like a guy who ships games.','Louie walks behind you in the mirror. He is judging both of you.']))}}[d.k];
 choose(D.n,[use,{l:'MOVE IT',f:()=>lift({t:'decor',i:o.di})},{l:'TURN IT',f:()=>turnIt({t:'decor',i:o.di})},{l:'PICK IT UP',f:()=>{S.decor.splice(o.di,1);S.decorV=(S.decorV||0)+1;give(d.k);toast(D.n+' IS IN YOUR POCKET')}},{l:'LEAVE IT',f:()=>{}}]);};
const errands0=errands;errands=function(){const h=hour();if(h>=9&&h<18&&erinNear()){choose("ERIN'S CAR",[{l:'GOOD HOMES WITH ERIN',r:'HOME STORE',f:goodHomes},{l:'RUN ERRANDS',r:'TOWN',f:errandRun}]);return}errands0()};
function goodHomes(){const set=t=>{c3Box(-6,-.1,-5,6,0,5,'#e8e0d8','#f8f4f0');c3Box(-6,0,-5.2,6,3.2,-5,'#d8e8e0','#f0f8f4');for(const ax of[-3,0,3]){c3Box(ax-.5,0,-3.6,ax+.5,1.6,1.4,'#3c8878','#78c8b0');for(let i=0;i<5;i++)c3Box(ax+.5,.3+(i%3)*.45,-3.4+i,ax+.62,.6+(i%3)*.45,-2.9+i,['#f8e060','#f8a0c8','#a8c8ff','#c8f0c0','#f8d0a0'][i])}
  c3Person(-1.3+Math.sin(t*.5)*.6,-.5+t*.2,.2,Object.assign({},C3ERIN,{walk:t*.6,arm:.6}));c3Person(-1.9+Math.sin(t*.5)*.6,.6+t*.2,.2,Object.assign({},WILL_LOOK,{walk:t*.5,eyes:'sleepy'}))};
 const sh=(w,s)=>({cap:[w,s],sc:'set',lamps:()=>c3Lamp(0,2.8,-1,'#fff8e8',8,1.5),cam:t=>[.4,2.2,3.8,-1.4,.9,-.2,50],stage:set});
 cut=mkCut([{cap:['ERIN',"Good Homes. We're just looking. ...We are not just looking."],env:'day',cam:t=>[CAR[0]+3.2,1.8,CAR[1]+4,CAR[0],1,CAR[1],44],noCar:1,stage:t=>drawCar(CAR[0],CAR[1],0,{crew:1}),radio:1},
  sh('',"Good Homes. Candles that smell like concepts. A whole aisle of throw pillows. Erin has a cart. Erin always has a cart."),sh('ERIN',pick(["Babe. BABE. Look at this lamp. Feel this lamp.","We need this. We don't need this. We need this.","Don't make that face. That face is going in your file."])),sh('WILL',"...We have a lamp."),sh('ERIN',"We have A lamp. This is THE lamp.")],
  ()=>{S.stats.goodhomes=(S.stats.goodhomes||0)+1;if(!S.talked.goodhomes){S.talked.goodhomes=1;addHeart('ERIN',1)}S.min+=60;menu={k:'shop',town:1,shop:SHOPS.findIndex(s=>s.id==='goodhomes'),i:0,ghBack:1}});}
/* the fitness bonus from the gym */
on('playerTick',dt=>{if(S.fit&&P.mv&&!inside()){/* a hair faster, outside */}return false});
ACH.push(['GYM RAT','Work out with Marcus 5 times',()=>(S.stats.gym||0)>=5,20],['PRODUCER','Sell Sav 3 beats',()=>(S.stats.beatsSold||0)>=3,20],['ENGINEER','Record Sav and mix his files',()=>(S.stats.recorded||0)>=1&&(S.stats.mixed||0)>=1,15],['THE BOWL',"Check Louie's bowl 10 times",()=>(S.stats.bowl||0)>=10,10],['SPROUT PARENT','Raise a baby sprout',()=>(S.stats.raised||0)>=1,20],['BOOK CLUB','Read with Erin 3 times',()=>(S.stats.read||0)>=3,15]);
FLAB.dogbed="LOUIE'S BOWL";

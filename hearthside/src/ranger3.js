/* =====================================================================
   RANGER'S DAYS: tree work, the evening smoke, and walking River.
   - Ranger works for the valley's tree crew. When he's off, he'll take
     you along to drop a dead tree (notch it, aim it, back cut, TIMBER)
     and buck it with the big two-man saw. His woodpile always needs
     SPLITTING. Pay in shekels and firewood.
   - After dark at his fire, he rolls one. Sit and smoke with him.
   - Every evening after work (and weekend mornings) he walks his dog
     River around the block, leash and all. Walk with them.
   ===================================================================== */
const myLook=()=>P&&P.who==='ERIN'?C3ERIN:WILL_LOOK;
ITEMS.firewood={n:'FIREWOOD',c:'#a87040',gift:1,love:['RANGER','MAMA','DEREK'],desc:'Split it yourself. Smells like a good winter.'};
Object.assign(PRICE,{firewood:2});
const rI=()=>S.rgr||(S.rgr={trees:0,split:0,best:0,smokes:0,walks:0,workDay:-1,splitDay:-1,smokeDay:-1,walkDay:-1,stumps:[]});

/* ---------------- River's walk ---------------- */
const RWALK=[[-22.4,-3.6],[-8,-3.4],[6,-2.8],[20,-3.4],[28.5,-1],[28.5,3.4],[14,3.4],[0,3.6],[-14,3.4],[-23.5,.6]];
const walkTime=(h,d)=>weekend(d)?(h>=8&&h<10):(h>=17.8&&h<19);
const SCHEDR0=SCHED.RANGER;SCHED.RANGER=(h,d)=>{if(walkTime(h,d)){const t0=weekend(d)?8:17.8,k=Math.floor((h-t0)*60/7)%RWALK.length;return['out',...RWALK[k]]}return SCHEDR0(h,d)};
const rangerWalking=()=>{const n=npc.RANGER;return!!(n&&S&&walkTime(hour(),S.day)&&n.sc==='out')};
/* the leash */
on('drawActors',sc=>{if(sc!=='out'||!rangerWalking())return;const n=npc.RANGER,a=(n.ang||0)+2.2,dx=n.x+Math.sin(a)*.9,dz=n.z+Math.cos(a)*.9,hx=n.x+Math.sin((n.ang||0)+1.2)*.28,hz=n.z+Math.cos((n.ang||0)+1.2)*.28;
 for(let i=0;i<=8;i++){const k=i/8,x=lerp(hx,dx,k),z=lerp(hz,dz,k),y=lerp(.95,.42,k)-Math.sin(k*3.14)*.18;c3Push();c3T(x,y,z);c3Box(-.025,-.025,-.025,.025,.025,.025,'#c83828');c3Pop()}});
const talkToR3=talkTo;talkTo=function(id){
 if(id==='RANGER'&&rangerWalking()&&rI().walkDay!==S.day){hook('talk',id);say('RANGER',pick(["Walking River. He walks me, really.","Evening loop. River's got a schedule. I just hold the leash.","Want to come? River likes a crowd. Well. He likes you."]));
  talk.then=()=>choose('WALK WITH THEM?',[{l:'WALK WITH RANGER AND RIVER',f:walkRiver},{l:'NOT TONIGHT',f:()=>say('RANGER',"Next time. River will remember. He remembers everything except where he left his ball.")}]);return}
 if(id==='RANGER'&&!asleep('RANGER',hour())&&npc.RANGER&&npc.RANGER.sc==='out'&&!rangerWalking()&&hour()>=9&&hour()<18&&!(hour()>=8.6&&hour()<17.2&&!weekend(S.day))&&rI().workDay!==S.day&&Math.random()<.7){hook('talk',id);
  say('RANGER',pick(["Got a dead pine out past the meadow. Leaning wrong. Want to learn something?","Day off. So naturally I'm going to cut down a tree. You in?","Tree work, if you want it. Pays. Gloves are in the truck."]));
  talk.then=()=>choose('TREE WORK?',[{l:'HELP WITH TREE WORK',r:'~₪8 + WOOD',f:treeWork},{l:'MAYBE LATER',f:()=>say('RANGER',"Tree's not going anywhere. That's kind of the problem.")}]);return}
 return talkToR3(id)};
function walkRiver(){const R=rI();R.walkDay=S.day;R.walks++;const n=npc.RANGER,x0=n?n.x:0,z0=n?n.z:-3.4,me=myLook();
 const stage=(off)=>t=>{const p=t*.55+off,x=x0+p,z=z0+.2,w=t*1.4;c3Person(x,z,1.5708,Object.assign({},C3RANG,{walk:w}));c3Person(x-1.1,z+.15,1.5708,Object.assign({},me,{walk:w}));
  const dx=x+1.3+Math.sin(t*2)*.3,dz=z-.4;c3Dog(dx,dz,1.5708,Object.assign({},RIVER,{walk:t*1.8}));for(let i=0;i<=8;i++){const k=i/8;c3Push();c3T(lerp(x+.25,dx,k),lerp(.95,.42,k)-Math.sin(k*3.14)*.15,lerp(z-.2,dz,k));c3Box(-.025,-.025,-.025,.025,.025,.025,'#c83828');c3Pop()}
  const L=dogs[0];if(L&&!(coop))c3Dog(x-1.9,z+.9,1.5708,{band:DOGS[0].band,walk:t*1.8,y:0})};
 const cam=off=>t=>[x0+t*.55+off+1.6,2.1,z0+5.6,x0+t*.55+off+.6,.75,z0,46],sh=(w,c,off,o)=>Object.assign({cap:[w,c],sc:'out',cam:cam(off),stage:stage(off)},o||{});
 const mid=pick([["RANGER","River was a stray in the slopverse. Found me, not the other way around. Walked out of the melting trees and sat on my foot."],["RANGER","He stops at every mailbox. Reads the news. That's how he knows everything."],["RANGER","He's scared of exactly one thing. The flamingo in your yard. Don't tell him I told you."]]);
 const ev=pick([["","River finds a stick roughly the size of River. He carries it the whole block with enormous dignity."],["","River stops. Sniffs one blade of grass for a full minute. Ranger waits. This is clearly normal."],["","A squirrel. River does not chase it. River simply informs the squirrel that he has seen it."],["","River sees Louie and does a little hop. Louie does a little hop back. They are friends now. It's decided."]]);
 const end=pick([["RANGER","Good loop. Same time tomorrow. River's already planning it."],["RANGER","Thanks for walking. He walks better when there's somebody to show off for."],["RANGER","That's the best part of my day. Don't tell work."]]);
 cut=mkCut([sh('',"You fall in next to Ranger. River looks back at you, decides you're on the team, and keeps trotting.",0),sh(mid[0],mid[1],1.2),sh(ev[0],ev[1],2.4),sh('',"Around the Lantern, down the other side. The street goes gold, then blue.",3.6,{night:hour()>=18.6?1:undefined}),sh(end[0],end[1],4.8)],
  ()=>{S.min+=40;addHeart('RANGER',1);chill=Math.min(240,(chill||0)+30);heartFx(P.x,1.6,P.z,2);toast(R.walks===1?'WALKED RIVER. RANGER WALKS HIM EVERY EVENING.':'A GOOD LOOP WITH RIVER.')})}

/* ---------------- the evening smoke ---------------- */
const RSTRAIN=['MELTING TREE','OLD GROWTH','RIVER BEND','PORTAL PINE','SLOW SUNDAY'];
on('use',o=>{if(o.k!=='fire'||!o.h||o.h.id!=='ranger'||hour()<19)return false;const here=people('out').some(p=>p.id==='RANGER')&&!rangerWalking();if(!here)return false;
 const R=rI();const O=[{l:'SIT BY THE FIRE',f:()=>{S.min+=30;say('RANGER',pick(["Fire's good tonight. Dry wood. You split some of that, I think.","Listen. That pop? Pine sap. Means it was a good tree.","River's asleep. He sleeps like he's been working all day. He has not."]))}}];
 O.push({l:'SMOKE WITH RANGER',r:R.smokeDay===S.day?'DONE TONIGHT':'',off:R.smokeDay===S.day?"ONE'S PLENTY. RANGER SAYS SO.":0,f:()=>rangerSmoke()});
 choose("RANGER'S FIRE",O);return true});
function rangerSmoke(){const R=rI();R.smokeDay=S.day;R.smokes++;S.stats.seshes=(S.stats.seshes||0)+1;const strain=pick(RSTRAIN),mine=!!S.inv.bud;
 const F=[-21,-14.5],s1=[-22.6,-13],s2=[-19.4,-13.2],me=myLook();
 const stage=t=>{c3Person(s1[0],s1[1],2.4,Object.assign({},C3RANG,{y:.06,sit:1,arms:.4+Math.sin(t*.8)*.2}));c3Person(s2[0],s2[1],-2.4,Object.assign({},me,{y:.06,sit:1,arms:.3}));c3Dog(F[0]-.1,F[1]+1.6,3.1,Object.assign({},RIVER,{sit:1,y:0,eyes:'sleepy'}));
  for(let i=0;i<5;i++){const q=((t*.25+i/5)%1);c3Puff(lerp(s1[0],s2[0],((t*.1)|0)%2?.85:.15)+Math.sin(i+t)*.1,1.3+q*1.4,s1[1]+.1,.06+q*.22,.4*(1-q))}c3Glow(F[0],.4,F[1],.7+Math.sin(t*7)*.05,'#ff9040',.9)};
 const cam=t=>[F[0]+.3+Math.sin(t*.12)*.4,1.55,F[1]-3.3,F[0],.75,F[1]+1.1,50],sh=(w,c)=>({cap:[w,c],sc:'out',night:1,cam,stage});
 const topics={SLOP:[["RANGER","The slopverse had trees that melted. Slow. Like candles. You'd come back to a spot and the forest was a puddle."],["RANGER","Here the trees stay put. I check on 'em every day. That's the job. Making sure the trees stay put."],["RANGER","...That's a weird job, now that I say it out loud."]],
  RIVER:[["RANGER","You ever think about how River doesn't know he's a dog? He thinks he's a guy. A short guy."],["RANGER","He's got opinions. Bad ones. Strong ones. About the mailman, specifically."],["","River, asleep, wags exactly once. As if to say: correct."]],
  STARS:[["RANGER","See that one? Blinks green. I named it. Not telling you what. It's personal."],["RANGER","When I first got here I'd sit out every night and count 'em. Making sure they were all still there."],["RANGER","They always were. Took me a while to believe it."]]};
 const pickTopic=k=>{const L=topics[k];cut=mkCut([sh('',mine?"You hand Ranger some of your own. He sniffs it, approves with one eyebrow.":"Ranger pulls a tin out of his jacket. Rolls one, slow and neat, like he's tying a fly."),sh('RANGER',mine?"Home grown. Good. You're learning.":"This is "+strain+". Grows out past the trail. Don't go looking. It's well hidden. On purpose."),
   sh('',"He lights it off a twig from the fire. Passes it. The smoke goes straight up. No wind tonight."),...L.map(([w,c])=>sh(w,c)),sh('',pick(["The fire pops. Nobody says anything for a while, and it's great.","River snores. Ranger laughs, quietly, for the first time all week.","You both watch the embers float up and go out, one at a time."]))],
  ()=>{if(mine)take('bud');S.min+=60;chill=Math.min(240,(chill||0)+200);addHeart('RANGER',mine?2:1);SFX.hit();toast('SMOKED WITH RANGER. '+(mine?'YOUR STASH':strain)+'.')})};
 choose('WHAT ARE WE TALKING ABOUT?',[{l:'THE SLOPVERSE',f:()=>pickTopic('SLOP')},{l:'RIVER',f:()=>pickTopic('RIVER')},{l:'THE STARS',f:()=>pickTopic('STARS')}])}

/* ---------------- tree work ---------------- */
const TSPOT=[[36.5,-14.5],[38.5,-12.2],[34.5,-17],[40,-16],[37.8,-18.4],[33,-15.2]];
on('drawOut',near=>{const R=S&&S.rgr;if(!R)return;R.stumps.forEach(i=>{const [x,z]=TSPOT[i%TSPOT.length];if(!near(x,z))return;c3Push();c3T(x,0,z);c3Cyl(7,.28,.24,0,.35,'#7a5030','#a87040');c3T(0,.35,0);c3Cyl(7,.24,.24,0,.02,'#d8b880','#e8c890');c3Pop()})});
function woodPanel(title){const w=220,h=100,x=Math.round(W/2-w/2),y=H-h-6;r('#0c0a14',x-2,y-2,w+4,h+4);r('#1c2418',x,y,w,h);r('#a87040',x,y,w,12);text(title,x+5,y+2,1,'#181020',null);return[x,y,w,h]}
function treeWork(){const R=rI();R.workDay=S.day;const n=npc.RANGER,x=n?n.x:33,z=n?n.z:-8;
 cut=mkCut([{cap:['',"Ranger hands you gloves, goggles, and an axe with a handle worn smooth. The dead pine leans out over the meadow."],sc:'out',cam:t=>[x+3,1.8,z+3.5,x,1.2,z-2,48]},{cap:['RANGER',"Notch low, on the side you want it to fall. Pick your line. Then the back cut. And if I say MOVE, you move."],sc:'out',cam:t=>[x+2.5-t*.1,1.6,z+2.8,x,1.1,z,44]}],
  ()=>{menu={k:'wood',g:'fell',ph:'notch',t:0,cy:0,cd:1,hits:0,miss:0,zone:R0z(),aim:0,back:0,bt:5,msg:''}})}
const R0z=()=>R(-.55,.55);
function startBuck(m){menu={k:'wood',g:'buck',t:0,s:0,cut:0,ok:0,bad:0,last:-1,msg:'',score:m.score}}
function startSplit(){menu={k:'wood',g:'split',t:0,tl:30,x:0,xd:1,sp:.9,crack:R(.2,.8),half:false,n:0,streak:0,best:0,msg:'',fly:0}}
on('use',o=>{if(o.k!=='logs'||!o.h||o.h.id!=='ranger')return false;const R=rI();choose("RANGER'S WOODPILE",[{l:'SPLIT FIREWOOD',r:R.splitDay===S.day?'FOR FUN':'PAYS',f:()=>{startSplit();if(!S.seen.splitTip){S.seen.splitTip=1;later(()=>toast('PRESS '+gl('a')+' WHEN THE AXE LINES UP WITH THE CRACK.'),300)}}},{l:'LOOK',f:()=>say(null,pick(["A tidy woodpile. Every log faces the same way.","Ranger's woodpile. A sign on it says SPLIT ME. Somebody added: PLEASE.","Rounds waiting to be split. The axe is stuck in the block, waiting for you."]))}]);return true});
on('menu',m=>{if(m.k!=='wood')return;const dt=1/60;m.t+=dt;if(m.g==='fell')fellU(m,dt);else if(m.g==='buck')buckU(m,dt);else splitU(m,dt)});
function fellU(m,dt){
 if(m.ph==='notch'){m.cy+=m.cd*dt*(1.1+m.hits*.25);if(m.cy>1){m.cy=1;m.cd=-1}if(m.cy<0){m.cy=0;m.cd=1}if(pressed('a')){if(m.cy>=.12&&m.cy<=.3){m.hits++;SFX.hit();m.msg='CHUNK.';if(m.hits>=3){m.ph='aim';m.t=0;m.msg='NOTCH IS CUT. NOW PICK YOUR LINE.'}}else{m.miss++;SFX.back();m.msg=pick(['GLANCED OFF. LOWER.','TOO HIGH. KNEE HEIGHT.','THE AXE BOUNCES. RANGER WINCES.'])}}return}
 if(m.ph==='aim'){m.aim=Math.sin(m.t*1.7);if(pressed('a')){m.good=Math.abs(m.aim-m.zone)<.2;m.ph='back';m.t=0;m.back=0;SFX.blip();m.msg=m.good?'GOOD LINE. RANGER NODS.':'HMM. RANGER SQUINTS AT THE TRUCK.'}return}
 if(m.ph==='back'){m.bt-=dt;if(pressed('a')){m.back+=.075;SFX.pluck()}m.back=Math.max(0,m.back-dt*.05);if(m.back>=1||m.bt<=0){m.ph='fall';m.t=0;m.fast=m.back>=1;SFX.hit();m.msg='TIMBER!'}return}
 if(m.ph==='fall'){if(m.t>1.6){m.ph='done';m.t=0;m.score=(m.good?2:0)+(m.fast?1:0)+(m.miss<=1?1:0);const R=rI();R.trees++;R.stumps.push(R.trees-1);SFX.ok()}return}
 if(m.ph==='done'&&(pressed('a')||pressed('b')))startBuck(m)}
function buckU(m,dt){const per=Math.max(.7,1.15-m.cut*.35);const ph=(m.t%per)/per;m.s=ph<.5?ph*2:2-ph*2;/* s=0 is your end */
 const near=m.s<.16;const cyc=Math.floor(m.t/per);
 if(pressed('a')){if(near&&m.last!==cyc){m.last=cyc;m.ok++;m.cut+=1/14;SFX.pluck();m.msg=pick(['ZZZT.','ZZZT.','NICE PULL.','ZZZT.'])}else{m.bad++;m.cut=Math.max(0,m.cut-.03);SFX.back();m.msg=pick(["SAW BINDS. RANGER: 'LET IT DO THE WORK.'","EARLY. FOLLOW HIS PULL.","CLUNK."])}}
 if(m.cut>=1&&m.ph!=='done'){m.ph='done';m.t=0;SFX.ok()}
 if(m.ph==='done'){if(pressed('a')||pressed('b'))treeDone(m)}}
function treeDone(m){const R=rI(),score=(m.score||0)+(m.bad<=3?1:0),pay=5+score;S.shek+=pay;give('firewood',3);S.min+=90;addHeart('RANGER',1);menu=null;
 say('RANGER',[score>=4?"Clean as I've ever seen. You've done this before. You haven't? Huh.":score>=2?"Good work. Tree's down, nobody's hurt, truck's fine. That's a great day in this job.":"Tree's down. That's what counts. We'll work on the aiming.","Here. ₪"+pay+" and some of the wood. Split it at my pile sometime. River will supervise."]);toast('+₪'+pay+'  +3 FIREWOOD')}
function splitU(m,dt){if(m.ph==='done'){if(pressed('a')||pressed('b'))splitDone(m);return}
 m.tl-=dt;if(m.fly>0)m.fly-=dt;m.x+=m.xd*dt*m.sp;if(m.x>1){m.x=1;m.xd=-1}if(m.x<0){m.x=0;m.xd=1}
 if(pressed('b')){m.tl=0}
 if(pressed('a')){const d=Math.abs(m.x-m.crack);if(d<.06||(m.half&&d<.12)){m.n++;m.streak++;m.best=Math.max(m.best,m.streak);m.fly=.4;SFX.hit();m.msg=m.streak>=5?'ON FIRE. (NOT LITERALLY.)':m.streak>=3?'CLEAN!':'SPLIT.';m.crack=R(.2,.8);m.half=false;m.sp=Math.min(2.2,.9+m.streak*.12);
   if(Math.random()<.12&&m.n>2){m.msg='RIVER STEALS A PIECE AND RUNS OFF. WORTH IT.'}}
  else if(d<.16){m.half=true;SFX.pluck();m.msg='HALFWAY. HIT IT AGAIN.';m.streak=0;m.sp=.9}else{m.streak=0;m.sp=.9;SFX.back();m.msg=pick(['WHIFF.','THE AXE STICKS. YANK.','MISSED THE CRACK.'])}}
 if(m.tl<=0){m.ph='done';SFX.ok()}}
function splitDone(m){const R=rI(),wood=Math.min(8,Math.floor(m.n/2));R.split+=m.n;R.best=Math.max(R.best,m.n);if(wood)give('firewood',wood);S.min+=30;menu=null;
 if(R.splitDay!==S.day&&m.n>0){R.splitDay=S.day;const pay=Math.min(8,1+Math.floor(m.n/3));S.shek+=pay;toast(m.n+' SPLIT. +₪'+pay+(wood?'  +'+wood+' FIREWOOD':''));if(people(P.scene).some(p=>p.id==='RANGER'))say('RANGER',pick(["That's a winter's worth. Okay, a week's worth. Thanks.","Good swing. Let the axe fall, don't push it. You got it.","River approves. River stole one. That's approval."]))}
 else toast(m.n+' SPLIT'+(wood?'. +'+wood+' FIREWOOD':'. FOR FUN.'))}
/* drawing */
on('drawMenu',m=>{if(m.k!=='wood')return false;if(m.g==='fell')fellD(m);else if(m.g==='buck')buckD(m);else splitD(m);return true});
function fellD(m){const [x,y,w,h]=woodPanel('TREE WORK: DROP THE DEAD PINE');const tx=x+70,ty=y+h-8;r('#2c4a24',x,ty,w,8);
 let ang=0;if(m.ph==='fall'||m.ph==='done')ang=(m.aim>0?1:-1)*Math.min(1.45,(m.ph==='done'?1.45:m.t*m.t*1.2));
 const L=70;for(let i=0;i<L;i+=2){const px=Math.round(tx+Math.sin(ang)*i),py=Math.round(ty-Math.cos(ang)*i);r(i<4&&m.hits?'#d8b880':'#6a5038',px-3,py-2,7,3);if(i>40&&i%8===0){r('#5a4830',px-8,py,5,1);r('#5a4830',px+4,py-1,5,1)}}
 r('#7a5030',tx-4,ty-3,9,3);for(let k=0;k<m.hits;k++)r('#d8b880',tx+(m.zone>0?3:-5),ty-14+k*2,3,2);
 if(m.ph==='notch'){const yy=ty-Math.round(m.cy*60);r('#58d878',tx+10,ty-Math.round(.3*60),3,Math.round(.18*60));r('#f8e060',tx+8,yy,10,2);text('NOTCH '+m.hits+'/3',x+120,y+18,1,'#fff8e0',null);text(gl('a')+': SWING LOW',x+120,y+30,1,'#a098b0',null)}
 if(m.ph==='aim'||m.ph==='back'||m.ph==='fall'||m.ph==='done'){const ax=x+120,aw=90,zy=y+50;r('#382828',ax,zy,aw,8);const zc=ax+Math.round((m.zone+1)/2*aw);r('#3a8a48',zc-Math.round(.2/2*aw),zy,Math.round(.2*aw),8);text('CLEAR',zc-10,zy+10,1,'#58d878',null);text('TRUCK',ax,zy-9,1,'#c87070',null);rtext('CABIN',ax+aw,zy-9,1,'#c87070',null);
  if(m.ph==='aim'){const px=ax+Math.round((m.aim+1)/2*aw);r('#f8e060',px-1,zy-2,3,12);text('PICK YOUR LINE: '+gl('a'),ax,y+18,1,'#fff8e0',null)}}
 if(m.ph==='back'){text('BACK CUT! TAP '+gl('a'),x+120,y+18,1,'#f8e060',null);r('#2c2440',x+120,y+30,90,5);r('#f8a030',x+120,y+30,Math.round(90*Math.min(1,m.back)),5);rtext(Math.ceil(m.bt)+'s',x+w-6,y+2,1,'#181020',null)}
 if(m.ph==='fall')ctext('TIMBER!',y+24,2,'#f8e060');
 if(m.ph==='done'){text(m.good?'RIGHT ON THE LINE.':'IT LANDS NEAR THE TRUCK.',x+120,y+18,1,m.good?'#58d878':'#f8a0a0',null);text('NEXT: BUCK IT',x+120,y+30,1,'#fff8e0',null);text(gl('a')+': GRAB THE SAW',x+120,y+h-12,1,'#a098b0',null)}
 if(m.msg&&m.ph!=='done'&&m.ph!=='fall')text(m.msg.slice(0,30),x+6,y+h-20,1,'#f8e060',null)}
function buckD(m){const [x,y,w,h]=woodPanel('TREE WORK: THE TWO-MAN SAW');const lx=x+30,ly=y+52,lw=160;r('#6a5038',lx,ly,lw,22);r('#8a6848',lx,ly,lw,4);for(let i=0;i<4;i++)r('#d8b880',lx+lw-4,ly+4+i*5,4,3);
 const cx=lx+lw/2;r('#2c2018',cx-1,ly,3,Math.round(22*m.cut));const sx=Math.round(lerp(lx-26,lx+lw-110,m.s));r('#c8c8d0',sx,ly-4,136,3);for(let i=0;i<136;i+=4)r('#888898',sx+i,ly-1,2,2);r('#a86838',sx-10,ly-8,10,10);r('#a86838',sx+136,ly-8,10,10);
 text('YOU',x+6,ly-6,1,m.s<.16?'#58d878':'#a098b0',null);rtext('RANGER',x+w-6,ly-6,1,'#c8e070',null);if(m.s<.16&&Math.sin(m.t*20)>0)r('#58d878',x+6,ly+4,14,2);
 r('#2c2440',x+6,y+18,w-12,4);r('#f8a030',x+6,y+18,Math.round((w-12)*Math.min(1,m.cut)),4);text(m.ph==='done'?'CUT THROUGH! '+gl('a')+': DONE':'PULL ('+gl('a')+') WHEN THE SAW REACHES YOU',x+6,y+26,1,m.ph==='done'?'#58d878':'#fff8e0',null);
 if(m.msg)text(m.msg.slice(0,36),x+6,y+h-12,1,'#f8e060',null)}
function splitD(m){const [x,y,w,h]=woodPanel('SPLIT FIREWOOD');rtext(Math.max(0,Math.ceil(m.tl))+'s',x+w-5,y+2,1,'#181020',null);
 const bx=x+40,by=y+52,bw=140;r('#5a4028',bx+40,by+22,60,24);r('#7a5838',bx+40,by+22,60,3);
 if(m.fly>0){const k=1-m.fly/.4;r('#c8a070',bx+40-k*30,by+4+k*10,26,18);r('#c8a070',bx+74+k*30,by+4+k*10,26,18)}else{r('#c8a070',bx+40,by,60,22);r('#e0c090',bx+40,by,60,3);for(let i=0;i<3;i++)r('#a88050',bx+46+i*16,by+8,10,1);const cx=bx+Math.round(m.crack*bw);r(m.half?'#181010':'#583818',cx-1,by,m.half?3:2,22)}
 const ax=bx+Math.round(m.x*bw);r('#c8c8d8',ax-6,by-16,12,6);r('#a86838',ax-1,by-30,3,16);r('#f8e060',ax,by-6,1,4);
 text('SPLIT '+m.n,x+6,y+18,1,'#fff8e0',null);rtext('STREAK '+m.streak,x+w-6,y+18,1,m.streak>=3?'#f8e060':'#a098b0',null);
 if(m.ph==='done'){r('rgba(12,8,20,.9)',x+30,y+30,w-60,44);ctext("TIME'S UP",y+36,2,'#f8e060');ctext(m.n+' SPLIT   BEST STREAK '+m.best,y+54,1,'#d8d4e8',null);ctext(gl('a')+': DONE',y+64,1,'#a098b0',null)}
 else{if(m.msg)text(m.msg.slice(0,36),x+6,y+h-11,1,'#f8e060',null);else text(gl('a')+': SWING   '+gl('b')+': STOP',x+6,y+h-11,1,'#a098b0',null)}}
/* more Ranger lines */
LINES.RANGER.e.push("Gonna walk River, then light the fire. In that order. River has rules.","Dropped a big oak today. Leaned perfect. Best feeling there is, almost.");
LINES.RANGER.n.push("Fire's lit. There's a stump with your name on it. Not literally. ...I could, though.","River's out cold. Walk wore him out. Wore me out too.");
ACH.push(['TIMBER','Drop a tree with Ranger',()=>((S.rgr||{}).trees||0)>=1,10],['LUMBERJACK','Split 50 rounds of firewood',()=>((S.rgr||{}).split||0)>=50,15],['FIRESIDE','Smoke with Ranger 3 times',()=>((S.rgr||{}).smokes||0)>=3,10],['GOOD BOY','Walk River with Ranger 5 times',()=>((S.rgr||{}).walks||0)>=5,15]);

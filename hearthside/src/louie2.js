/* =====================================================================
   LOUIE 2.0: tricks he only does when he feels like it (sit, paw, spin,
   play dead), a new nap spot every day (the couch, a sunbeam, Will's
   chair, Erin's garden), and his judgments: your outfit, your food, your
   visitors, and how many dabs you've had. Louie is peculiar.
   ===================================================================== */
TRICKS.splice(0,TRICKS.length,'SIT','PAW','SPIN','PLAY DEAD','SEND ONE');
on('load',()=>{if(S.tricks)S.tricks=S.tricks.map(k=>k==='HIGH FIVE'?'PAW':k)});
/* his mood: how he's been treated today */
function louieMood(){const h=S.dogH.louie||0;let m=.62+h*.03;if(S.talked.pate)m+=.1;else if(hour()>=11)m-=.15;if(S.talked.walked)m+=.08;if(S.inv.treat)m+=.12;if(chill>120)m-=.08;return clamp(m,.35,.94);}
const doTrick0=doTrick;doTrick=function(d,k){if(d.id!=='louie')return doTrick0(d,k);
 if(k!=='SEND ONE'&&Math.random()>louieMood()){d.trick=null;d.hold=1.6;d.say={s:pick(['-_-','no.','...','*yawn*']),t:2};SFX.back();
  toast(pick(['LOUIE DOES NOT FEEL LIKE IT.','LOUIE HEARD YOU. LOUIE IS CHOOSING NOT TO.','LOUIE LOOKS AT THE TREAT POCKET. THEN AT YOU.','NOT TODAY. MAYBE AFTER PATE.']));S.stats.refused=(S.stats.refused||0)+1;return}
 if(k==='PAW'){d.trick={k:'PAW',t:0};d.hold=2.4;SFX.heart();d.say={s:'paw',t:1.6};heartFx(d.x,.9,d.z);if(!S.talked.trickPAW){S.talked.trickPAW=1;bumpDog(d,1)}return}doTrick0(d,k);};
const dogPose0=dogPose;dogPose=function(d){if(d.trick&&d.trick.k==='PAW')return{ang:d.ang,up:.55+Math.max(0,Math.sin(d.trick.t*6))*.12,sit:true};if(d.nap)return{ang:d.ang,up:-.6,sit:true};return dogPose0(d)};

/* ---------- nap spots: a new one every day ---------- */
const NAPS={couch:{n:'THE COUCH',sc:'in:home',x:3.2,z:4.3,y:.48,ang:-1.5708},sunbeam:{n:'A SUNBEAM',sc:'in:home',x:5,z:1.6,y:0,ang:.6},
 chair:{n:"WILL'S CHAIR",sc:'in:home',x:6.4,z:1.3,y:.47,ang:Math.PI},garden:{n:"ERIN'S GARDEN",sc:'out',x:2.5,z:-14.5,ang:2.4}};
const napSpot=()=>NAPS[S.louieNap||'couch'];
on('day',()=>{const ks=Object.keys(NAPS).filter(k=>k!==S.louieNap);S.louieNap=pick(ks)});
on('load',()=>{if(!S.louieNap)S.louieNap=pick(Object.keys(NAPS))});
const napTime=()=>{const h=hour();return h>=13&&h<15.5};
on('tick',dt=>{const L=dogs[0],sp=napSpot();if(!napTime()||L.scene!==sp.sc||P.scene!==sp.sc||(P.mv&&Math.hypot(P.x-sp.x,P.z-sp.z)>3)||L.trick){if(L.nap){L.nap=0;L.ny=undefined}return}
 if(!L.nap&&!P.mv){L.nap=1;L.x=sp.x;L.z=sp.z;L.ang=sp.ang;L.ny=sp.y;if(!S.talked.napSeen){S.talked.napSeen=1;later(()=>toast("TODAY'S NAP SPOT: "+sp.n),300)}}
 if(L.nap){L.x=sp.x;L.z=sp.z;L.ang=sp.ang;L.hold=.5;L.st='sit';if(!L.say&&Math.random()<dt*.3)L.say={s:'zzz',t:2}}});
/* the sunbeam itself, on sunny afternoons */
on('room',(h,coll,night)=>{if(h.home&&!night){c3Disc(5.1,.02,1.7,.9,[255,236,160],.32,2,.6);c3Disc(5.1,.025,1.7,.6,[255,244,200],.25,2,.4)}});

/* ---------- Louie judges ---------- */
const louieThere=()=>{const L=dogs[0];return L&&L.scene===P.scene&&Math.hypot(L.x-P.x,L.z-P.z)<9};
function judge(what,lines,score){if(!louieThere())return;const L=dogs[0];const n=score===undefined?RI(1,10):score;L.say={s:n<=3?'-_-':n>=8?'!':'...',t:2.2};
 later(()=>toast('LOUIE RATES '+what+': '+n+'/10. '+pick(lines)),500);(S.judged||(S.judged=[])).unshift(what+' '+n+'/10');S.judged=S.judged.slice(0,8);}
const buy1=buy;buy=function(it){buy1(it);if(it.cap||it.coat)judge('THE NEW FIT',['HE HAS NOTES.','HE HAS SEEN WORSE. ON MARCUS.','HE WALKS AWAY. HE COMES BACK. HE WALKS AWAY.','HE ALLOWS IT.']);
 if(it.collar)judge('HIS NEW COLLAR',['HE ACTS LIKE HE PICKED IT.','HE WEARS IT LIKE A CROWN.'],RI(7,10));};
on('eat',it=>{judge(it==='snack'||it==='nachos'||it==='soda'?'YOUR SNACK':'YOUR FOOD',['YOU DID NOT SHARE.','HE WATCHED EVERY BITE.','HE WOULD HAVE ORDERED DIFFERENTLY.','ONE CRUMB. HE FOUND IT.'],RI(1,6))});
on('tick',()=>{if(P.scene!=='in:home'||!louieThere())return;for(const n of people('in:home')){if(n.player||n.id==='ERIN'||S.talked['lj_'+n.id])continue;S.talked['lj_'+n.id]=1;
 const L={MARCUS:['HE GIVES MARCUS THE SIDE-EYE.','HE SITS ON MARCUS\'S FOOT. ON PURPOSE.'],SAV:['SAV IS THE ONLY ONE HE TRUSTS.','HE LETS SAV PET HIM. ONCE.'],MAMA:['HE KNOWS MAMA HAS SNACKS.','HE IS POLITE. IT IS AN ACT.'],RUBY:['HE HIDES. RUBY IS HIS NATURAL PREDATOR.','HE GOES UNDER THE BED.']}[n.id];
 if(L)judge('TODAY\'S VISITOR, '+n.id,L,n.id==='SAV'?RI(8,10):n.id==='RUBY'?RI(1,2):RI(3,7));break}});
let chillWas=0;on('tick',()=>{if(chill>chillWas+60&&!S.talked.louieDab){S.talked.louieDab=1;later(()=>judge('THAT DAB',['HE KNOWS. HE ALWAYS KNOWS.','HE LOOKS AT THE RIG. THEN AT YOU. THEN AT ERIN.','HE LIES DOWN WITH A SIGH. A LONG SIGH.'],RI(2,6)),1500)}chillWas=chill;});
ACH.push(['A GOOD BOY, TECHNICALLY','Teach Louie all his tricks',()=>(S.tricks||[]).length>=TRICKS.length,20],['LOUIE SAID NO','Get turned down by Louie 5 times',()=>(S.stats.refused||0)>=5,10]);

/* =====================================================================
   OUTDOOR CAT — WILL AND ERIN (the house, deeper)
   GIFTS  In the house, bring Will or Erin a present from the stash, once
        a day each. The cat picks what they like best of what you have to
        spare. Will loves shiny things and anything you could build with;
        Erin loves soft things and curios. A dead mouse is a gift too.
        They will tell you what they think of it.
   HEARTS  Five each. What they do for you as you grow close:
        ERIN 2  dinner fills you up more (WELL FED: +25 health, not +15)
        ERIN 4  when you eat, she slips you something from her garden
        WILL 2  sitting with Will is worth a little XP, once a day
        WILL 4  ...and he tosses you a toy from the drawer, once a day
        BOTH 5  a family portrait on the wall, and the HOMEBODY collar
   The house is lighter, too: warm afternoon light through the window.
   ===================================================================== */
'use strict';
const FAMP={will:{n:'WILL',c:'#78e0c8',like:{shiny:3,build:3,curio:2,toy:1,soft:1,food:1}},erin:{n:'ERIN',c:'#c0a8f0',like:{soft:3,curio:3,toy:2,food:1,shiny:1,build:1}}};
const GROSS={mouse:1,rat:1,bones:1,skull:1};
const FAM=()=>SV.fam||(SV.fam={will:0,erin:0,dw:-1,de:-1,dsit:-1,deat:-1});
const hearts=who=>Math.min(5,Math.floor((FAM()[who]||0)/3));
const FAMSAY={will:{3:["Is that... for me? You shouldn't have. Okay you should have. It's great.","Oh, this is a good one. This goes on the desk.","You know me so well. Bottle caps are a love language."],
  1:["Thanks, buddy. I'll... put it somewhere.","A gift! It's, uh. It's very you."],gross:["...Thank you. I am going to go wash my hands for a week.","You brought me a WHAT. Erin! ERIN. Come look. No, don't."]},
 erin:{3:["Oh, you sweetheart. This is going on the windowsill.","Look at this! You have such good taste.","For me? I'm keeping it forever."],
  1:["Thank you, love. That's very thoughtful.","Huh! Okay. Thank you, I think."],gross:["Oh. Oh no. Oh, you're so proud of it. ...Thank you.","That is a whole mouse. That's... a whole mouse. Good job?"]}};
function giftPick(who){const K=denKeep(),L=FAMP[who].like;let b=null,bs=-1;
 for(const id in SV.stash){if(!(SV.stash[id]>(K[id]||0))||!fListed(id))continue;const s=GROSS[id]?.5:(L[fCat(id)]||1)*100-ITEMS[id].v*.5;if(s>bs){bs=s;b=id}}return b}
function giftGive(who){const F=FAM(),k=who==='will'?'dw':'de';if(F[k]===SV.stats.trips){say(FAMP[who].n+' ALREADY HAS TODAY\'S PRESENT. TOMORROW.',2.6,FAMP[who].c);return}
 const it=giftPick(who);if(!it){say('NOTHING TO SPARE IN THE STASH. BRING SOMETHING HOME FOR '+FAMP[who].n+'.',3,'#ff8a7a');return}
 const was=hearts(who),g=!!GROSS[it],pts=g?1:(FAMP[who].like[fCat(it)]>=3?3:1);SV.stash[it]--;F[k]=SV.stats.trips;F[who]=(F[who]||0)+pts;
 const L=FAMSAY[who][g?'gross':pts>=3?3:1];say(FAMP[who].n+' (THE '+ITEMS[it].n+'): '+L[(Math.random()*L.length)|0],4.5,FAMP[who].c);
 if(pts>=3){snd(660,.08,990,'triangle');setTimeout(()=>snd(880,.1,0,'triangle'),120)}else snd(440,.06,0,'triangle',.03);
 const now=hearts(who);if(now>was)setTimeout(()=>say(FAMP[who].n+': '+now+' HEART'+(now>1?'S':'')+'. '+famPerk(who,now),4,'#f878a8'),2600);
 if(hearts('will')>=5&&hearts('erin')>=5&&!COLLARS.some(c=>c[0]==='HOMEBODY'))COLLARS.push(['HOMEBODY','#e88aa0']);svSave()}
function famPerk(who,h){return({will:{2:'SITTING WITH WILL IS WORTH A LITTLE XP NOW.',4:'WILL TOSSES YOU A TOY WHEN YOU SIT WITH HIM.',5:'WILL THINKS THE WORLD OF YOU.'},erin:{2:'DINNER FILLS YOU UP MORE NOW (+25 HEALTH).',4:'ERIN SLIPS YOU SOMETHING FROM HER GARDEN WITH DINNER.',5:'ERIN THINKS THE WORLD OF YOU.'}}[who][h])||''}
function famCollars(){if(SV.fam&&hearts('will')>=5&&hearts('erin')>=5&&!COLLARS.some(c=>c[0]==='HOMEBODY'))COLLARS.push(['HOMEBODY','#e88aa0'])}
(()=>{const sl=svLoad;svLoad=function(){const r=sl.apply(this,arguments);famCollars();return r}})();
(()=>{const ht=houseTargets;houseTargets=function(){const T=ht(),F=FAM(),d=SV.stats.trips;
 T.push({k:'giftW',x:40,y:120,n:F.dw===d?'WILL HAS TODAY\'S PRESENT':(giftPick('will')?'GIVE WILL A PRESENT ('+ITEMS[giftPick('will')].n+')':'GIVE WILL A PRESENT (NOTHING TO SPARE)'),r:14});
 T.push({k:'giftE',x:212,y:122,n:F.de===d?'ERIN HAS TODAY\'S PRESENT':(giftPick('erin')?'GIVE ERIN A PRESENT ('+ITEMS[giftPick('erin')].n+')':'GIVE ERIN A PRESENT (NOTHING TO SPARE)'),r:14});return T}})();
(()=>{const hu=houseUpdate;houseUpdate=function(dt){const was=state,H=houseDay(),fedB=H.fed;hu(dt);if(state!==was||!IN.pa||!PROMPT)return;const k=PROMPT.k,F=FAM(),d=SV.stats.trips;
 if(k==='giftW')giftGive('will');if(k==='giftE')giftGive('erin');
 if(k==='couch'&&F.dsit!==d&&hearts('will')>=2){F.dsit=d;const up=addXP(15);let t='WILL SCRATCHES YOUR EARS. +15 XP';if(hearts('will')>=4){const L=Object.keys(ITEMS).filter(id=>fListed(id)&&fCat(id)==='toy'&&ITEMS[id].r<=1),it=L[(Math.random()*L.length)|0];SV.stash[it]=(SV.stash[it]||0)+1;t+=' · HE TOSSES YOU A '+ITEMS[it].n}
  setTimeout(()=>{if(state==='house')say(t+(up?' · LEVEL '+SV.lvl+'!':''),3.5,'#78e0c8')},2200);svSave()}
 if(k==='bowl'&&!fedB&&H.fed){if(hearts('erin')>=2)SV.buff.fed=2;if(hearts('erin')>=4&&F.deat!==d){F.deat=d;const it=['carrot','berries','apple'][(Math.random()*3)|0];SV.stash[it]=(SV.stash[it]||0)+1;setTimeout(()=>{if(state==='house')say('ERIN: "AND A LITTLE SOMETHING FROM THE GARDEN." (A '+ITEMS[it].n+')',3.5,'#c0a8f0')},2000)}
  if(hearts('erin')>=2)say('CRUNCH. ERIN MADE IT EXTRA GOOD. WELL FED: +25 HEALTH NEXT TRIP.',3,'#a8f080');svSave()}}})();
/* WELL FED from Erin's extra-good dinner is +25 */
(()=>{const hb=houseBuffs;houseBuffs=function(){const B=SV.buff,extra=B&&B.fed===2;const r=hb.apply(this,arguments);if(extra)C.hp+=10;return r}})();
/* the hearts, on the house screen */
function heart(x,y,c,on){const k=on?c:'#3a3040';r(k,x,y+1,2,2);r(k,x+3,y+1,2,2);r(k,x,y+2,5,2);r(k,x+1,y+4,3,1);r(k,x+2,y+5,1,1);r(k,x+1,y,1,1);r(k,x+3,y,1,1)}
(()=>{const hh=hudHouse;hudHouse=function(){hh.apply(this,arguments);let y=VH-26;for(const who of['will','erin']){const h=hearts(who),x=VW-96;text(FAMP[who].n,x,y,1,FAMP[who].c,'#120a18');for(let i=0;i<5;i++)heart(x+34+i*9,y+1,'#f878a8',i<h);y+=11}}})();
/* the portrait, and a lighter room */
(()=>{const sh=sceneHouse;sceneHouse=function(dt){const sl=setLight,sf=setFog;setLight=function(){return sl([.4,.85,.45],[1.08,1,.86],[.74,.68,.62])};setFog=function(){return sf('#6a5442',600,1200)};
 const fe=frameEnd;frameEnd=function(){if(SV.fam&&hearts('will')>=5&&hearts('erin')>=5&&MESH.portrait)prop(MESH.portrait,104,0,1.2,0);frameEnd=fe;return fe.apply(this,arguments)};
 try{return sh(dt)}finally{setLight=sl;setFog=sf;frameEnd=fe}}})();
(()=>{const bh=buildHomeUp;buildHomeUp=function(){const r=bh.apply(this,arguments);const b=new MB();b.box(0,22,0,22,16,1,'#8a6a40','#a8885a');b.box(0,22,.6,18,12,.4,'#e8d8b8');
 b.sph(-5,21,.9,2.2,2.6,.3,6,4,'#c87a5a');b.sph(5,21,.9,2.2,2.6,.3,6,4,'#7a5a4a');b.sph(0,18,.9,1.8,1.6,.3,6,4,'#e8963a');b.sph(-7,17,.9,2,1.4,.3,6,4,'#d8a050');MESH.portrait=b.done();return r}})();
/* Will remembers Grandpa Joe, on the couch */
WILLCOUCH.push('Grandpa Joe used to sit right here with his cat on his lap. Captain. Big grey thing. Bit like you.','If you ever find anything of Grandpa\'s out there, bring it home, okay?');

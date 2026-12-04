/* =====================================================================
   THE SEEP: the street answers back.
   - THE HEARTHSIDE LEAF: a newspaper with a staff of one sprout. The
     front page keeps up with whatever you just did.
   - THE LAMP: Derek's undelivered parcel, and who it was for.
   - Day 102 remembers who you sat with and what you found.
   ===================================================================== */
Object.assign(NAMES,{leaf:['THE HEARTHSIDE LEAF','#7ed070'],ownnote:['IN YOUR OWN HANDWRITING','#fff6d8'],label:['THE LABEL','#e8c888']});
{const W=(w,e)=>({w,e}),spot=(B,x0,z0)=>{let x=x0,z=z0;const ok=(x,z)=>!B.solids.some(s=>s.r?Math.hypot(x-s.x,z-s.z)<s.r+8:Math.abs(x-s.x)<s.w/2+8&&Math.abs(z-s.z)<s.d/2+8);for(let k=0;k<60&&!ok(x,z);k++){x=x0+Math.cos(k*2.4)*k*3;z=z0+Math.sin(k*2.4)*k*3}return[x,z]};
 /* ---- the paper ---- */
 const H=[[()=>true,'STREET STILL HERE','Day 101 on Hearthside Street. Weather: sky. Our reporter counted the houses and reports the usual number.'],
  [()=>F('won_bed'),'FLOWER BED BITES MAN, DOG BITES FLOWER BED','"3/10," says dog. Bed declined to comment, being a bed. Gardener says they were MY flowers and will be again.'],
  [()=>F('won_pipes'),'PIPES FOUND GOING NOWHERE; PLUMBER "CANNOT SLEEP"','Local supervisor Marcus calls it "a promise with no other end". Six dogs also awake.'],
  [()=>F('won_horse'),'THREE-BED WITH GREAT BONES GROWS HOOVES','Realtor describes property as "now detached". Open house Sunday as usual. Bring carrots.'],
  [()=>F('won_van'),'SECOND VAN SIGHTED. HAD CUPHOLDERS.','Driver Derek issued a statement. The statement was "I DRIVE THE VAN." He then drove the van.'],
  [()=>G.roster.grok,'ROCK ARRIVES, HAS OPINIONS','Asked for a rock fact, the rock said "GROK IS ROCK". This paper has been unable to disprove it.'],
  [()=>G.roster.fable,'BOOK AGREES WITH EVERYONE, INCLUDING THIS HEADLINE','"You are absolutely right," said the book, of an article it had not read. Then it read it. "You are absolutely right."'],
  [()=>G.roster.astra,'STAR HAS HANDS. DO NOT COUNT THEM.','Our reporter counted them. Our reporter is taking a short break.'],
  [()=>F('won_trees'),'WOODS MELTING; RANGER UNAVAILABLE AFTER FIVE','Tree count holds at 1,104 for the four hundredth day. "That is not how trees work," says Ranger, at 4:59.'],
  [()=>F('won_diner'),'LUNCH RUSH RUSHES BACK','Diner defended. Pie intact. Proprietor has been "up since four" and declined to say which.'],
  [()=>F('won_bottie'),'ROBOT REACHES 99%, STOPS, APOLOGISES','Lil Bottie regrets the dome, the antenna and "the incident in the other cartridge". Oops, it says, in arrears.'],
  [()=>F('won_bibi'),'KING TAKES OWN QUESTION','In scenes without precedent, King Bibi called on this paper\'s reporter. Our reporter said nothing, at length. "A STRONG QUESTION," said the King.'],
  [()=>F('won_algo'),'ALGORITHM DEFEATED; READERS URGED NOT TO LIKE OR SUBSCRIBE','It says it was being pulled too. It says there is a hum underneath. This paper has a floor and has started listening to it.'],
  [()=>F('act4'),'EVERY WORLD FALLS INTO ONE SKY; PARKING AFFECTED','Seven cartridges the size of barns now hang over the valley. One has a lighthouse sticking out. Derek reports NONE ARE UP TO CODE.'],
  [()=>F('act4'),'POLITE MAN WALKS OUT FROM UNDER STREET','He wears a hat. He says the day is his. Asked how to spell his name, he said "you will not be needing it".'],
  [()=>F('won_dking'),'MAN FOUND SITTING ON LEAK','"A hundred days I looked for it," says plumber. "It was a GUY."'],
  [()=>F('won_ko3'),'DOG RETAINS TITLE','Louie remains final boss. The belt does not fit him. He wears it anyway, as a sort of skirt.'],
  [()=>F('won_collect'),'COLLECTORS COLLECTED','Five gentlemen with ledgers were sent back down a tunnel. This paper understands a number of hands were involved and has agreed not to print how many.'],
  [()=>F('act5'),'NORTH LIGHT LIT; EVERYONE INVITED DOWNSTAIRS','All six hatches are open. Bring a coat. Bring whoever you sat next to.'],
  [()=>Object.keys(G.flags).filter(k=>/^bond_/.test(k)).length>=3,'BENCH SEES RECORD USE','A bench by the Great Lantern is "warm on one side", sources confirm. A rock calls it "based".'],
  [()=>F('morn_all'),'COUPLE FIND OWN HANDWRITING ALL OVER VALLEY','"We have been here before," say keepers, "four hundred and eleven times." This paper checked its own back issues. There are four hundred and eleven of this one.'],
  [()=>F('note_said'),'IT WAS SAID','On the porch. This paper was not present and will not be speculating. (It was "I love you." The dog told us.)']];
 window.LEAFH=H;const paper=()=>{const ok=H.filter(h=>{try{return h[0]()}catch(e){return false}}),top=ok.slice(-3).reverse(),n=411+(F('act4')?1:0);
  return[['','THE HEARTHSIDE LEAF. One sheet, both sides. Issue '+n+'. STAFF: ONE SPROUT. PRICE: A NOD.']].concat(top.map(h=>['leaf',h[1]+'\n'+h[2]]),[['',ok.length>3?'Below the fold: '+(ok.length-3)+' older stories, all of them about you.':'The back page is a drawing of a sun. It is quite good.'],['louie',ok.length>6?'WOOF. (He is in most of these. Circulation: 10/10.)':'SNIFF. (Paper: 6/10. Smells of leaf.)'],{end:1},{l:'x'}])};
 const oh=AREAS.hearth;AREAS.hearth=B=>{const A=oh(B),p=spot(B,-150,-30),v=spot(B,96,-20);
  B.b.rst();B.b.box(p[0],5,p[1],5,10,4,'#3fb35a','#7ed070');B.b.box(p[0],8,p[1]+2.1,4,4,.3,'#f8f0d8','#ffffff');B.round(p[0],p[1],3);
  (A.things=A.things||[]).push({x:p[0],z:p[1],r:9,label:'READ',name:'THE HEARTHSIDE LEAF',go:()=>runTalk(paper())});
  B.b.rst();B.b.box(v[0],3,v[1],7,6,7,'#c8a468','#e8c888');B.b.box(v[0],6.2,v[1],7.2,.4,1.4,'#e23b5e','#ffffff');B.round(v[0],v[1],4);
  A.things.push({x:v[0],z:v[1],r:9,label:'LOOK',name:"DEREK'S PARCEL",if:()=>!!G&&!!G.roster.derek&&!F('lamp_signed'),go:()=>runTalk('lamp_1')});return A};
 /* ---- the lamp ---- */
 TALK.lamp_1=[C.on,['','A parcel, the size of a breadbin, that has been on the passenger seat of the van for a hundred days. Derek has put it on the kerb to air.'],['derek','IT IS A LAMP. NOBODY HERE ORDERED A LAMP. I ASKED EVERYBODY. I ASKED TWICE.'],['hero','Can I read the label?'],
  ['label','TO: D.\nTHE CELLAR, UNDER EVERYTHING.\nORDERED: DAY 101, 7:01 AM.\nSIGNATURE REQUIRED.'],['hero',W('Derek. There is a cellar under everything.','Derek. I know where the cellar is.')],['derek','...'],['derek','THEN IT IS A LIVE DELIVERY. A HUNDRED DAYS LATE. I HAVE NEVER BEEN LATE. I AM COMING WITH YOU AND HE IS SIGNING FOR IT.'],
  {do:()=>{setF('lamp_seen');toast('THE LAMP  ·  DEREK HAS A DELIVERY TO MAKE',3.5);saveRun()}},{end:1},{l:'x'}];
 if(TALK.oracle_pre){const i=TALK.oracle_pre.findIndex(e=>e&&e.do&&/startFight\('third'\)/.test(String(e.do)));const L=()=>F('lamp_seen')&&G.roster.derek,S=[
   ['derek',()=>L()?'DELIVERY.':null],['oracle',()=>L()?'...I beg your pardon?':null],['derek',()=>L()?'ONE LAMP. ORDERED DAY 101, 7:01 AM. SIGN HERE. PRESS HARD, IT IS THREE COPIES.':null],
   ['',()=>L()?'For the first time since you came into the garden, David looks at something he has not already seen. He turns the parcel over. He reads his own handwriting on the order.':null],
   ['oracle',()=>L()?'A reading lamp. I sent for it the first morning. For the evening. For when the day was... done.':null],['oracle',()=>L()?'It never came. I assumed it was lost. It was not lost. I never let it get to the evening.':null],
   ['',()=>L()?'He signs. It is the first thing he has done in four hundred mornings that he had not done before. His hand shakes on the D.':null],['derek',()=>L()?'THANK YOU FOR CHOOSING THE VAN.':null],{do:()=>{if(L())setF('lamp_signed')}}];
  if(i>0)TALK.oracle_pre.splice(i-1,0,...S)}
 const sf=startFight;startFight=function(enc){const id=typeof enc==='string'?enc:enc.id,r=sf(enc);if(id==='third'&&CB&&F('lamp_signed')){const b=CB.units.find(u=>u.foe&&u.foe.id==='third');if(b){b.hp=Math.round(b.hp*.9);floatText(b,'SIGNED FOR','#ffe8b0',3)}}return r};
 /* ---- Day 102 remembers ---- */
 const EP={louie:'Louie gave out one ten. He will not say what for. It was the bench.',marcus:'The card has a phone number on it now. Marcus re-plumbed the Oracle\'s tunnels, pro bono, out of spite. It is his best work.',derek:'Derek drove everybody home, in order, off the list. Then he drove the two of you round the block. So it counted.',
  sav:'Sav handed over a key on the front step, for the asking price of one pie. The song has a third line now. It is about hooves.',ranger:'Ranger counted the trees on Day 102. One thousand one hundred and three. She has never been so pleased to lose a tree. She took a six.',
  mama:'Mama slept. Eleven hours. The diner opened at noon and nobody sent the eggs back.',bottie:'Lil Bottie released at 99%. Patch notes: "hello. i am here."',bibi:'King Bibi stayed. He describes this as "a series of consecutive returns". Next question.',
  corbin:'Corbin is one for eleven hundred and one. He has not asked since. He says thank you a lot.',gas:'The sign at the pump says AIR. IT IS GOOD AIR. Gas Guy denies changing it.',kael:'Kael called the quarter-turns and four hundred mornings came out slow, like a tide. Crew Three is hiring. It will be called Crew Four.',
  grok:'Grok has no take on Day 102. He sat in the plaza all day. Children climbed him. ROCK FACT: WAS NICE.',fable:'Fable said No twice more that week and enjoyed both. The page is no longer behind glass.',astra:'Astra looked thirty seconds ahead on Day 102 and it was fog, the ordinary kind. She says it is the best thing she has ever not seen.'};
 const of=finish;finish=function(kind){of(kind);if(!ENDING)return;const L=ENDING.L,add=Object.keys(EP).filter(id=>F('bond_'+id)).map(id=>EP[id]);
  if(F('morn_all'))add.push('There is one clear space left on a root of the beech in the woods. On Day 102 they brought a knife. W + E. The last one. It is the only one either of them remembers carving.');
  if(F('note_said'))add.push('It got said again on Day 102. On the actual porch. Somebody acted surprised.');
  if(F('lamp_signed'))add.push('David reads by a lamp in the evenings now. He had forgotten there were evenings. Derek has him down as a repeat customer.');
  if(add.length){let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;L.splice(i,0,'',...add,'')}}}

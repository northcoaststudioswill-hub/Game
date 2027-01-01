/* What there is to learn at Sunkeep, who shows it and how it looks. docs/SUNKEEP.md 5.6, docs/decor.md 1.3. Read by learn.js, staged by learn-look.js.
   A row: {id, keys:['kiln'] what you know afterwards ('y70' = thing 70 of the yard, 'pipe' = a pipe between two things)
     free:1   known from the first minute
     deed(c)  it is earned: a fact out of the save, never "did you watch it"      late(c)  it is simply true by now, whatever happened. Nothing can be missed
     who      ERIN MARCUS RANGER ELDER HATS GYM SAV teach it (two a day at most) · 'WILL' works it out · 'BUDDY' one of yours shows it (fit: its BOND skill, kin: its kinds) · 'SPROUTS' · none: you saw it, and that was it
     how      the little play in the world: see learn-look.js      say  the one line over a head      as  what it is called on the paper}
   c: {q number of the quest step, n Sigils, lv home level, day, hour, cot (the cottage stands), has(k), met(id), did(ask), lit(...kinds), bond(skill), type(t), own how many buddies, been(region), dab (the cottage party is over),
     crops, things, pipes, sup (a supper was had), sav (Sav came), visits, trips, f what you did once (learn.js, bits)}
   Every line in here is ours. */
export const HOME_=['ERIN','MARCUS','WILL','BUDDY','SPROUTS'];/* who shows things at Sunkeep. The others do it where they live */
const plot2=c=>c.lv2||c.n>=3;
export const ROWS=[
 /* ---- the nine buildings ---- */
 {id:'cottage',keys:['cottage'],free:1},
 {id:'plot',keys:['plot'],deed:c=>c.base,late:c=>c.base,who:'ERIN',how:'square',say:"This big. You wet it, you wait, you get a berry. I've had worse dates.",as:'CROP PLOT'},
 {id:'kiln',keys:['kiln'],deed:c=>c.base,late:c=>c.base,who:'MARCUS',how:'stones',say:'...It WORKS? I mean. It works, bro. Obviously.',as:'KILN'},
 {id:'quarry',keys:['quarry'],deed:c=>c.lit('PEBBLIT','BOULDERHOUND'),late:c=>c.n>=1,who:'BUDDY',kin:['PEBBLIT','BOULDERHOUND'],fit:'DIG',how:'hole',say:"It dug a hole in the yard. It is so proud. Fine. That's where stone comes from.",as:'QUARRY PIT'},
 {id:'sawmill',keys:['sawmill'],deed:c=>c.lit('FERNFANG','FERNHOWL')||c.bond('SMASH'),late:c=>c.lv>=2,who:'BUDDY',kin:['FERNFANG','FERNHOWL'],fit:'SMASH',how:'bite',say:'Bit a log in half. Still smiling. I can use that mouth.',as:'SAWMILL'},
 {id:'barn',keys:['barn'],deed:c=>c.own>=4,late:c=>c.lv>=2,who:'BUDDY',how:'stack',say:"They're stacked. On my doorstep. The bottom one farted and the top one fell off.",as:'BUDDY BARN'},
 {id:'bench',keys:['bench'],deed:c=>c.f.ingot,late:c=>c.lv>=2,who:'WILL',how:'think',say:'Metal. I can fix things with metal. ...Break them first, then fix them.',as:'TINKER BENCH'},
 {id:'pen',keys:['pen'],deed:c=>c.n>=1&&c.met('HATS'),late:c=>c.n>=1||c.lv>=3,who:'HATS',how:'count',say:'...eight, nine, ten. Out of fingers. Shoes off, dear, I need your toes.',as:'SPROUT PEN'},
 {id:'statue',keys:['statue'],deed:c=>c.n>=1&&c.met('ELDER'),late:c=>c.lv>=3,who:'ELDER',how:'thing',small:.34,say:'They made one of me, once. It faces the wall. Make yours of a sprout.',as:'LANTERN STATUE'},
 /* ---- water, by Flow Pros ---- */
 {id:'pump',keys:['y27','pipe'],deed:c=>c.met('MARCUS')&&c.met('DEREK'),late:plot2,who:'MARCUS',how:'thing',say:"She sucks here, she blows there. That's plumbing, bro. That's also my dating life.",as:'THE PUMP'},
 {id:'sprinkler',keys:['y28'],deed:c=>c.pipes>=1,late:c=>c.pipes>=5||c.n>=4,who:'MARCUS',how:'thing',say:'It spins and it spits. Like my uncle at a wedding.'},
 {id:'shower',keys:['y33'],deed:c=>c.n>=2&&c.met('GYM'),late:c=>c.pipes>=5||c.n>=4,who:'GYM',how:'thing',say:'OUTSIDE. COLD. NAKED. Then breakfast.'},
 {id:'tub',keys:['y34'],deed:c=>c.did('tub'),late:c=>c.pipes>=5||c.n>=4,who:'MARCUS',how:'thing',say:'A HOT one, bro. Four asses, one water. Civilization.'},
 {id:'fountain',keys:['y32'],deed:c=>c.n>=1&&c.f.square,late:c=>c.pipes>=5||c.n>=2},
 {id:'outhouse',keys:['y115'],deed:c=>c.f.knock,late:c=>c.pipes>=5||c.n>=3,who:'RANGER',how:'thing',say:'You knocked. Good. Now build something worth knocking on. I have been going in ferns.'},
 /* ---- what grows ---- */
 {id:'known',keys:['y13','y15'],free:1},
 {id:'trees',keys:['y9','y10','y11'],deed:c=>c.crops>0,late:c=>c.lv>=2,who:'ERIN',how:'thing',say:'You put a seed in, a sprout sits on it, and nobody asks questions.',as:'TREES'},
 {id:'longbed',keys:['y16','y18'],deed:c=>c.crops>0&&c.things>=3,late:c=>c.lv>=2,who:'ERIN',how:'thing',say:"Longer. They all say it doesn't matter. It's a flower bed. It matters."},
 {id:'reeds',keys:['y14'],deed:c=>c.bond('GLIDE'),late:c=>c.lv>=2,who:'BUDDY',fit:'GLIDE',how:'dirt',as:'REEDS'},
 {id:'parsleypot',keys:['y19'],deed:c=>c.did('parsley'),late:c=>c.lv>=3,who:'ERIN',how:'thing',say:'In a POT. Now all three of them have to aim.'},
 {id:'greenhouse',keys:['y21'],deed:c=>c.n>=2,late:c=>c.n>=3,who:'ERIN',how:'thing',small:.3,say:'Glass. For carrots. They get a house with windows and we get Marcus.',as:'GREENHOUSE'},
 /* ---- the yard: on the ground, green ---- */
 {id:'cobbles',keys:['y3'],deed:c=>c.been('TOWN'),late:c=>c.n>=1},
 {id:'boards',keys:['y4'],deed:c=>c.f.planks,late:c=>c.n>=1},
 {id:'sand',keys:['y7'],deed:c=>c.been('SHORE'),late:c=>c.n>=2},
 {id:'hedge',keys:['y23'],deed:c=>c.met('RANGER'),late:c=>c.n>=1,who:'RANGER',how:'thing',say:'Hedge. Knee high. Stops nobody. I find that honest.'},
 {id:'topiary',keys:['y24'],deed:c=>c.f.hatline,late:c=>c.n>=2},
 {id:'arch',keys:['y26','y53'],deed:c=>c.lv>=3,late:c=>c.lv>=3},
 /* ---- to sit on ---- */
 {id:'bench40',keys:['y40'],deed:c=>c.f.sat,late:c=>c.n>=1||c.lv>=3},
 {id:'picnic',keys:['y41'],deed:c=>c.sup,late:c=>c.n>=2},
 {id:'deck',keys:['y42'],deed:c=>c.f.chair,late:c=>c.lv>=2},
 {id:'hammock',keys:['y43'],deed:c=>c.sav,late:c=>c.n>=3,who:'SAV',how:'thing',say:'You get in. It throws you out. You get in. Great listing, boss.'},
 {id:'glider',keys:['y44'],deed:c=>c.sav&&c.f.s_hammock,late:c=>c.n>=3,who:'SAV',how:'thing',say:'Swings. Seats two. Bring the redhead, not the plumber.'},
 {id:'toilet',keys:['y101'],deed:c=>c.sav&&c.f.s_glider,late:c=>c.n>=4,who:'SAV',how:'thing',say:'Wrong crate. ...No. No, look at it. Put a flower in it. Sold.'},
 {id:'tinybench',keys:['y45'],deed:c=>c.met('HATS'),late:c=>c.n>=2,who:'HATS',how:'thing',say:'So their feet can dangle. LOOK at it. I am going to cry on you.'},
 /* ---- signs, statues ---- */
 {id:'arrow',keys:['y47'],deed:c=>c.f.sign,late:c=>c.n>=1},
 {id:'nopissing',keys:['y52'],deed:c=>c.did('parsley'),late:c=>c.n>=2,who:'ERIN',how:'thing',say:'I made a sign. Marcus, it says KEEP OFF. ...Marcus.'},
 {id:'sock',keys:['y55'],deed:c=>c.lit('PYTHORN'),late:c=>c.lit('PYTHORN')||c.n>=2,who:'BUDDY',fit:'CLIMB',how:'dirt'},
 {id:'heroic',keys:['y60'],deed:c=>c.n>=3,late:c=>c.n>=4,who:'MARCUS',how:'thing',small:.42,say:"It's you, bro. From memory. The jaw's a guess. The other thing's also a guess."},
 /* ---- light and play ---- */
 {id:'digs',keys:['y64','y74'],deed:c=>c.bond('DIG'),late:c=>c.lv>=3||c.n>=2,who:'BUDDY',fit:'DIG',how:'dirt'},
 {id:'firebowl',keys:['y66'],deed:c=>c.type(0),late:c=>c.lv>=2,who:'BUDDY',type:0,fit:'GLOW',how:'dirt'},
 {id:'swing',keys:['y71'],deed:c=>c.bond('CLIMB'),late:c=>c.lv>=3||c.n>=2,who:'BUDDY',fit:'CLIMB',how:'dirt'},
 {id:'seesaw',keys:['y70'],deed:c=>c.day>=2,late:c=>c.day>=4,who:'SPROUTS',how:'plank',say:'...Did that one just leave the picture?'},
 {id:'mud',keys:['y72'],deed:c=>c.f.rain,late:c=>c.lv>=3||c.day>=9},
 {id:'trampoline',keys:['y76'],deed:c=>c.met('GYM'),late:c=>c.n>=3,who:'GYM',how:'thing',say:"JUMP. HIGHER. My knees went in May. I don't miss them."},
 {id:'bag',keys:['y80'],deed:c=>c.met('GYM')&&c.f.s_trampoline,late:c=>c.n>=3,who:'GYM',how:'thing',say:'HIT IT. It called your buddy small.'},
 {id:'pinata',keys:['y79'],deed:c=>c.visits>=2,late:c=>c.n>=4||c.visits>=2,who:'MARCUS',how:'thing',say:'I made him out of a barrel. Hit him in the barrels, bro.'},
 /* ---- Pip's odd things: what stands on his counter today. After Will's phone has a signal there is no counter any more, and all of them are known ---- */
 ...[25,58,59,67,69,75].map(n=>({id:'pip'+n,keys:['y'+n],deed:c=>!!c.f['p'+n],late:c=>c.signal||c.n>=3})),
 /* ---- Marcus's living room, outdoors ---- */
 {id:'sesh',keys:['y82','y83','y84'],deed:c=>c.dab,late:c=>c.dab&&(c.lv>=3||c.n>=1)||c.n>=3,who:'MARCUS',how:'thing',say:"My living room, bro, but outside. There's a dip in the couch. The dip's mine.",as:"MARCUS'S COUCH"}];
/* somebody drew it in the dirt with a foot. NAME is what it is */
export const DIRT=["It's drawing something. That's either a NAME or a cow.","With its foot. In the dirt. ...A NAME? With a dick? No. That's the handle.",'It drew a NAME. It is very bad and I love it.','That is a NAME. It sat on it to sign it.'];
/* what anything nobody wrote a row for goes by: things others bring along with a `by` of their own */
export const by=s=>{if(!s)return{free:1};const[a,b]=String(s).split(':'),late=c=>c.lv>=2||c.n>=1;if(a==='lit')return{deed:c=>/^[A-Z]+$/.test(b)&&(c.lit(b)||c.bond(b)),late};if(a==='home')return{deed:c=>c.lv>=+b,late:c=>c.lv>=+b};if(a==='ask')return{deed:c=>c.did(b),late:c=>c.did(b)||c.n>=2};if(a==='walk')return{deed:c=>c.been(b),late};if(a==='sigil')return{deed:c=>c.n>=+b,late:c=>c.n>=+b};return{deed:late,late}};
/* what each of them calls out on the way over to you. The two who do it all the time have more than one (ours) */
export const HEY={ERIN:['Will. Look here.','Babe. Two minutes. Eyes here.','You. Cap. Come see this.','Will! Hands out of your pants, I am teaching.'],MARCUS:['Bro. Bro. Watch this.',"Stop what you're doing. Nobody cares. Look.",'Yo, J. Come learn something.','You got a second? You got a second.'],RANGER:'A word, keeper.',ELDER:'Keeper. Closer. No. Closer.',HATS:'Hold still, dear.',GYM:'YOU. WATCH.',SAV:'Yo. Quick one.'};

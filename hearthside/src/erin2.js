/* =====================================================================
   MORE ERIN.
   - FaceTimes: Marcus and Mama only ever call Will. Nobody called Erin...
     until KP. KP is Erin's mom. She calls to ask how Erin's day is going,
     they talk books, work and recipes, and Saturdays are theirs: she
     calls in the morning and they go somewhere together. Saturday
     afternoons she comes by the street.
   - Erin works HR for Lantern Key Co from the desk (her laptop, next to
     Will's computer, which she never looks at): payroll, email, hiring,
     firing, the HR file (every roast is a write-up), and TakTok.
   - She names her baby sprouts, plants one flower out front a day (she
     picks the color), does Louie's voice when she pets him, and has her
     own thoughts about things around the street.
   ===================================================================== */
const asErin=()=>!!P&&P.who==='ERIN';
const erinCan=()=>coop||S.hero==='ERIN';
const isSat=d=>d%7===6;
/* ---------- KP: Erin's mom ---------- */
LOOK.KP={cap:'#6a4a34',capL:'#9a7050',coat:'#3a8a8a',coatL:'#68b8b0',legs:'#2a3448',skin:'#e8b890',kind:'erin'};
WHO.KP='#f0c070';
SCHED.KP=(h,d)=>isSat(d)&&h>=15&&h<18.5?['out',-.4,-13.6]:null;
LINES.KP={m:["Morning! I've been up since six. Not four. Six. Like a person."],
 d:["Is she eating? Is HE eating? Is the dog eating? ...The dog's eating.","I brought a casserole. Don't argue with the casserole.","I'm reading the best book. I'll tell you the ending. I won't. I will.","Your garden's gorgeous. She gets that from me. The patience. Not the gardening.","Will, honey, are you sleeping enough? You look like a loading screen."],
 e:["I have to go before it gets dark. I don't drive in the dark. Or the rain. Or Mondays.","Same time next Saturday. Don't make plans. You have plans. With me."],n:["Why are you up? Go to bed."],
 c:["...Honey. Your eyes. I'm not asking. I'm asking."],g:["I like this street. I like you two on it. It feels like it was built for you. ...Isn't that a funny thing to say."]};
GREET.KP=["Hi, honey!","There's my favorite.","Oh, good, you're here."];GREET_E.KP=["THERE she is!","Hi, baby!","Come here. Hug. Now."];
LINES_E.KP=["How's your day going? Really. Not the HR answer.","Did you eat lunch? Real lunch? Crackers aren't lunch.","I finished the one you sent me. I need to talk about chapter nine. Immediately.","Work treating you okay? Do I need to call somebody? I'll call somebody."];
Object.assign(ITEMS,{lemonchk:{n:'LEMON CHICKEN',c:'#f8e070',gift:3,love:['ERIN','MARCUS','KP'],desc:"KP's recipe. Will cried."},kpcookie:{n:"KP'S COOKIES",c:'#c89058',gift:3,love:['RUBY','MAMA','DEREK','KP'],desc:'Brown butter. She says the secret is patience. The secret is butter.'},
 kpsoup:{n:'TORTILLA SOUP',c:'#e07040',gift:3,love:['SAV','RANGER','KP'],desc:"KP's soup. Makes a whole pot. Feeds the whole street."}});
on('load',()=>{if(S.hearts.KP===undefined)S.hearts.KP=6;S.kp=S.kp||{calls:0,outs:0};S.lk=S.lk||{staff:[],fired:0};S.tak=S.tak||{f:0,posts:0,best:0};S.hrFile=S.hrFile||[]});
/* ---------- nobody calls Erin. Except Mom. ---------- */
on('frame',()=>{if(!ring)return;if(!ring.to)ring.to=ring.from==='KP'?'ERIN':'WILL';
 if(heroErin()&&ring.to!=='ERIN'){ring=null;S.callAt=S.min+R(120,240)}});
on('tick',()=>{const q=erinPlayer();if(!q||ring||ft||cut||modalOn()||!S.seen.opening||S.talked.kpCall)return;const h=hour();if(h<9.5||h>=21)return;
 if(heroErin()&&!(S.met||{}).WILL)return;
 const due=!S.kp.calls?S.day>=2&&h>=10.5:isSat(S.day)?h>=9.6:(S.day%2===1&&h>=12&&Math.random()<.0015);
 if(due){S.talked.kpCall=1;ring={t:16,beep:0,from:'KP',to:'ERIN'}}});
const dayReport=()=>{const L=[];if((S.stats.roasts||0)>0)L.push("I wrote up Marcus. Again. It's a whole file now. It has tabs.");if(S.bowl&&S.bowl.level>.6)L.push("Louie's begging at a full bowl. Right now. He's looking at me like I starve him.");
 if((S.erinFl||0)>=3)L.push("The flowers out front are coming in. "+(S.erinFl||0)+" of them. I talk to them. Don't tell anybody.");if((S.stats.gamesShipped||0)>=1)L.push("Will shipped a game. I found four bugs. He says they're features. They're bugs.");
 if(S.lk&&S.lk.staff.length)L.push("I hired "+S.lk.staff[S.lk.staff.length-1].toLowerCase()+". We'll see. We'll see.");if(S.tak&&S.tak.f>=100)L.push("I have "+S.tak.f+" followers on TakTok. Will has a game. I have followers.");
 if(!L.length)L.push("Good. Normal. Weird-normal. Will's asleep at his desk. Louie's asleep on Will.");return pick(L)};
const KP_TOPICS={
 books:()=>[['KP',pick(["What are you reading? I just finished one. The butler did it. It's always the butler.","I started a book about a woman who moves to a little town and nobody knows anybody. Sound familiar?","Book club. You and me. Two people is a club. I looked it up."])],
  ['ERIN',pick(["Mine's about a guy who doesn't know he's in a... story. I keep putting it down.","I'm three chapters from the end and I'm not finishing it. If I finish it, it's over.","Send me yours when you're done. Don't write in it. You always write in it."])],['KP',pick(["I'll mail it. I'll write in it.","Finish it! Endings are the best part. Except when they're not.","...Honey, nobody knows they're in a story. That's the point of stories."])]],
 work:()=>[['KP',pick(["How's work? Lantern Key still running you ragged?","Are they paying you enough? Tell me a number. I won't do anything with it.","Did you fire anybody today? You get that look when you fire somebody."])],
  ['ERIN',(S.lk&&S.lk.fired)?"I fired "+S.lk.fired+" "+(S.lk.fired>1?"people":"person")+" this week. Nicely. With a snack.":pick(["I ran payroll, answered forty emails, and hired a guy who I think used to be a raccoon.","Marcus applied. Again. I said no. Again. He said I'm a J. He doesn't know what J means."])],
  ['KP',pick(["That's my girl. Firm but fair. Mostly firm.","...Honey, a raccoon? ...Is he good, though?","You get that from me. I fired a plumber once. From a party."])]],
 food:()=>{const it=pick(['lemonchk','kpcookie','kpsoup']);S.kp.gift=it;return[['KP',pick(["Okay. I have a recipe for you. ","Write this down. Don't screenshot it, WRITE it. ","I made something and I need you to make it too. "])+ITEMS[it].n+"."],
  ['ERIN',pick(["Mom, Will cries at pasta.","Is this the one with the butter? It's always the one with the butter.","I'm writing it down. On a real piece of paper. You happy?"])],['KP',pick(["Then it'll work. I'm sending it.","Patience and butter. That's the whole secret. Mostly butter.","Make extra. Take some to that Marcus. He looks hungry. Spiritually."])]]}};
function kpCall(){const first=!S.kp.calls,sat=isSat(S.day),q=erinPlayer();S.kp.calls++;S.stats.kpCalls=(S.stats.kpCalls||0)+1;(S.met||(S.met={})).KP=1;S.kp.gift=null;
 const tk=pick(Object.keys(KP_TOPICS)),L=[];
 if(first)L.push(['',"Erin's phone rings. ERIN's phone. Not Will's. Erin stares at it like it's a bug."],['ERIN',"...Somebody's calling ME? ...It's Mom."],['KP',"Hi, honey! There you are. Wherever 'there' is. How's your day going?"],['ERIN',"Mom. You have no idea how good it is to hear a normal voice."],['KP',"I'm always normal. I'm the most normal. Tell me everything. Start with what you ate."]);
 else L.push(['KP',sat?pick(["It's SATURDAY! Are you up? You're up. I can hear you being up.","Saturday, Saturday, Saturday. Where are we going?"]):pick(["Hi, honey! Just calling. How's your day going?","Hi! Quick. Tell me one good thing and one bad thing.","Hi, baby. I had a feeling. Moms get feelings. How's your day?"])]);
 L.push(['ERIN',dayReport()]);L.push(...KP_TOPICS[tk]());
 if(first)L.push(['KP',"Saturdays are ours, okay? I don't care what town this is. I'll find it."],['ERIN',"Saturdays are ours."]);
 else if(sat)L.push(['KP',"Okay. Where are we going today? You pick. You always pick. I'll pretend to pick."]);
 else L.push(['KP',pick(["Okay. Love you. Tell Will I said eat a vegetable.","Love you. Kiss the dog. Not on the mouth.","I'll let you go. I won't. Okay, I will. Love you."])],['ERIN',pick(["Love you. Bye. ...Bye. Mom. Bye.","Love you too. I'll call you back. You'll call me first.","Love you. Okay. Bye."])]);
 ft={lines:L,i:0,t:0,tt:0,fr:0,mama:1,kp:1,erin:1,sat,qi:coop&&PLAYERS?1:0};SFX.ok();}
function kpHangup(f){if(!S.talked.kpHeart){S.talked.kpHeart=1;addHeart('KP',1);addHeart('ERIN',1)}snd(440,.12,330,'sine',.06);
 if(S.kp.gift){give(S.kp.gift);S.kp.recipes=(S.kp.recipes||0)+1;toast('MOM SENT A RECIPE. +1 '+ITEMS[S.kp.gift].n);S.kp.gift=null}else toast(pick(['MOM HUNG UP. SHE SAID LOVE YOU THREE TIMES.','MOM HUNG UP. THEN CALLED BACK TO SAY ONE MORE THING. THEN HUNG UP.']));
 if(f.sat&&!S.talked.kpOut)later(kpOuting,700);}
const answerCall5=answerCall;answerCall=function(fr){if(fr==='KP'){kpCall();return}answerCall5(fr)};
const dodgeCall5=dodgeCall;dodgeCall=function(fr){if(fr==='KP'){S.talked.kpCall=1;chatPost('KP','Call me back when you can! Love you!');chatPost('KP','Not urgent!! Just your mom!!');toast('YOU MISSED MOM. SHE TEXTED. TWICE.');return}dodgeCall5(fr)};
function ftKP(f){const tk=f.lines[f.i]&&f.lines[f.i][0]==='KP';render3D({sc:'set',night:hour()>=19,lamps:()=>c3Lamp(0,2.6,-.6,'#fff0d8',6,1.2),cam:[.2,1.3,1.6,0,1.12,-1.3,46],stage:t=>{
 c3Box(-4,-.1,-4,4,0,3,'#b89870','#d8b890');c3Box(-4,0,-3,4,3,-2.8,'#e8d8b8','#f8ecd0');c3Box(-1.2,1.3,-2.79,.2,2.2,-2.74,'#88b8e0','#c8e8ff');/* window */
 c3Box(1.2,0,-2.7,2.8,1.9,-2.3,'#7a5030','#a87048');['#c04848','#3878d0','#58a048','#e8b040','#9058c0','#d87028'].forEach((c,i)=>{c3Box(1.3+i*.24,1.02,-2.62,1.48+i*.24,1.36,-2.36,c);c3Box(1.3+i*.24,.42,-2.62,1.46+i*.24,.74,-2.36,['#e8b040','#c04848','#3878d0'][i%3])});/* her bookshelf */
 c3Box(-2.8,0,-2.7,-1.6,.9,-2.1,'#d8d8e0','#f4f4f8');c3Push();c3T(-2.2,.95,-2.4);c3Cyl(8,.18,.16,0,.2,'#c85030','#e87050');c3Pop();/* a pot on the stove */
 c3Person(0,-1.3,0,Object.assign({},LOOK.KP,{arm:tk?.5+Math.sin(f.t*5)*.25:.2}));c3Push();c3T(.32,1.02,-1.1);c3Cyl(6,.05,.05,0,.12,'#f4f4f8');c3Pop()}});}
/* ---------- Saturdays with Mom ---------- */
const OUTS={
 'GOOD HOMES':{x:-8,g:()=>{give('monstera');return'+1 MONSTERA. MOM SAID IT NEEDED A HOME.'},L:[['KP',"Okay. We're just looking. We're not buying anything."],['ERIN',"We're not buying anything."],['',"They buy a plant, two candles, a lamp that looks like a mushroom, and a rug Mom 'had to have.'"],
  ['KP',"So how's work? Really."],['ERIN',"I fired a guy for microwaving fish. Twice. The second time was the fire."],['KP',"Good. Fish is a choice."]]},
 'THE BOOKSTORE':{x:-2,g:()=>{S.kp.books=(S.kp.books||0)+1;return'+1 BOOK FOR THE COUCH. ('+S.kp.books+' FROM MOM)'},L:[['',"The little bookstore in town. Mom goes straight to mysteries. Erin goes straight to the café."],['KP',"Read this one. The detective is a grandma. She solves it with soup."],
  ['ERIN',"Mom. You just want me to make soup."],['KP',"I want you to make soup AND read. I contain multitudes."],['ERIN',"I'm getting the one about the street. The guy who doesn't know he's in a—"],['KP',"You already have that one. You've read it twice. ...Haven't you?"]]},
 'BRUNCH':{x:4,g:()=>{give('pancakes');return'+1 PANCAKES. MOM ORDERED FOR THE TABLE. THE TABLE WAS TWO PEOPLE.'},L:[['',"Brunch. Mom orders for the table. The table is two people. She orders for six."],['KP',"Okay. Recipe talk. What's Will's favorite thing you make?"],
  ['ERIN',"My pasta. He cries. Every time. I think it's the pasta. I hope it's the pasta."],['KP',"Add lemon. Trust me. Lemon makes men cry better."],['ERIN',"...Mom."],['KP',"What! It's true! Your dad cried at lemon bars for thirty years."]]},
 'FARMERS MARKET':{x:10,g:()=>{give('seed_rose',2);give('seed_lav',2);return'+2 ROSE SEEDS, +2 LAVENDER SEEDS. THE MARKET LADY SAYS MOM HAS A GOOD EYE.'},L:[['',"The farmers market. Mom smells every single tomato."],['KP',"This one. No. This one. ...They're all the same tomato, aren't they."],
  ['ERIN',"Mom, the flower guy's here. Act normal."],['KP',"I'm always normal. Sir. Sir! What's the hardiest flower you have? My daughter talks to hers. They need to be good listeners."],['ERIN',"MOM."]]},
 'THRIFTING':{x:-14,g:()=>{const c=RI(8,18);S.shek+=c;return'MOM FOUND ₪'+c+' IN A COAT POCKET. SHE SAYS IT COUNTS AS A DEAL.'},L:[['',"The thrift store. Mom finds a jacket that's 'very you.' It is very her."],['KP',"Do you remember this lamp? We had this exact lamp."],
  ['ERIN',"...We did. That's weird. That's the exact lamp. Same chip in the base."],['KP',"Huh. Small world."],['ERIN',"Very small. Suspiciously small."],['KP',"Anyway. Is that Marcus's shirt on the rack? ...That's Marcus's shirt. He donated it. He donated the cry for help."]]}};
function kpOuting(){if(cut||ft||menu)return;choose('SATURDAY WITH MOM',Object.keys(OUTS).map(k=>({l:k,f:()=>outing(k)})).concat([{l:'NOT TODAY',f:()=>{S.talked.kpOut=1;chatPost('KP','Okay! Next Saturday! I will hold you to it!!');toast('MOM SAYS NEXT SATURDAY. SHE MEANS IT.')}}]));}
function outing(k){const O=OUTS[k],x=O.x;S.talked.kpOut=1;S.kp.outs++;S.stats.kpOuts=(S.stats.kpOuts||0)+1;S.min=Math.max(S.min,Math.min(S.min+180,17*60));addHeart('KP',1);addHeart('ERIN',1);
 const st=t=>{const w=Math.min(t*.35,1.4);c3Person(x-.4+w,2.8,1.2,Object.assign({},C3ERIN,{arm:.3}));c3Person(x+.5+w,2.8,-1.2,Object.assign({},LOOK.KP,{arm:.4+Math.abs(Math.sin(t*2))*.3}));c3Push();c3T(x+.9+w,.65,2.9);c3Box(-.12,-.2,-.06,.12,.12,.06,'#e8d8b8','#f8ecd0');c3Pop()};
 const sh=(w,s,i)=>({cap:[w,s],sc:'town',env:'day',cam:i%2?t=>[x+.6+t*.2,1.5,5.4,x+.5+t*.2,1.3,2.8,44]:t=>[x-5+t*.5,2.6,-2.6,x+.4,1.4,3,50],stage:st});
 cut=mkCut([sh('',"Saturday. Just Erin and her mom. Will is not invited. Will was told this nicely.",0),...O.L.map((l,i)=>sh(l[0],l[1],i+1)),sh('KP',pick(["Same time next week.","I love these. I love you. Same time next week.","Next Saturday, I pick. You'll still pick."]),9)],()=>toast(O.g()));}
on('day',()=>{if(isSat(S.day)&&erinCan())later(()=>toast('SATURDAY. MOM DAY.'),2600)});
/* ---------- Lantern Key Co: Erin's work, at the desk ---------- */
const PAYSHEETS=[['MARCUS: 31 HRS, ON A TUESDAY',0],['DEREK: 40 HRS. LOCATION: VAN',1],["SAV: 12 HRS. NOTE: 'HYDRATED'",1],['GREG: 8 HRS. WHO IS GREG',1],["MARCUS: OVERTIME, 'SUPERVISING'",0],
 ['LOUIE: 0 HRS. WANTS DOUBLE TREATS',0],['RANGER: 9 HRS. IN AT 5 AM. AGAIN',1],["WILL: 14 HRS, 'IT'S A FEATURE'",0],['A RACCOON: 6 HRS. RECEIPTS: YES',1],["MARCUS: 'BRO JUST PAY ME'",0]];
function payroll(){const L=PAYSHEETS.slice().sort(()=>Math.random()-.5).slice(0,3);let ok=0;
 const step=i=>{if(i>=L.length){const p=15+ok*5;S.shek+=p;S.talked.lkPay=1;S.min+=45;S.stats.payroll=(S.stats.payroll||0)+1;say('ERIN',ok===3?"Payroll's done. Perfect. Nobody's getting paid for 'supervising.' +₪"+p:"Payroll's done. Mostly right. Somebody got paid for a nap. +₪"+p);return}
  choose(L[i][0],[{l:'APPROVE',f:()=>{if(L[i][1])ok++;else toast('...THAT ONE WAS SUSPICIOUS.');step(i+1)}},{l:'FLAG IT',f:()=>{if(!L[i][1])ok++;else toast('THAT ONE WAS FINE. HE CRIED A LITTLE.');step(i+1)}}])};step(0);}
const EMAILS=[['RE: RE: RE: FW: THE PRINTER',[['ARCHIVE',"Archived. The printer will not be discussed further. The printer knows what it did."],['REPLY ALL',"You replied all. Forty people replied all to your reply all. You have created a monster."]]],
 ["MARCUS: 'BUSINESS PROPOSAL'",[['READ IT',"It's one line: 'flow pros but for HR.' Then a toilet emoji. Then 'thoughts?'"],['ARCHIVE',"Archived. He'll send it again. He always sends it again."]]],
 ['YOU WON A FREE CRUISE',[['DELETE',"Deleted. Nobody wins a cruise. Nobody's ever won a cruise."],['OPEN IT',"It's a picture of Louie on a boat. Who sent this. ...It came from Will's account."]]],
 ['MANDATORY FUN: TEAM BUILDING',[['ACCEPT',"You accepted. It's trust falls. Derek caught everybody. Derek never let go."],['DECLINE',"You declined. You're HR. You made the event. You declined your own event."]]],
 ['COMPLAINT: SOMEONE ATE MY YOGURT',[['INVESTIGATE',"You investigate. It was Greg. It's always Greg. Who IS Greg."],['IGNORE',"You ignore it. The yogurt is gone. The yogurt is at peace."]]],
 ['FROM: MOM. SUBJECT: (NO SUBJECT)',[['OPEN IT',"It's a picture of a casserole. Then: 'thinking of you.' Then: 'call me.' Then: 'not urgent.' Then: 'kind of urgent.'"],['LATER',"Later. You'll open it later. ...You open it now. Of course you open it now."]]]];
function emailSort(){const L=EMAILS.slice().sort(()=>Math.random()-.5).slice(0,3),out=[];
 const step=i=>{if(i>=L.length){S.talked.lkMail=1;S.shek+=10;S.min+=30;S.stats.emails=(S.stats.emails||0)+3;say('ERIN',[...out,"Inbox zero. Erin leans back. Erin feels like a god. +₪10"]);return}
  choose(L[i][0],L[i][1].map(([l,s])=>({l,f:()=>{out.push(s);step(i+1)}})))};step(0);}
const APPLY=[['A GUY NAMED GREG',"I'm Greg. I'm already here. I've always been here.",1],['A RACCOON IN A TIE',"*chitters professionally*",1],['MARCUS (AGAIN)',"Erin. Real talk. Hire me. I'll supervise. I'll supervise the supervisors.",0],
 ["DEREK'S COUSIN, ALSO DEREK","...Hey. I have a van too.",1],["A WOMAN WHO SAYS 'CIRCLE BACK'","Let's circle back on why I'm a great fit. Let's take this offline. Let's—",0],['AN EMBER SPROUT',"*hops* *is warm*",1],['THE NEPHEW OF SOMEBODY',"My uncle said you'd hire me. My uncle is the guy who said that.",0]];
function hire(){const a=pick(APPLY.filter(x=>!S.lk.staff.includes(x[0])))||APPLY[0];say(a[0],a[1]);talk.then=()=>choose('HIRE '+a[0]+'?',[{l:'HIRE',f:()=>{S.talked.lkHire=1;S.lk.staff.push(a[0]);S.stats.hired=(S.stats.hired||0)+1;S.min+=30;
  say('ERIN',a[2]?pick(["Welcome to Lantern Key Co. Here's your badge. Don't lose your badge. Greg lost his badge. Greg became the badge.","You're hired. Orientation's at nine. Snacks are at nine-oh-one."]):"...You're hired. On a trial basis. A very, very short trial."+(a[0].startsWith('MARCUS')?" Marcus, stop crying. ...Okay, cry a little.":""))}},
  {l:'PASS',f:()=>{S.talked.lkHire=1;say('ERIN',pick(["Thank you so much for coming in. We'll be in touch. We will not be in touch.","Great energy. Not for us. Great energy though."]))}}]);}
function fire(){choose('FIRE SOMEBODY',S.lk.staff.map((n,i)=>({l:n.length>18?n.slice(0,17)+'.':n,f:()=>{S.talked.lkFire=1;S.lk.staff.splice(i,1);S.lk.fired=(S.lk.fired||0)+1;S.stats.fired=(S.stats.fired||0)+1;S.min+=20;
  say('ERIN',[n.startsWith('MARCUS')?"Marcus. Sit. ...No, the chair's fine. You're not.":pick(["Hey. Come in. Sit. It's not you. It's a little you. It's you.","So. Let's talk about the yogurt."]),pick(["You're being let go. Here's a snack for the road. It's a good snack. I'm not a monster.","Today's your last day. I already made you a card. Everyone signed it. Greg signed it twice."])]);
  later(()=>chatPost('MARCUS',n.startsWith('MARCUS')?'erin fired me AGAIN. from a job i didnt have.':'erin just fired somebody. the vibes are cold. respect'),800)}})).concat([{l:'NEVER MIND',f:()=>{}}]));}
const TAK=[['LOUIE AT THE FULL BOWL',3],['GARDEN TOUR',2],['ROASTING MARCUS',3],['BOOK REVIEW',1],["MOM'S RECIPE",2],['A DAY IN HR',1],['WILL, ASLEEP AT HIS DESK',2]];
function taktok(){if((S.talked.tak||0)>=2){toast('TWO TAKTOKS A DAY. ERIN HAS RULES.');return}
 choose('POST A TAKTOK',TAK.map(([n,b])=>({l:n.length>18?n.slice(0,17)+'.':n,f:()=>{S.talked.tak=(S.talked.tak||0)+1;S.tak.posts++;S.stats.taktok=(S.stats.taktok||0)+1;S.min+=20;const viral=Math.random()<.1+(S.lucky===S.day?.15:0);
  const v=Math.round((40+Math.random()*120)*b*(1+S.tak.f/150)*(viral?20:1)),nf=Math.round(v/(viral?12:25));S.tak.f+=nf;S.tak.best=Math.max(S.tak.best,v);SFX.ok();
  toast((viral?'VIRAL! ':'')+v+' VIEWS. +'+nf+' FOLLOWERS ('+S.tak.f+').');
  later(()=>{if(n==='ROASTING MARCUS')chatPost('MARCUS','why am i on taktok. why do i look like that. why is it funny');else if(n.startsWith('WILL'))chatPost('WILL',"babe I was RESTING MY EYES");else if(n.startsWith('LOUIE'))chatPost('SAV','louie is a star fr. sign him');else chatPost(pick(['SAV','MARCUS','DEREK']),pick(['saw ur taktok','liked it twice','...nice']))},900)}})));}
function hrFile(){const F=S.hrFile;if(!F.length){say(null,"The HR file is empty. Everyone's been good. Erin doesn't trust it.");return}
 say(null,["THE HR FILE. "+F.length+" WRITE-UP"+(F.length>1?"S":"")+". It has tabs. It has color-coded tabs.",...F.slice(-5).map((w,i)=>'#'+(F.length-Math.min(5,F.length)+i+1)+' '+w.who+': '+w.what+'. (DAY '+w.d+')')]);}
function lkDesk(){const st=S.lk.staff;
 choose('ERIN @ LANTERN KEY CO',[{l:'RUN PAYROLL',r:'₪15+',off:S.talked.lkPay?'PAYROLL IS DONE. EVERYONE GOT PAID. EVEN GREG.':0,f:payroll},{l:'SORT EMAIL',r:'₪10',off:S.talked.lkMail?'INBOX ZERO. ERIN IS AT PEACE.':0,f:emailSort},
  {l:'HIRE SOMEBODY',r:st.length+' STAFF',off:S.talked.lkHire?'ONE INTERVIEW A DAY. HR HAS LIMITS.':0,f:hire},{l:'FIRE SOMEBODY',off:!st.length?'NOBODY TO FIRE. YET.':S.talked.lkFire?'ONE A DAY. SHE IS NOT A MONSTER.':0,f:fire},
  {l:'TAKTOK',r:S.tak.f+' FOLL.',f:taktok},{l:'THE HR FILE',r:S.hrFile.length+'',f:hrFile},{l:'WILL-OS',r:'HE SAID OK',f:openPC},{l:'LOG OFF',f:()=>{}}]);}
/* ---------- the HR file: every roast is a write-up ---------- */
const HRW={MARCUS:['PARKED ON THE TULIPS','THE SHIRT','CALLED WILL A J NEAR LOUIE','INVOICED WILL FOR SUPERVISING'],SAV:["SAID 'HYDRATE' 9 TIMES"],DEREK:['HAS NOT MOVED THE VAN'],RANGER:['THE HAT. EVERY DAY.'],MAMA:['SAID SHE WAS MOVING IN'],RUBY:['THREW A CAR AT HR'],
 WILL:['PUSHED TO MAIN ON A FRIDAY','SOCKS ON THE COUCH'],THORNBACK:['SNORED IN A MEETING'],KP:['CALLED DURING WORK. ALLOWED.']};
let hrLast=null;on('talk',id=>{hrLast=id});
on('tick',()=>{if(!S.stats||!S.hrFile)return;const n=S.stats.roasts||0;if(S.hrN===undefined)S.hrN=n;if(n>S.hrN){S.hrN=n;const w=hrLast||'MARCUS';S.hrFile.push({who:w,what:pick(HRW[w]||['GENERAL CONDUCT']),d:S.day});toast('ADDED TO THE HR FILE. ('+S.hrFile.length+')')}
 if((S.metaSeen||{}).etulips&&!S.hrTul){S.hrTul=1;S.hrFile.push({who:'MARCUS',what:'PARKED ON THE TULIPS (FORMAL)',d:S.day})}});
/* ---------- things Erin does with her hands ---------- */
const EOBJ={pond:["The pond. Erin decides the fish are named after her coworkers. That one's Greg.","Erin would put a bench here. And a little sign. And a rule about the sign."],plant:["Erin waters it. 'You're doing great. You're doing so great.'","Erin turns the plant toward the window. It's been leaning. She noticed."],
 poster:["FLOW PROS. WE SEND IT. Erin straightens it. It wasn't crooked. She straightens it anyway."],shelf:["Erin finds a book she lent Ranger. She leaves it. She makes a note.","A photo album. Every picture has Louie in it. Erin is in all of them, behind Louie."],
 speaker:["Erin turns it down one notch. Just one. Marcus will notice. Marcus will never prove it."],lantern:["The Lantern hums. Erin hums back. Nobody saw. Good.","It's warm. It's always the exact same warm. Erin finds that comforting. And a little suspicious."],
 stove:["Ranger keeps it going all winter. Erin makes a mental note to bring him soup. Mom's soup."],table:["Erin puts a coaster under the mug. You're welcome, everyone."]};
const useErin=o=>{if(!asErin())return false;const h=o.h,mine=h&&h.home;
 if(o.k==='desk'){if(!mine){say('ERIN',"Not my computer. I don't snoop. I've never snooped. I find things out the normal way. I ask Marcus.");return true}
  if(!S.talked.lkHello&&!S.lkIntro){S.lkIntro=1;say(null,"Will's desk. His tabs are open. Erin doesn't look. She never looks. She closes his laptop gently and opens hers.");talk.then=lkDesk;return true}lkDesk();return true}
 if(o.k==='mail'&&!mine){say(null,"Not her mail. Erin puts it back exactly how she found it. Exactly.");return true}
 if(EOBJ[o.k]&&o.k!=='pond'&&Math.random()<.75){say(null,bagPick('EO'+o.k,EOBJ[o.k]));return true}
 if(o.k==='baby'){const b=S.babies[o.bi];if(b&&b.st<2&&!b.name){const N=['PIP','BEAN','SPROUTIE','LIL GREG','DOT','MOSS','JUNIPER','BISCUIT','TULIP JR','NUGGET'].filter(n=>!(S.babies||[]).some(x=>x.name===n)).sort(()=>Math.random()-.5).slice(0,3);
   choose('NAME THE BABY SPROUT',N.map(n=>({l:n,f:()=>{b.name=n;S.stats.named=(S.stats.named||0)+1;SFX.heart();heartFx(b.x,.6,b.z,2);say('ERIN',pick(["Hi, "+n+". I'm your mom. Kind of. Legally, no.","'"+n+".' You look like a "+n+". Don't you. Yes you do.",n+". Perfect. Don't tell Will I picked without him. He'd pick 'Sprout McSproutface.'"]))}})).concat([{l:'NOT YET',f:()=>{}}]));return true}
  if(b&&b.st>=2&&b.name)later(()=>toast(b.name+' IS ALL GROWN UP. ERIN IS NOT CRYING. SHE IS.'),500)}
 return false};
(HOOKS.use||(HOOKS.use=[])).unshift(useErin);
on('objsOut',out=>{for(const o of out)if(o.k==='baby'){const b=(S.babies||[])[o.bi];if(b&&b.name)o.label=b.name+(b.st>=2?' (GROWN!)':'')}out.push({k:'efl',x:.9,z:-4.3,r:1,label:"ERIN'S FLOWERS"})});
/* ---------- one flower a day, out front. she picks the color ---------- */
const FLC=[['PINK','#f8a0c8'],['YELLOW','#f8e060'],['WHITE','#ffffff'],['PURPLE','#a070e8'],['RED','#f85888'],['ORANGE','#f8a048']];
on('use',o=>{if(o.k!=='efl')return false;if(!asErin()){say(null,pick(["Erin's flowers. Don't step on them. She counts.","Erin's flowers. One of them is new today. You'd better notice. ...You noticed.","Erin's flowers. They look happy. They look like they've been talked to."]));return true}
 if(S.talked.efl){say('ERIN',pick(["Today's flower is in. Tomorrow, another one. That's the deal.","One a day. If I do more, they get competitive."]));return true}
 choose("TODAY'S FLOWER",FLC.map(([n,c])=>({l:n,f:()=>{S.talked.efl=1;const C=S.erinFlC||(S.erinFlC=[]);if((S.erinFl||0)>=10){C.shift();C.push(c)}else{C[S.erinFl||0]=c;S.erinFl=(S.erinFl||0)+1}S.stats.eflPlanted=(S.stats.eflPlanted||0)+1;S.min+=15;SFX.pluck();heartFx(.9,.5,-4.9,2);
  say('ERIN',pick(["There. "+n.toLowerCase()+". Welcome to the street. Be nice to the others.","A "+n.toLowerCase()+" one. Grow. No pressure. Some pressure.","Okay. You're the new one. They'll warm up to you. Marcus won't. Nobody minds."]))}})));return true});
/* ---------- Louie, in Erin's Louie voice ---------- */
const LVOICE=["(Louie voice) Hello. I am Louie. I have never been fed. Not once. Not in my life.","(Louie voice) Mother. The bowl. It is, as you can see, a crisis.","(Louie voice) I do not like Marcus's dogs. I love them. Do not tell them.",
 "(Louie voice) Will is my servant. You are my queen. Grandma KP is my bank.","(Louie voice) I would like to file a complaint. With HR. With you. About the bowl.","(Louie voice) That was a good pet. Again. Again. ...That one was mid. Again.","(Louie voice) I saw a leaf. I handled it. You're welcome."];
const petDog5=petDog;petDog=function(d){petDog5(d);if(asErin()&&d===dogs[0]&&!talk&&Math.random()<.45)say('ERIN',bagPick('LVOICE',LVOICE))};
/* ---------- Erin's to-dos (in Will's game they're already handled) ---------- */
addWant('ERIN','Answer a call from Mom',()=>!erinCan()||(S.stats.kpCalls||0)>=1,'SHE CALLS. FINALLY. SOMEBODY CALLS.');
addWant('ERIN','Spend a Saturday with Mom',()=>!erinCan()||(S.stats.kpOuts||0)>=1,'SATURDAY MORNING. SHE WILL CALL.');
addWant('ERIN','Run payroll for Lantern Key Co',()=>!erinCan()||(S.stats.payroll||0)>=1,"THE DESK. HER LAPTOP. NOT WILL'S.");
addWant('ERIN','Post a TakTok',()=>!erinCan()||(S.stats.taktok||0)>=1,'THE DESK, AFTER WORK. OR DURING.');
addWant('ERIN','Plant flowers out front 5 times',()=>!erinCan()||(S.stats.eflPlanted||0)>=5,'THE FRONT BED, ONE A DAY');
addWant('ERIN','Name a baby sprout',()=>!erinCan()||(S.stats.named||0)>=1,'OUT BACK, BY THE BEDS');
ACH.push(['SATURDAYS',"Go out with Mom 4 Saturdays",()=>(S.stats.kpOuts||0)>=4,25],['THE FILE','Put 10 write-ups in the HR file',()=>(S.hrFile||[]).length>=10,15],['PAYROLL QUEEN','Run payroll 7 times',()=>(S.stats.payroll||0)>=7,15],
 ['TAKTOK FAMOUS','Get 1,000 TakTok followers',()=>!!S.tak&&S.tak.f>=1000,25],['FRONT BED','Fill the front bed with flowers',()=>(S.erinFl||0)>=10&&erinCan(),15]);
/* ---------- more of her scenes ---------- */
const nearTo=(id,d)=>{const q=erinPlayer();return q&&people(q.scene).some(n=>n.id===id&&Math.hypot(n.x-q.x,n.z-q.z)<(d||4))};
const pairScene=(id,lines,o)=>()=>{const q=erinPlayer(),x=q.x,z=q.z,sc=q.scene,sd=z<-11?-1:1,st=t=>{c3Person(x,z,(sd<0?Math.PI:0)+sd*.75,Object.assign({},C3ERIN,{arm:.5}));c3Person(x+1.3,z,(sd<0?Math.PI:0)-sd*.75,Object.assign({},LOOK[id],{arm:.4+Math.abs(Math.sin(t*2))*.3}));if(o&&o.dog)c3Dog(x+.6,z+.9,3.1,{sit:1,band:DOGS[0].band,eyes:t>3?'side':undefined})},
 cam=t=>[x+.65+Math.sin(t*.15)*.3,2,z+sd*4.6,x+.65,1.05,z,44];return lines.map(([w,s],i)=>({cap:[w,s],sc,cam,stage:st,nameCard:i===0&&o&&o.card?o.card:null}))};
ESCENES.push(
 ['ekp',()=>nearTo('KP',5),pairScene('KP',[['',"Saturday afternoon. A car Erin knows by sound pulls up. Mom. On the street. In person."],['KP',"Let me look at you. ...You look happy. You look rested. Why do you look rested?"],
  ['ERIN',"It's a nice street, Mom. Everybody's... figuring it out."],['KP',"It's a beautiful street. It looks finished. Like somebody built it on purpose. ...Isn't that a funny thing to say."],['ERIN',"...Very funny. Hilarious. Want coffee?"],
  ['KP',"I brought a casserole. And a book. And a plant for Louie. Louie gets a plant. Don't ask."]],{card:{n:'KP',sub:"ERIN'S MOM. CALLS EVERY DAY. SATURDAYS ARE HERS."},dog:1})],
 ['esavlist',()=>(S.erinFl||0)>=4&&nearTo('SAV'),pairScene('SAV',[['SAV',"Erin. Real talk. Let me list the garden."],['ERIN',"Sav, it's a garden. It's not for sale. It's attached to my house."],['SAV',"Not the house. The VIBE. I'd list the vibe. 'Charming. Cared for. Talked to.'"],
  ['ERIN',"...How do you know I talk to them."],['SAV',"Everybody knows. It's in the listing. It's a selling point."],['ERIN',"Write yourself up. I'm doing it for you. I have the form right here."]])],
 ['eruby',()=>visitDay(S.day)&&hour()<17&&nearTo('RUBY'),pairScene('RUBY',[['',"Erin kneels down with Ruby by the beds. Ruby has a shovel. Ruby has never been trusted with a shovel."],['ERIN',"Okay. Little hole. Seed goes in. We tuck it in. Like a blanket."],
  ['RUBY',"Like a BLANKET."],['ERIN',"And then we say goodnight, and we wait."],['RUBY',"...How long."],['ERIN',"A few days."],['RUBY',"NO."],['',"Ruby plants eleven seeds in one hole. Erin lets her. It's going to be the best hole on the street."]])],
 ['etak',()=>S.tak&&S.tak.f>=500&&erinPlayer()&&erinPlayer().scene==='in:home'&&(coop||people('in:home').some(n=>n.id==='WILL')),()=>{const st=t=>{c3Person(6.4,1.15,Math.PI,Object.assign({},WILL_LOOK,{y:.05,sit:1,up:.2}));c3Person(5.2,1.7,1.9,Object.assign({},C3ERIN,{arm:.7}))},cam=t=>[4.6,1.5,3.6,5.9,1.1,1.3,44],sh=(w,s)=>({cap:[w,s],sc:'in:home',cam,stage:st});
  return[sh('WILL',"Babe. Why does my phone say 'you might know ERIN HR' with five hundred followers."),sh('ERIN',"Because I have five hundred followers."),sh('WILL',"I made a fighting game with a laser in it. I have eleven."),sh('ERIN',"You should post Louie. Louie does numbers."),
   sh('WILL',"...Louie has more followers than me?"),sh('ERIN',"Louie has more followers than Marcus's business. That's not the bar, babe. But it's a bar.")]}]);

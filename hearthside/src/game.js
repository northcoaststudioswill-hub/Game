/* =====================================================================
   HEARTHSIDE: a cozy street in the Sprouts TV world, played in the same
   real-time 3D as the Sprouts TV cutscenes (engine3d.js).

   The whole street is one place you walk around: four houses, each with
   a backyard behind a fence, the Great Lantern across the road, the
   meadow and pond at the east end. Doors lead into doll's-house rooms,
   drawn the way Sprouts TV draws Will's house.

   Content is in tables near the top (CAST, SCHED, LINES, DOGS, HOUSES,
   ITEMS, CUTS) so new things slot in without new systems.
   ===================================================================== */
const $=id=>document.getElementById(id);
const cv=$('screen'),g=cv.getContext('2d');
let W=320,H=180; /* W and H are swapped to a half's size while that half of the split screen is drawn */
const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),PBAG={},pick=a=>{const n=a.length;if(n<2||typeof a[0]==="object"&&!Array.isArray(a[0]))return a[(Math.random()*n)|0];const k=n+"|"+String(a[0]).slice(0,40)+"|"+String(a[n-1]).slice(0,40);let b=PBAG[k];if(!b||!b.length){b=PBAG[k]=a.map((_,i)=>i).sort(()=>Math.random()-.5);if(b[n-1]===PBAG[k+"L"])b.unshift(b.pop())}const i=b.pop();PBAG[k+"L"]=i;return a[i]};/* pick() never repeats a line until the whole list has been used */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};

/* ---------- text: drawn at 2x so it stays sharp (Sprouts TV's recipe) ---------- */
const FS={1:10,2:11,3:15,4:19,5:25};
function setF(sc){g.font='700 '+FS[sc]+'px ui-monospace,"SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace';g.textBaseline='top';}
function tw(s,sc=2){setF(sc);return Math.ceil(g.measureText(String(s)).width||String(s).length*FS[sc]*.6);}
function text(s,x,y,sc=2,c='#fff',sh='#181020'){s=String(s);setF(sc);if(sh){g.lineJoin='round';g.lineWidth=2;g.strokeStyle=sh;g.strokeText(s,x,y);g.fillStyle=sh;g.fillText(s,x+1,y+1)}g.fillStyle=c;g.fillText(s,x,y);}
function ctext(s,y,sc=2,c,sh){text(s,Math.round((W-tw(s,sc))/2),y,sc,c,sh);}
function rtext(s,xr,y,sc=2,c,sh){text(s,xr-tw(s,sc),y,sc,c,sh);}
function wrapPx(s,maxW,sc=2){const out=[];let l='';for(const w of String(s).split(' ')){const t=l?l+' '+w:w;if(l&&tw(t,sc)>maxW){out.push(l);l=w}else l=t}if(l)out.push(l);return out;}
function heartIcon(x,y,c='#f85888'){x=Math.round(x);y=Math.round(y);r(c,x,y,2,2);r(c,x+3,y,2,2);r(c,x,y+1,5,2);r(c,x+1,y+3,3,1);r(c,x+2,y+4,1,1);}

/* ---------- what the engine needs from the game ---------- */
let C3GR=null;
const TYPES=[{n:'EMBER',c:'#f07830',d:'#983818',l:'#f8c070'},{n:'PEB',c:'#98a0b0',d:'#4c5466',l:'#dce2ea'},{n:'DEW',c:'#48a0f0',d:'#2050a8',l:'#b0e0f8'},
 {n:'ZIP',c:'#f0d020',d:'#806008',l:'#fff8a0'},{n:'LEAF',c:'#58c048',d:'#286028',l:'#b0f090'},{n:'LUCKY',c:'#f078c0',d:'#902868',l:'#ffc8e8'}];
const FL=['#f8a0c8','#ffffff'];
const WILL_LOOK={cap:'#9a5a2c',capL:'#c88848',coat:'#30a898',coatL:'#78e0c8',kind:'will'};
const c3Look=()=>Object.assign({},WILL_LOOK);
const nz=(x,z)=>Math.sin(x*.31+z*.17)*.5+Math.sin(x*.13-z*.29+1.7)*.5+Math.sin(x*.71+z*.53+.6)*.2;
/* the street is flat; hills rise all round the edge */
function groundH(x,z){const e=Math.max(0,-z-21,z-17,-x-40,x-44);if(e<=0)return 0;return smooth(0,9,e)*(4.5+nz(x,z)*2)+Math.min(e,4)*.05;}
/* what you stand on: the grass, plus the sidewalk, road, plaza and driveways on top of it */
let surfTown=false;
function surfH(x,z){if(surfTown)return z>1.6&&z<3.6?.1:Math.abs(z)<1.6?.03:0;
 if(x>-44&&x<42){if(z>=-3&&z<=-1.6||z>=1.6&&z<=3)return .1;if(z>-1.6&&z<1.6)return .03}
 const d=Math.hypot(x-LANTERN[0],z-LANTERN[1]);if(d<4)return .06;if(d<5.6)return .05;if(Math.abs(x-LANTERN[0])<1&&z>3&&z<4)return .05;
 if((x>19.6&&x<22.8&&z>-9.6&&z<-3)||(x>VAN[0]-4.6&&x<VAN[0]+4.6&&z>-10.6&&z<-3))return .012;if(typeof DRIVE!=='undefined'&&x>DRIVE[0]&&x<DRIVE[1]&&z>DRIVE[2]&&z<DRIVE[3])return .012;return 0}
function c3G(x,z){return groundH(x,z)+surfH(x,z)}
let C3GA=[.4,-16.8]; /* Erin's moonbloom bed, out back */

/* =====================================================================
   DATA
   ===================================================================== */
const LOOK={WILL:WILL_LOOK,ERIN:C3ERIN,MARCUS:C3MARC,DEREK:C3DEREK,RANGER:C3RANG};
const WHO={WILL:'#78e0c8',ERIN:'#c8a8f8',MARCUS:'#78c8f8',DEREK:'#f8a070',RANGER:'#c8e070',THORNBACK:'#f07878',LOUIE:'#e89040'};
// Louie and Marcus's six dogs. The six names and colours are placeholders: rename them here.
const DOGS=[
 {id:'louie',name:'LOUIE',owner:'WILL',col:'#e89040',col2:'#fff0d8',band:'#e03040',s:1,bark:'WOOF!'},
 {id:'prince',name:'PRINCE',owner:'MARCUS',col:'#2a2430',col2:'#4a4050',band:'#f8d030',s:1.2,bark:'HMPH.',pet:'PRINCE allows it.'},
 {id:'biscuit',name:'BISCUIT',owner:'MARCUS',col:'#e8b860',col2:'#fff0c8',band:'#3070e0',s:1.1,bark:'ARF!'},
 {id:'nova',name:'NOVA',owner:'MARCUS',col:'#7888a0',col2:'#ffffff',band:'#c03070',s:1.1,bark:'AWOO!'},
 {id:'cheech',name:'CHEECH',owner:'MARCUS',col:'#8a5a3a',col2:'#d8b898',band:'#30a050',s:1.15,bark:'wuf...',lazy:1},
 {id:'peanut',name:'PEANUT',owner:'MARCUS',col:'#d89058',col2:'#f8e0c0',band:'#f070a8',s:.65,bark:'YIP!'},
 {id:'diesel',name:'DIESEL',owner:'MARCUS',col:'#585868',col2:'#c8c8d0',band:'#e8b820',s:1.2,bark:'r u f f .',spd:.4}];
/* PRINCE, CHEECH and the slow one are Will's; the slow one's name and the other three are placeholders */

/* The street runs along x. Houses stand on the north side (z < 0) and face the road; their backyards are behind them.
   Inside, every room is 11 by 7 like Will's house in Sprouts TV; furniture is [type, x, z, angle]. */
const HZ=-7.5,HFRONT=-5.3,HBACK=-9.8,YARD0=-9.8,YARD1=-19;
const HOUSES=[
 {id:'ranger',name:"RANGER'S CABIN",owner:'RANGER',x:-22,wall:['#6a4428','#a87048'],roof:['#2c5c34','#4c8c50'],door:'#4a2c18',log:1,
  inWall:['#a87848','#d8b080'],floor:['#7a5030','#a87040'],
  furn:[['stove',1,.6],['shelf',2.9,.35],['rocker',3.2,3,-1.2],['rug',5.5,4],['table',6.2,3.6],['bed',9.7,1.3],['plant',10.4,6.2]],
  yard:[['tent',-25.5,-16],['fire',-21,-14.5],['logs',-18,-17.6],['stump',-22.6,-13],['stump',-19.4,-13.2]]},
 {id:'home',name:'WILL & ERIN',owner:'WILL',x:2,wall:['#b89868','#e8d8b8'],roof:['#782828','#a03838'],door:'#583018',home:1,
  inWall:['#d8c8a0','#f0e4c4'],floor:['#8a5a34','#c08850'],
  furn:[['fridge',1,.5],['counter',2.7,.45],['desk',6.4,.45],['tv',.45,3.6],['rig',1.75,3.6],['couch',3.3,3.6],['rug',2.4,3.6],['dogbed',1.2,6.1],['bed',9.7,1.3],['plant',4.7,.45],['plant',10.4,6.2]],
  yard:[['plot',-1.6,-12.2],['plot',-.2,-12.2],['plot',1.2,-12.2],['plot',-1.6,-13.6],['plot',-.2,-13.6],['plot',1.2,-13.6],['can',2.8,-12.2],['bench',5.6,-13],['hammock',5.9,-17.4],['blooms',.4,-16.8],['grow',-2.5,-10.75]]},
 {id:'marcus',name:"MARCUS'S PLACE",owner:'MARCUS',x:16,ye:8,yb:-20.2,wall:['#5c7498','#90a8c8'],roof:['#283850','#405878'],door:'#e88020',
  inWall:['#c8d0dc','#e4e8f0'],floor:['#605048','#887060'],
  furn:[['tools',1,.4],['fridge',2.6,.5],['tv',.45,3.6],['rig',1.75,3.6],['couch',3.3,3.6],['rug',2.4,3.6],['poster',5.4,.05],['dogbeds',7.4,5.1],['bed',9.7,1.3],['speaker',10.4,4.4]],
  yard:[['tub',13,-15.6],['doghouse',19.4,-17.6],['doghouse',11.8,-11.6],['pool',18.6,-12.6],['ball',16.4,-12.8],['grill',20.6,-14.4],['bowls',14.8,-18.3],['doghouse',22.6,-11.6],['hammock',21.4,-19.2],['bench',22.8,-15.6]]}];
const HB={};HOUSES.forEach(h=>HB[h.id]=h);
const LANTERN=[2,8.6],THORN=[8.6,9.6],TRUCK=[21.2,-6.4],VAN=[-10,-6.2],POND=[33,8.6];
/* Derek's lot: no house. Derek lives in the van, and this is where it's parked. */
const LOT=[['oldcouch',-13.4,-9.4],['grill',-6.6,-9.6],['pipes',-14.2,-4.6]];
C3TUB=[13,-15.6];

const ITEMS={
 seed:{n:'SEEDS',c:'#c89050',desc:'Plant them in the garden beds behind the house.'},
 daisy:{n:'DAISY',c:'#ffffff',gift:2,love:['ERIN'],desc:'A garden daisy.'},
 tulip:{n:'TULIP',c:'#f85888',gift:2,love:['DEREK'],desc:'A pink tulip.'},
 sunflower:{n:'SUNFLOWER',c:'#f8c020',gift:3,love:['MARCUS','ERIN'],desc:'Big and loud. Like Marcus.'},
 moonbloom:{n:'MOONBLOOM',c:'#a8c8ff',gift:4,love:['THORNBACK','ERIN'],desc:'Opens at dusk and glows.'},
 berry:{n:'BERRY',c:'#e83860',gift:1,love:['RANGER','THORNBACK'],desc:'From the meadow bushes.'},
 snack:{n:'SNACK',c:'#e8a050',gift:2,love:['MARCUS','DEREK'],desc:'Late-night snack. Hits different after a sesh.'},
 treat:{n:'DOG TREAT',c:'#a86838',dog:true,desc:'Any dog on the street will love you for it.'}};
const FLOWERS=['daisy','tulip','sunflower','moonbloom'],FCOL={daisy:['#ffffff','#f8d040'],tulip:['#f85888','#f8a0c8'],sunflower:['#f8c020','#805018'],moonbloom:['#a8c8ff','#ffffff']};

/* where everyone is, by the hour (6 = 6 AM ... 26 = 2 AM). Returns [scene, x, z] or null when they're away.
   Inside a house the x and z are room tiles; outside they're street units. */
const SCHED={
 ERIN:(h,d)=>h<9?['in:home',2.2,1.5]:h<13?['out',.6,-14.6]:h<17?['out',-.5,7.4]:(bakeDay(d)&&h>=18.5&&h<22)?['out',18.2,-12.4]:h<20?['out',3.6,-15.4]:h<24?['in:home',3.25,2.75]:['in:home',9.7,1.3],
 MARCUS:(h,d)=>h<8?['in:marcus',4.4,1.6]:(d%3===0&&h>=9&&h<12)?['in:home',2.7,1.35]:h<16?null:(d%3===1&&h<17.5)?['out',16,-4.4]:h<18.5?['out',14.6,-13.4]:(bakeDay(d)&&h<22)?['out',19.7,-13.2]:h<24?['in:marcus',3.25,2.75]:['in:marcus',9.7,1.3],
 DEREK:()=>['out',VAN[0]-.9,VAN[1]+1.75], /* Derek is only ever in the van */
 RANGER:h=>h<11?['out',-22,-2.4]:h<17?['out',31,-8]:h<22?['out',-20,-13.4]:['in:ranger',9.7,1.3]};
const NIGHT={}; /* night-shift neighbors: NIGHT[id]=h=>awake */
const asleep=(id,h)=>h>=24&&!(NIGHT[id]&&NIGHT[id](h));

const LINES={
 ERIN:{m:["Morning, Will. Coffee's on. Louie already had his.","The beds out back need water before noon."],
  d:["Show them the light, Will. Even the little ones.","The whole street's warm today. I love this block.","Marcus parked on my tulips again. Tell him."],
  e:["Stay a minute. The moonblooms only open at dusk.","Game night tonight? I call the good controller."],
  n:["Long day. Come sit, the couch is warm.","Louie's snoring. Don't wake him."],
  c:["Heh... you're all smiley. Drink some water, babe.","Okay, okay. One more round, then bed."],
  g:["I'm really glad it's us. This street, this house. All of it."]},
 MARCUS:{m:["Bro. Six dogs, one truck, zero regrets.","Heading out on a job. I supervise."],
  d:["See one, send one, bro.","FLOW PROS, BABY."],
  e:["Hot tub's open. Don't tell Erin. ...Erin's right behind me, isn't she.","Dogs are fed. We gaming or what, bro?"],
  n:["One more match. One more, bro.","Long day, bro. You know the rule. See one, send one."],
  c:["Bro. What if the Lantern is just, like... a really big dab rig.","Brooo. You're cooked. Love that for you."],
  g:["Real talk, bro. Best street. Best crew. Don't tell Ranger I said that."]},
 DEREK:{m:["...Morning. Van's warming up. Marcus isn't.","Slept great. Van's got a good roof."],
  d:["I drive the van. That's my whole part."],
  e:["Business idea. Actually no. Marcus has the ideas. I drive.","Sit in the van a minute. The seats are good."],
  n:["*kkhhh* ...Hoo. Okay.","Marcus says I'm the best driver on the block. I'm the only driver on the block."],
  c:["...You good? You look good. Real good."],
  g:["You're alright, Will. You never ask me to drive anywhere."]},
 RANGER:{m:["Saw claw marks out past the woods again. Big ones.","Early start. The woods are quiet before the sprouts wake up."],
  d:["Keep the sprouts out of the pond, they float off.","Thornback's been sleeping better since the Lantern got fixed."],
  e:["Fire's going out back. Pull up a stump."],
  n:["Stars are out. Good night for stories."],
  c:["...You're staring at the fire like it owes you money."],
  g:["You keep this street warm, Will. Don't think nobody notices."]},
 THORNBACK:{m:["...zzz..."],d:["...mm. Warm. zzz..."],
  e:["Oh. Hello, little keeper. The Lantern is so warm tonight."],
  n:["I keep watch at night. Nobody steals the light on my street.","I was set to guard a light, long ago. This one will do."],
  c:["...You smell like a campfire. I like it."],
  g:["Warm. Finally warm. Because of you."]},
 LOUIE:["Woof.","Is it pate time?","WOOF!","Much walk. Very good boy."]};

/* =====================================================================
   STATE + SAVE
   ===================================================================== */
const KEY0='hearthside3d.save.v1',OKEY='hearthside3d.opts.v1';let KEY=KEY0;
let opts={music:5,sfx:7,txt:1,day:1,haze:1,cam:1};
try{const o=JSON.parse(localStorage.getItem(OKEY)||'null');if(o)opts=Object.assign(opts,o)}catch(e){}
const saveOpts=()=>{try{localStorage.setItem(OKEY,JSON.stringify(opts))}catch(e){}};
const DAYSECS=[1.25,.8,.5],DAYNAMES=['RELAXED','NORMAL','QUICK'],TXTNAMES=['SLOW','NORMAL','FAST'],TXTSPD=[24,36,110];
function freshSave(){return{day:1,min:8*60,scene:'in:home',x:5.5,z:5,inv:{seed:6,treat:2,snack:1,kseed:1},
 hearts:{ERIN:6,MARCUS:5,DEREK:3,RANGER:2,SAV:2,MAMA:3,RUBY:2,THORNBACK:3},dogH:{},talked:{},gifted:{},
 shek:40,chat:[],unread:0,chatDone:{},j:{today:0,total:0,log:[]},callAt:0,
 plots:Array(6).fill(0).map(()=>({st:0,wet:false,f:0})),berries:[1,1,1,1],fridge:true,erinSeeds:false,seen:{},stats:{games:0,seshes:0,pets:0,tubs:0}};}
let S=null;
const hasSave=()=>{try{return !!localStorage.getItem(KEY)}catch(e){return false}};
function save(){if(!S||!P)return;saveP2();if(act!==0){const was=act;swapTo(0);S.scene=P.scene;S.x=+P.x.toFixed(2);S.z=+P.z.toFixed(2);swapTo(was);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}return}S.scene=P.scene;S.x=+P.x.toFixed(2);S.z=+P.z.toFixed(2);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s){S=Object.assign(freshSave(),s);return true}}catch(e){}return false;}
const hour=()=>S?S.min/60:19;
/* hooks: later files add to these so new features slot in without editing the core */
const HOOKS={};const on=(n,f)=>(HOOKS[n]||(HOOKS[n]=[])).push(f);
function hook(n,...a){const L=HOOKS[n];if(L)for(const f of L)f(...a);}
function hookAny(n,...a){const L=HOOKS[n];if(L)for(const f of L)if(f(...a))return true;return false;}

/* =====================================================================
   INPUT: keyboard, touch stick + buttons, Xbox controller. One set of actions.
   ===================================================================== */
const ACT=['left','right','up','down','a','b','x','y','menu','pocket','lb','rb'];
const held={},prev={},src={kb:{},touch:{},pad:{}},latch={};let device='kb',stick={x:0,y:0},padStick={x:0,y:0};
const KMAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',
 KeyZ:'a',KeyJ:'a',Space:'a',Enter:'a',KeyX:'b',KeyK:'b',ShiftLeft:'b',ShiftRight:'b',Backspace:'b',KeyC:'x',KeyL:'x',KeyI:'pocket',Tab:'pocket',
 KeyV:'y',KeyF:'y',Escape:'menu',KeyP:'menu',KeyQ:'lb',KeyE:'rb'};
addEventListener('keydown',e=>{const a=KMAP[e.code];if(a){if(!e.repeat)latch[a]=true;src.kb[a]=true;device='kb';e.preventDefault();audioOn()}});
addEventListener('keyup',e=>{const a=KMAP[e.code];if(a)src.kb[a]=false});
addEventListener('blur',()=>{for(const k in src.kb)src.kb[k]=false;for(const k in src.touch)src.touch[k]=false;stick.x=stick.y=0});
function bindBtn(id,a){const el=$(id);const on=e=>{e.preventDefault();src.touch[a]=true;latch[a]=true;el.classList.add('on');device='touch';audioOn();try{el.setPointerCapture(e.pointerId)}catch(_){}};
 const off=()=>{src.touch[a]=false;el.classList.remove('on')};el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('lostpointercapture',off);}
bindBtn('bA','a');bindBtn('bB','b');bindBtn('bX','x');bindBtn('bY','y');bindBtn('bMenu','menu');bindBtn('bPocket','pocket');
(()=>{const dp=$('dpad'),kn=dp.querySelector('b');let pid=null;
 const set=e=>{const b=dp.getBoundingClientRect();let x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
  stick.x=Math.abs(x)<.18?0:x;stick.y=Math.abs(y)<.18?0:y;kn.style.left=(30+x*30)+'%';kn.style.top=(30+y*30)+'%';
  const was={u:src.touch.up,d:src.touch.down,l:src.touch.left,r:src.touch.right};src.touch.left=x<-.5;src.touch.right=x>.5;src.touch.up=y<-.5;src.touch.down=y>.5;
  if(src.touch.up&&!was.u)latch.up=true;if(src.touch.down&&!was.d)latch.down=true;if(src.touch.left&&!was.l)latch.left=true;if(src.touch.right&&!was.r)latch.right=true;};
 const clr=()=>{pid=null;stick.x=stick.y=0;src.touch.left=src.touch.right=src.touch.up=src.touch.down=false;kn.style.left=kn.style.top='30%'};
 dp.addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;device='touch';audioOn();try{dp.setPointerCapture(pid)}catch(_){}set(e)});
 dp.addEventListener('pointermove',e=>{if(e.pointerId===pid)set(e)});dp.addEventListener('pointerup',clr);dp.addEventListener('pointercancel',clr);})();
addEventListener('touchstart',()=>{if(!document.body.classList.contains('touch')){document.body.classList.add('touch');device='touch';fit()}},{passive:true});
let tapA=false;cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){device='touch';audioOn();tapA=true}});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
function pollPad(){const p=src.pad;for(const k of ACT)p[k]=false;padStick.x=padStick.y=0;let gps=[];try{gps=navigator.getGamepads?navigator.getGamepads():[]}catch(e){}
 for(const gp of gps){if(!gp)continue;const b=i=>gp.buttons[i]&&gp.buttons[i].pressed,ax=gp.axes[0]||0,ay=gp.axes[1]||0;
  if(Math.hypot(ax,ay)>.22){padStick.x=ax;padStick.y=ay}
  const st={left:b(14)||ax<-.5,right:b(15)||ax>.5,up:b(12)||ay<-.5,down:b(13)||ay>.5,a:b(0),b:b(1),x:b(2),y:b(3),menu:b(9),pocket:b(8),lb:b(4),rb:b(5)};
  for(const k of ACT)if(st[k]){p[k]=true;if(device!=='pad')device='pad';audioOn()}}}
function pollInput(){if(coop){coopPoll();return}pollPad();for(const k of ACT){prev[k]=held[k];held[k]=!!(src.kb[k]||src.touch[k]||src.pad[k]||latch[k]);if(latch[k]&&prev[k]&&!src.kb[k]&&!src.touch[k]&&!src.pad[k])prev[k]=false;latch[k]=false}
 if(tapA){held.a=true;prev.a=false;tapA=false}}
const pressed=a=>held[a]&&!prev[a];
function moveVec(){if(coop&&moveOverride)return moveOverride;let x=(src.kb.right?1:0)-(src.kb.left?1:0),y=(src.kb.down?1:0)-(src.kb.up?1:0);
 if(padStick.x||padStick.y){x=padStick.x;y=padStick.y}else if(src.pad.left||src.pad.right||src.pad.up||src.pad.down){x=(src.pad.right?1:0)-(src.pad.left?1:0);y=(src.pad.down?1:0)-(src.pad.up?1:0)}
 if(stick.x||stick.y){x=stick.x;y=stick.y}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}return{x,y,l:Math.min(1,l)};}
const GLYPH={kb:{a:'Z',b:'X',x:'C',y:'V',menu:'ESC',pocket:'I',up:'UP',down:'DOWN'},pad:{a:'A',b:'B',x:'X',y:'Y',menu:'MENU',pocket:'VIEW',up:'UP',down:'DOWN'},touch:{a:'A',b:'B',x:'X',y:'Y',menu:'MENU',pocket:'PHONE',up:'UP',down:'DOWN'}};
const BCOL={a:'#3aa858',b:'#e23b5e',x:'#2f7fd0',y:'#e8b820'};
GLYPH.kb1=Object.assign({},GLYPH.kb,{pocket:'TAB'});GLYPH.kb2={a:'L',b:'K',x:'J',y:'U',menu:'P',pocket:'O',up:'UP',down:'DOWN'};
/* split screen: each half shows its own player's buttons (the arrow-keys player is not told to press Z) */
const glDev=()=>{if(typeof coop==='undefined'||!coop||typeof cut!=='undefined'&&cut)return device;const d=act===1?coop.d2:coop.d1;return d==='touch'?'touch':d.startsWith('pad')?'pad':d};
const gl=a=>(GLYPH[glDev()]||GLYPH[device])[a];
function btnTag(a,x,y){const s=gl(a),w=Math.max(9,tw(s,1)+5);r('#181020',x-1,y-1,w+2,11);r(BCOL[a]||'#3a3050',x,y,w,9);text(s,x+3,y-1,1,a==='y'?'#2a2238':'#ffffff',null);return w+3;}
function prompt(parts,x,y){let cx=x;for(const [a,l] of parts){cx+=btnTag(a,cx,y);if(l){text(l,cx,y-1,1,'#fff8e0');cx+=tw(l,1)+8}}return cx-x;}
function promptW(parts){let w=0;for(const [a,l] of parts)w+=Math.max(9,tw(gl(a),1)+5)+3+(l?tw(l,1)+8:0);return w;}

/* =====================================================================
   AUDIO: a soft looping tune and blips (Web Audio, no files)
   ===================================================================== */
let ac=null,mGain=null,nextNote=0,step=0;
function audioOn(){if(ac){if(ac.state==='suspended')ac.resume();return}try{ac=new (window.AudioContext||window.webkitAudioContext)();mGain=ac.createGain();mGain.connect(ac.destination);setVol()}catch(e){ac=null}}
function setVol(){if(mGain)mGain.gain.value=Math.pow(opts.music/10,1.6)*.5;}
function snd(f,d=.08,f2=0,type='square',vol=.05){if(!ac||!opts.sfx)return;vol*=Math.pow(opts.sfx/10,1.4)*1.3;try{const o=ac.createOscillator(),ga=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const later=(f,ms)=>setTimeout(f,ms);
const SFX={blip:()=>snd(660,.04),ok:()=>{snd(784,.06);later(()=>snd(1046,.08),60)},back:()=>snd(330,.06),
 door:()=>{snd(180,.08,120,'triangle',.08);later(()=>snd(240,.06,0,'triangle',.06),90)},
 heart:()=>{snd(880,.07,0,'triangle',.06);later(()=>snd(1175,.12,0,'triangle',.06),80)},
 bark:hi=>{snd(hi?700:420,.06,hi?520:260,'sawtooth',.05);later(()=>snd(hi?640:380,.07,hi?480:240,'sawtooth',.045),90)},
 water:()=>{for(let i=0;i<5;i++)later(()=>snd(R(900,1600),.03,R(400,700),'sine',.04),i*40)},
 pluck:()=>snd(520,.05,900,'triangle',.07),hit:()=>{for(let i=0;i<6;i++)later(()=>snd(R(90,160),.12,60,'triangle',.03),i*70)}};
const mf=n=>440*Math.pow(2,(n-69)/12);
function tone(f,t,d,type,v){const o=ac.createOscillator(),ga=ac.createGain();o.type=type;o.frequency.value=f;ga.gain.setValueAtTime(0,t);ga.gain.linearRampToValueAtTime(v,t+.02);ga.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(ga);ga.connect(mGain);o.start(t);o.stop(t+d+.05);}
function music(){if(!ac||!opts.music||ac.state!=='running'||ko||(menu&&menu.k==='beat'))return;const TR=curTrack(),spb=60/TR.bpm/2;if(nextNote<ac.currentTime)nextNote=ac.currentTime+.05;
 while(nextNote<ac.currentTime+.3){const bar=(step>>3)%4,c=TR.ch[bar],i=step%8,night=hour()>=20;
  if(i===0){tone(mf(c[0]-12),nextNote,spb*7,'triangle',.11);c.forEach(n=>tone(mf(n),nextNote,spb*6,'sine',.025))}
  const arp=[0,2,1,3,2,1,3,2][i];if(i%2===0||!night)tone(mf(c[arp]+12),nextNote,spb*1.6,TR.lead,TR.lead==='square'||TR.lead==='sawtooth'?.018:.035);
  if(i===4&&Math.random()<.5)tone(mf(c[3]+24),nextNote,spb*2,'sine',.018);nextNote+=spb*(i%2?.92:1.08);step++;}}

/* =====================================================================
   THE STATIC STREET: built once into chunks (rebuilt when the windows light up)
   ===================================================================== */
const I3=()=>[1,0,0,0,0,1,0,0,0,0,1,0];
let WORLD=null,worldNight=-1,COLL=[];
function seal(M){const p=M.p;let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(let i=0;i<p.length;i+=3){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1]);z0=Math.min(z0,p[i+2]);z1=Math.max(z1,p[i+2])}
 M.bc=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];M.br=Math.hypot(x1-x0,y1-y0,z1-z0)/2;return M;}
function fence(x0,z0,x1,z1,col,coll){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.4)),dx=(x1-x0)/n,dz=(z1-z0)/n,c2=c3Mix(col,'#ffffff',.25);
 for(let i=0;i<n;i++){const ax=x0+dx*i,az=z0+dz*i,bx=ax+dx,bz=az+dz,mnx=Math.min(ax,bx)-.04,mxx=Math.max(ax,bx)+.04,mnz=Math.min(az,bz)-.04,mxz=Math.max(az,bz)+.04;
  c3Box(mnx,.25,mnz,mxx,.35,mxz,col,c2);c3Box(mnx,.62,mnz,mxx,.72,mxz,col,c2);
  c3Box(ax-.08,0,az-.08,ax+.08,.95,az+.08,col,c2);for(let k=1;k<4;k++){const px=ax+dx*k/4,pz=az+dz*k/4;c3Box(px-.05,.1,pz-.05,px+.05,.85,pz+.05,col,c2)}}
 c3Box(x1-.08,0,z1-.08,x1+.08,.95,z1+.08,col,c2);if(coll!==false)COLL.push({b:[Math.min(x0,x1)-.1,Math.min(z0,z1)-.1,Math.max(x0,x1)+.1,Math.max(z0,z1)+.1]});}
function houseMesh(h,lit){const cx=h.x;c3Push();c3T(cx,0,HZ);
 c3Box(-3.1,0,-2.3,3.1,.25,2.3,'#585068','#888098');
 if(h.log)for(let i=0;i<7;i++)c3Box(-3,.25+i*.34,-2.2,3,.25+i*.34+.33,2.2,h.wall[0],h.wall[1]);else c3Box(-3,.25,-2.2,3,2.6,2.2,h.wall[0],h.wall[1]);
 c3Box(-3.3,2.6,-2.5,3.3,2.72,2.5,h.roof[0],h.roof[1]);
 const a=c3C(h.roof[0]),b=c3C(h.roof[1]),wl=c3C(h.wall[1]),v=[[-3.3,2.72,-2.5],[3.3,2.72,-2.5],[3.3,2.72,2.5],[-3.3,2.72,2.5],[-3.3,4.2,0],[3.3,4.2,0]];
 let i=[c3V(...v[3],0,.86,.51,a),c3V(...v[2],0,.86,.51,a),c3V(...v[5],0,.86,.51,b),c3V(...v[4],0,.86,.51,b)];c3Q(i[0],i[1],i[2],i[3]);
 i=[c3V(...v[1],0,.86,-.51,a),c3V(...v[0],0,.86,-.51,a),c3V(...v[4],0,.86,-.51,b),c3V(...v[5],0,.86,-.51,b)];c3Q(i[0],i[1],i[2],i[3]);
 i=[c3V(...v[0],-1,0,0,wl),c3V(...v[3],-1,0,0,wl),c3V(...v[4],-1,0,0,wl)];c3F(i[0],i[1],i[2]);i=[c3V(...v[2],1,0,0,wl),c3V(...v[1],1,0,0,wl),c3V(...v[5],1,0,0,wl)];c3F(i[0],i[1],i[2]);
 c3Box(-3.35,4.1,-.12,3.35,4.28,.12,h.roof[0],h.roof[1]);
 /* door, step, path */
 c3Box(-.55,.25,2.2,.55,1.95,2.26,'#383048');c3Box(-.45,.25,2.22,.45,1.85,2.3,h.door,c3Mix(h.door,'#ffffff',.3));c3Box(.24,1,2.3,.32,1.08,2.35,'#f8e060','#fff8a0',.5);
 c3Box(-.8,0,2.2,.8,.16,2.8,'#888098','#b0a8c0');c3Box(-.55,0,2.8,.55,.03,4.4,'#c8b898','#e0d4b8');
 /* windows: lit at night */
 for(const s of[-1,1]){const wx=s*1.85;c3Box(wx-.62,.98,2.2,wx+.62,1.92,2.24,'#383048');c3Box(wx-.55,1.04,2.21,wx+.55,1.86,2.27,lit?'#f8d060':'#78b8e8',lit?'#fff8b0':'#c8e8f8',lit?1:.25);
  c3Box(wx-.03,1.04,2.27,wx+.03,1.86,2.3,'#383048');c3Box(wx-.55,1.42,2.27,wx+.55,1.48,2.3,'#383048');
  c3Box(wx-.66,.84,2.2,wx+.66,.98,2.48,'#6a4428','#a87048');for(let k=0;k<4;k++){c3Push();c3T(wx-.45+k*.3,1.04,2.36);c3Ball(.09,.07,.09,['#f85888','#f8e060','#ffffff','#a070e8'][(k+(h.x|0))&3],'#ffffff',5,2);c3Pop()}}
 /* side windows */
 for(const s of[-1,1])c3Box(s*3-.02,1.1,-.6,s*3+.02,1.8,.6,lit?'#f8d060':'#78b8e8',lit?'#fff8b0':'#c8e8f8',lit?1:.25);
 c3Box(1.5,3.1,-1.3,2.1,4.8,-.7,'#686078','#888098');c3Box(1.42,4.8,-1.38,2.18,4.92,-.62,'#484058','#585068');
 c3Pop();
 /* mailbox */
 c3Box(cx+2.35,0,-3.55,cx+2.45,1,-3.45,'#383048');c3Box(cx+2.2,1,-3.7,cx+2.6,1.28,-3.3,h.roof[0],h.roof[1]);
 COLL.push({b:[cx-3.15,HBACK-.1,cx+3.15,HFRONT+.05]});
 /* the backyard fence, with a gate gap on the east side */
 const fc=h.log?'#8a6440':'#f0ece0';
 const ye=cx+(h.ye||5.5),yb=h.yb||YARD1;fence(cx-5.5,YARD0,cx-3.1,YARD0,fc);fence(cx+3.1,YARD0,cx+3.4,YARD0,fc);fence(cx+5.4,YARD0,ye,YARD0,fc);
 fence(cx-5.5,YARD0,cx-5.5,yb,fc);fence(ye,YARD0,ye,yb,fc);fence(cx-5.5,yb,ye,yb,fc);
 /* gate posts */
 c3Box(cx+3.32,0,YARD0-.1,cx+3.48,1.25,YARD0+.1,'#583018','#8a5a3a');c3Box(cx+5.32,0,YARD0-.1,cx+5.48,1.25,YARD0+.1,'#583018','#8a5a3a');c3Box(cx+3.32,1.25,YARD0-.08,cx+5.48,1.37,YARD0+.08,'#583018','#8a5a3a');}
function lampPost(x,z,lit){c3Push();c3T(x,0,z);c3Cyl(6,.09,.07,0,2.9,'#282038','#484058');c3Box(-.24,2.9,-.24,.24,3.0,.24,'#282038');c3Box(-.18,2.55,-.18,.18,2.9,.18,lit?'#f8e070':'#c8c0b0',lit?'#fff8c0':'#e8e0d0',lit?1:.1);c3Pop();}
const LAMPS=[];for(let x=-30;x<=38;x+=11)LAMPS.push([x,(x/11|0)%2?-3.3:3.3]);
function buildWorld(lit){COLL=[];const CH={},CS=12,pickM=x=>{const k=Math.floor((x+80)/CS);return c3M=CH[k]||(CH[k]=c3New())};c3X=I3();c3XS=[];
 /* ground */
 const X0=-56,X1=60,Z0=-38,Z1=32,cs=2;
 for(let z=Z0;z<Z1;z+=cs)for(let x=X0;x<X1;x+=cs){pickM(x+1);const q=[[x,z],[x+cs,z],[x+cs,z+cs],[x,z+cs]].map(([px,pz])=>{const y=groundH(px,pz),k=.5+nz(px*1.7,pz*1.3)*.25+(c3Hs(px,pz,4)-.5)*.15,hi=smooth(.5,4,y);
   const c=c3Mix(c3Mix('#3c9848','#70c060',k),c3Mix('#2c6c3c','#4c8858',k),hi);return c3V(px,y,pz,0,1,0,c)});c3Q(q[0],q[3],q[2],q[1])}
 /* the road, the kerbs, the pavements, the plaza and the driveway */
 for(let x=-44;x<42;x+=CS/2){pickM(x+3);const x1=Math.min(42,x+CS/2);c3Box(x,-.1,-1.6,x1,.03,1.6,'#4c4458','#585068');c3Box(x,-.1,-3,x1,.1,-1.6,'#a8a098','#d0c8b8');c3Box(x,-.1,1.6,x1,.1,3,'#a8a098','#d0c8b8');
  for(let d=x+.6;d<x1;d+=3)c3Box(d,.03,-.07,d+1.4,.04,.07,'#f8d860','#f8d860',.3)}
 pickM(LANTERN[0]);c3Push();c3T(LANTERN[0],0,LANTERN[1]);c3Cyl(12,5.6,5.6,-.1,.05,'#a09888','#c8c0b0');c3Cyl(12,4,4,.05,.06,'#b8b0a0','#d8d0c0',0,0,0,0,1);c3Pop();
 c3Box(LANTERN[0]-1,-.1,3,LANTERN[0]+1,.05,4,'#a09888','#c8c0b0');
 pickM(21);c3Box(19.6,-.1,-9.6,22.8,.012,-3,'#787088','#988fa8');
 /* houses and yards */
 for(const h of HOUSES){pickM(h.x);houseMesh(h,lit);for(const [k,x,z] of h.yard){pickM(x);yardProp(k,x,z,h)}}
 /* street lamps */
 pickM(6.3);c3Box(DRIVE[0],-.1,DRIVE[2],DRIVE[1],.012,DRIVE[3],'#888098','#a8a0b8');
 pickM(VAN[0]);c3Box(VAN[0]-4.6,-.1,-10.6,VAN[0]+4.6,.012,-3,'#888078','#a8a090');for(const [k,x,z] of LOT){pickM(x);yardProp(k,x,z,null)}
 for(const [x,z] of LAMPS){pickM(x);lampPost(x,z,lit);COLL.push({c:[x,z,.25]})}
 /* benches round the Lantern */
 for(const [bx,bz,a] of [[-2.6,8.8,1.5708],[6.6,6.6,-.9]]){pickM(bx);bench(bx,bz,a)}
 /* the meadow: flowers and berry bushes; the pond across the road */
 for(let k=0;k<70;k++){const fx=26+c3Hs(k,1,9)*15,fz=-15+c3Hs(k,2,9)*11;pickM(fx);c3Box(fx-.02,0,fz-.02,fx+.02,.3,fz+.02,'#2c8030');c3Push();c3T(fx,.32,fz);c3Ball(.08,.06,.08,['#f8a0c8','#ffffff','#f8e060','#a8c8ff'][k%4],'#ffffff',5,2);c3Pop()}
 for(let k=0;k<50;k++){const fx=-2+c3Hs(k,3,7)*40,fz=4.5+c3Hs(k,4,7)*10;if(Math.hypot(fx-LANTERN[0],fz-LANTERN[1])<6.5||Math.hypot(fx-POND[0],fz-POND[1])<4.5)continue;pickM(fx);c3Box(fx-.02,0,fz-.02,fx+.02,.25,fz+.02,'#2c8030');c3Push();c3T(fx,.27,fz);c3Ball(.07,.05,.07,['#f8e060','#ffffff','#f8a0c8'][k%3],'#ffffff',4,2);c3Pop()}
 pickM(POND[0]);c3Push();c3T(POND[0],0,POND[1]);c3Cyl(12,3.6,3.6,-.1,.02,'#6a5030','#8a6840');c3Cyl(12,3.3,3.3,.02,.05,'#2860b0','#4890e0',.15);for(let k=0;k<5;k++){c3Push();c3T(Math.cos(k*1.3)*2.2,.06,Math.sin(k*1.3)*1.9);c3Cyl(6,.35,.35,0,.02,'#2c8030','#58c048',0,0,0,0,1);c3Pop()}c3Pop();COLL.push({c:[POND[0],POND[1],3.4]});
 /* trees round the edge */
 const T=[];for(let k=0;k<14;k++)T.push([-42-c3Hs(k,1,3)*8,-24+k*3.4]);for(let k=0;k<16;k++)T.push([-30+k*4.6+c3Hs(k,2,3)*2,-23-c3Hs(k,5,3)*4]);for(let k=0;k<14;k++)T.push([-30+k*5.2+c3Hs(k,6,3)*2,18+c3Hs(k,7,3)*4]);
 for(let k=0;k<8;k++)T.push([43+c3Hs(k,8,3)*6,-20+k*5]);T.push([23.6,14.8],[38,-2],[-6,12]);
 T.forEach(([x,z],k)=>{pickM(x);c3Tree(x,z,3+c3Hs(k,9,3)*2.4,k);COLL.push({c:[x,z,.5]})});
 for(let i=0;i<4;i++){const bx=28+i*3.4,bz=-6.5-(i%2)*2.5;COLL.push({c:[bx,bz,.7]})}
 /* backdrop: low hills far out */
 c3M=c3New();for(let k=0;k<9;k++){const a=k/9*6.283,x=Math.cos(a)*90,z=Math.sin(a)*80;c3Push();c3T(x,0,z);c3Cyl(7,26,6,0,14+(k%3)*6,'#2c5c3c','#58985c',0,1);c3Pop()}const back=c3M;
 hook('world',pickM);WORLD={chunks:Object.values(CH).filter(m=>m.t.length).map(seal),back};c3M=c3New();}
function bench(x,z,a){c3Push();c3T(x,0,z);c3RY(a);c3Box(-.8,.42,-.25,.8,.5,.25,'#8a5a34','#c89050');c3Box(-.8,.5,-.3,.8,.9,-.22,'#8a5a34','#c89050');for(const s of[-1,1])c3Box(s*.7-.05,0,-.25,s*.7+.05,.42,.25,'#383048');c3Pop();COLL.push({c:[x,z,.6]})}
function yardProp(k,x,z,h){switch(k){
 case 'tent':c3Push();c3T(x,0,z);c3Cyl(4,1.4,0,0,1.7,'#a85828','#e89048',0,1,.785);c3Box(-.25,0,1.0,.25,.9,1.02,'#3c2414');c3Pop();COLL.push({c:[x,z,1.2]});break;
 case 'fire':c3Push();c3T(x,0,z);for(let i=0;i<8;i++){const a=i/8*6.283;c3Push();c3T(Math.cos(a)*.6,0,Math.sin(a)*.6);c3Ball(.17,.12,.17,'#585068','#888098',5,2);c3Pop()}c3Box(-.4,0,-.06,.4,.12,.06,'#583018');c3Box(-.06,0,-.4,.06,.12,.4,'#583018');c3Pop();COLL.push({c:[x,z,.7]});break;
 case 'logs':for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){c3Push();c3T(x-.5+i*.45+j*.22,.2+j*.36,z);c3RX(1.5708);c3Cyl(6,.2,.2,-.7,.7,'#6a4428','#c89050');c3Pop()}COLL.push({c:[x,z,.9]});break;
 case 'stump':c3Push();c3T(x,0,z);c3Cyl(7,.32,.3,0,.42,'#5a3820','#c89050');c3Pop();break;
 case 'oldcouch':c3Push();c3T(x,0,z);c3Box(-1.2,0,-.45,1.2,.5,.45,'#7a3040','#a04858');c3Box(-1.2,.5,-.45,1.2,1.05,-.25,'#7a3040','#a04858');c3Box(-1.35,0,-.45,-1.1,.75,.45,'#6a2838','#904050');c3Box(1.1,0,-.45,1.35,.75,.45,'#6a2838','#904050');c3Pop();COLL.push({b:[x-1.4,z-.5,x+1.4,z+.5]});break;
 case 'grill':c3Push();c3T(x,0,z);c3Cyl(6,.05,.05,0,.8,'#383048');c3T(0,.8,0);c3Ball(.38,.25,.38,'#202028','#484050',7,3);c3Pop();COLL.push({c:[x,z,.4]});break;
 case 'pipes':for(let i=0;i<5;i++){c3Push();c3T(x,.1+(i%2)*.18,z-.4+i*.2);c3RZ(1.5708);c3Cyl(6,.08,.08,-1,1,'#b0b8c8','#e0e8f0');c3Pop()}break;
 case 'plot':c3Box(x-.55,0,z-.55,x+.55,.12,z+.55,'#4a2c18','#6a4428');break;
 case 'can':c3Push();c3T(x,0,z);c3Cyl(7,.18,.18,0,.38,'#3878c0','#78b8f0');c3T(.2,.25,0);c3RZ(-.8);c3Cyl(4,.04,.04,0,.35,'#3878c0');c3Pop();break;
 case 'bench':bench(x,z,0);break;
 case 'hammock':for(const s of[-1,1])c3Box(x+s*1.4-.07,0,z-.07,x+s*1.4+.07,1.4,z+.07,'#583018','#8a5a3a');c3Push();c3T(x,.75,z);c3Ball(1.35,.22,.42,'#c03030','#e8c868',7,3,0,0,.55);c3Pop();COLL.push({b:[x-1.5,z-.3,x+1.5,z+.3]});break;
 case 'blooms':c3Box(x-3.4,0,z-1.4,x+3.4,.1,z+1.4,'#4a2c18','#6a4428');COLL.push({b:[x-3.4,z-1.4,x+3.4,z+1.4]});break;
 case 'doghouse':c3Push();c3T(x,0,z);c3Box(-.6,0,-.6,.6,.9,.6,'#c04838','#e06050');c3Cyl(4,.95,0,.9,1.5,'#284878','#5080b8',0,1,.785);c3Box(-.25,0,.6,.25,.6,.62,'#181020');c3Pop();COLL.push({c:[x,z,.75]});break;
 case 'pool':c3Push();c3T(x,0,z);c3Cyl(10,1.1,1.1,0,.3,'#e06898','#f8a0c8');c3Cyl(10,.95,.95,.3,.31,'#4890e0','#a8d8ff',.2,0,0,0,1);c3Pop();COLL.push({c:[x,z,1.1]});break;
 case 'bowls':for(let i=0;i<6;i++){c3Push();c3T(x-1.25+i*.5,0,z);c3Cyl(6,.16,.2,0,.1,DOGS[i+1].col,DOGS[i+1].col2);c3Pop()}break;
 case 'tub':COLL.push({c:[x,z,1.5]});break;
 case 'patio':case 'planter':case 'realtor':savYard(k,x,z);break;
 case 'grow':COLL.push({b:[x-.75,z-.75,x+.75,z+.75]});break;
 }}

/* =====================================================================
   ROOMS: the doll's-house cutaway, after Sprouts TV's c3Room
   ===================================================================== */
const ROOMS={};
const FSZ={speaker:[.6,.6],fridge:[.8,.7],counter:[1.9,.7],shelf:[1.6,.6],tv:[.6,1.9],rig:[.8,1],couch:[1.1,2.8],rug:[0,0],dogbed:[0,0],bed:[1.8,2.3],plant:[.5,.5],stove:[1.1,1.1],rocker:[.8,.8],table:[1.4,1.1],desk:[1.6,.8],beanbag:[.8,.8],poster:[0,0],tools:[1.6,.6],dogbeds:[0,0]};
function roomMesh(h,night){const k=h.id+(night?'n':'d')+(h.home&&S?(S.rig||'')+'v'+(S.decorV||0):'');if(ROOMS[k])return ROOMS[k];c3M=c3New();c3X=I3();c3XS=[];const coll=[];
 const [W1,W2]=h.inWall,[F1,F2]=h.floor,WD='#6a4428',WL='#c89050';
 for(let i=0;i<11;i++)if(!(h.home&&S&&homeFloor(i)))c3Box(i,-.2,0,i+1,0,7,i%2?F1:c3Mix(F1,'#000000',.06),i%2?F2:c3Mix(F2,'#000000',.06));
 if(h.home&&S)homeWalls();else{c3Box(-.3,0,-.3,11.3,3.3,0,W1,W2);c3Box(-.3,0,0,0,3.3,7,c3Mix(W1,'#000000',.08),W2);c3Box(11,0,0,11.3,3.3,7,c3Mix(W1,'#000000',.08),W2);}
 c3Box(0,0,0,11,.6,.05,'#7a4c28','#a87040');c3Box(0,0,0,.05,.6,7,'#7a4c28','#a87040');c3Box(10.95,0,0,11,.6,7,'#7a4c28','#a87040');
 c3Box(-.3,-.2,7,4.5,.35,7.25,'#383048','#585068');c3Box(6.5,-.2,7,11.3,.35,7.25,'#383048','#585068');c3Box(4.6,0,6.35,6.4,.03,7,'#3c8840','#78c870');
 for(const wx of[4.4,8]){c3Box(wx-.1,1.4,0,wx+1.4,2.7,.06,WD,WL);const pc=night?'#283868':'#88d0f8',p2=night?'#101838':'#c8e8ff';c3Box(wx,1.5,.05,wx+1.3,2.6,.09,pc,p2,night?.5:.9);c3Box(wx+.62,1.5,.08,wx+.68,2.6,.11,WD);c3Box(wx,2.02,.08,wx+1.3,2.08,.11,WD);
  c3Box(wx-.22,1.35,.06,wx+.06,2.75,.12,h.roof[0],h.roof[1]);c3Box(wx+1.24,1.35,.06,wx+1.52,2.75,.12,h.roof[0],h.roof[1])}
 c3Box(5.52,2.75,3.5,5.58,3.3,3.56,'#383048');c3Box(5.3,2.45,3.3,5.8,2.78,3.76,night?'#f8e060':'#d8c060',night?'#fff8a0':'#f0e090',night?1:.3);
 for(const f of h.furn){if(f.lift)continue;furn(f[0],f[1],f[2],f[3]||0,h,night);const s=FSZ[f[0]];if(s&&s[0])coll.push([f[1]-s[0]/2,f[2]-s[1]/2,f[1]+s[0]/2,f[2]+s[1]/2])}
 if(h.home&&S)decorInRoom(coll);hook('room',h,coll,night);
 const M=c3M;c3M=c3New();return ROOMS[k]={M,coll};}
function furn(k,x,z,a,h,night){const WD='#6a4428',WL='#c89050';c3Push();c3T(x,0,z);c3RY(a);switch(k){
 case 'fridge':c3Box(-.4,0,-.35,.4,1.9,.35,'#d0d0d8','#f4f4f8');c3Box(-.41,1.2,.3,.41,1.22,.37,'#a8a8b8');c3Box(.25,1.35,.35,.31,1.7,.4,'#888098');c3Box(.25,.5,.35,.31,1,.4,'#888098');c3Box(-.25,1.5,.36,-.05,1.65,.38,'#f85888');c3Box(-.2,1.3,.36,0,1.42,.38,'#58c048');break;
 case 'counter':c3Box(-.95,0,-.35,.95,.85,.35,'#a87848','#c89868');c3Box(-1,.85,-.38,1,.92,.38,'#d8d0c0','#f0e8e0');c3Box(.1,.92,-.2,.6,.94,.2,'#585068');c3Box(-.7,.92,-.15,-.45,1.15,.1,'#c04848','#e07070');c3Box(-.3,.92,-.1,-.15,1.1,.05,'#58c048','#a0e080');break;
 case 'shelf':c3Box(-.8,0,-.3,.8,2,.3,WD,WL);for(let j=0;j<4;j++){c3Box(-.75,.1+j*.48,-.25,.75,.14+j*.48,.28,'#4a2c18');for(let i=0;i<7;i++)c3Box(-.7+i*.2,.14+j*.48,-.2,-.55+i*.2,.46+j*.48-(i%3)*.05,.22,['#c04848','#3878d0','#58c048','#f8d030','#a070e8','#e88020','#40a8a0'][(i+j)%7])}break;
 case 'tv':c3Box(-.3,0,-.95,.3,.55,.95,WD,WL);c3Box(-.08,.55,-.9,.08,1.45,.9,'#181420','#282030');c3Box(.08,.6,-.82,.1,1.4,.82,'#283058','#405090',.5);c3Box(.1,.55,-.5,.25,.62,-.15,'#e8e8f0');c3Box(.25,.58,-.25,.26,.6,-.22,'#58c048','#58c048',1);break;
 case 'rig':c3Box(-.4,0,-.5,.4,.42,.5,WD,WL);c3Box(-.42,.42,-.52,.42,.47,.52,'#8a5a34','#c89050');c3Push();c3T(0,.47,0);rigMesh(h.home&&S?S.rig||'bubbler':'bubbler');c3Pop();c3Box(-.3,.47,.25,-.15,.5,.4,'#888098');break;
 case 'couch':{const cc=h.couch?h.couch:h.home?['#a04838','#d87858']:h.id==='marcus'?['#384870','#6878a0']:['#5a4a38','#8a7458'];c3Box(-.5,0,-1.4,.5,.45,1.4,cc[0],cc[1]);c3Box(.2,.45,-1.4,.5,1.05,1.4,cc[0],cc[1]);c3Box(-.5,0,-1.55,.5,.75,-1.3,cc[0],cc[1]);c3Box(-.5,0,1.3,.5,.75,1.55,cc[0],cc[1]);
  for(const zz of[-.85,0,.85])c3Box(-.45,.45,zz-.4,.2,.58,zz+.4,c3Mix(cc[1],'#ffffff',.15),c3Mix(cc[1],'#ffffff',.25));c3Box(0,.58,.7,.18,.9,1.1,'#f8e060','#fff0a0');break;}
 case 'rug':c3Disc(0,.03,0,1.9,[176,64,56],1,2,1.2);c3Disc(0,.035,0,1.5,[240,168,104],1,2,.95);break;
 case 'dogbed':c3Cyl(8,.5,.5,0,.16,'#a03838','#e06060');c3Cyl(8,.36,.36,.16,.2,'#f8e8d0','#fff8e8',0,0,0,0,1);break;
 case 'dogbeds':for(let i=0;i<6;i++){c3Push();c3T(-1.6+(i%3)*1.6,0,-.7+((i/3)|0)*1.4);const s=i===4?.6:1;c3Cyl(8,.45*s,.45*s,0,.14,DOGS[i+1].col,c3Mix(DOGS[i+1].col,'#ffffff',.4));c3Cyl(8,.32*s,.32*s,.14,.17,'#f8e8d0','#fff8e8',0,0,0,0,1);c3Pop()}break;
 case 'bed':c3Box(-.9,0,-1.15,.9,.35,1.15,WD,WL);c3Box(-.9,0,-1.25,.9,1,-1.1,WD,WL);c3Box(-.85,.35,-1.1,.85,.5,1.1,'#f0e0c0','#ffffff');c3Box(-.86,.5,-.4,.86,.56,1.12,h.home?'#9070d0':h.roof[0],h.home?'#c0a8f0':h.roof[1]);c3Box(-.6,.5,-1,.6,.64,-.6,'#ffffff');break;
 case 'plant':c3Cyl(6,.2,.26,0,.4,'#a05030','#d07848',0,1);c3T(0,.4,0);c3Cyl(5,.05,.04,0,.6,'#3c2414','#6a4428');c3T(0,.85,0);c3Ball(.38,.45,.38,'#286838','#58a868',6,4);break;
 case 'stove':c3Box(-.5,0,-.5,.5,.9,.5,'#383848','#585868');c3Box(-.12,.9,-.12,.12,3.3,.12,'#383848','#585868');c3Box(-.32,.2,.5,.32,.65,.52,'#f08030','#f8e060',.9);break;
 case 'rocker':c3Box(-.35,.4,-.35,.35,.48,.35,WD,WL);c3Box(-.35,.48,-.35,-.28,1.2,.35,WD,WL);for(const s of[-1,1])c3Box(-.42,0,s*.3-.04,.42,.06,s*.3+.04,'#4a2c18');for(const s of[-1,1])c3Box(-.05,.06,s*.3-.04,.05,.4,s*.3+.04,'#4a2c18');break;
 case 'table':c3Box(-.7,.7,-.55,.7,.78,.55,WD,WL);for(const sx of[-.6,.6])for(const sz of[-.45,.45])c3Box(sx-.04,0,sz-.04,sx+.04,.7,sz+.04,'#4a2c18');c3Push();c3T(.2,.78,0);c3Cyl(6,.12,.1,0,.18,'#e8e0d0','#ffffff');c3Pop();break;
 case 'desk':c3Box(-.8,.72,-.4,.8,.8,.4,WD,WL);for(const sx of[-.72,.72])c3Box(sx-.04,0,-.35,sx+.04,.72,.35,'#4a2c18');c3Box(-.4,.8,-.25,.4,1.35,-.2,'#181420');c3Box(-.36,.85,-.2,.36,1.3,-.18,'#203048','#3878d0',.7);c3Box(-.35,.8,.05,.25,.83,.25,'#383048');break;
 case 'beanbag':c3Ball(.42,.32,.42,'#c03868','#f070a0',7,3,0,0,.75);break;
 case 'poster':c3Box(-.6,1.3,0,.6,2.3,.04,'#1c4a98','#2a6ad0');c3Box(-.5,1.6,.03,.5,1.9,.06,'#e88020','#f8c060',.3);c3Box(-.45,1.4,.03,.45,1.5,.06,'#ffffff');break;
 case 'speaker':c3Box(-.3,0,-.3,.3,1.1,.3,'#202028','#383848');c3Push();c3T(0,.75,.3);c3RX(1.5708);c3Cyl(8,.18,.18,0,.02,'#585868','#787888');c3Pop();c3Push();c3T(0,.3,.3);c3RX(1.5708);c3Cyl(8,.12,.12,0,.02,'#585868','#787888');c3Pop();c3Box(-.05,1,.3,.05,1.04,.32,'#58d878','#58d878',1);break;
 case 'studio':savFurn('studio');break;
 case 'tools':c3Box(-.8,0,-.3,.8,1.8,.3,'#585868','#787888');for(let j=0;j<3;j++)c3Box(-.75,.3+j*.55,-.25,.75,.34+j*.55,.28,'#383848');c3Box(-.6,.34,-.1,-.1,.6,.2,'#e88020','#f8c060');c3Push();c3T(.3,.9,0);c3RZ(1.5708);c3Cyl(6,.07,.07,-.35,.35,'#c8c8d8','#ffffff');c3Pop();c3Box(-.5,1.44,-.05,.5,1.5,.05,'#c02848');break;
 }c3Pop();}
function roomFit(){const k='f'+c3H;if(ROOMS[k])return ROOMS[k];const asp=c3H/c3W,ratio=Math.max(.6,Math.min(1.2,.5+(asp-.56)*1.15)),b0=18,b1=c3H-30;let out=[20,ratio];
 for(let b=10;b<46;b+=.4){c3Cam(5.5,b*ratio,b,5.5,.7,3.1,38);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,ok=true;for(const x of[-.3,11.3])for(const y of[-.2,3.3])for(const z of[-.3,7.25]){const q=c3Proj(x,y,z);if(!q){ok=false;continue}x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
  if(ok&&x0>=1&&x1<=c3W-1&&y1-y0<=b1-b0){out=[b,ratio];break}}return ROOMS[k]=out;}
function c3Proj(x,y,z){const dx=x-c3CE[0],dy=y-c3CE[1],dz=z-c3CE[2],zc=dx*c3CF[0]+dy*c3CF[1]+dz*c3CF[2];if(zc<.2)return null;return[c3W/2+(dx*c3CR[0]+dz*c3CR[2])*c3FL/zc,c3H/2-(dx*c3CU[0]+dy*c3CU[1]+dz*c3CU[2])*c3FL/zc]}

/* =====================================================================
   WORLD STATE
   ===================================================================== */
let state='title',time=0,P=null,camYaw=0,camPos=null,fade=0,fadeTo=null,toasts=[],parts=[],chill=0,talk=null,cut=null,menu=null,ball=null,pocketSel=0,placeT=0,placeName='';
let dogs=[],buds=[],npc={},louieAway=false;
const inside=()=>P.scene.startsWith('in:'),curHouse=()=>HB[P.scene.slice(3)];
function initWorld(){
 dogs=DOGS.map((d,i)=>({...d,x:P.x-1,z:P.z+.6,ang:0,st:'wander',t:R(0,3),say:null,pet:0,scene:d.owner==='WILL'?P.scene:'out',mv:0,walk:0,tx:0,tz:0}));
 dogs.slice(1).forEach(d=>{d.x=R(11.5,23);d.z=R(-19,-11)});
 buds=[];for(let i=0;i<10;i++){const x=R(27,40),z=R(-14,-4);buds.push({type:i%6,x,z,hx:x,hz:z,t:R(0,4),ang:R(0,6),hop:0,a:i,heart:0,follow:0,mv:0})}
 for(let i=0;i<6;i++){const a=i/6*6.283;buds.push({type:(i+2)%6,x:LANTERN[0]+Math.cos(a)*3.2,z:LANTERN[1]+Math.sin(a)*3.2,hx:LANTERN[0]+Math.cos(a)*3.2,hz:LANTERN[1]+Math.sin(a)*3.2,t:R(0,4),ang:a,hop:0,a:i+20,heart:0,follow:0,mv:0})}
 npc={};}
/* where each person is right now, with a little wander round their spot */
function people(sc){const out=[],h=hour();for(const id in SCHED){if(coop&&id==='ERIN')continue;const p=SCHED[id](h,S.day);if(!p||p[0]!==sc)continue;let n=npc[id];if(!n||n.sc!==sc||n.hx!==p[1]||n.hz!==p[2])n=npc[id]={id,sc,x:p[1],z:p[2],hx:p[1],hz:p[2],t:R(1,4),ang:Math.PI,mv:0,walk:0};out.push(n)}if(coop&&PLAYERS)for(const Q of[P,...otherPlayers()])if(Q.who==='ERIN'&&Q.scene===sc)out.push({id:'ERIN',player:1,sc,x:Q.x,z:Q.z,hx:Q.x,hz:Q.z,ang:Q.ang,mv:0,walk:0});return out;}
const truckHere=()=>SCHED.MARCUS(hour(),S.day)!==null,vanHere=()=>true;
const tubOpen=()=>{const h=hour();return(h>=16&&h<24)||!!(S&&S.talked&&S.talked.emberTub)};

/* ---------- things you can use, in the current scene ---------- */
function objs(){const out=[];
 if(inside()){const h=curHouse();out.push({k:'exit',x:5.5,z:6.8,r:.9,label:'GO OUTSIDE',up:1,dn:1,h});h.furn.forEach(([k,x,z],i)=>{const L=FLAB[k];if(L&&!h.furn[i].lift)out.push({k,x,z,r:FREACH[k]||1.1,label:L,h,i})});decorObjs(h,out);hook('objsIn',h,out);return out}
 for(const h of HOUSES){out.push({k:'door',x:h.x,z:HFRONT+.45,r:.8,label:'GO INSIDE',up:1,h});out.push({k:'mail',x:h.x+2.4,z:-3.5,r:.7,label:'MAILBOX',h});
  let pi=0;for(const [k,x,z] of h.yard){const L=YLAB[k];if(L)out.push({k,x,z,r:YREACH[k]||1.1,label:L,h,pi:k==='plot'?pi:-1});if(k==='plot')pi++}}
 choreObjs(out);hook('objsOut',out);out.push({k:'car',x:CAR[0]-1.3,z:CAR[1]+.2,r:1.4,label:'ERRANDS WITH ERIN'});
 for(const [k,x,z] of LOT)out.push({k,x,z,r:YREACH[k]||1.1,label:YLAB[k],h:null});
 out.push({k:'lantern',x:LANTERN[0],z:LANTERN[1],r:2.1,label:'GREAT LANTERN'});
 out.push({k:'bench',x:-2.6,z:8.8,r:1,label:'SIT'});out.push({k:'bench',x:6.6,z:6.6,r:1,label:'SIT'});
 if(truckHere())out.push({k:'truck',x:TRUCK[0]-1.3,z:TRUCK[1]+1,r:1.5,label:'THE TRUCK'});
 out.push({k:'van',x:VAN[0]+.4,z:VAN[1]+1.6,r:1.6,label:'THE VAN'});
 for(let i=0;i<4;i++)out.push({k:'bush',x:28+i*3.4,z:-6.5-(i%2)*2.5,r:1.2,i,label:'PICK BERRIES'});
 out.push({k:'pond',x:POND[0],z:POND[1]-3.4,r:1.4,label:'POND'});
 return out;}
const FLAB={speaker:'SPEAKER',fridge:'FRIDGE',counter:'KITCHEN',shelf:'READ',tv:'GAME',rig:'DAB SESH',couch:'SIT',dogbed:"LOUIE'S BED",dogbeds:'DOG BEDS',bed:'SLEEP',plant:'WATER PLANT',stove:'WARM UP',rocker:'SIT',table:'TABLE',desk:'COMPUTER',beanbag:'SIT',poster:'POSTER',tools:'TOOLS'};
const FREACH={couch:1.4,bed:1.6,dogbeds:2.4,tv:1.3,rig:1.1};
const YLAB={grow:'GROW TENT',tent:'TENT',fire:'CAMPFIRE',logs:'WOODPILE',stump:'SIT',oldcouch:'SIT',grill:'GRILL',pipes:'PIPES',plot:'BED',can:'WATERING CAN',bench:'SIT',hammock:'NAP',blooms:'MOONBLOOMS',doghouse:'DOGHOUSE',pool:'DOG POOL',ball:'THROW BALL',bowls:'FILL BOWLS',tub:'HOT TUB'};
const YREACH={grow:1.7,grill:1.6,tub:2.7,blooms:2.9,hammock:1.6,oldcouch:1.6,tent:1.8,logs:1.4};

/* =====================================================================
   UPDATE
   ===================================================================== */
function toast(s){toasts.push({s,t:3})}
function heartFx(x,y,z,n=1){for(let i=0;i<n;i++)parts.push({x:x+R(-.3,.3),y:y+R(0,.3),z:z+R(-.3,.3),vy:R(.8,1.3),t:1.4+i*.15})}
function addHeart(id,n){S.hearts[id]=clamp((S.hearts[id]||0)+n,0,10);}
function give(item,n=1){S.inv[item]=(S.inv[item]||0)+n;}
function take(item){if(!S.inv[item])return false;S.inv[item]--;if(!S.inv[item])delete S.inv[item];return true;}
function goScene(sc,x,z,ang){fadeTo={sc,x,z,ang,pl:act};SFX.door();}
let doorGrace=0;
function doGo(){const wasAct=act;if(fadeTo.pl!==undefined)swapTo(fadeTo.pl);doorGrace=.8;const {sc,x,z,ang}=fadeTo;P.scene=sc;P.x=x;P.z=z;P.ang=ang===undefined?P.ang:ang;P.sit=null;dogs.forEach(d=>{if(d.leash&&sc!=='out')unleash(d)});if(P.place)dropBack();if(P.tool&&sc!=='out'){P.tool=null;toast('YOU PUT THE '+'TOOL BACK.')}fadeTo=null;fade=1;camPos=null;
 if(sc==='in:sav')S.seen.savHouse=1;const L=dogs[0];if(!L.stay&&(!coop||(P.who||'WILL')===louieLeadWho())){L.scene=sc;L.x=x-.8;L.z=z+.4}showPlace();louieEnter();save();swapTo(wasAct);}
function showPlace(){placeName=inside()?curHouse().name:P.z<YARD0+.2?(HOUSES.find(h=>P.x>h.x-5.6&&P.x<h.x+(h.ye||5.5)+.1)||{name:'A'}).name+' (BACKYARD)':'HEARTHSIDE STREET';placeT=2.6;}
function newDay(){growLawn();growDay();coinDay();louiePick();S.day++;S.min=7*60;S.talked={};S.j.today=0;S.chatDone={};S.callAt=0;ring=null;S.gifted={};S.fridge=true;S.berries=[1,1,1,1];S.erinSeeds=false;
 S.plots.forEach(p=>{if(p.st>0&&p.st<3&&p.wet)p.st++;if(p.leaf&&p.st>0&&p.st<3)p.st++;p.leaf=0;p.wet=false});chill=0;P.scene='in:home';P.x=8.2;P.z=2.8;P.ang=0;P.sit=null;camPos=null;dogs[0].scene='in:home';dogs[0].x=7.4;dogs[0].z=3.2;hook('day');save();showPlace();}
function blocked(x,z){const rr=.32;
 if(inside()){if(x<.35||x>10.65||z<.45)return true;if(z>6.75&&!(x>4.7&&x<6.3))return true;for(const b of roomMesh(curHouse(),isNight()).coll)if(x>b[0]-rr&&x<b[2]+rr&&z>b[1]-rr&&z<b[3]+rr)return true;return false}
 if(x<-41||x>42||z<-20.5||z>16.5)return true;
 for(const c of COLL){if(c.b){const b=c.b;if(x>b[0]-rr&&x<b[2]+rr&&z>b[1]-rr&&z<b[3]+rr)return true}else if(Math.hypot(x-c.c[0],z-c.c[1])<c.c[2]+rr)return true}
 if(Math.hypot(x-LANTERN[0],z-LANTERN[1])<1.6||Math.hypot(x-THORN[0],z-THORN[1])<2.1)return true;
 if(truckHere()&&x>TRUCK[0]-1.1&&x<TRUCK[0]+1.1&&z>TRUCK[1]-2.6&&z<TRUCK[1]+2.6)return true;
 if(yukonBlocks(x,z))return true;
 if(x>CAR[0]-.95&&x<CAR[0]+.95&&z>CAR[1]-1.75&&z<CAR[1]+1.75)return true;
 if(vanHere()&&x>VAN[0]-2.4&&x<VAN[0]+2.4&&z>VAN[1]-1&&z<VAN[1]+1)return true;
 return hookAny('blocked',x,z);}
function tryMove(o,dx,dz){if(blocked(o.x,o.z)){if(!o.owner&&!o.id){o.x+=dx;o.z+=dz}else{if(!blocked(o.x+dx,o.z))o.x+=dx;if(!blocked(o.x,o.z+dz))o.z+=dz}return} /* caught inside something: you can always walk out */if(!blocked(o.x+dx,o.z))o.x+=dx;if(!blocked(o.x,o.z+dz))o.z+=dz;}
/* getting up off a seat puts you on the nearest free spot, in front of it first */
function standUp(){P.sit=null;if(!blocked(P.x,P.z))return;for(const rr of[.9,1.2,1.6,2.1,2.7])for(let k=0;k<8;k++){const a=P.ang+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/4,x=P.x+Math.sin(a)*rr,z=P.z+Math.cos(a)*rr;if(!blocked(x,z)){P.x=x;P.z=z;return}}}
let lastYard=false,moveYaw=0;
function updatePlay(dt){
 S.min+=dt/DAYSECS[opts.day];if(S.min>=26*60){cut=mkCut(CUTS.passout(),()=>newDay());return}
 if(chill>0)chill=Math.max(0,chill-dt);
 chatTick();callTick();if(ring&&updateRing(dt))return;
 louieTick(dt);mamaTick(dt);
 if(playerTick(dt))return;
 if(coop&&PLAYERS&&!modalOn()){swapTo(1);useView(VIEWS.p2);const r2=playerTick(dt);swapTo(0);useView(modalOn()?VIEWS.all:VIEWS.p1);if(r2)return}
 tickClips(dt);achTick(dt);zoomTick(dt);hook('tick',dt);updateDogs(dt);updateBuds(dt);updateNPCs(dt);if(ball)updateBall(dt);}
/* everything one player does in a frame. In split screen this runs once per player, with P swapped in. */
function playerTick(dt){if(placeT>0)placeT-=dt;
 if(pressed('menu')){openMenu('pause');return true}
 if(pressed('x')){openMenu('pocket');return true}
 if(pressed('pocket')){openMenu('phone');return true}
 if(!inside()){if(pressed('lb'))camYaw-=Math.PI/4;if(pressed('rb'))camYaw+=Math.PI/4}
 if(placeTick())return true;if(hookAny('playerTick',dt))return true;
 const near=nearest(),mv=moveVec();
 if(P.sit){if(pressed('b')||pressed('a')||mv.l>.5){standUp();SFX.back()}}
 else{
  if(mv.l<.1||inside())moveYaw=inside()?0:camYaw;const yaw=moveYaw; /* the stick keeps its meaning until you let go, even when the camera swings */const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  const mx=rx*mv.x-fx*mv.y,mz=rz*mv.x-fz*mv.y;P.run=held.b;const sp=(P.run?6.6:4.2)*(chill>0?.88:1)*(inside()?.85:1)*(S.fit?1.06:1);
  if(mv.l>.1){tryMove(P,mx*sp*dt,mz*sp*dt);const ta=Math.atan2(mx,mz);let d=ta-P.ang;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;P.ang+=d*Math.min(1,dt*12);P.walk+=dt*(P.run?1.5:1)*mv.l;P.mv=1}else P.mv=0;
  if(inside()&&P.z>6.7&&P.x>4.7&&P.x<6.3&&mv.y>.3){const h=curHouse();goScene('out',h.x,HFRONT+1.3,0);return true}
  if(doorGrace>0)doorGrace-=dt;
  if(near&&((near.o&&near.o.up&&doorGrace<=0&&pressed(near.o.dn?'down':'up'))||(pressed('a')&&!(near.o&&near.o.up&&doorGrace>0)))){interact(near);if(modalOn())return true}
  louieY(dt);
 }
 /* the camera swings round when you go behind a house */
 if(!inside()){const yard=P.z<YARD0+.6;if(yard!==lastYard){lastYard=yard;camYaw=yard?Math.PI:0;showPlace()}}
 choreTick(dt);return false;}
const onCouch=n=>{if(!inside())return false;const c=curHouse().furn.find(f=>f[0]==='couch');return c&&Math.abs(n.hx-c[1])<.6&&Math.abs(n.hz-c[2])<1.5};
function updateNPCs(dt){for(const n of people(P.scene)){if(n.player)continue;if(n.id==='MARCUS'&&P.scene==='out'&&marcusMowing()){const m=marcusMowPos();n.x=m.x;n.z=m.z;n.ang=m.ang;n.mv=1;n.walk+=dt;continue}if(travelling(n)||n.seat||n.chat>0){if(n.chat>0)n.chat-=dt;if(!travelling(n))n.mv=0;continue}if(asleep(n.id,hour())||onCouch(n)){n.mv=0;continue}
 const d=Math.hypot(P.x-n.x,P.z-n.z);if(d<2.2){n.mv=0;const ta=Math.atan2(P.x-n.x,P.z-n.z);n.ang+=(((ta-n.ang+9.42)%6.283)-3.14)*Math.min(1,dt*6);continue}
 n.t-=dt;if(n.t<0){const wr=n.id==='RUBY'?2.6:.8;n.t=R(n.id==='RUBY'?.8:2,n.id==='RUBY'?2.5:5);n.tx=n.hx+R(-wr,wr);n.tz=n.hz+R(-wr,wr)}
 if(n.tx!==undefined){const dx=n.tx-n.x,dz=n.tz-n.z,l=Math.hypot(dx,dz);if(l>.1){const s=Math.min(l,1.1*dt);n.x+=dx/l*s;n.z+=dz/l*s;n.ang=Math.atan2(dx,dz);n.mv=1;n.walk+=dt}else n.mv=0}}}
function dogsHere(){return dogs.filter(d=>d.scene===P.scene);}
function marcusDogScene(){const h=hour();return h>=21||h<7?'in:marcus':'out';}
const inMarcusYard=d=>d.x>10.9&&d.x<23.6&&d.z<YARD0-.4&&d.z>-19.8;
function updateDogs(dt,only){const ms=marcusDogScene();
 for(const d of dogs){if(only?d!==only:(d===dogs[0]&&louieAway))continue;if(d.say){d.say.t-=dt;if(d.say.t<=0)d.say=null}if(d.pet>0)d.pet-=dt;
  if(d.owner==='MARCUS'&&d.scene!==ms&&!d.lost){d.scene=ms;if(ms==='out'){d.x=R(12,23);d.z=R(-19,-11)}else{d.x=R(6,9);d.z=R(3.8,6)}}
  if(d.scene!==P.scene)continue;if(d.lost){d.mv=0;d.st='sit';continue}
  const mvTo=(tx,tz,sp)=>{const dx=tx-d.x,dz=tz-d.z,l=Math.hypot(dx,dz);if(l<.05)return 0;const s=Math.min(l,sp*(d.spd||1)*dt);const ox=d.x,oz=d.z;if(d.owner==='WILL')steerMove(d,dx/l,dz/l,s);else tryMove(d,dx/l*s,dz/l*s);
   if(d.owner==='MARCUS'&&!d.leash&&!inside()&&!inMarcusYard(d)){d.x=ox;d.z=oz}d.ang=Math.atan2(dx,dz);d.walk+=dt;return l};
  if(d.st==='fetch'&&ball){if(ball.land&&!ball.by){if(mvTo(ball.x,ball.z,4.6)<.5){ball.by=d;d.st='bring';dogs.forEach(o=>{if(o!==d&&o.st==='fetch'){o.st='wander';o.t=R(.5,2)}})}d.mv=1}else d.mv=0;continue}
  if(d.st==='bring'){const l=mvTo(P.x,P.z,3.6);d.mv=1;if(ball){ball.x=d.x+Math.sin(d.ang)*.5;ball.z=d.z+Math.cos(d.ang)*.5;ball.y=.45}if(l<1.1){d.st='sit';d.t=2;d.mv=0;ball=null;d.say={s:'!',t:1};SFX.heart();heartFx(d.x,1,d.z);bumpDog(d,1);toast(d.name+' BROUGHT THE BALL BACK!')}continue}
  if(d.owner==='WILL'&&d.stay){d.mv=0;d.st='sit';continue}
  if(d.owner==='WILL'&&d.hold>0){d.hold-=dt;d.mv=0;d.st='sit';continue}
  if(d.owner==='WILL'){const side=P.ang+2.2,tx=P.x+Math.sin(side)*1.1,tz=P.z+Math.cos(side)*1.1,l=Math.hypot(tx-d.x,tz-d.z);
   if(l>.5){mvTo(tx,tz,Math.min(l*3,P.run?7.4:4.9));d.mv=1;d.st='follow';d.t=1.5}else{d.mv=0;if(!P.mv){d.t-=dt;if(d.t<0)d.st='sit';d.ang+=(((Math.atan2(P.x-d.x,P.z-d.z)-d.ang+9.42)%6.283)-3.14)*Math.min(1,dt*4)}}
   if(l>9&&!inside()){d.x=P.x-1;d.z=P.z+.5}if(Math.random()<dt*.025&&!d.say)d.say={s:pick(LINES.LOUIE),t:2};continue}
  if(d.zoom>0&&d.scene==='out'){const za=time*3+d.s*7;mvTo(P.x+Math.cos(za)*2.2,P.z+Math.sin(za)*2.2,6.5);d.mv=1;continue}
  if(d.leash){leashFollow(d,dt,mvTo);continue}
  if(zoomT>0&&d.owner==='MARCUS'&&d.scene==='out'){const zi=DOGS.findIndex(q=>q.id===d.id),za=time*2.4+zi*1.05;mvTo(16+Math.cos(za)*3.4,-14.4+Math.sin(za)*3,6.5);d.mv=1;continue}
  d.t-=dt;if(d.t<0){d.t=R(1.5,4.5);if(Math.random()<(d.lazy?.8:.35)){d.st='sit';d.mv=0}else{d.st='wander';const near=Math.hypot(P.x-d.x,P.z-d.z)<5&&Math.random()<.45;d.tx=near?P.x+R(-1,1):inside()?R(5,10):R(11.5,23);d.tz=near?P.z+R(-1,1):inside()?R(3,6.3):R(-19.6,-10.6)}
   if(Math.random()<.16){d.say={s:d.bark,t:1.3};SFX.bark(d.s<.9)}}
  if(d.st==='wander'){const l=mvTo(d.tx,d.tz,1.8);d.mv=l>.1?1:0;if(l<=.1)d.st='sit'}else d.mv=0;}}
function bumpDog(d,n){S.dogH[d.id]=clamp((S.dogH[d.id]||0)+n,0,10);S.stats.pets++;}
function callLouie(){const L=dogs[0];if(L.scene!==P.scene){L.scene=P.scene;L.x=P.x-1;L.z=P.z+1}L.say={s:'WOOF!',t:1.2};SFX.bark(false);L.st='follow';
 dogsHere().filter(d=>d.owner==='MARCUS').forEach(d=>{d.st='wander';d.tx=P.x+R(-1,1);d.tz=P.z+R(-1,1);d.t=2});}
function updateBuds(dt){if(inside())return;for(const b of buds){b.t-=dt;if(b.heart>0)b.heart-=dt;if(b.hop>0)b.hop=Math.max(0,b.hop-dt*1.5);
 let tx=null,tz;if(b.follow>0){sproutHelp(b);b.follow-=dt;const side=P.ang+3.14+(b.a%3-1)*.6;tx=P.x+Math.sin(side)*1.6;tz=P.z+Math.cos(side)*1.6}
 else{if(b.t<0){b.t=R(1,3.5);if(Math.random()<.5){b.tx=b.hx+R(-2,2);b.tz=b.hz+R(-2,2)}else b.tx=undefined}if(b.tx!==undefined){tx=b.tx;tz=b.tz}}
 if(tx!==null){const dx=tx-b.x,dz=tz-b.z,l=Math.hypot(dx,dz);if(l>.2){const s=Math.min(l,(b.follow>0?3.2:.9)*dt);if(!blocked(b.x+dx/l*s,b.z+dz/l*s)){b.x+=dx/l*s;b.z+=dz/l*s}b.ang=Math.atan2(dx,dz);b.mv=1}else b.mv=0}else b.mv=0}}
function updateBall(dt){if(ball.by)return;ball.vy-=12*dt;ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;ball.y+=ball.vy*dt;
 if(ball.x<11.2||ball.x>23.5){ball.vx=-ball.vx;ball.x=clamp(ball.x,11.2,23.5)}if(ball.z>YARD0-.5||ball.z<-19.7){ball.vz=-ball.vz;ball.z=clamp(ball.z,-19.7,YARD0-.5)}
 if(ball.y<=.12){ball.y=.12;if(Math.abs(ball.vy)>1.5){ball.vy=-ball.vy*.45;ball.vx*=.6;ball.vz*=.6}else{ball.vy=0;ball.vx*=.9;ball.vz*=.9;ball.land=true}}}

/* ---------- what's in reach ---------- */
function nearest(){let best=null,bd=1e9;const fx=Math.sin(P.ang),fz=Math.cos(P.ang);
 const consider=(o,x,z,reach)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d>reach)return;const facing=d>.01?(dx*fx+dz*fz)/d:1,score=d-facing*.5;if(score<bd){bd=score;best=o}};
 for(const n of people(P.scene))if(!n.player)consider({npc:n.id,n},n.x,n.z,1.6);
 if(!inside()&&Math.hypot(P.x-THORN[0],P.z-THORN[1])<3.3)consider({npc:'THORNBACK'},THORN[0],THORN[1],3.3);
 for(const d of dogsHere())if(d.owner!=='WILL')consider({dog:d},d.x,d.z,1.2);
 if(!inside())for(const b of buds)consider({bud:b},b.x,b.z,.9);
 for(const o of objs())consider({o},o.x,o.z,o.r);
 if(!best&&!P.mv){const L=dogs[0];if(L.scene===P.scene&&Math.hypot(L.x-P.x,L.z-P.z)<1.3)best={dog:L}}return best;}
function nearLabel(n){if(!n)return null;if(n.npc)return [['a','TALK'],['x','GIFT']];if(n.dog)return [['a',n.dog.owner==='WILL'||n.dog.scene==='out'?n.dog.name:'PET '+n.dog.name]];if(n.bud)return [['a','PET SPROUT']];
 const o=n.o;let l=o.label;
 if(o.k==='plot'){const p=S.plots[o.pi];l=p.st===0?(S.inv.seed?'PLANT':'NO SEEDS'):p.st===3?'HARVEST':p.wet?'WATERED':'WATER'}
 if(o.k==='bed'&&!o.h.home)l='BED';else if(o.k==='bed'&&hour()<20)l='BED (SLEEP AFTER 8 PM)';if(o.k==='bush'&&!S.berries[o.i])l='PICKED';
 if(o.k==='tv')l=friendsHere().length?'GAME NIGHT':'PLAY GAMES';if(o.k==='counter'&&o.h.home)l='COOK WITH ERIN';if(o.k==='desk'&&o.h.home)l='WILL-OS';if(o.k==='grow'){const G=S.grow||{st:0};l=G.st===0?'GROW TENT':G.st===4?'HARVEST':G.wet?'GROWING':'WATER THE PLANT'}if(o.k==='tub'&&!tubOpen())l='HOT TUB (EVENINGS)';
 if(o.k==='van'&&!asleep('DEREK',hour()))l='HANG IN THE VAN';if(o.k==='grill'&&o.h&&o.h.id==='marcus'&&bakeNow())l='COOKOUT BAKE-OUT';
 return o.up?[[o.dn?'down':'up',l]]:[['a',l]];}
function friendsHere(){return people(P.scene).map(n=>n.id).filter(id=>id!=='WILL'&&!asleep(id,hour()));}

/* =====================================================================
   INTERACTIONS
   ===================================================================== */
function say(who,s){talk={who,lines:Array.isArray(s)?s.slice():[s],i:0,t:0,then:null};}
function interact(n){
 if(n.npc)return talkTo(n.npc);
 if(n.dog){if(hookAny('dog',n.dog))return;if(!dogMenu(n.dog))petDog(n.dog);return}
 if(n.bud){hook('bud');const b=n.bud;b.heart=1.4;b.hop=.5;b.follow=30;SFX.pluck();heartFx(b.x,.8,b.z);return;}
 return interact2(n);}
function petDog(d){{d.st='sit';d.t=2.5;d.mv=0;d.pet=1.5;d.say={s:pick(['<3',d.bark,'!']),t:1.2};SFX.heart();heartFx(d.x,.9*d.s,d.z);if(DOGS.find(q=>q.id===d.id).pet&&!S.talked['dog_'+d.id])toast(DOGS.find(q=>q.id===d.id).pet);
  if(!S.talked['dog_'+d.id]){S.talked['dog_'+d.id]=1;bumpDog(d,1)}
  if(d.owner==='MARCUS'&&!S.seen['dog_'+d.id]){S.seen['dog_'+d.id]=1;toast('MET '+d.name+'! ('+DOGS.slice(1).filter(q=>S.seen['dog_'+q.id]).length+'/6)')}return;}}
function interact2(n){
 const o=n.o,h=o.h,mine=h&&h.home;hook('touch',o);if(savInteract(o))return;if(hookAny('use',o))return;
 switch(o.k){
  case 'door':goScene('in:'+h.id,5.5,5.3,Math.PI);break;
  case 'exit':goScene('out',h.x,HFRONT+1.3,0);break;
  case 'mail':if(h.home&&dogs[0].scene===P.scene){dogs[0].say={s:'WOOF!',t:1.5};SFX.bark(false);later(()=>toast('LOUIE BARKS AT THE MAIL. PERSONALLY.'),200)}if(!h.home){say(null,'Not your mail, Will.');break}if(S.day%3===0&&!S.talked.mail){S.talked.mail=1;give('seed',3);say(null,"A seed packet from Erin's mom! +3 SEEDS")}else say(null,'Junk mail. And a flyer: FLOW PROS. WE SEND IT.');break;
  case 'lantern':say(null,[pick(['The Great Lantern hums, warm and gold.','The Lantern ticks quietly, like a stove cooling down.','Up close, the Lantern smells faintly of cedar and rain.','A moth circles the Lantern, decides against it, and leaves.','The Lantern\'s glow leans toward you a little. Probably the wind.','Somebody has left a dandelion at the base of the Lantern. Somebody always does.']),pick(['For as long as anyone can remember, it has kept this valley warm and bright.','Nobody installed it. Nobody fixes it. It just keeps going.','Thornback watches you touch it with one half-open eye. He allows it.','The brass is warm, even on cold mornings.'])]);break;
  case 'bench':case 'stump':case 'rocker':case 'beanbag':case 'oldcouch':case 'couch':P.sit={x:o.x,z:o.z};P.x=o.x-(o.k==='couch'?.05:0);P.z=o.z;if(o.k==='couch')P.ang=-1.5708;if(o.k!=='couch')say(null,'You sit down. Nice.');break;
  case 'truck':truckRide();break;
  case 'van':vanMenu();break;
  case 'decor':decorUse(o);break;
  case 'speaker':say(null,"Marcus's speaker. It only plays BAKE-OUT FUNK. It has never played anything else.");break;
  case 'bush':if(S.berries[o.i]){S.berries[o.i]=0;give('berry',2);SFX.pluck();toast('+2 BERRIES')}else say(null,'Picked clean. They grow back overnight.');break;
  case 'pond':say(null,chill>0?['You stare at the pond.','The pond stares back.','...Deep.']:'Little fish dart under the lily pads.');break;
  case 'stove':say(null,'The wood stove crackles. Ranger keeps it going all winter.');break;
  case 'shelf':say(null,pick(['"Squire\'s Woods: A Field Guide." Half the pages are dog-eared.','"Tracks and Claws." There\'s a pressed leaf inside.','A photo album. Every picture has Louie in it.']));break;
  case 'plant':say(null,'You water the plant. It perks up a little.');SFX.water();break;
  case 'desk':if(mine)openPC();else say(null,'Not your computer.');break;
  case 'poster':say(null,'FLOW PROS. WE SEND IT.');break;
  case 'table':say(null,'A mug of something that was hot this morning.');break;
  case 'fridge':if(h.id==='marcus'){if(!S.talked.mfridge){S.talked.mfridge=1;give('treat',2);say('MARCUS',"Bro, grab the dog treats. Top shelf. Not the bottom shelf, that's mine.")}else say(null,'Hot sauce, dog treats, and nineteen cans of something orange.');break}
   if(!mine){say(null,"Not your fridge, Will.");break}
   if(S.fridge){S.fridge=false;give('snack');give('treat');SFX.ok();toast('+1 SNACK  +1 DOG TREAT')}else say(null,'Empty till tomorrow. Someone ate the leftovers.');break;
  case 'counter':if(mine)cookMenu();else say(null,'A clean counter. Suspiciously clean.');break;
  case 'grow':growAct();break;
  case 'tv':tvMenu();break;
  case 'rig':rigMenu(h);break;
  case 'car':errands();break;
  case 'dogbed':feedLouie();break;
  case 'dogbeds':say(null,"Six dog beds: PRINCE, BISCUIT, NOVA, CHEECH, PEANUT, DIESEL. PEANUT's is the size of a muffin.");break;
  case 'tools':if(people(P.scene).some(p=>p.id==='MARCUS'))say('MARCUS','Bro. Work tools. Hands off the pipe wrench.');else say(null,'Pipe wrenches, fittings, a torch. Plumbing boss gear.');break;
  case 'bed':if(!mine){say(null,"That's not your bed.");break}if(hour()<20){say(null,"It's too early to sleep. (After 8 PM.)");break}{const sl=CUTS.sleep();if(Math.random()<.45)sl.splice(2,0,...dreamShots());cut=mkCut(sl,()=>newDay())}break;
  case 'plot':plotAct(S.plots[o.pi]);break;
  case 'can':say(null,'The watering can. Use it on a bed by walking up and pressing '+gl('a')+'.');break;
  case 'hammock':if(hour()>=12&&hour()<20){S.min+=60;say(null,'You nap in the hammock for an hour. Louie naps under it.')}else say(null,'A hammock. Best after lunch.');break;
  case 'blooms':if(hour()>=18.5&&hour()<22)cut=mkCut(CUTS.blooms());else say(null,'The moonbloom bed. They only open at dusk.');break;
  case 'tent':say(null,"Ranger's tent. A sign says KNOCK. There's no door.");break;
  case 'fire':if(hour()>=17){S.min+=30;if(people('out').some(p=>p.id==='RANGER')){say('RANGER',pick(["Long ago, the Lantern cracked. The sprouts carried the light back. Every last bit.","They say Thornback was the scariest thing in the valley. Then he got cold. Funny, huh?"]));if(!S.talked.fire){S.talked.fire=1;addHeart('RANGER',1)}}else say(null,'You warm your hands by the fire.')}else say(null,'Cold ashes. Ranger lights it at sundown.');break;
  case 'logs':say(null,'A tidy woodpile. Every log faces the same way.');break;
  case 'pipes':say(null,'Spare pipe. "For a job," says Derek. There has never been a job.');break;
  case 'grill':if(h&&h.id==='marcus'&&bakeNow()){bakeout();break}say(null,h&&h.id==='marcus'?'Burgers Friday. Marcus supervises the grill.':'A grill. It smells like last Friday.');break;
  case 'doghouse':say(null,'A doghouse. Nobody sleeps in it. Everybody sleeps on Marcus.');break;
  case 'pool':say(null,"A kiddie pool full of slobbery water. NOVA thinks it's hers.");break;
  case 'ball':throwBall();break;
  case 'bowls':if(!S.talked.bowls){S.talked.bowls=1;dogsHere().filter(d=>d.owner==='MARCUS').forEach(d=>{d.say={s:'!!',t:1.5};bumpDog(d,1)});SFX.ok();toast('YOU FILLED SIX BOWLS')}else say(null,'Already full. Six dogs are watching you anyway.');break;
  case 'tub':hotTub();break;
  case 'mower':case 'edger':toolToggle(o.k);break;
 }}
function talkTo(id){const h=hour(),L=LINES[id];hook('talk',id);
 if(id!=='THORNBACK'&&asleep(id,h)){say(id,'...zzz...');return}
 if(id==='THORNBACK'&&h>=9&&h<17){say(id,'...zzz... (He\'s curled up by the Lantern, warm as toast.)');return}
 const first=!S.talked[id];let pool;
 if(chill>0&&L.c&&Math.random()<.7)pool=L.c;else if(S.hearts[id]>=9&&L.g&&Math.random()<.3)pool=L.g;else pool=h<10?L.m:h<17?L.d:h<21?L.e:L.n;
 let line=bagPick(id,pool||L.d);
 if(id==='ERIN'&&!S.erinSeeds&&h<13){S.erinSeeds=true;give('seed',3);line+=' Here, three more seed packets.'}
 if(id==='SAV'&&P.scene==='in:sav'&&h>=18&&h<21&&!S.talked.savTape&&!first&&savTape())return;
 if(id==='MARCUS'&&marcusMowing())line=pick(["Bro. I do my own lawn. You do yours. That's the rule.","Don't touch my edges. I edge my own edges.","Look at these lines, bro. Stripes. I supervise myself."]);
 if(id==='ERIN'&&shaggy()&&Math.random()<.5)line=pick(["The lawn's getting shaggy, Will. Mower's out back by the gate.","Louie got lost in the grass again. Mow the lawn, babe."]);
 if(id==='MARCUS'&&P.scene==='in:home')line=pick(["Bro. Your pipes are a crime scene. I supervise.","Don't watch me work, it's weird. ...Okay you can watch.","Who did this plumbing? A J did this plumbing."]);
 if(id==='MARCUS'&&Math.random()<.3)later(()=>jCall(pick(J_REASONS)),50);
 if(id==='MARCUS'&&dogs[0].scene===P.scene&&Math.hypot(dogs[0].x-P.x,dogs[0].z-P.z)<4)dogs[0].say={s:pick(['-_-','...','HMPH']),t:2.2};
 if(id==='MARCUS'&&first&&S.day===1)line="Bro! Meet the crew: PRINCE, BISCUIT, NOVA, CHEECH, PEANUT, DIESEL. Six dogs. DIESEL's slow, don't rush him. I supervise.";
 say(id,line);if(first){S.talked[id]=1;addHeart(id,1);talk.then=()=>{const n=npc[id];heartFx(n?n.x:THORN[0],1.8,n?n.z:THORN[1]);SFX.heart()}}}
function plotAct(p){
 if(p.st===0){if(take('seed')){p.st=1;p.wet=false;p.f=RI(0,S.day>3?3:2);SFX.pluck();toast('PLANTED')}else say('ERIN',"Out of seeds. I'll have more for you in the morning.");return}
 if(p.st===3){const f=FLOWERS[p.f];give(f);if(Math.random()<.6)give('seed');p.st=0;p.wet=false;SFX.ok();toast('+1 '+ITEMS[f].n);return}
 if(!p.wet){p.wet=true;SFX.water();toast('WATERED. IT GROWS OVERNIGHT.')}else say(null,'Already watered today.');}
function throwBall(){if(ball){say(null,'The ball is already out there.');return}const a=P.ang,sp=R(5,7);
 ball={x:P.x+Math.sin(a)*.5,z:P.z+Math.cos(a)*.5,y:1.2,vx:Math.sin(a)*sp,vz:Math.cos(a)*sp,vy:4,land:false,by:null};SFX.pluck();
 dogsHere().forEach(d=>{if(d.owner==='MARCUS'){d.st='fetch';d.say={s:pick(['!','BALL!',d.bark]),t:1.2}}});SFX.bark(true);}
function giveTo(id,item){if(hookAny('give',id,item))return;const it=ITEMS[item];if(id==='SAV'&&item==='bud'){say('SAV',"I'm good, bro. I don't smoke. Hydrate.");return}if(!it||!it.gift)return say(null,"They don't need that. Try a dog.");
 if(S.gifted[id]){say(id,"You already gave me something today. Save it!");return}
 take(item);S.gifted[id]=1;const love=it.love&&it.love.includes(id);addHeart(id,love?2:1);
 const thanks={ERIN:love?"Oh, Will. It's perfect. I'm putting it by the window.":"Aw, thank you!",MARCUS:love?"BRO. This is huge. You're the best, bro.":"Appreciate you, bro.",DEREK:love?"...Oh. For me? I'm gonna keep this in the van.":"Thanks, man.",
  RANGER:love?"Fresh berries. You know me too well.":"Thanks. I'll find a use for it.",THORNBACK:love?"...It glows like the Lantern. Thank you, little keeper.":"...Thank you."}[id];
 say(id,thanks);talk.then=()=>{const n=npc[id];heartFx(n?n.x:THORN[0],1.8,n?n.z:THORN[1],love?3:1);SFX.heart()};}
function giveDog(d,item){if(!ITEMS[item].dog&&item!=='snack')return say(null,"Dogs can't have that.");
 if(d.id==='louie'&&Math.random()<.25){d.say={s:'-_-',t:2};return say(null,'Louie sniffs it. Louie declines. You are being judged.')}take(item);d.st='sit';d.t=3;d.pet=2;d.say={s:'<3 <3',t:2};bumpDog(d,2);SFX.heart();heartFx(d.x,.9,d.z,3);toast(d.name+' LOVES YOU');}

/* ---------- hangouts: each one is a live 3D cutscene ---------- */
function gameNight(){const f=friendsHere();S.min+=60;S.stats.games++;f.forEach(id=>addHeart(id,1));cut=mkCut(f.length?CUTS.games(f):CUTS.solo());}
function dabSesh(h){const f=friendsHere();
 if(f.includes('RUBY')){say('MAMA',"Not with Ruby here. Absolutely not. Use your inside brain.");return}
 if(!h.home&&!f.includes(h.owner)){say(null,"Not your rig, Will. Wait for "+h.owner[0]+h.owner.slice(1).toLowerCase()+".");return}
 if(chill>150){say(null,"You're good. Real good. Maybe some water instead.");return}
 const spot=h.home?'WILL_COUCH':'MARCUS_COUCH';genSesh(spot,['WILL',...f.filter(id=>SPOTS[spot].allow.includes(id))]);}
function truckRide(){if(!truckHere()){say(null,"The truck's gone. Marcus is out on a job.");return}
 const east=P.x<26;cut=mkCut(CUTS.truck(east),()=>{P.x=east?34:LANTERN[0]+3.5;P.z=east?-3.6:3.8;P.ang=0;dogs[0].x=P.x-1;dogs[0].z=P.z;camPos=null;S.min+=20;if(!S.talked.truck){S.talked.truck=1;addHeart('MARCUS',1)}});}
function vanHang(){if(asleep('DEREK',hour())){say(null,"Derek's asleep in the van. The windows are fogged from the inside.");return}if(!S.talked.van){S.talked.van=1;addHeart('DEREK',1)}genSesh('VAN',['WILL','DEREK',...(people('out').some(p=>p.id==='MARCUS')?['MARCUS']:[])]);}
function hotTub(){if(!tubOpen()){say(null,"Marcus's hot tub. It's cold till the evening. The Embers heat it at sundown.");return}
 const f=friendsHere();S.min+=40;S.stats.tubs++;f.forEach(id=>addHeart(id,1));cut=mkCut(CUTS.tub(f));}

/* =====================================================================
   CUTSCENES: shots staged live in the 3D street, with Sprouts TV captions.
   A shot: cap [who, text], cam(t) -> [ex,ey,ez,tx,ty,tz,fov], sc (scene), env (optional), stage(t) (who stands where).
   ===================================================================== */
const SEAT=(h,i)=>[3.25,3.6-.85+i*.85]; /* couch cushions in a room */
function couchStage(h,f,o){return t=>{const crew=['WILL',...f].slice(0,4);if(crew.length>3){c3Push();c3T(4.45,0,5.2);c3Ball(.42,.18,.42,'#3878c0','#78b8f0',7,3);c3Pop()}crew.forEach((id,i)=>{const s=i<3?SEAT(h,i):[4.45,5.2];c3Person(s[0],s[1],-1.5708,Object.assign({},LOOK[id],{y:.22,sit:1,arms:o&&o.pads?.7+Math.sin(t*(9+i))*.15:0,up:o&&o.up?o.up(t,i):.05}))});
 c3Dog(1.3,5.2,.6,{y:0,sit:1,up:.2});if(o&&o.extra)o.extra(t);}}
const CUTS={
 opening:()=>[
  {cap:['',"Hearthside Street. One Lantern, one block, the whole crew."],env:'gold',cam:t=>[-26+t*4.4,7.5,12,-20+t*4.4,1,-6,52]},
  {cap:['ERIN',"Morning, Will. Louie's already at the door, and Marcus is already loud."],env:'dawn',cam:t=>[3.4+Math.sin(t*.3)*.4,1.8,.4,2.3,1.05,-4.4,44],stage:t=>{c3Person(2,-4.5,0,Object.assign({},C3ERIN,{up:.1}));c3Dog(3,-4,-.4,{sit:1,up:.2})}},
  {cap:['MARCUS',"BRO. Six dogs, one truck. I supervise."],env:'day',cam:t=>[20.6-t*.15,1.5,.8,18.6,.9,-4,48],stage:t=>{c3Person(18.6,-4.4,.3,Object.assign({},C3MARC,{arm:Math.sin(t*3)*.4+.6}));DOGS.slice(1).forEach((d,i)=>c3Dog(16.6+i*.7,-3.4+(i%2)*.5,Math.sin(t*2+i)*.6,{col:d.col,col2:d.col2,band:d.band,s:d.s,walk:i%2?t:0,sit:i%2?0:1}))}},
  {cap:['DEREK',"I drive the van. That's my whole part."],env:'day',cam:t=>[VAN[0]+2.6-t*.1,1.6,VAN[1]+5.6,VAN[0]-.6,1,VAN[1]+.5,46],van:2},
  {cap:['',"Ranger lives by the woods. Thornback sleeps by the Lantern. Nobody remembers who asked him to."],env:'gold',cam:t=>[5.4-t*.2,3,16.4,5,1.3,10,52],stage:t=>{c3Person(LANTERN[0]+.2,11.4,2.6,Object.assign({},C3RANG,{up:.1}))}},
  {cap:['ERIN',"Show them the light, Will. Welcome home."],env:'dusk',cam:t=>{const a=1.3+t*.06;return[LANTERN[0]+Math.cos(a)*9,3.4,LANTERN[1]+Math.sin(a)*9,LANTERN[0],2.2,LANTERN[1],52]},stage:t=>{c3Person(LANTERN[0]-.9,LANTERN[1]+2.4,2.8,Object.assign({},WILL_LOOK,{up:.3}));c3Person(LANTERN[0]+.6,LANTERN[1]+2.5,3.5,Object.assign({},C3ERIN,{up:.3}));c3Dog(LANTERN[0]-.1,LANTERN[1]+3.2,3.14,{sit:1,up:.3})}}],
 games:f=>{const h=curHouse(),st=couchStage(h,f,{pads:1}),cam=t=>[1.5+Math.sin(t*.2)*.3,2.1,6.6,2.6,.85,3.4,50],sh=(who,s)=>({cap:[who,s],sc:P.scene,cam,stage:st,tv:1});const L=[sh('',"The crew piles onto the couch. Somebody grabs the good controller.")];
  if(f.includes('MARCUS'))L.push(sh('MARCUS',pick(["Bro, you can't block every time. That's illegal, bro.","Run it back. RUN IT BACK, bro.","I had money on that, bro."])));
  if(f.includes('ERIN'))L.push(sh('ERIN',pick(["ERIN IS NOT HAVING IT.","A slow game is still a good game. ...I'm winning, by the way.","Will, stop button mashing. Oh. It's working."])));
  if(f.includes('DEREK'))L.push(sh('DEREK',"...I just pressed everything. Did I win?"));
  if(f.includes('RANGER'))L.push(sh('RANGER',"Never played one of these. ...How did I win?"));
  const w=pick(['WILL',...f]);L.push(sh('',w==='WILL'?"You take the last round. GG. Pushing to main.":w+" takes the final round. Rematch tomorrow."));
  L.push({cap:['',"Louie falls asleep on someone's feet. A good night."],sc:P.scene,cam:t=>[3.2+t*.1,2.2,6.4,2.6,.6,4.4,44],stage:couchStage(h,f),tv:1});return L;},
 solo:()=>{const h=curHouse();return[{cap:['',"You boot up a few rounds of Knockout. Louie watches the screen, unimpressed."],sc:P.scene,cam:t=>[1.5,2.1,6.6,2.6,.85,3.4,50],stage:couchStage(h,[],{pads:1}),tv:1},{cap:['WILL',"...GG. Shipped it."],sc:P.scene,cam:t=>[.9,1.3,4.6,3.2,1,3.6,44],stage:couchStage(h,[],{pads:1}),tv:1}];},
 sesh:f=>{const h=curHouse(),hit=k=>t=>{c3Push();c3T(1.75,0,3.6);if(t>.6&&t<2.4){c3Glow(.12,.62,0,.2,h.home?RIGS[S.rig||'bubbler'].glow:'#ff9040',.9)}c3Pop();if(k)for(let i=0;i<8;i++){const q=((t*.25+i/8)%1);c3Puff(1.9+Math.sin(i*2.3)*.8,1+q*2,3.6+Math.cos(i*1.7)*.8,(.2+q*.6)*k,.45*(1-q))}};
  const cam=t=>[.75,1.5,5.4-t*.05,3,.8,3.4,50],sh=(who,s,k)=>({cap:[who,s],sc:P.scene,cam,stage:couchStage(h,f,{extra:hit(k),up:(t,i)=>i===0&&t>.6&&t<2.4?-.2:.05})});
  const L=[];if(f.includes('MARCUS'))L.push(sh('MARCUS',"Long day, bro. You know the rule. See one, send one.",0));else if(f.includes('DEREK'))L.push(sh('DEREK',"Low temp. Slow pull. That's the whole trick.",0));else L.push(sh('',"You load up the rig. Low temp.",0));
  if(f.includes('ERIN'))L.push(sh('ERIN',"Small one, babe. We have plans tomorrow.",0));
  L.push(sh('WILL',"*kkhhh* ...",.6));
  if(f.includes('MARCUS'))L.push(sh('MARCUS',"That's seeing one. Now you send one, bro.",1));
  L.push(sh('',pick(["Will sends one. Will at once regrets how big a one he sent.","Everything goes soft and warm and slow. Nice.","Louie looks at you like he knows."]),1.2));
  if(f.includes('MARCUS'))L.push(sh('MARCUS',"Bro. What if the Lantern is just, like... a really big dab rig.",1));
  if(f.includes('DEREK'))L.push(sh('DEREK',pick(["...Hoo. Okay. That's the one.","I'm gonna go sit in the van. To think."]),.8));
  if(f.includes('ERIN'))L.push(sh('ERIN',pick(["Okay. Snacks, then games.","I love this couch. I love you. I love this couch."]),.7));return L;},
 van:()=>{const cam=t=>[VAN[0]+3.2-t*.08,2,VAN[1]+6.6,VAN[0]-.7,1,VAN[1]+.6,40],mar=people('out').some(p=>p.id==='MARCUS')?1:2,sh=(who,s,rip)=>({cap:[who,s],env:hour()<19?'gold':'dusk',cam,van:mar,rip});
  const L=[sh('',"Derek's van. FLOW PROS. The windows are fogged from the inside.",.4),sh('DEREK',"*kkhhh* ...Hoo. Okay. That's the one.",.9)];
  if(mar===1)L.push(sh('MARCUS',"Bro. BRO. Will! Perfect timing. Derek. Derek. It's Will.",.9),sh('MARCUS',"Business idea. A lazy river. Around the WHOLE street. Dews as lifeguards.",1));
  L.push(sh('DEREK',"I'm in. I drive the van. That's my whole part.",1));return L;},
 tub:f=>{const cam=t=>{const a=.9+t*.05;return[C3TUB[0]+Math.cos(a)*5,2.6,C3TUB[1]+Math.sin(a)*5,C3TUB[0],1,C3TUB[1],46]},crew=['WILL',...f].slice(0,4),
  stage=t=>{crew.forEach((id,i)=>{const a=i/crew.length*6.283+.5;c3Person(C3TUB[0]+Math.cos(a)*.75,C3TUB[1]+Math.sin(a)*.75,Math.atan2(-Math.cos(a),-Math.sin(a)),Object.assign({},LOOK[id],{y:.15,sit:1,up:.1}))});
   DOGS.slice(1,4).forEach((d,i)=>c3Dog(C3TUB[0]+2.2+i*.6,C3TUB[1]+1.4,-2.4,{col:d.col,col2:d.col2,band:d.band,s:d.s,sit:1,up:.3}))},
  sh=(who,s)=>({cap:[who,s],env:hour()<19?'gold':'night',cam,stage,tub:1});
  const L=[sh('',"Five Embers into the tub water. The tub warms right up. Marcus watched all of it.")];
  if(f.includes('MARCUS'))L.push(sh('MARCUS',"Bro. Hot sprouts. Cold water. I'm not a scientist. But I AM a plumber."));
  if(f.includes('MARCUS'))L.push(sh('MARCUS',"Hot tub's open. Don't tell Erin. ...Erin's right behind me, isn't she."));
  if(f.includes('ERIN'))L.push(sh('ERIN',"I'm literally in the tub, Marcus."));
  L.push(sh('',"Three dogs watch from the edge. They are not allowed in. They know why."));return L;},
 truck:east=>{const x0=east?TRUCK[0]:36,x1=east?36:TRUCK[0]+2,stage=t=>{const k=smooth(0,5,t),x=lerp(x0,x1,k);drawTruck(x,-.8,east?1.5708:-1.5708,true,t)};
  return[{cap:['MARCUS',"Get in, bro. Dogs in the back."],env:'day',cam:t=>[TRUCK[0]+4,2,-1,TRUCK[0],1,-5,44],stage:t=>drawTruck(TRUCK[0],TRUCK[1],0,true,0),noTruck:1},
   {cap:['',"Six dogs, ears flapping. Peanut is in the front seat somehow."],env:'day',cam:t=>{const k=smooth(0,5,t),x=lerp(x0,x1,k);return[x,2.4,5.5,x,1,-.8,48]},stage,noTruck:1},
   {cap:['MARCUS',"All gas, bro."],env:'day',cam:t=>{const k=smooth(0,5,t+5),x=lerp(x0,x1,k);return[x+(east?6:-6),1.6,2.6,x,1.2,-.8,44]},stage:t=>stage(t+5),noTruck:1}];},
 blooms:()=>[{cap:['ERIN',"Stay a minute, Will. They only do this at dusk."],env:'dusk',cam:t=>[C3GA[0]+.5,1.6,C3GA[1]+4.4,C3GA[0],.6,C3GA[1],46],blooms:t=>Math.min(1,t/4)},
  {cap:['',"One by one the moonblooms open, and the garden turns the colour of the Lantern on a good night."],env:'dusk',cam:t=>[C3GA[0]-2.4+t*.3,1.2,C3GA[1]+3,C3GA[0],.6,C3GA[1],42],blooms:t=>1},
  {cap:['ERIN',"Every evening. Whether anyone is watching or not. I like that about them."],env:'dusk',cam:t=>[C3GA[0]+3,1.5,C3GA[1]+2.6,C3GA[0]+1,.9,C3GA[1]+1.6,40],blooms:t=>1,stage:t=>{c3Person(C3GA[0]+1.4,C3GA[1]+1.8,3.4,Object.assign({},C3ERIN,{up:.15}));c3Person(C3GA[0]+.3,C3GA[1]+2,2.6,Object.assign({},WILL_LOOK,{up:.15}))}}],
 sleep:()=>{const bed=t=>{c3Person(9.4,1.4,0,Object.assign({},WILL_LOOK,{y:.22,lie:1,eyes:'sleepy'}));c3Person(10,1.4,0,Object.assign({},C3ERIN,{y:.22,lie:1,eyes:'sleepy'}));c3Dog(10.2,2.25,-2.4,{y:.5,sit:1,up:-.6,eyes:'sleepy',band:DOGS[0].band,s:.9})};return[
 {cap:['',"Will and Erin climb into bed. Louie hops up, uninvited, and lies down right between their feet."],sc:'in:home',room:1,night:1,cam:t=>[8,2.6,4.6,9.7,.5,1.3,46],stage:bed},
 {cap:['ERIN',pick(["Night, babe. ...Louie, that's my side. That's MY side.","Good day. Good street. Good dog. Mostly good dog.","Lights. Will. Lights. ...Thank you. Love you.","Tomorrow we do nothing. On purpose. Okay? Okay."])],sc:'in:home',room:1,night:1,cam:t=>[8.3,1.4,2.4,9.7,.5,.9,40],stage:bed},
  {cap:['',"Across the road, Thornback keeps watch by the Lantern."],env:'night',cam:t=>{const a=2.2+t*.05;return[LANTERN[0]+Math.cos(a)*10,3.2,LANTERN[1]+Math.sin(a)*10,LANTERN[0]+2,1.6,LANTERN[1],50]},thornUp:1},
  {cap:['',"A new day on Hearthside Street."],env:'dawn',cam:t=>[-20+t*2,6.5+t*.2,11,2,1,-6,52],title:1}]},
 passout:()=>[{cap:['',"Two in the morning. You doze off mid-sentence."],env:'night',cam:t=>[P.x+2,2,P.z+3,P.x,.6,P.z,46],stage:t=>c3Person(P.x,P.z,0,Object.assign({},WILL_LOOK,{lie:1}))},
  {cap:['',"Erin finds you, tucks a blanket over you, and Louie guards the snacks."],env:'night',cam:t=>[P.x+2,2,P.z+3,P.x,.6,P.z,46],stage:t=>{c3Person(P.x,P.z,0,Object.assign({},WILL_LOOK,{lie:1}));c3Person(P.x+1,P.z+.8,-2,Object.assign({},C3ERIN))}},
  {cap:['',"A new day on Hearthside Street."],env:'dawn',cam:t=>[-20+t*2,6.5+t*.2,11,2,1,-6,52],title:1}]};
function mkCut(shots,done){return{shots,i:0,t:0,tt:0,done:done||null};}
function updateCut(dt){const c=cut,s=c.shots[c.i];c.t+=dt;c.tt+=dt;const n=Math.floor(c.t*TXTSPD[opts.txt]),len=s.cap[1].length;
 if(pressed('menu')){finishCut();return}
 if(pressed('a')||pressed('b')){if(n<len)c.t=len/TXTSPD[opts.txt]+.01;else{c.i++;c.t=0;SFX.blip();if(c.i>=c.shots.length)finishCut()}}
 if(s.van&&c.t>.5&&c.t<.56)SFX.hit();}
function finishCut(){const d=cut.done;cut=null;camPos=null;SFX.ok();if(d)d();}
function updateTalk(dt){talk.t+=dt;const s=talk.lines[talk.i]||'',n=Math.floor(talk.t*TXTSPD[opts.txt]);
 if(pressed('a')||pressed('b')||pressed('x')){if(n<s.length)talk.t=s.length/TXTSPD[opts.txt]+.01;else{talk.i++;talk.t=0;SFX.blip();if(talk.i>=talk.lines.length){const f=talk.then;talk=null;if(f)f()}}}}

/* =====================================================================
   DRAWING THE 3D PICTURE
   ===================================================================== */
const ENVK=[[5,'night'],[6.5,'dawn'],[8.5,'day'],[16.5,'day'],[18,'gold'],[19.3,'dusk'],[20.6,'night'],[30,'night']];
function envAt(h){let i=0;while(i<ENVK.length-2&&ENVK[i+1][0]<=h)i++;const a=ENVK[i],b=ENVK[i+1];return c3Env(a[1],b[1],clamp((h-a[0])/(b[0]-a[0]),0,1));}
const nightF=h=>h>=20.6?1:h>=19.3?(h-19.3)/1.3:h<6.5?1-clamp((h-5)/1.5,0,1):0;
const isNight=()=>nightF(hour())>.5;
function drawTruck(x,z,ang,dogsIn,t){const K='#181420';c3Shadow(x,0,z,1.6);c3Push();c3T(x,(t?Math.abs(Math.sin(t*14))*.03:0),z);c3RY(ang);
 c3Box(-.85,.45,-2.2,.85,1.15,.5,'#284878','#5080b8');c3Box(-.88,.75,-2.22,.88,.86,.52,'#e88020','#f8c060');
 c3Box(-.85,.45,.5,.85,1.3,2.2,'#284878','#5080b8');c3Box(-.8,1.3,.55,.8,2.05,1.6,'#284878','#5080b8');c3Box(-.75,1.35,1.55,.75,1.95,1.62,'#5888b8','#a8d0f0');for(const s of[-1,1])c3Box(s*.81-.01,1.4,.7,s*.81+.01,1.92,1.45,'#5888b8','#a8d0f0');
 c3Box(-.6,.75,2.2,-.3,.95,2.25,'#f8e060','#fff8a0',.7);c3Box(.3,.75,2.2,.6,.95,2.25,'#f8e060','#fff8a0',.7);c3Box(-.9,.42,2.2,.9,.58,2.3,'#383048');
 c3Box(-.85,1.15,-2.2,-.7,1.35,.5,'#284878');c3Box(.7,1.15,-2.2,.85,1.35,.5,'#284878');c3Box(-.85,1.15,-2.2,.85,1.35,-2.05,'#284878');
 for(const wz of[-1.4,1.4])for(const s of[-1,1]){c3Push();c3T(s*.82,.42,wz);c3RZ(1.5708);c3Cyl(8,.42,.42,-.14,.14,K,'#383048',0,1);c3Pop()}
 if(dogsIn)DOGS.slice(1).forEach((d,i)=>c3Dog(-.4+(i%2)*.8,-1.8+((i/2)|0)*.75,(t?0:Math.sin(time*2+i)*.5)+(i%2?.3:-.3),{y:1.15,col:d.col,col2:d.col2,band:d.band,s:d.s*.75,sit:1,up:.2}));
 if(t){c3Person(-.35,1.05,0,Object.assign({},C3MARC,{y:.85,sit:1}));c3Person(.38,1.05,0,Object.assign({},WILL_LOOK,{y:.85,sit:1}))}
 c3Pop();}
function plotsMesh(){HB.home.yard.filter(y=>y[0]==='plot').forEach(([k,x,z],i)=>{const p=S.plots[i];if(p.wet)c3Box(x-.5,.12,z-.5,x+.5,.125,z+.5,'#2c1808','#3c2414');
 if(p.st===0)return;c3Box(x-.02,.12,z-.02,x+.02,.12+p.st*.18,z+.02,'#2c8030');if(p.st>=2){c3Box(x-.15,.3,z-.02,x,.33,z+.02,'#58c048');c3Box(x,.4,z-.02,x+.15,.43,z+.02,'#58c048')}
 if(p.st===3){const c=FCOL[FLOWERS[p.f]];c3Push();c3T(x,.7,z);c3Ball(.18,.1,.18,c[0],c[0],6,3,p.f===3?.6:0);c3T(0,.06,0);c3Ball(.06,.05,.06,c[1],c[1],4,2);c3Pop();if(p.f===3)c3Glow(x,.72,z,.35,'#a8c8ff',.35)}
 else if(!p.wet)c3Box(x+.2,.6,z-.05,x+.32,.72,z+.05,'#60b8f8','#a8d8ff',.8)});}
function drawOutdoorActors(o){const h=hour(),t=time,nf=nightF(h),near=(x,z,R)=>Math.hypot(x-c3CE[0],z-c3CE[2])<(R||46);
 c3Push();c3T(LANTERN[0],0,LANTERN[1]);c3Lantern(.6+nf*.6+Math.sin(t*9)*.03*nf,4);c3Pop();
 if(near(THORN[0],THORN[1]))c3Thorn(THORN[0],THORN[1],-1.9,{t,up:o.thornUp?1:(h>=17||h<9)?.6:0});
 for(const [x,z] of LAMPS)if(nf>.2&&near(x,z,40))c3Glow(x,2.7,z,.9,'#ffe890',.45*nf);
 if(!o.noCar&&near(CAR[0],CAR[1]))drawCar(CAR[0],CAR[1],0,{});drawYukonNow(near);
 if(!o.noTruck&&truckHere()&&near(TRUCK[0],TRUCK[1]))drawTruck(TRUCK[0],TRUCK[1],0,false,0);
 if(!o.noVan&&vanHere()&&near(VAN[0],VAN[1])){const der=!asleep('DEREK',hour());c3Van(o.van||(der?2:0),o.rip||0,time,{pos:[VAN[0],VAN[1],0],hit:o.hit!==undefined?o.hit:o.van?Math.max(0,Math.sin(time*.8)):0})}
 if(near(C3TUB[0],C3TUB[1])){const full=o.tub||tubOpen();c3Tub(time,full);c3Disc(C3TUB[0],1.07,C3TUB[1],1.22,full?[90,170,235]:[60,90,120],.92,2)}
 if(near(C3GA[0],C3GA[1]))c3Moonblooms(o.blooms!==undefined?o.blooms:smooth(18.5,19.6,h)*(h<24?1:0),time);
 if(near(2,-13))plotsMesh();
 /* Ranger's campfire after sundown */
 if(h>=17&&near(-21,-14.5)){const f=.75+.25*Math.sin(t*11);c3Push();c3T(-21,.1,-14.5);c3Cyl(5,.3,0,0,.7*f,'#f08030','#f8e060',1,1);c3Pop();c3Glow(-21,.5,-14.5,1+f*.4,'#ffb050',.5)}
 /* the meadow bushes */
 for(let i=0;i<4;i++){const bx=28+i*3.4,bz=-6.5-(i%2)*2.5;if(!near(bx,bz))continue;c3Push();c3T(bx,0,bz);c3Ball(.8,.6,.8,'#286828','#58a848',7,3,0,0,1);if(S&&S.berries[i])for(let k=0;k<6;k++){c3Push();c3T(Math.cos(k)*.6,.6+(k%3)*.25,Math.sin(k)*.6);c3Ball(.1,.1,.1,'#901838','#f06080',4,2);c3Pop()}c3Pop()}
 if(ball)c3Push(),c3T(ball.x,ball.y,ball.z),c3Ball(.12,.12,.12,'#a0c020','#e8f060',6,3),c3Pop(),c3Shadow(ball.x,0,ball.z,.12);
 else if(near(16.4,-12.8))c3Push(),c3T(16.4,.12,-12.8),c3Ball(.12,.12,.12,'#a0c020','#e8f060',6,3),c3Pop();
 drawChores();drawGrow();hook('drawOut',near,o);if(marcusMowing()&&near(16,-4)){const m=marcusMowPos();mowerMesh(m.x+Math.sin(m.ang)*.75,m.z,m.ang,'#284878','#5080b8')}
 for(const b of buds)if(near(b.x,b.z,30))c3Sprout(b.x,b.z,b.type,{ang:b.ang,hop:b.mv?Math.abs(Math.sin(t*9+b.a))*.12:b.hop*.4});}
function drawActors(sc,o){/* people, dogs and Will */
 for(const n of people(sc)){if(sc!=='out'&&asleep(n.id,hour())){c3Person(n.hx,n.hz+.1,0,Object.assign({},LOOK[n.id],{y:.22,lie:1}));continue}
  if(n.player)continue;if(n.id==='DEREK'&&sc==='out')continue; /* he's sitting in the van door */const ey=eyesOf(n.id);if(sc!=='out'&&onCouch(n)){c3Person(n.hx,n.hz,-1.5708,Object.assign({},LOOK[n.id],{y:.22,sit:1,up:.05,eyes:ey}));continue}if(n.seat){const s=n.seat;c3Person(s[0],s[1],s[2],Object.assign({},LOOK[n.id],{sit:1,y:s[3],eyes:ey,arm:n.wave>0?2.3+Math.sin(time*16)*.35:0}));continue}c3Person(n.x,n.z,n.ang,Object.assign({},LOOK[n.id],{walk:n.mv?n.walk:0,y:sc==='out'?undefined:0,eyes:ey,arm:n.wave>0?2.3+Math.sin(time*16)*.35:0}))}
 for(const d of dogs)if(d.scene===sc){const q=dogPose(d);c3Dog(d.x,d.z,q.ang,{eyes:d.id==='louie'?(d.say&&['-_-','...','HMPH','no.','...fine.'].includes(d.say.s)?'side':(d.nap||hour()>=24)?'sleepy':undefined):undefined,col:d.col,col2:d.col2,band:d.band,s:d.s,walk:d.mv?d.walk:0,sit:q.sit,up:q.up,y:d.ny!==undefined?d.ny:sc==='out'?undefined:0})}
 if(sc===P.scene){drawGhost();drawLeash()}hook('drawActors',sc);
 for(const Q of[P,...otherPlayers()]){if(Q.scene!==sc)continue;const LK=LOOK[Q.who||'WILL'],ins=sc!=='out';
  const sk=Q.sitK||0,ey=eyesOf(Q.who||'WILL');if(sk>.03){const gy=ins?0:c3G(Q.x,Q.z),sy=Q.sitY!==undefined?Q.sitY:(ins?.24:.14);c3Person(Q.x,Q.z,Q.ang,Object.assign({},LK,{sit:sk,y:lerp(gy,sy,sk),eyes:ey}))}else c3Person(Q.x,Q.z,Q.ang,Object.assign({},LK,{walk:Q.mv?Q.walk:0,arms:Q.tool==='mower'?1.5:Q.tool==='edger'?1.3:0,y:ins?0:undefined,up:Q===P?faceUp:0,eyes:ey}))}}
let rq={ms:16,fn:0,half:0},lastFrameOK=false;
function render3D(view){/* view: {sc, cam:[...], env, stage, opts} */if(view.sc==='town'||view.sc==='dream'||view.sc==='set'||view.sc==='slop'){renderSpecial(view);return}
 c3Size(H);c3D=c3M=c3New();c3X=I3();c3XS=[];c3stat.tris=0;const h=view.hour!==undefined?view.hour:hour(),sc=view.sc,nf=nightF(h);
 if(sc==='out'){const want=nf>.5?1:0;if(!WORLD||worldNight!==want){buildWorld(want);worldNight=want}
  if(view.env)c3Env(view.env);else envAt(h);hook('env',view);const night=view.env?view.env==='night':nf>.5,nfx=view.env?(view.env==='night'?1:view.env==='dusk'?.5:0):nf;
  c3Lamp(LANTERN[0],3.1,LANTERN[1],'#ffd890',7.5+nfx*3,.8+1.6*nfx);
  c3Cam(...view.cam);
  if(nfx>.2){const L=LAMPS.slice().sort((a,b)=>Math.hypot(a[0]-c3CE[0],a[1]-c3CE[2])-Math.hypot(b[0]-c3CE[0],b[1]-c3CE[2])).slice(0,4);for(const [x,z] of L)c3Lamp(x,2.6,z,'#ffe0a0',4,.9*nfx)}
  if(h>=17&&nfx>.1)c3Lamp(-21,.8,-14.5,'#ffa050',3.4,1.1);
  drawOutdoorActors(view.o||{});if(view.stage)view.stage(view.t||0);else drawActors('out',view.o||{});
  c3Sky(time);if(night||nfx>.3)c3Moon(-.5,.42,-.75,13,'#e8ecff');
  const vis=WORLD.chunks.filter(m=>c3Seen(m.bc,m.br)&&Math.hypot(m.bc[0]-c3CE[0],m.bc[2]-c3CE[2])<c3EN.ff+m.br+10);
  c3Show([],[WORLD.back,...vis,c3D]);}
 else{const hs=HB[sc.slice(3)],night=view.night!==undefined?!!view.night:nf>.5,RM=roomMesh(hs,night);
  const E=c3Env(night?'night':'day');E.sky=[[14,10,22],[14,10,22]];E.fog=[14,10,22];E.fn=60;E.ff=200;E.stars=0;E.amb=night?[.34,.32,.4]:[.62,.58,.54];E.sun=night?[.14,.14,.2]:[.5,.46,.4];const l=Math.hypot(.25,.8,.55);E.sd=[.25/l,.8/l,.55/l];
  if(night)c3Lamp(5.55,2.5,3.5,'#ffd890',5,1.5);if(hs.furn.some(f=>f[0]==='stove'))c3Lamp(1,.6,1.2,'#ffa050',3,.9);
  if(view.tv||(hs.furn.some(f=>f[0]==='tv')&&(night||friendsHere().length))){const f=.7+.3*Math.sin(time*7)*Math.sin(time*3.1);c3Lamp(.7,1,3.6,'#6890ff',3.4,.9*f)}
  c3Cam(...view.cam);
  if(view.stage)view.stage(view.t||0);else drawActors(sc,{});
  if(hs.furn.some(f=>f[0]==='stove')){const f=.75+.25*Math.sin(time*11);c3Glow(1,.45,1.15,.5+f*.2,'#ffb050',.5)}
  if(chill>200&&!view.stage){const rg=hs.furn.find(f=>f[0]==='rig');if(rg)for(let i=0;i<5;i++){const q=((time*.2+i/5)%1);c3Puff(rg[1]+Math.sin(i*2)*.3,.9+q*2,rg[2],.15+q*.4,.35*(1-q))}}
  c3Sky(time);c3Show([],[RM.M,c3D]);}
 if(c3cx)c3cx.putImageData(c3im,0,0);}
function blit3D(){g.imageSmoothingEnabled=true;g.drawImage(c3cv,0,0,c3W,c3H,0,0,W,H);g.imageSmoothingEnabled=false;}
/* the play camera: behind and above Will, swinging round behind houses; inside, the doll's-house view */
function playCam(dt){if(inside()){const f=roomFit(),cx=5.5+(P.x-5.5)*.12;return[cx,f[0]*f[1],f[0],cx,.7,3.1,38]}
 const yaw=camYaw,dist=opts.cam?7.6:10.5,hgt=opts.cam?4.4:6.4,tx=P.x,tz=P.z,ex=tx+Math.sin(yaw)*dist,ez=tz+Math.cos(yaw)*dist;
 if(!camPos)camPos={x:ex,y:hgt,z:ez,tx,tz};const k=Math.min(1,dt*3.5);camPos.x+=(ex-camPos.x)*k;camPos.z+=(ez-camPos.z)*k;camPos.y+=(hgt-camPos.y)*k;camPos.tx+=(tx-camPos.tx)*Math.min(1,dt*8);camPos.tz+=(tz-camPos.tz)*Math.min(1,dt*8);
 return[camPos.x,camPos.y,camPos.z,camPos.tx,1.1,camPos.tz,50];}
function drawWorldFrame(dt){c3Size(H);const cam=playCam(dt);rq.fn++;
 if(!rq.half||rq.fn%2||!lastFrameOK){const t0=performance.now();render3D({sc:inside()?P.scene:'out',cam});lastFrameOK=true;const ms=performance.now()-t0;rq.ms=rq.ms*.9+ms*.1;if(rq.fn>20){if(rq.ms>26)rq.half=1;else if(rq.ms<11)rq.half=0}}
 blit3D();}
function proj(x,y,z){const q=c3Proj(x,y,z);if(!q)return null;return[q[0]*W/c3W,q[1]*H/c3H];}
function drawOverlays(){/* bubbles, hearts and the prompt, placed over the 3D picture */mamaOverlay();hook('overlay');
 for(const d of dogsHere())if(d.say&&d.say.t>0&&Math.hypot(d.x-P.x,d.z-P.z)<14){const q=proj(d.x,1.1*d.s+.3,d.z);if(q)bubble(d.say.s,q[0],q[1])}
 for(const b of buds)if(b.heart>0&&!inside()){const q=proj(b.x,1,b.z);if(q)heartIcon(q[0]-2,q[1]-(1.4-b.heart)*8)}
 for(const p of parts){const q=proj(p.x,p.y,p.z);if(q)heartIcon(q[0]-2,q[1])}
 if(chill>0&&opts.haze){const a=Math.min(1,chill/30)*(.08+.035*Math.sin(time*1.3));r('rgba(190,120,255,'+a.toFixed(3)+')',0,0,W,H);for(let i=0;i<12;i++){const t=(time*.05+i*.083)%1;r('rgba(255,240,200,.6)',Math.round((i*61+Math.sin(time+i)*14)%W),Math.round(H-t*H),1,1)}}
 const near=talk||menu||P.deco||P.place?null:nearest(),pr=nearLabel(near);
 if(pr&&!P.sit){let wp=near.npc?(near.n?[near.n.x,2.15,near.n.z]:[THORN[0],2.8,THORN[1]]):near.dog?[near.dog.x,1.1,near.dog.z]:near.bud?[near.bud.x,.95,near.bud.z]:[near.o.x,inside()?1.6:1.9,near.o.z];
  const q=proj(...wp);const pw=promptW(pr)+4;let px=q?q[0]-pw/2:W/2-pw/2,py=q?q[1]-14:H-60;px=clamp(Math.round(px),2,W-pw-2);py=clamp(Math.round(py),toasts.length?TOASTY+toasts.length*13+3:30,ring&&!menu?H-72:H-58);r('rgba(24,16,32,.8)',px-2,py-2,pw,13);prompt(pr,px,py)}
 if(P.sit&&!talk){const pp=[['b','STAND UP']],pw=promptW(pp),y=ring&&!menu?H-74:H-60;r('rgba(24,16,32,.8)',W/2-pw/2-2,y,pw+4,13);prompt(pp,W/2-pw/2,y+2)}}
function bubble(s,x,y){x=Math.round(x);y=Math.round(y);if(toasts.length&&y-14<TOASTY+toasts.length*13+2)return; /* never under the pop-ups */const w=tw(s,1)+8,bx=clamp(Math.round(x-w/2),2,W-w-2);r('#181020',bx-1,y-14,w+2,13);r('#ffffff',bx,y-13,w,11);r('#181020',x-1,y-2,3,2);r('#ffffff',x,y-3,1,2);text(s,bx+4,y-13,1,'#281c30',null);}
function clockStr(){let m=Math.floor(S.min)%1440,h24=Math.floor(m/60),mm=m%60;mm=mm-mm%10;const ap=h24>=12&&h24<24?'PM':'AM',h12=(h24%12)||12;return h12+':'+String(mm).padStart(2,'0')+' '+ap;}
const TOASTY=44; /* pop-ups sit under the clock card and the chat badge */
function drawHUD(){const cs=clockStr(),ds='DAY '+S.day+'   \u20AA '+S.shek;r('rgba(6,5,12,.55)',3,3,Math.max(tw(cs,2),tw(ds,1))+12,24);text(cs,9,4,2,'#fff8e0');text(ds,9,15,1,'#f8e060');
 if(S.unread){const s='CHAT '+S.unread,w2=tw(s,1)+8;r('#2f7fd0',3,29,w2,11);text(s,7,29,1,'#ffffff',null)}
 if(placeT>0){g.globalAlpha=Math.min(1,placeT);rtext(placeName,W-6,5,2,'#fff8e0');g.globalAlpha=1}
 if(chill>0){const cw=56;r('#181020',W-cw-5,placeT>0?20:6,cw,9);r('#a070e8',W-cw-4,(placeT>0?20:6)+1,Math.round((cw-2)*Math.min(1,chill/240)),7);text('CHILL',W-cw-2,(placeT>0?20:6)-1,1,'#ffffff',null)}
 if(!menu)toasts.forEach((t,i)=>{const s=t.s,w0=tw(s,1)+10,k=Math.min(1,(W-8)/w0),w2=w0*k,y=TOASTY+i*13;r('#181020',W/2-w2/2,y,w2,12);r('#2c2440',W/2-w2/2+1,y+1,w2-2,10);g.save();g.translate(W/2-w2/2+5*k,y);g.scale(k,1);text(s,0,0,1,'#f8e060',null);g.restore()});}
/* the caption strip, exactly as Sprouts TV draws it */
const BOT=42;
function caption(who,s,t,counter){r('#06050c',0,H-BOT,W,BOT);let sc=2,lh=13,ls=wrapPx(s,W-40,2);if(ls.length>3){sc=1;lh=9.5;ls=wrapPx(s,W-40,1)} /* long lines drop to the small font so nothing is cut off */const n=Math.floor(t*TXTSPD[opts.txt]);if(sc===2&&ls.length===3)lh=11.5;let c=0,y=H-BOT+(sc===1?3:ls.length===3?3:5);
 if(who){const w=tw(who)+10;r(WHO[who]||'#c8c0d8',20,H-BOT-9,w,13);text(who,25,H-BOT-9,2,'#181020',null)}
 ls.slice(0,4).forEach((l,k)=>{text(l.slice(0,Math.max(0,n-c)),20,Math.round(y+k*lh),sc,who?'#fff8e0':'#d8d4e8',null);c+=l.length+1});
 if(counter)text(counter,4,1,1,'#d8d4e8','#181020');
 if(n>=s.length&&((time*3)|0)%2){r('#f8e060',W-14,H-9,5,3);r('#f8e060',W-13,H-6,3,1);r('#f8e060',W-12,H-5,1,1)}}
function drawCutFrame(){const c=cut,s=c.shots[c.i];const sc=s.sc||(s.room?'in:home':'out');const t=c.t;
 const o={noVan:s.noVan,hit:s.vanHit,noCar:s.noCar,van:s.van,rip:s.rip,tub:s.tub,blooms:s.blooms?s.blooms(t):undefined,thornUp:s.thornUp,noTruck:s.noTruck};
 render3D({sc,cam:s.cam(c.t),env:s.env,stage:s.stage,t:c.t,o,tv:s.tv,lamps:s.lamps,rain:s.rain,night:s.night!==undefined?s.night:undefined});blit3D();
 hook('cutFrame',s);if(s.titleCard)introTitle(c.t);
 const fi=c.i===0?Math.max(0,1-c.tt/.6):0;if(fi>0)r('rgba(6,5,12,'+fi.toFixed(2)+')',0,0,W,H);
 caption(s.cap[0]||null,s.cap[1],t,(c.i+1)+' / '+c.shots.length);rtext(gl('menu')+': SKIP',W-4,1,1,'#d8d4e8','#181020');}

/* =====================================================================
   TITLE + MENUS
   ===================================================================== */
let titleT=0,titleSel=0,confirmNew=false,anyPressed=false;
function titleItems(){return['PLAY','TWO PLAYERS','CONTROLS','OPTIONS'];}
function nav(i,n){if(pressed('up')){SFX.blip();return(i+n-1)%n}if(pressed('down')){SFX.blip();return(i+1)%n}return i;}
function updateTitle(dt){titleT+=dt;if(menu)return updateMenu(dt);
 if(!anyPressed){if(ACT.some(a=>pressed(a))){anyPressed=true;SFX.ok()}return}
 const it=titleItems();if(confirmNew){if(pressed('a')){confirmNew=false;startNew()}else if(pressed('b')){confirmNew=false;SFX.back()}return}
 titleSel=nav(titleSel,it.length);
 if(pressed('a')){const k=it[titleSel];SFX.ok();if(k==='PLAY'){openSlots('solo');return}else if(k==='TWO PLAYERS'){openSlots('coop');return}else if(k==='NEW GAME'){if(hasSave())confirmNew=true;else startNew()}else if(k==='CONTROLS')openMenu('controls');else if(k==='OPTIONS')openMenu('options');}}
function startNew(){S=freshSave();startPlay(true);cut=mkCut(CUTS.opening(),()=>{S.seen.opening=1;save();toast('TIP: TALK TO EVERYONE ONCE A DAY')});}
function startPlay(fresh){setTimeout(applyLook,0);P={scene:S.scene||'in:home',x:S.x||5.5,z:S.z===undefined?5:S.z,ang:Math.PI,walk:0,mv:0,sit:null,run:false};initWorld();hook('load');state='play';camYaw=0;lastYard=false;camPos=null;fade=1;showPlace();}
const TITLE_CREW=t=>{const L=LANTERN;c3Person(L[0]-1.2,L[1]+2.6,2.9,Object.assign({},WILL_LOOK,{up:.15}));c3Person(L[0]+.3,L[1]+2.8,3.4,Object.assign({},C3ERIN,{up:.15}));c3Dog(L[0]-.4,L[1]+3.5,3.1,{sit:1,up:.2});
 c3Person(L[0]+2.4,L[1]+2,3.9,Object.assign({},C3MARC,{arm:.4}));c3Person(L[0]-2.8,L[1]-1.8,1.6,Object.assign({},C3RANG));c3Person(L[0]-3.4,L[1]+1.2,2.2,Object.assign({},LOOK.SAV,{arm:.3}));
 DOGS.slice(1).forEach((d,i)=>{const a=-.2+i*.32;c3Dog(L[0]+3.2+Math.cos(a)*1.4,L[1]+.6+Math.sin(a)*1.6,3.6+Math.sin(t+i)*.4,{col:d.col,col2:d.col2,band:d.band,s:d.s,sit:i%2,walk:i%2?0:t,up:.15})});
 for(let k=0;k<8;k++){const a=k*.8+.4,rr=4+(k%3)*.5;c3Sprout(L[0]+Math.cos(a)*rr,L[1]+Math.sin(a)*rr*.6-1.4,k,{ang:Math.atan2(-Math.cos(a),-Math.sin(a)),hop:Math.abs(Math.sin(t*5+k*1.3))*.15})}};
function drawTitle(){const t=titleT,hh=19.2+Math.sin(t*.05-1.2)*2.2,a=.9+t*.06;
 if(!S){S=freshSave();S.min=hh*60;S._title=1}else if(S._title)S.min=hh*60;
 render3D({sc:'out',cam:[LANTERN[0]+Math.cos(a)*12.5,3.6+Math.sin(t*.23)*.5,LANTERN[1]+Math.sin(a)*12.5,LANTERN[0],2.4,LANTERN[1],56],hour:hh,stage:TITLE_CREW,t,o:{}});blit3D();
 if(t<.8)r('rgba(6,5,12,'+(1-t/.8).toFixed(2)+')',0,0,W,H);
 titleWords(t,6,1.2);
 if(menu)return drawMenu();
 if(!anyPressed){if(t>2.4&&((t*1.6)|0)%2)ctext(device==='pad'?'PRESS A':device==='touch'?'TAP TO START':'PRESS ANY KEY',H-44,3,'#ffffff','#181020');text('NORTH COAST STUDIOS',6,H-12,1,'#d8d4e8','#181020');return}
 const it=titleItems(),mw=120,mh=it.length*15+10,mx=Math.round(W/2-mw/2),my=Math.min(H-mh-22,74);
 r('rgba(6,5,12,.82)',mx,my,mw,mh);r('#f8e060',mx,my,mw,1);
 it.forEach((s,i)=>{const sel=i===titleSel,y=my+6+i*15;if(sel){r('rgba(248,224,96,.18)',mx+2,y-1,mw-4,14);if(((time*3)|0)%2)r('#f8e060',mx+7,y+4,3,5)}text(s,mx+15,y,2,sel?'#f8e060':'#d8d4e8',null)});
 text(device==='pad'?'XBOX CONTROLLER':device==='touch'?'TOUCH':'KEYBOARD',6,H-12,1,'#d8d4e8','#181020');const pp=[['a','SELECT']];prompt(pp,W-promptW(pp)-4,H-12);
 if(confirmNew){r('rgba(0,0,0,.6)',0,0,W,H);r('#06050c',50,H/2-30,220,56);r('#f8e060',50,H/2-30,220,1);ctext('START A NEW STREET?',H/2-24,2,'#fff8e0',null);ctext('YOUR OLD SAVE WILL BE REPLACED.',H/2-10,1,'#d8d4e8',null);const p2=[['a','YES'],['b','NO']];prompt(p2,Math.round(W/2-promptW(p2)/2),H/2+8)}}
function openMenu(k){menu={k,i:0,tab:0};SFX.ok();if(k==='pocket')menu.i=clamp(pocketSel,0,99);if(k==='phone')S.unread=0;}
function closeMenu(){menu=null;SFX.back();}
const PAUSE=['RESUME','POCKET','PHONE','FRIENDS','CONTROLS','OPTIONS','PLAYER 2','SAVE & QUIT'];
function invList(){return Object.keys(S.inv).filter(k=>S.inv[k]>0&&ITEMS[k]);}
function giftTarget(){const n=nearest();return n&&(n.npc||n.dog)?n:null;}
function updateMenu(dt){const m=menu;
 if(m.k==='pause'){m.i=nav(m.i,PAUSE.length);if(pressed('b')||pressed('menu'))return closeMenu();
  if(pressed('a')){const k=PAUSE[m.i];SFX.ok();if(k==='RESUME')menu=null;else if(k==='POCKET')menu={k:'pocket',i:0,back:'pause'};else if(k==='PHONE'){menu={k:'phone',i:0,tab:0,back:'pause'};S.unread=0}else if(k==='FRIENDS')menu={k:'friends',i:0,back:'pause'};
   else if(k==='CONTROLS')menu={k:'controls',i:0,back:'pause'};else if(k==='OPTIONS')menu={k:'options',i:0,back:'pause'};else if(k==='DECORATE'){menu=null;startDeco()}else if(k==='SWITCH CHARACTER'){if(coop){menu=null;toast('IN TWO PLAYERS, PLAYER 2 IS ERIN.')}else{S.hero=P.who==='ERIN'?'WILL':'ERIN';P.who=S.hero;for(const k2 in npc)delete npc[k2];if(S.hero==='ERIN'){(S.met||(S.met={})).ERIN=1}menu=null;camPos=null;toast('YOU ARE NOW '+S.hero+'.');save()}}else if(k==='PLAYER 2'){if(coop){menu=null;endCoop()}else openJoin('pause')}else if(k==='SAVE & QUIT'){if(coop)endCoop();save();menu=null;state='title';titleT=2.6;titleSel=0;anyPressed=true;S=null}}return}
 if(m.k==='pocket'){const L=invList(),n=Math.max(1,L.length);m.i=clamp(m.i,0,n-1);
  if(pressed('left')){m.i=(m.i+n-1)%n;SFX.blip()}if(pressed('right')){m.i=(m.i+1)%n;SFX.blip()}if(pressed('up')){m.i=(m.i+n-3)%n;SFX.blip()}if(pressed('down')){m.i=(m.i+3)%n;SFX.blip()}
  pocketSel=m.i;if(pressed('y')&&L.length&&PRICE[L[m.i]]){const it=L[m.i];take(it);S.shek+=PRICE[it];SFX.ok();toast('SOLD '+ITEMS[it].n+'  +\u20AA'+PRICE[it]);return}
  if(pressed('b')||pressed('x')||pressed('pocket')){if(m.back)menu={k:m.back,i:1};else closeMenu();return}
  if(pressed('a')&&L.length){const it=L[m.i],tg=giftTarget();menu=null;
   if(ITEMS[it].use)ITEMS[it].use(it);else if(ITEMS[it].decor)startPlace(it);
   else if(tg&&tg.npc)giveTo(tg.npc,it);else if(tg&&tg.dog)giveDog(tg.dog,it);
   else if(it==='snack'){take('snack');hook('eat',it);say(null,chill>0?'Best snack of your entire life.':'Crunchy. Good.');}
   else if(it==='treat'){const L0=dogs[0];if(L0.scene===P.scene)giveDog(L0,'treat');else say(null,'No dog nearby. Louie would want this.');}
   else if(it==='bud'){take('bud');chill=Math.min(240,chill+200);S.stats.seshes++;SFX.hit();say(null,'You smoke some '+(S.budStrain||'home grown')+'. Grown it yourself. Tastes like it.');}
   else if(['pasta','pancakes','nachos','pie','popcorn','soda','burger','tacos','burrito','cookies','salsa'].includes(it)){take(it);hook('eat',it);say(null,pick(['So good.','Best thing you have ever eaten.','Louie watched you eat the whole thing.']));}
   else if(it==='seed')say(null,'Plant seeds in the garden beds behind the house.');else if(it==='kseed')say(null,'Plant them in the grow tent out back.');else say(null,ITEMS[it].desc+' Stand next to someone to give it.');}return}
 if(m.k==='friends'||m.k==='controls'){if(m.k==='controls'&&(pressed('left')||pressed('right'))){m.tab=((m.tab||0)+(pressed('left')?2:1))%3;SFX.blip()}if(pressed('b')||pressed('a')||pressed('menu')){if(m.back)menu={k:m.back,i:m.k==='friends'?3:4};else closeMenu()}return}
 if(m.k==='options'){const N=7;m.i=nav(m.i,N);const d=(pressed('right')?1:0)-(pressed('left')?1:0)+(pressed('a')&&m.i<6?1:0);
  if(d){SFX.blip();if(m.i===0){opts.music=clamp(opts.music+d,0,10);setVol()}else if(m.i===1)opts.sfx=clamp(opts.sfx+d,0,10);else if(m.i===2)opts.txt=(opts.txt+d+3)%3;else if(m.i===3)opts.day=(opts.day+d+3)%3;else if(m.i===4)opts.haze=opts.haze?0:1;else if(m.i===5){opts.cam=opts.cam?0:1;camPos=null}saveOpts()}
  if((pressed('a')&&m.i===6)||pressed('b')||pressed('menu')){saveOpts();if(m.back)menu={k:m.back,i:5};else closeMenu()}}
 hook('menu',m);if(m.k==='phone')updatePhone();if(m.k==='town'||m.k==='shop')updateTown();if(m.k==='choice')updateChoice();if(m.k==='coin')updateCoin();}
function panel(x,y,w,h,title){r('rgba(6,5,12,.9)',x,y,w,h);r('#f8e060',x,y,w,1);if(title){text(title,x+8,y+4,2,'#f8e060',null)}}
const bar=v=>'|'.repeat(v)+'.'.repeat(10-v);
function drawMenu(){const m=menu;if(hookAny('drawMenu',m))return;r('rgba(6,5,12,.45)',0,0,W,H);
 if(m.k==='pause'){const w=140,h=PAUSE.length*15+26,x=W/2-w/2,y=Math.max(10,H/2-h/2);panel(x,y,w,h,'PAUSED');
  PAUSE.forEach((s,i)=>{const yy=y+20+i*15,sel=i===m.i;if(sel)r('rgba(248,224,96,.18)',x+2,yy-1,w-4,14);text(s,x+14,yy,2,sel?'#f8e060':'#d8d4e8',null)});text('DAY '+S.day+'  '+clockStr(),6,H-12,1,'#d8d4e8','#181020');return}
 if(m.k==='pocket'){const L=invList(),w=260,h=Math.min(H-24,132),x=W/2-w/2,y=12;panel(x,y,w,h,'POCKET');rtext('\u20AA '+S.shek,x+w-8,y+4,2,'#f8e060',null);
  if(!L.length)text('EMPTY. CHECK THE FRIDGE.',x+10,y+24,2,'#d8d4e8',null);
  L.forEach((k,i)=>{const cx=x+10+(i%3)*82,cy=y+22+((i/3)|0)*24,sel=i===m.i,it=ITEMS[k];if(sel)r('rgba(248,224,96,.18)',cx-3,cy-3,80,22);r('#181020',cx,cy,16,16);r(it.c,cx+1,cy+1,14,14);r('rgba(255,255,255,.5)',cx+2,cy+2,4,3);text(it.n,cx+20,cy-1,1,'#fff8e0',null);text('x'+S.inv[k],cx+20,cy+8,1,'#f8e060',null)});
  const sel=L[m.i];if(sel){const t=giftTarget(),lab=t?(t.npc?'GIVE TO '+t.npc:'GIVE TO '+t.dog.name):sel==='snack'?'EAT':'USE';wrapPx(ITEMS[sel].desc,w-20,1).slice(0,2).forEach((l,i)=>text(l,x+10,y+h-34+i*10,1,'#d8d4e8',null));prompt(PRICE[sel]?[['a',lab],['y','SELL \u20AA'+PRICE[sel]],['b','BACK']]:[['a',lab],['b','BACK']],x+10,y+h-13)}return}
 if(m.k==='phone')return drawPhone();if(m.k==='choice')return drawChoice();if(m.k==='coin')return drawCoin();
 if(m.k==='friends'){const ids=['ERIN','MARCUS','DEREK','RANGER','SAV','MAMA','RUBY','THORNBACK'],w=280,h=Math.min(H-16,ids.length*13+40),x=W/2-w/2,y=10;panel(x,y,w,h,'FRIENDS');
  ids.forEach((id,i)=>{const yy=y+20+i*13;r(WHO[id],x+10,yy,8,8);text(id,x+24,yy-1,1,'#fff8e0',null);for(let k=0;k<10;k++)heartIcon(x+110+k*9,yy+1,k<S.hearts[id]?'#f85888':'#4a4058')});
  const met=DOGS.slice(1).filter(d=>S.seen['dog_'+d.id]).length;text('DOGS '+met+'/6  GAME NIGHTS '+S.stats.games+'  SESHES '+S.stats.seshes+'  J '+S.j.total,x+10,y+h-14,1,'#f8e060',null);return}
 if(m.k==='controls'){const tab=m.tab===undefined?(device==='pad'?1:device==='touch'?2:0):m.tab;m.tab=tab;const w=290,h=Math.min(H-16,152),x=W/2-w/2,y=8;panel(x,y,w,h,'CONTROLS');
  let tx=x+90;['KEYBOARD','XBOX','TOUCH'].forEach((s,i)=>{const tw2=tw(s,1)+8;r(i===tab?'#f8e060':'#3a3050',tx,y+5,tw2,11);text(s,tx+4,y+5,1,i===tab?'#181020':'#d8d4e8',null);tx+=tw2+4});
  const rows=[[['ARROWS / WASD','WALK'],['UP AT A DOOR','GO IN / OUT'],['Z / SPACE','TALK, USE, PET'],['HOLD X / SHIFT','RUN'],['C','POCKET, GIFTS, SELL'],['I / TAB','PHONE'],['V','CALL LOUIE'],['Q / E','TURN CAMERA'],['ESC','MENU']],
   [['LEFT STICK','WALK'],['UP AT A DOOR','GO IN / OUT'],['A','TALK, USE, PET'],['HOLD B','RUN, BACK'],['X','POCKET, GIFTS, SELL'],['VIEW','PHONE'],['Y','CALL LOUIE'],['LB / RB','TURN CAMERA'],['MENU','PAUSE']],
   [['STICK','WALK'],['STICK UP AT A DOOR','GO IN / OUT'],['A, OR TAP','TALK, USE, PET'],['HOLD B','RUN, BACK'],['X','POCKET, GIFTS, SELL'],['PHONE','PHONE'],['Y','CALL LOUIE'],['MENU','PAUSE']]][tab];
  rows.forEach(([a,b],i)=>{text(a,x+12,y+22+i*12,1,'#fff8e0',null);text(b,x+160,y+22+i*12,1,'#f8e060',null)});text('LEFT/RIGHT: SWITCH   '+gl('b')+': BACK',x+12,y+h-12,1,'#d8d4e8',null);return}
 if(m.k==='options'){const w=230,h=7*15+26,x=W/2-w/2,y=Math.max(8,H/2-h/2);panel(x,y,w,h,'OPTIONS');
  const vals=[['MUSIC',bar(opts.music)],['SOUND',bar(opts.sfx)],['TEXT',TXTNAMES[opts.txt]],['DAY LENGTH',DAYNAMES[opts.day]],['CHILL HAZE',opts.haze?'ON':'OFF'],['CAMERA',opts.cam?'CLOSE':'HIGH'],['DONE','']];
  vals.forEach(([a,b],i)=>{const yy=y+20+i*15,sel=i===m.i;if(sel)r('rgba(248,224,96,.18)',x+2,yy-1,w-4,14);text(a,x+12,yy,2,sel?'#f8e060':'#d8d4e8',null);rtext(b,x+w-12,yy+2,1,'#f8e060',null)});}}

/* =====================================================================
   LOOP
   ===================================================================== */
function fit(){const wrap=$('wrap'),land=innerWidth>innerHeight;document.body.classList.toggle('land',land);const side=document.body.classList.contains('touch')&&land?2*(Math.min(innerHeight*.32,150)+28):0; /* phone on its side: the picture sits between the stick and the buttons */const ww=wrap.clientWidth-side,wh=wrap.clientHeight;
 let nh=Math.round(W*wh/ww/2)*2;nh=clamp(nh||180,180,land?200:300);H=nh;cv.width=W*2;cv.height=H*2;const s=Math.min(ww/W,wh/H);cv.style.width=Math.floor(W*s)+'px';cv.style.height=Math.floor(H*s)+'px';lastFrameOK=false;}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,200));
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='play')save();try{ac&&ac.suspend()}catch(e){}}else{try{ac&&ac.resume()}catch(e){}}});
function update(dt){time+=dt;pollInput();hook('frame',dt);if(!menu)toasts.forEach(t=>t.t-=dt);toasts=toasts.filter(t=>t.t>0).slice(-3);parts.forEach(p=>{p.y+=p.vy*dt;p.t-=dt});parts=parts.filter(p=>p.t>0);
 if(fade>0)fade=Math.max(0,fade-dt*3);
 if(state==='title')return updateTitle(dt);
 if(state==='join')return updateJoin(dt);
 if(coop&&PLAYERS&&state==='play')return coopUpdate(dt);
 if(fadeTo){fade+=dt*6;if(fade>=1)doGo();return}
 if(ko)return koUpdate(dt);if(job)return updateJob(dt);
 if(cut)return updateCut(dt);if(ft)return updateFT(dt);if(menu)return updateMenu(dt);if(talk)return updateTalk(dt);updatePlay(dt);}
let lastDt=.016;
function draw(){r('#06050c',0,0,W,H);
 if(state==='title')drawTitle();
 else if(state==='join')drawJoin();
 else if(ko)koDraw();
 else if(job)drawJob();
 else if(cut)drawCutFrame();
 else if(ft)drawFT();
 else if(coop&&PLAYERS){drawSplit(lastDt);return}
 else if(menu&&menu.town)drawTownFrame();
 else{drawWorldFrame(lastDt);drawOverlays();drawHUD();if(ring&&!menu&&!talk)drawRing();if(talk)caption(talk.who,talk.lines[talk.i]||'',talk.t);if(menu)drawMenu()}
 if(fade>0)r('rgba(6,5,12,'+Math.min(1,fade).toFixed(2)+')',0,0,W,H);}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;lastDt=dt;
 try{update(dt);music();g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;draw();}catch(err){console.error(err)}
 requestAnimationFrame(frame);}
fit();requestAnimationFrame(frame);
window.__HS={ev:c=>eval(c),get S(){return S},get P(){return P},get state(){return state},get cut(){return cut},get talk(){return talk},get menu(){return menu},setMin:m=>{S.min=m},dogs:()=>dogs,near:()=>nearest(),rq:()=>rq,ring:()=>{ring={t:12,beep:0}},get ft(){return ft},koG:()=>koGet()._.G,get coop(){return coop},closeAll:()=>{menu=null;talk=null;cut=null;ft=null;job=null;ring=null;if(ko){ko=null}},toast:x=>toast(x),open:(k,t)=>{openMenu(k);if(t!==undefined)menu.tab=t},sayNow:(w,x)=>say(w,x),ringNow:()=>{ring={t:12,beep:0}},tv:()=>tvMenu(),coinOpen:()=>{S.coin={name:'$LOUIE',mascot:'LOUIE',held:1e6,p:14,hist:[10,12,9,14],day:1};menu={k:'coin',i:0}},town:()=>{menu={k:'shop',town:1,shop:4,i:0}},jobNow:()=>startJob(),ftNow:()=>answerCall(),koNow:()=>koStart('free'),menus:()=>PLAYERS?PLAYERS.map((p,i)=>{const c=i===act?{menu}:p.cam;return c.menu&&c.menu.k}):[menu&&menu.k],players:()=>PLAYERS?[P,...otherPlayers()].map(q=>[q.who,q.scene,+q.x.toFixed(1),+q.z.toFixed(1)]):null,setP2:(x,z)=>{const q=act===1?P:PLAYERS[1].P;q.scene='in:home';q.x=x;q.z=z},ppl:sc=>people(sc).map(n=>n.id),gen:(sp,c)=>genSesh(sp,c),rand:()=>randomSesh(),leash:id=>{const d=dogs.find(q=>q.id===id);d.leash=true;d.walkT=0},koExit:()=>koExit(),get ko(){return ko},get job(){return job},buds:()=>buds,go:(sc,x,z)=>{P.scene=sc;P.x=x;P.z=z;camPos=null;lastYard=null;dogs[0].scene=sc;dogs[0].x=x-1;dogs[0].z=z}};

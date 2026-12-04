/* =====================================================================
   BATCH 2: home life. Will's computer and his meme coin, cooking with
   Erin (and Louie), couch nights, the grow tent out back, and Louie
   being an evolved Shiba.
   ===================================================================== */
Object.assign(ITEMS,{
 pasta:{n:'GOOD PASTA',c:'#f8d878',gift:3,love:['ERIN','MARCUS'],desc:"Erin's good pasta. Everybody's favourite."},
 pancakes:{n:'PANCAKES',c:'#e8a860',gift:3,love:['ERIN','RANGER'],desc:'Berry pancakes. Louie wants one.'},
 nachos:{n:'NACHOS',c:'#f0c040',gift:3,love:['MARCUS','DEREK'],desc:'Munchies nachos. Built for after a sesh.'},
 kseed:{n:'STRAIN SEEDS',c:'#6a8a40',desc:'From Marcus. Plant them in the grow tent out back. Don\'t ask.'},
 bud:{n:'BUD',c:'#78b850',gift:4,love:['MARCUS','DEREK'],desc:'Home grown. Smoke it, or give it to Marcus.'}});
Object.assign(PRICE,{pasta:6,pancakes:6,nachos:5});
const STRAINS=['LANTERN KUSH','MOONBLOOM OG','EMBER HAZE',"CHEECH'S CHOICE",'SEND ONE SATIVA','PRINCE PURPLE'];
const GROW=[-2.5,-10.75];

/* ---------- a little choice menu, used by the TV, the stove and the computer ---------- */
function choose(title,opts){menu={k:'choice',title,opts,i:0};SFX.ok();}
function updateChoice(){const m=menu;m.i=nav(m.i,m.opts.length);if(pressed('b')||pressed('menu')){closeMenu();return}
 if(pressed('a')){const o=m.opts[m.i];if(o.off){SFX.back();toast(o.off);return}menu=null;SFX.ok();o.f()}}
function drawChoice(){const m=menu,rows=Math.min(m.opts.length,Math.floor((H-40)/15)),top=clamp(m.i-rows+1,0,m.opts.length-rows),w=220,h=rows*15+26,x=W/2-w/2,y=Math.max(8,H/2-h/2-10);panel(x,y,w,h,m.title);if(top>0)text('^',x+w-12,y+5,1,'#f8e060',null);if(top+rows<m.opts.length)text('v',x+w-12,y+h-10,1,'#f8e060',null);
 m.opts.slice(top,top+rows).forEach((o,k)=>{const i=k+top,yy=y+20+k*15,sel=i===m.i;if(sel)r('rgba(248,224,96,.18)',x+2,yy-1,w-4,14);text(o.l,x+12,yy,2,o.off?'#6a6078':sel?'#f8e060':'#d8d4e8',null);if(o.r)rtext(o.r,x+w-10,yy+2,1,'#f8e060',null)})}

/* ---------- Will's computer: WILL-OS ---------- */
const MASCOTS=[['LOUIE','$LOUIE'],['PEANUT','$PEANUT'],['PRINCE','$PRINCE'],['CHEECH','$CHEECH'],['THORNBACK','$THORN']];
const coinVal=()=>S.coin?Math.round(S.coin.held/1e6*S.coin.p):0;
function openPC(){if(!S.coin)choose('WILL-OS',[{l:'LAUNCH A MEME COIN',r:'₪20',f:launchMenu},{l:'WORK ON A PROJECT',r:'1 HR',f:workProject},{l:'LOG OFF',f:()=>{}}]);
 else choose('WILL-OS',[{l:'CHECK '+S.coin.name,r:'₪'+coinVal(),f:()=>{menu={k:'coin',i:0}}},{l:'WORK ON A PROJECT',r:'1 HR',f:workProject},{l:'LOG OFF',f:()=>{}}]);}
function launchMenu(){if(S.shek<20){say(null,"Launching a coin costs 20 shekels. You've got "+S.shek+".");return}
 choose('PICK A MASCOT',MASCOTS.map(([m,tk])=>({l:tk,r:m,f:()=>{S.shek-=20;S.coin={name:tk,mascot:m,held:1e6,p:10,hist:[10],day:S.day};(S.coins||(S.coins=[])).push(S.coin);S.coinI=S.coins.length-1;
  cut=mkCut([{cap:['',"You write the contract, draw "+m+" in a tiny hat, and press DEPLOY."],sc:'in:home',cam:t=>[5.6,1.6,2.4,6.4,1.1,.4,46],stage:deskStage},
   {cap:['WILL',"...Shipped it. "+tk+" is live."],sc:'in:home',cam:t=>[8,1.7,2.9,6.4,1.1,.6,44],stage:deskStage}],()=>{chatPost('WILL',tk+' is live. not financial advice');later(()=>{chatPost('MARCUS','BRO');chatPost('MARCUS','i bought like a LOT of '+tk);chatPost('MARCUS','we are so back')},1500);S.coin.p*=2.4;S.coin.hist.push(S.coin.p)})}})));}
function workProject(){S.min+=60;if(S.projD!==S.day){S.projD=S.day;S.projN=0}S.projN++;const pay=S.projN<=2?RI(12,30):RI(2,5);if(S.projN===3)later(()=>toast('YOU ARE RUNNING ON FUMES. THE GOOD WORK HAPPENS IN THE FIRST TWO HOURS.'),400);S.shek+=pay;S.stats.projects=(S.stats.projects||0)+1;const what=pick(['a pocket game','a little website','a bot that posts Louie pics','a tool nobody asked for','a feature, not a bug']);
 cut=mkCut([{cap:['',"You put on headphones and build "+what+" for an hour."],sc:'in:home',cam:t=>[5.6,1.6,2.4,6.4,1.1,.4,46],stage:deskStage},{cap:['WILL',pick(["SHIPPED IT.","GG. Pushing to main.","That was a feature, not a bug."])+"  (+₪"+pay+")"],sc:'in:home',cam:t=>[8,1.7,2.9,6.4,1.1,.6,44],stage:deskStage}]);}
function deskStage(t){c3Person(6.4,1.15,Math.PI,Object.assign({},WILL_LOOK,{y:.05,sit:1,arms:.8+Math.sin(t*12)*.06}));c3Push();c3T(6.4,0,1.25);c3Box(-.28,.4,-.28,.28,.46,.28,'#6a4428','#a87048');for(const s of[-1,1])c3Box(s*.24-.03,0,-.03,s*.24+.03,.4,.03,'#383048');c3Pop();
 c3Dog(5.2,1.6,1.2,{y:0,sit:1,up:.2});}
function coinDay(){if(!S.coin)return;const c=S.coin,ev=Math.random();let k=Math.exp((Math.random()+Math.random()-1)*.9+.03);if(ev<.07)k=4;else if(ev<.12)k=.2;
 const was=c.p;c.p=Math.max(.02,c.p*k);c.hist.push(c.p);if(c.hist.length>14)c.hist.shift();const pc=Math.round((c.p/was-1)*100);
 chatPost('MARCUS',k>=3?'BRO '+c.name+' UP '+pc+'%. WE ARE SO BACK':k<.4?'bro. '+c.name+'. bro. who sold':pc>=0?c.name+' up '+pc+'% bro':c.name+' down '+(-pc)+'%. HOLDING. diamond paws');}
function updateCoin(){const c=S.coin;if(pressed('b')||pressed('menu')){closeMenu();return}menu.i=nav(menu.i,3);
 if(pressed('a')){if(menu.i===0){const sell=c.held*.25,got=Math.max(0,Math.round(sell/1e6*c.p));c.held-=sell;S.shek+=got;SFX.ok();toast('SOLD 25%  +₪'+got);if(Math.random()<.5)later(()=>{chatPost('MARCUS','did u just sell?? J');jCall('sold the coin')},800)}
  else if(menu.i===1){if(S.shek<10){SFX.back();toast('NOT ENOUGH SHEKELS');return}S.shek-=10;c.held+=10/c.p*1e6;SFX.ok();toast('BOUGHT ₪10 OF '+c.name)}else closeMenu()}}
function drawCoin(){const c=S.coin,w=250,h=150,x=W/2-w/2,y=Math.max(6,H/2-h/2-14);r('#181420',x-3,y-3,w+6,h+6);r('#101830',x,y,w,h);text('WILL-OS',x+6,y+3,1,'#78e0c8',null);rtext(c.mascot+' COIN',x+w-6,y+3,1,'#d8d4e8',null);
 text(c.name,x+8,y+16,3,'#f8e060',null);const pc=c.hist.length>1?Math.round((c.p/c.hist[c.hist.length-2]-1)*100):0;rtext((pc>=0?'+':'')+pc+'% TODAY',x+w-8,y+20,1,pc>=0?'#58d878':'#f05868',null);
 const gx=x+8,gy=y+38,gw=w-16,gh=50,mx=Math.max(...c.hist),mn=Math.min(...c.hist);r('#0a1020',gx,gy,gw,gh);
 c.hist.forEach((p,i)=>{if(!i)return;const x0=gx+(i-1)/(c.hist.length-1)*gw,x1=gx+i/(c.hist.length-1)*gw,y0=gy+gh-4-(c.hist[i-1]-mn)/(mx-mn||1)*(gh-8),y1=gy+gh-4-(p-mn)/(mx-mn||1)*(gh-8);
  g.strokeStyle=p>=c.hist[i-1]?'#58d878':'#f05868';g.lineWidth=1.5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()});
 text('YOUR BAG: ₪'+coinVal(),x+8,gy+gh+4,1,'#fff8e0',null);rtext('WALLET: ₪'+S.shek,x+w-8,gy+gh+4,1,'#fff8e0',null);
 ['SELL 25%','BUY ₪10','CLOSE'].forEach((s,i)=>{const bx=x+8+i*80,by=y+h-22,sel=menu.i===i;r(sel?'#f8e060':'#2c2440',bx,by,72,14);text(s,bx+6,by+1,1,sel?'#181020':'#d8d4e8',null)});
 text('NOT FINANCIAL ADVICE. PLAY MONEY.',x+8,y+h-6,1,'#6a6078',null);}

/* ---------- cooking with Erin and Louie ---------- */
const erinHome=()=>people('in:home').some(n=>n.id==='ERIN'&&!asleep('ERIN',hour()));
function cookMenu(){if(!erinHome()){say(null,"Cooking's better with Erin. She's out right now.");return}
 const R0=[{l:'GOOD PASTA',r:S.talked.pasta?'DONE TODAY':'PANTRY',off:S.talked.pasta?'ONE POT OF THE GOOD PASTA A DAY':0,f:()=>cook('pasta',{},2,"Erin's good pasta. She won't say what's in it.")},
  {l:'BERRY PANCAKES',r:'2 BERRIES',off:(S.inv.berry||0)<2?'NEED 2 BERRIES (MEADOW BUSHES)':0,f:()=>cook('pancakes',{berry:2},2,"Berry pancakes. The first one is always for Louie.")},
  {l:'MUNCHIES NACHOS',r:'1 SNACK',off:!S.inv.snack?'NEED A SNACK (FRIDGE)':0,f:()=>cook('nachos',{snack:1},2,"Munchies nachos. Engineered, not cooked.")},
  {l:'DOG TREATS',r:'1 BERRY',off:!S.inv.berry?'NEED A BERRY':0,f:()=>cook('treat',{berry:1},3,"Homemade dog treats. Louie supervises.")}];
 if(typeof cookExtra==='function')R0.push(...cookExtra());choose("WHAT ARE WE MAKING?",R0);}
function cook(item,cost,n,line){for(const k in cost)for(let i=0;i<cost[k];i++)take(k);if(item==='pasta')S.talked.pasta=1;S.min+=40;S.stats.cooks=(S.stats.cooks||0)+1;if(!S.talked.cookErin){S.talked.cookErin=1;addHeart('ERIN',1)}
 const stage=t=>{c3Person(2.3,1.25,Math.PI,Object.assign({},WILL_LOOK,{arms:.7+Math.sin(t*6)*.15}));c3Person(3.2,1.3,Math.PI+.3,Object.assign({},C3ERIN,{arms:.6+Math.sin(t*5+1)*.15}));c3Dog(1.7,2.1,2.6,{y:0,sit:1,up:.45});
  for(let i=0;i<4;i++){const q=((t*.3+i/4)%1);c3Puff(2.9+Math.sin(i*2)*.15,1.1+q*1.2,.45,.08+q*.25,.35*(1-q))}c3Glow(2.95,.98,.45,.25,'#ff9040',.5)},cam=t=>[4.9,1.6,2.5+Math.sin(t*.2)*.3,2.4,1,.9,46];
 cut=mkCut([{cap:['',line],sc:'in:home',cam,stage},{cap:['ERIN',pick(["Hand me the big spoon. No, the other big spoon.","Taste this. Okay, now don't tell Marcus.","Louie, you've already had one. ...Fine."])],sc:'in:home',cam,stage},
  {cap:['',pick(["Louie watches every move. Louie has notes.","Louie sits perfectly still, which is how you know he's planning something.","Louie gets the first bite. Louie always gets the first bite."])],sc:'in:home',cam:t=>[3.4,1.1,3.4,1.8,.5,2,46],stage}],()=>{give(item,n);toast('+'+n+' '+ITEMS[item].n)});}

/* ---------- couch nights ---------- */
const SHOWS=["a dating show set on a houseboat","a nature doc about sprouts","old Knockout tournament replays","a baking show where everything collapses","a true crime podcast with pictures","a cartoon Louie barks at"];
function couchNight(){const show=pick(SHOWS);S.min+=90;S.stats.couch=(S.stats.couch||0)+1;if(!S.talked.couch){S.talked.couch=1;addHeart('ERIN',1)}
 const stage=t=>{c3Person(3.25,3.05,-1.5708,Object.assign({},WILL_LOOK,{y:.22,sit:1}));c3Person(3.25,4.1,-1.5708,Object.assign({},C3ERIN,{y:.22,sit:1,up:.05}));c3Dog(2.95,3.55,-1.4,{y:.42,s:.72,sit:1,up:t>6?-.2:.15});
  c3Push();c3T(3.05,.62,3.6);c3Box(-.35,0,-1,.35,.06,1,'#9070d0','#c0a8f0');c3Pop()},cam=t=>[1.2,1.6,5.8,3,.8,3.6,48];
 cut=mkCut([{cap:['',"Couch night. You and Erin put on "+show+"."],sc:'in:home',night:1,cam,stage,tv:1},
  {cap:['ERIN',pick(["Okay, one episode. ...Okay, two.","Don't look at your phone. Marcus can wait.","I love this. I love that you hate this. I love this."])],sc:'in:home',night:1,cam,stage,tv:1},
  {cap:['',"Louie falls asleep across both of you. Nobody moves for an hour."],sc:'in:home',night:1,cam:t=>[1.4,2.2,6,3.1,.7,3.6,44],stage,tv:1}]);}

/* ---------- the grow tent ---------- */
function growAct(){const G=S.grow||(S.grow={st:0,wet:false,strain:''});
 if(G.st===0){if(take('kseed')){G.st=1;G.wet=false;G.strain=pick(STRAINS);SFX.pluck();toast('PLANTED '+G.strain)}else say(null,"An empty grow tent. You need strain seeds. Marcus might know a guy. Marcus IS the guy.");return}
 if(G.st===4){give('bud',2);S.budStrain=G.strain;S.stats.harvests=(S.stats.harvests||0)+1;G.st=0;SFX.ok();toast('HARVESTED 2 '+G.strain);chatPost('WILL','harvest day \u{1F33F}');later(()=>chatPost('MARCUS','BRO. save me some. or dont. J'),1200);return}
 if(!G.wet){G.wet=true;SFX.water();toast('WATERED. '+(4-G.st)+' MORE NIGHTS.')}else say(null,G.strain+'. Already watered today. The light hums.');}
function growDay(){const G=S.grow;if(G&&G.st>0&&G.st<4&&G.wet)G.st++;if(G)G.wet=false;}
function drawGrow(){if(Math.hypot(GROW[0]-c3CE[0],GROW[1]-c3CE[2])>34)return;const [x,z]=GROW,G=S.grow||{st:0},K='#28242c';c3Push();c3T(x,0,z);
 c3Box(-.7,0,-.7,.7,1.9,-.64,K,'#403848');c3Box(-.7,0,-.7,-.64,1.9,.7,K,'#403848');c3Box(.64,0,-.7,.7,1.9,.7,K,'#403848');c3Box(-.7,1.9,-.7,.7,1.96,.7,K,'#403848');
 c3Box(-.64,0,-.64,.64,.02,.64,'#e8e8f0');c3Box(-.4,1.78,-.4,.4,1.86,.4,'#c070f8','#f0c8ff',1);c3Box(-.7,1.2,.64,-.2,1.9,.7,K,'#403848');
 if(G.st>0){const s=.25+G.st*.2;c3Cyl(6,.18,.22,0,.3,'#5a3820','#8a5a34',0,1);c3T(0,.3,0);c3Box(-.02,0,-.02,.02,s*1.2,.02,'#2c6030');
  for(let k=0;k<3;k++){c3Push();c3T(0,s*(.4+k*.3),0);c3Cyl(7,s*(.6-k*.14),0,0,s*.5,'#2c7830','#68c048',G.st===4?.2:0,1,k);c3Pop()}
  if(G.st===4)for(let k=0;k<4;k++){c3Push();c3T(Math.cos(k*1.6)*s*.3,s*1.1+k*.06,Math.sin(k*1.6)*s*.3);c3Ball(.07,.1,.07,'#88a848','#d8f0a0',4,2,.3);c3Pop()}}
 c3Pop();c3Glow(x,1.6,z+.3,.9,'#d080ff',.35);}

/* ---------- Louie, evolved Shiba ---------- */
function louiePick(){S.louieEv=Math.random()<.6?pick(['fridge','desk','tv']):null;}
function louieEnter(){if(!S.louieEv||P.scene!=='in:home')return;const L=dogs[0],ev=S.louieEv;S.louieEv=null;L.hold=7;L.st='sit';
 if(ev==='fridge'){L.x=1;L.z=1.25;L.ang=Math.PI;if(take('snack'))toast('LOUIE OPENED THE FRIDGE. HE ATE YOUR SNACK.');else toast('LOUIE OPENED THE FRIDGE. THERE WAS NOTHING. HE IS DISAPPOINTED IN YOU.');L.say={s:'-_-',t:3}}
 else if(ev==='desk'){L.x=6.4;L.z=1.2;L.ang=Math.PI;if(S.coin){S.coin.held*=1.1;toast('LOUIE IS AT YOUR COMPUTER. HE BOUGHT MORE '+S.coin.name+'.')}else toast('LOUIE IS AT YOUR COMPUTER. HE CLOSED ALL YOUR TABS.');L.say={s:'...',t:3}}
 else{L.x=1.6;L.z=3.6;L.ang=-1.5708;toast('LOUIE IS WATCHING A NATURE DOC. DO NOT CHANGE THE CHANNEL.');L.say={s:'shh',t:3}}}

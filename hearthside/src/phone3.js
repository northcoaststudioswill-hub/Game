/* =====================================================================
   PHONE 3.0: two new apps.
   LOUIE: Louie's diary. His grudge list (everyone who has wronged him)
   and his food reviews (everything he ate, or wanted to eat).
   MEMORY: big moments save themselves with a little picture and a
   caption. They count toward goals.
   ===================================================================== */
PTABS.push('LOUIE','MEMORY');
/* ---------- Louie's diary ---------- */
function grudge(who,why){const G=S.grudges||(S.grudges={});if(!G[who]){G[who]=why;S.diaryNew=1}}
function foodRev(food,stars,note){(S.foodRevs||(S.foodRevs=[])).unshift({f:food,s:stars,n:note,d:S.day});S.foodRevs=S.foodRevs.slice(0,20);S.diaryNew=1}
on('tick',()=>{if(S.talked.pateMiss&&!S.talked.dPate){S.talked.dPate=1;grudge('WILL (BREAKFAST)','Day '+S.day+'. No pate before 11. I have written it down. In pen.')}
 if(S.talked.pate&&!S.talked.dPate2){S.talked.dPate2=1;foodRev('PATE',pick([4,5,5]),pick(['Chicken. Again. Perfect. Again.','Served late. Still perfect. Will is on thin ice.','The best food. The only food.']))}
 if(S.seen.bath&&!(S.grudges||{})['THE BATH'])grudge('THE BATH','Betrayal. Water. Shampoo that smells "good." I will never forget.');
 if(S.seen.vet&&!(S.grudges||{})['THE VET'])grudge('THE VET','She said I was dramatic. I was not dramatic. I was RIGHT.');
 if((S.stats.cars||0)>0||(S.drawings||[]).length)grudge('RUBY','Natural predator. Small. Loud. Wants to be my friend. No.');
 if((S.stats.refused||0)>=3)grudge('WILL (TRICKS)','Keeps asking me to "spin." I am not a top.');
 if(S.stats.pipes)grudge('THE PIPE','It flooded MY floor. Under MY bed.');if(S.talked.date)grudge('DATE NIGHT','They left. Without me. For FOOD.');
 if(people(P.scene).some(n=>n.id==='MARCUS'))grudge('MARCUS','Loud. Calls my person a J. Brings six dogs. Smells like a van.');
 if(dogs.some(d=>d.id==='prince'&&d.scene===P.scene&&Math.hypot(d.x-dogs[0].x,d.z-dogs[0].z)<2))grudge('PRINCE','Thinks he is the king of the street. I am the king of the street.');});
on('eat',it=>{if(louieThere())foodRev(ITEMS[it].n+' (WILL ATE IT)',1,pick(['I watched every bite. Zero shared. Zero stars. One star for the smell.','He said "no, buddy." I heard "later, buddy." Later never came.','Crumbs: 1. Respect: gone.']))});
const giveDog0=giveDog;giveDog=function(d,item){const had=S.inv[item]||0;giveDog0(d,item);if(d.id==='louie'&&(S.inv[item]||0)<had)foodRev(ITEMS[item].n,item==='treat'?5:4,item==='treat'?'Correct. More.':'Not pate. Acceptable. I ate it fast so nobody could take it back.')};
const cook1=cook;cook=function(item,cost,n,line){const st=S.stats.stolen||0;cook1(item,cost,n,line);later(()=>{if((S.stats.stolen||0)>st)foodRev(ITEMS[item].n+' (STOLEN)',5,'Tastes better when it is not yours. Will made it for me, I think. I decided.')},4000)};
/* ---------- memories ---------- */
const MEMS=[['opening',()=>S.seen.opening,'Day one on Hearthside Street.'],['sesh1',()=>S.stats.seshes>=1,'First sesh. See one, send one.'],['date',()=>(S.stats.dates||0)>=1,'First date night out. Louie was not invited. He has notes.'],
 ['pitch',()=>(S.stats.pitches||0)>=1,"Marcus's first pitch night. The whiteboard is still on our porch."],['vet',()=>!!S.seen.vet,'The vet. Very healthy. Extremely dramatic.'],['bath',()=>!!S.seen.bath,'Bath day. He is still not speaking to us.'],
 ['thorn',()=>!!S.seen.thornMeet,'Louie met Thornback. Best friends now. It is decided.'],['sleep',()=>!!S.lastSleep,'Ruby slept over. Nobody slept.'],['game',()=>(S.stats.gamesShipped||0)>=1,'Shipped a game. GG. Pushed to main.'],
 ['race',()=>(S.stats.raceWins||0)>=1,'Won a sprout race. Marcus says it was rigged. It was not rigged.'],['ms10',()=>!!S.seen.ms10,'Ten days on the street. The whole crew at the Lantern.'],['ms30',()=>!!S.seen.ms30,'A month on the street.'],
 ['ms100',()=>!!S.seen.ms100,'One hundred days on Hearthside Street.'],['pipe',()=>(S.stats.pipes||0)>=1,'The pipe burst. Marcus did siren noises.'],['park',()=>(S.stats.parks||0)>=1,'Park day. Ruby chased every sprout.'],
 ['open',()=>(S.stats.openHouses||0)>=1,"Sav's open house. Marcus pitched a lazy river to real buyers."],['build',()=>Object.keys(S.built||{}).length>=1,'Marcus built us something. No permits.'],['beat',()=>(S.stats.beats||0)>=1,'Made a beat with Sav. He used it in a listing video.'],
 ['rain',()=>!!(S.seshSpots&&S.seshSpots.PORCH),'Rain on the back porch.'],['movie',()=>(S.stats.movies||0)>=1,'The movies. Will slept through it. Erin told him the whole thing in the car.']];
let memCheck=0;
function snapshot(){try{const c=document.createElement('canvas');c.width=96;c.height=54;c.getContext('2d').drawImage(cv,0,0,cv.width,cv.height,0,0,96,54);return c.toDataURL('image/jpeg',.6)}catch(e){return null}}
function memTick(){memCheck-=1;if(memCheck>0)return;memCheck=20;const M=S.mems||(S.mems=[]);for(const [k,f,cap] of MEMS){if(M.some(m=>m.k===k))continue;let ok=false;try{ok=f()}catch(e){}if(ok){M.unshift({k,c:cap,d:S.day,img:snapshot()});if(M.length>30)M.pop();if(time-(S._memT||-99)>8){S._memT=time;toast('NEW MEMORY SAVED. CHECK YOUR PHONE.')}S.memNew=1;break}}}
on('frame',()=>{if(state==='play'&&S)memTick()});
const memImgs={};const memImg=m=>{if(!m.img)return null;if(!memImgs[m.k]){const im=new Image();im.src=m.img;memImgs[m.k]=im}return memImgs[m.k].complete?memImgs[m.k]:null};
/* ---------- the two apps ---------- */
on('phoneUpdate',m=>{const k=PTABS[m.tab];if(k!=='LOUIE'&&k!=='MEMORY')return false;const back=()=>{if(m.back)menu={k:m.back,i:2};else closeMenu()};
 if(k==='LOUIE'){S.diaryNew=0;if(pressed('down'))m.scroll=(m.scroll||0)+1;if(pressed('up'))m.scroll=Math.max(0,(m.scroll||0)-1)}
 else{S.memNew=0;const n=(S.mems||[]).length;if(pressed('down'))m.scroll=Math.min(Math.max(0,n-1),(m.scroll||0)+1);if(pressed('up'))m.scroll=Math.max(0,(m.scroll||0)-1)}
 if(pressed('b')||pressed('pocket')||pressed('menu'))back();return true});
on('phoneDraw',(m,x,y,w,h,top,bot)=>{const k=PTABS[m.tab],TH=phoneTheme();
 if(k==='LOUIE'){const rows=[['h',"LOUIE'S DIARY. DO NOT READ."],['s','GRUDGE LIST']];for(const [who,why] of Object.entries(S.grudges||{}))rows.push(['g',who],...wrapPx(why,w-28,1).map(l=>['t',l]));if(!Object.keys(S.grudges||{}).length)rows.push(['t','Nobody. Yet. I am watching.']);
  rows.push(['s','FOOD REVIEWS']);for(const f of(S.foodRevs||[]).slice(0,8))rows.push(['f',f.f+'  '+'*'.repeat(f.s)+'.'.repeat(5-f.s)],...wrapPx(f.n,w-28,1).map(l=>['t',l]));if(!(S.foodRevs||[]).length)rows.push(['t','Nothing reviewed. Feed me.']);
  const n=Math.floor((bot-top-4)/10),sc=clamp(m.scroll||0,0,Math.max(0,rows.length-n));m.scroll=sc;rows.slice(sc,sc+n).forEach(([t,s],i)=>{const yy=top+2+i*10;text(s,x+(t==='t'?18:10),yy,1,t==='h'?'#e89040':t==='s'?TH.ac:t==='g'?'#f05868':t==='f'?'#fff8e0':'#a098b0',null)});
  if(rows.length>n)text(sc+n<rows.length?'v MORE':'^',x+w-40,bot-10,1,TH.ac,null);return true}
 if(k==='MEMORY'){const M=S.mems||[];text('MEMORIES '+M.length+' / '+MEMS.length,x+10,top+2,1,TH.ac,null);if(!M.length){text('Big moments will save here.',x+10,top+16,1,'#a098b0',null);return true}
  const per=Math.max(1,Math.floor((bot-top-16)/46)),sc=clamp(m.scroll||0,0,Math.max(0,M.length-per));M.slice(sc,sc+per).forEach((mm,i)=>{const yy=top+14+i*46,im=memImg(mm);r('#181020',x+8,yy,74,42);if(im){g.imageSmoothingEnabled=true;g.drawImage(im,x+9,yy+1,72,40);g.imageSmoothingEnabled=false}
   text('DAY '+mm.d,x+88,yy,1,TH.ac,null);wrapPx(mm.c,w-98,1).slice(0,3).forEach((l,j)=>text(l,x+88,yy+11+j*10,1,'#fff8e0',null))});if(M.length>per)text((sc+1)+'/'+M.length+'  UP/DOWN',x+w-80,bot-10,1,TH.ac,null);return true}
 return false});
ACH.push(['SCRAPBOOK','Save 10 memories',()=>(S.mems||[]).length>=10,25],['GRUDGE HOLDER',"Make Louie's grudge list hit 5",()=>Object.keys(S.grudges||{}).length>=5,10]);

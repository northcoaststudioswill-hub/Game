/* The keeper's book: G.notes. Every wild kind has six notes of its own, each one a different way to look at it. Notes pay petals once,
   and a finished page means that kind KNOWS YOU. Counting is done elsewhere (G.wild.note writes save.d.notes[sp][key] and may emit 'note');
   this file only reads the counts, pays, and remembers what it paid in save.d.book.
     book.paid[page][key]=1   paid notes          book.met[sp]=1    a Guardian you stood in front of
     book.ph[sp]=1..3         how far its fight got   book.own[page][key]  things your first buddy did with you
     book.kept[sp]=1          a Guardian's page that was finished before there were greetings and days out. It stays finished: the two new notes are added only once they are done
   A page belongs to a family: a grown form that never roams shares the page of the small one, so growing loses nothing. */
import {WILDS,livesIn,EVO,SPECIES,GUARDIANS,sp as spOf} from '../core/data.js';import * as SENSE from '../play/wild-sense.js';
export const PAY=4,PAY_STAR=10;
/* what to do, and what it says once you have done it. Meant to be read aloud, so short */
const SAY={seen:['See one','Saw one'],calmed:['Calm one','Calmed one'],calmed2:['Calm two','Calmed two'],calmed3:['Calm three','Calmed three'],unseen:['Calm one that never saw you','Calmed one that never saw you'],behind:['Light one from behind','Lit one from behind'],
 asleep:['Light one while it sleeps','Lit one while it slept'],fed:['Feed one','Fed one'],watched:['Watch one sleep','Watched one sleep'],kin:['BOND, then walk with wild ones','Walked with them as one of them'],night:['Find one at night','Found one at night'],
 open:['Light one while it is OPEN','Lit one while it was OPEN'],perfect:['PERFECT dodge one','PERFECT dodged one'],
 meet:['Stand in front of it','Stood in front of it'],shield:["Break the Guardian's dark shield","Broke the Guardian's dark shield"],knees:['Bring the Guardian to its knees','Brought the Guardian to its knees'],lit:['Light the Guardian','Lit the Guardian'],greet:['Greet it in its arena','Greeted it in its arena'],day:['Spend its day out with it','Spent its day out with it'],
 bond:['BOND with it','Became it for a while'],lv10:['Raise it to level 10','Raised it to level 10'],grew:['Help it grow','Helped it grow']};
/* five each, after 'See one'. 'calmed3' means three of them. The last line is the starred one: its own habit, as [to do, done] */
const PAGES={
 CINDERCAP:['fed','behind','watched','calmed3',['Watch one puff its cap','Watched a CINDERCAP puff its cap']],
 PEBBLIT:['asleep','fed','unseen','kin',['Watch one dig for no reason','Watched a PEBBLIT dig for no reason']],
 FERNFANG:['perfect','open','behind','kin',['Watch one sniff the air','Watched a FERNFANG sniff the air']],
 DRIZZLET:['calmed2','fed','night','behind',['Watch one hop and spin','Watched a DRIZZLET hop and spin']],
 ZIPWIG:['perfect','unseen','asleep','fed',['Watch one buzz in circles','Watched a ZIPWIG buzz in circles']],
 LANTERNWISP:['calmed2','behind','fed','kin',['Watch one raise its lamp','Watched a LANTERNWISP raise its lamp']],
 CLOVERIMP:['calmed2','asleep','behind','night',['Watch one look for something it lost','Watched a CLOVERIMP look for something it lost']],
 MELONKIN:['unseen','fed','watched','behind',['Watch one play melon','Watched a MELONKIN play melon']],
 MAGMOSS:['asleep','calmed2','kin','fed',['Watch one take a nap','Watched a MAGMOSS take a nap']],
 TIDEBUD:['unseen','night','fed','kin',['Watch one stretch and twirl','Watched a TIDEBUD stretch and twirl']],
 BOULDERHOUND:['perfect','open','asleep','fed',['Watch one pretend to be a rock','Watched a BOULDERHOUND pretend to be a rock']],
 VOLTHARE:['unseen','watched','night','kin',['Watch one thump the ground','Watched a VOLTHARE thump the ground']],
 /* Northeast Ohio */
 PECKLET:['perfect','behind','fed','watched',['Watch one fight its own reflection','Watched a PECKLET fight its own reflection']],
 LUCKNUT:['calmed2','unseen','asleep','kin',['Watch one win a staring contest','Watched a LUCKNUT win a staring contest']],
 HONKOLITH:['fed','watched','behind','kin',['Watch one direct traffic','Watched a HONKOLITH direct traffic']],
 CODPIECE:['open','unseen','asleep','calmed2',['Watch one open and shut for no reason','Watched a CODPIECE open and shut for no reason']],
 NEIGHSAYER:['perfect','open','kin','unseen',['Watch a body and a head disagree','Watched a NEIGHSAYER disagree with itself']],
 TOADHOLE:['calmed3','fed','asleep','night',['Watch one burp up a boot','Watched a TOADHOLE burp up a boot']],
 RIVETROUT:['perfect','calmed2','behind','fed',['Watch one lose to the river','Watched a RIVETROUT lose to the river']],
 DANGIT:['fed','unseen','watched','night',['Watch one eat a bumper','Watched a DANGIT eat a bumper']],
 FLAMINGONE:['calmed2','behind','asleep','fed',['Look away from one. Look back','Looked back at a FLAMINGONE. It was closer']],
 HAGWASH:['perfect','open','behind','calmed2',['Listen to one sing','Listened to a HAGWASH sing. And the rest']],
 NICKELKID:['calmed3','unseen','watched','fed',['Watch one charge the wrong thing','Watched a NICKELKID charge the wrong thing']],
 SOURPUFF:['fed','behind','kin','calmed3',['Watch one push something off','Watched a SOURPUFF push something off']],
 OHFER:['calmed2','watched','kin','night',['Watch one swing and miss','Watched an OHFER swing and miss']],
 BLIMPLE:['unseen','fed','asleep','night',['Watch one leak','Watched a BLIMPLE leak']],
 RETCHLING:['calmed2','fed','behind','unseen',['Watch one be sick politely','Watched a RETCHLING be sick politely']],
 OOMPAPAW:['calmed3','kin','night','asleep',['Sit through the song','Sat through the whole OOMPAPAW song']]};
/* the same for all four: they live in one place each and never roam */
const GUARDIAN=['shield','knees','lit','greet'],LATER={greet:1,day:1},BEFORE=['seen','shield','knees','lit'],START=['bond','lv10'];
/* ---- who is who ---- */
const FROM={};for(const k in EVO)FROM[EVO[k]]=k;for(const s of SPECIES)if(s.base&&!FROM[s.id])FROM[s.id]=s.base;
const WILD=new Set();for(const k in WILDS)for(const q of livesIn(k))WILD.add(q[0]);
/* everybody who can really be found somewhere. A kind with a page of its own that lives nowhere yet keeps that page, and is not counted until it has a home */
const HOME=new Set(WILD);for(const id in PAGES)WILD.add(id);
const GUARD=new Set(GUARDIANS.map(g=>g.sp)),line=id=>{const L=[id];while(EVO[L[L.length-1]])L.push(EVO[L[L.length-1]]);return L};
export const STARTERS=SPECIES.map(s=>s.id).filter(id=>EVO[id]&&!FROM[id]&&!WILD.has(id)&&!GUARD.has(id));
/* the page a kind is written on */
export const pageOf=id=>{while(FROM[id]&&!WILD.has(id)&&!GUARD.has(id))id=FROM[id];return id};
/* the two that need the BOND say nothing before the patch */let shut=()=>false;
const note=(k,star)=>{const three=/^(\w+?)([23])$/.exec(k),key=three&&k!=='lv10'?three[1]:k;return{key,need:key!==k?+three[2]:1,get todo(){return(key==='bond'||key==='kin')&&shut()?'???':SAY[k][0]},past:SAY[k][1],star:!!star}};
const BOOK={};for(const s of SPECIES){const id=pageOf(s.id);if(BOOK[id])continue;const wild=WILD.has(id);let L;
 if(GUARD.has(id))L=[{...note('meet'),key:'seen'},...GUARDIAN.map(k=>note(k)),note('day',1)];
 else if(wild){const p=PAGES[id]||['calmed','unseen','fed','behind',['Watch its habit','Watched its habit']],q=p[p.length-1];L=[note('seen'),...p.slice(0,-1).map(k=>note(k)),{key:'quirk',need:1,todo:q[0],past:q[1],star:true}]}
 else L=[note('seen'),...START.map(k=>note(k)),note('grew',1)];
 BOOK[id]=L}
export const pageIds=()=>Object.keys(BOOK);
/* a few who keep hours of their own, in words of their own */
const WHEN={RETCHLING:'Mornings. It is never late.',SOURPUFF:'Up all night. Asleep on your things by day.'};
/* where and when one can be found, straight from the rules that put it there */
export function habitat(id){const at=h=>{try{return SENSE.isOut(id,h)}catch(e){return false}};const where=Object.keys(WILDS).filter(r=>livesIn(r).some(q=>q[0]===id));let day=0,dark=0,n=0;for(let h=.25;h<24;h+=.5){let o=true;try{o=SENSE.isOut?SENSE.isOut(id,h):true}catch(e){}if(o){n++;h>=9&&h<=15?day++:h<4||h>21.5?dark++:0}}
 return{where,only:n<47,night:n<47&&dark>0&&!day||!!(SENSE.NOCTURNAL||{})[id],when:WHEN[id]?WHEN[id]:n>=47?'Up by day, asleep at night.':dark&&!day?at(18)&&at(5)?'Out from dusk to dawn.':'Only out at night.':!dark&&!day?'Only out at dawn and at dusk.':'Comes and goes.'}}
export function createNotes(G){shut=()=>!!G.bond&&!G.bond.on;
 const D=()=>G.save.d,gold=new Set();let ready=false,turn=0,t=0,owed=0,oweT=0;const ids=pageIds();
 const book=()=>{const b=D().book=D().book||{};for(const k of['paid','met','ph','own','kept'])if(!b[k])b[k]={};return b};
 const mine=()=>D().party.concat(D().box),lit=id=>GUARDIANS.some(g=>g.sp===id&&D().sigils.includes(g.sigil));
 const seen=id=>!!(D().seen[id]||D().caught[id]||lit(id)||D().book&&D().book.met&&D().book.met[id]),met=id=>!!(D().caught[id]||lit(id));
 /* how many times it has happened, on this page */
 function count(id,key){const d=D(),b=book(),N=d.notes[id]||{};
  if(GUARD.has(id)&&(key==='shield'||key==='knees'||key==='lit'))return lit(id)?1:key==='shield'?+(b.ph[id]>=2):key==='knees'?+(b.ph[id]>=3):0;
  if(GUARD.has(id)&&LATER[key]){const g=d.guard||{};return key==='day'?(g.won||{})[id]>0?1:0:(g.greeted||{})[id]!==undefined?1:0}
  if(key==='seen')return Math.max(N.seen||0,seen(id)||line(id).some(q=>d.caught[q]&&pageOf(q)===id)?1:0);
  if(!WILD.has(id)){if(key==='bond')return b.own[id]&&b.own[id].bond?1:0;if(key==='lv10')return b.own[id]&&b.own[id].lv10?1:mine().some(m=>pageOf(m.sp)===id&&m.lv>=10)?1:0;if(key==='grew')return line(id).slice(1).some(q=>d.caught[q])?1:0}
  return N[key]||0}
 /* what is written on a page now */
 const paid=id=>book().paid[id]||{},page=id=>{const L=BOOK[id]||[];if(!GUARD.has(id)||!book().kept[id])return L;const p=paid(id);return L.filter(q=>!LATER[q.key]||p[q.key])},left=id=>{id=pageOf(id);const p=paid(id);let n=0;for(const q of page(id))if(!p[q.key])n++;return n};
 const regold=()=>{gold.clear();for(const id of ids)if(left(id)===0)gold.add(id)};
 /* pay whatever is finished and not yet paid. quiet: no fuss, just the sum */
 function settle(id,quiet){const L=BOOK[id];if(!L)return 0;let sum=0;for(const q of L){const b=book();if(b.paid[id]&&b.paid[id][q.key]||count(id,q.key)<q.need)continue;(b.paid[id]=b.paid[id]||{})[q.key]=1;const n=q.star?PAY_STAR:PAY;sum+=n;if(quiet)continue;
   /* just laying eyes on one is no deed: it pays, and says nothing */const seen1=q.key==='seen';G.save.give('petal',n,seen1);const l=left(id),had=gold.has(id);if(!l)gold.add(id);if(!seen1)G.emit('noteDone',{sp:id,key:q.key,text:q.past,star:q.star,left:l});if(!l&&!had)G.emit('pageDone',{sp:id})}
  if(quiet&&!left(id))gold.add(id);return sum}
 /* while somebody is joining or being met, notes wait: they are paid, and told, once that is over */
 const due=new Set();let joinT=-9;const hold=()=>{if(G.joins&&G.joins.busy)joinT=G.time;return G.time-joinT<.2&&G.time>=joinT||!!(G.ui&&G.ui.meeting)},earn=id=>{hold()?due.add(id):settle(id)};
 function settleAll(){let s=0;for(const id of ids)s+=settle(id,true);if(s)G.save.give('petal',s,true);return s}
 const starters=()=>{const p=STARTERS.filter(id=>line(id).some(q=>D().caught[q]||mine().some(b=>b.sp===q)));return p};
 /* every kind that can really be met in this valley. Before you choose, one of the three counts, whichever it will be */
 const real=()=>{const s=new Set(),add=id=>{for(const q of line(id))s.add(q)};for(const id of HOME)add(id);for(const id of GUARD)s.add(id);const p=starters();for(const id of p.length?p:STARTERS.slice(0,1))add(id);return s};
 const N={
  list(id){id=pageOf(id);return page(id).map(q=>{const done=!!paid(id)[q.key];return{key:q.key,text:done?q.past:q.todo,n:done?q.need:Math.min(q.need,count(id,q.key)),need:q.need,star:q.star,done}})},
  knows:id=>gold.has(id)||gold.has(pageOf(id)),left,
  next(id){id=pageOf(id);const p=paid(id),q=(BOOK[id]||[]).find(q=>!p[q.key]);return q?q.todo:null},
  /* for the guide */
  page:pageOf,seen,met,lit,real,habitat,starters:STARTERS,chosen:starters,wild:id=>WILD.has(id),guardian:id=>GUARDIANS.find(g=>g.sp===id)||null,
  counted:()=>{const r=real();return ids.filter(id=>r.has(id))},
  tally(){let n=0,m=0;for(const id of N.counted()){const k=page(id).length;m+=k;n+=k-left(id)}return[n,m]},
  /* the page with the least left to do, among the kinds you have seen */
  closest(){let b=null,bs=1e9;const r=N.counted();for(const id of r){const l=left(id);if(!l||!seen(id)&&!line(id).some(q=>met(q)))continue;const s=l*10-(page(id).length-l);if(s<bs){bs=s;b=id}}return b},
  check:id=>settle(pageOf(id)),
  /* one page every so often, so a count that nobody announced is still found */
  update(dt){if(hold()||!ready||!G.playing)return;if(due.size){for(const id of due)settle(id);due.clear()}if(owed&&(oweT-=dt)<=0){try{G.ui.toast('Your old notes paid '+owed+' petals.',{icon:'book'})}catch(e){}owed=0}if((t-=dt)>0)return;t=.3;settle(ids[turn=(turn+1)%ids.length])}};
 G.on('note',o=>{if(ready&&o&&o.sp&&BOOK[pageOf(o.sp)])earn(pageOf(o.sp))});
 G.on('newgame',()=>{book().v=2;due.clear();gold.clear();owed=0;ready=true});
 G.on('loaded',()=>{ready=true;due.clear();const old=!D().book,b=book();if(!(b.v>=2)){b.v=2;for(const id of GUARD)if(BEFORE.every(k=>(b.paid[id]||{})[k]))b.kept[id]=1}const s=settleAll();regold();if(old&&s){owed=s;oweT=2.5}});
 G.on('guardianStart',o=>{const id=o&&o.g&&o.g.sp;if(!ready||!GUARD.has(id))return;const b=book();b.met[id]=1;b.ph[id]=Math.max(b.ph[id]||0,1);settle(id)});
 G.on('guardianPhase',o=>{const id=o&&o.g&&o.g.sp;if(!ready||!GUARD.has(id))return;const b=book();b.met[id]=1;b.ph[id]=Math.max(b.ph[id]||0,o.phase||0);settle(id)});
 G.on('guardianLit',o=>{if(ready&&o&&GUARD.has(o.sp)){book().met[o.sp]=1;settle(o.sp)}});
 G.on('guardianEvent',o=>{if(ready&&o&&GUARD.has(o.sp)&&(o.kind==='greet'||o.kind==='day'&&!o.on)){book().met[o.sp]=1;earn(o.sp)}});
 const own=(b,k)=>{if(!ready||!b||!spOf(b.sp))return;const id=pageOf(b.sp);if(WILD.has(id)||GUARD.has(id))return;const o=book().own;(o[id]=o[id]||{})[k]=1;earn(id)};
 G.on('bond',o=>own(o&&(o.buddy||o),'bond'));G.on('levelup',o=>{if(o&&o.buddy&&o.buddy.lv>=10)own(o.buddy,'lv10')});G.on('grown',b=>{if(ready&&b&&b.sp)settle(pageOf(b.sp))});
 /* until the cards on the edge of the screen exist, say it plainly */
 G.on('noteDone',o=>{if(G.ui&&!G.ui.slip&&D().set.cards!==0&&G.ui.toast)G.ui.toast(o.text,{sp:o.sp})});G.on('pageDone',o=>{if(G.ui&&!G.ui.slip&&G.ui.toast)G.ui.toast('The '+o.sp+' page is finished.',{icon:'star'})});
 return G.notes=N}

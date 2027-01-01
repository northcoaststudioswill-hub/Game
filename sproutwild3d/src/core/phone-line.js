/* THE LINE behind Will's phone: what it can do by now, who may ring and when, where that person really is meanwhile, and what the crew chat has to say. No pictures in here (those are ui/phone*.js).
   createLine(G,S) S = G.phoneUI. -> S.line:
     D  what is saved (d.phone)   given, mended   patch() the newest patch note or null   update(dt)
     next() -> the call that would ring now, or ''   ring(key) -> bool: the caller is where he says he is, then S.call   dialled(id) -> {key}|{text}
     on(key,how)  'rings' 'answered' 'dodged' 'missed' 'cut' 'over': books it, lets go of the people, sends the event call{id,key,how}
     tell(cause,arg)   something really happened   put(row,arg) straight into the chat   mute: nobody jokes until morning
   Saved: d.phone={v:1,got,sig the day it was mended,kind and old: of his last call,rang:{id:day},mailed how many,seen:{key:day},last:day,who,miss:[[id,day]],peace:day,biz,gone:{id,day},fail,dodged,chat:[[row,day,hour,arg]] at most 40,new,said:{row:day},then:[[row,day,hour,arg]],n:{day,k},mute:day}
   A call costs nothing and gives nothing. A ring you ignore costs nothing either. */
import {ROWS,CAUSE} from '../ui/phone-chat.js';import {CALLS,LINE,BUSY,WHERE} from '../ui/phone-words.js';import {sp} from './data.js';import {REGIONS} from './height.js';
const STEPS=['wake','berries','starter','meadow','first','bond','home','plot','town','stone','sigils','king','bottie','end','free'],MUSH=/CAP|MUSH|SPORE|TRUFF/,REST=10,KEEP=40,GAP=42,FRESH=120,PERDAY=8;
export function createLine(G,S){const day=()=>G.sky&&G.sky.day||1,hour=()=>G.sky&&G.sky.hour||0,q=()=>STEPS.indexOf(G.save.d.quest),P=()=>G.player.pos,npc=id=>G.town&&G.town.npcs[id],met=id=>/^(ERIN|MARCUS|DEREK|WILL|THORN|BOTTIE)$/.test(id)||!!(G.save.d.life&&G.save.d.life.met&&G.save.d.life.met[id]);
 const blank=got=>({v:1,got:got?1:0,seen:{},last:0,who:'',miss:[],peace:0,biz:null,gone:null,fail:null,dodged:0,chat:[],new:0,said:{},then:[],n:{day:0,k:0},mute:0});
 const D=()=>{const d=G.save.d;if(!d.phone||typeof d.phone!=='object')d.phone=blank(q()>0);const o=d.phone,b=B0;for(const k in b)if(o[k]===undefined||o[k]===null&&b[k]!==null||Array.isArray(b[k])!==Array.isArray(o[k]))o[k]=Array.isArray(b[k])?[]:b[k]&&typeof b[k]==='object'?{...b[k]}:b[k];return o},B0=blank(0);
 /* ---- what it can do. The BOND job says when it is mended (G.bond.on). Without that job in the tree: once you have a home and have been to town ---- */
 let solo=0;const mended=()=>G.bond?!!G.bond.on:solo===1||q()>=8;
 let calm=0,quietT=0,tick=0,held=null,q0=[],gapT=0,since=0,mendT=1e9,sunT=0,bushT=0,roadT=0,was={},plan={day:-1};
 /* ---- the people ---- */
 const life=()=>G.life,seen=(x,z,h=1.7,far=95)=>life().seen(x,z,h,far),vis=n=>!n.hidden&&!n.off&&seen(n.pos.x,n.pos.z),far=(x,z)=>Math.hypot(x-P().x,z-P().z);
 const away=(id,key)=>{const n=npc(id),l=n&&n.L;if(!l)return;n.hidden=true;n.sit=null;n.go=null;l.kind='in';l.st='in';l.key=key;l.place=null;l.path=null;l.act='';l.item=null;l.cy=null};
 const let_=ids=>{for(const id of ids){const n=npc(id);if(n&&n.by==='call')life().release(id,'call')}};
 /* may this one be had now, and if o.go: everybody is taken there. Nobody is ever seen vanishing */
 function stand(key,go){const w=WHERE[key];if(!w||!life()||!G.town)return false;const v=w.van&&G.van&&G.van.pos,aboard=id=>!!v&&G.van.on(id);const at=v?[v.x,v.z]:w.at;if(at&&far(at[0],at[1])<w.near)return false;
  for(const id of w.ids||[]){const n=npc(id);if(!n||n.none||n.by&&n.by!=='call'&&n.by!=='self')return false;if(G.asks&&G.asks.now&&G.asks.now.who===id)return false;if(G.town.with===id||vis(n))return false}
  if(w.put&&seen(w.at[0],w.at[1]))return false;if(!go)return true;const got=[];for(const id of w.ids||[]){/* they call from the van and sit in it already: leave them there, it drives on */if(aboard(id))continue;if(!life().claim(id,'call')){let_(got);return false}got.push(id)}
  if(w.put)life().put(w.ids[0],w.put,{act:'selfie'});else for(const id of got)away(id,w.gone?'away':w.key||'away');held={key,ids:got};return true}
 /* off on a business: nowhere until the next morning, unless somebody needs him */
 function gone(){const d=D(),g=d.gone;if(!g||held)return;const n=npc(g.id),need=G.asks&&G.asks.now&&G.asks.now.who===g.id||life().supper||g.q!==G.save.d.quest;if(day()>g.day&&hour()>=7||day()>g.day+1||need||!n||!n.L){d.gone=null;if(n&&n.by==='call')life().release(g.id,'call');return}if(n.by!=='call'&&!n.by&&!vis(n)&&life().claim(g.id,'call'))away(g.id,'away')}
 /* ---- who rings ---- */
 const fits=key=>{const c=CALLS[key],w=WHERE[key],d=D();if(!c||!w||!met(c.name))return false;const s=d.seen[key];if(s&&(w.once||day()-s<(w.rest||12)))return false;if(w.hour&&(hour()<w.hour[0]||hour()>w.hour[1]))return false;if(w.q&&q()<w.q)return false;if(w.when&&!w.when(G,d))return false;return stand(key)};
 const kind=key=>WHERE[key].kind;
 /* Marcus: the van first, then never the same kind of place twice running. A business most of all */
 function marcus(){const d=D();if(!d.seen.VAN)return fits('VAN')?'VAN':'';const L=['CAVE','AIR','POND','DOGS','DIP','VAN'].filter(k=>kind(k)!==d.kind&&fits(k));if(!L.length)return'';const o=L.filter(k=>!d.seen[k]);const A=o.length?o:L;return A[(day()*7+Object.keys(d.seen).length)%A.length]}
 function next(){const d=D(),t=day();if(d.last===t||d.peace>=t&&d.seen.VAN||d.mute>=t)return'';if(!d.seen.VAN)return marcus();
  if(plan.day!==t)plan={day:t,at:9.6+(t*37%11)*.75};
  const just=id=>d.who===id&&t-d.last<=1;/* nobody two days running */if(!just('ERIN')&&fits('SUPPER'))return'SUPPER';if(hour()<plan.at||hour()>21.5)return'';
  const other=['SINCE4','VOTE'].filter(k=>!just(CALLS[k].name)&&fits(k)).sort((a,b)=>(d.seen[a]||0)-(d.seen[b]||0))[0]||'';if(just('MARCUS'))return other;const m=marcus();return m&&(!other||t%3)?m:other||m}
 function ring(key){if(!CALLS[key]||!stand(key,true))return false;if(!S.call(CALLS[key].name,{key})){const h=held;held=null;if(h)let_(h.ids);return false}return true}
 function dialled(id){const n=npc(id),d=D(),nm=S.names(id),L=['MARCUS','DEREK'].includes(id)?['MARCUS']:[id];
  if(n&&!n.hidden&&far(n.pos.x,n.pos.z)<25&&id!=='LOUIE')return{text:id==='MARCUS'?'"Bro. I am RIGHT here."':'You can hear it ring. '+nm+' is over there.'};/* ours */
  if(id==='ERIN'||id==='MARCUS'||id==='MAMA'||id==='BIBI'){const mine=id==='MARCUS'?['VAN','CAVE','AIR','POND','DOGS','DIP']:id==='ERIN'?['SUPPER']:id==='MAMA'?['SINCE4']:['VOTE'];if(d.gone&&d.gone.id===id)return{text:'"The number you have called is in a meeting." It is Marcus, doing a voice.'};if(d.rang&&d.rang[id]===day())return{text:BUSY[id]};const key=id==='MARCUS'?marcus():mine.find(fits);if(key&&d.mute<day()&&stand(key,true))return{key}}
  return{text:LINE[id]||'Nobody.'}}
 function on(key,how){const d=D(),c=CALLS[key],id=c&&c.name;if(!c)return;const h=held;
  if(how==='answered'){d.seen[key]=day();d.last=day();d.who=id;(d.rang=d.rang||{})[id]=day();d.miss=d.miss.filter(m=>m[0]!==id);if(id==='MARCUS'){d.kind=kind(key);d.old=null;if(key!=='DIP'){d.old=d.fail||null;d.fail=WHERE[key].biz||null}}if(WHERE[key].gone)d.gone={id,day:day(),q:G.save.d.quest}}
  else if(how==='missed'||how==='dodged'){d.last=day();d.who=id;d.peace=day()+(how==='missed'?2:1);d.miss=d.miss.concat([[id,day()]]).slice(-3);const lou=npc('LOUIE'),L=lou&&far(lou.pos.x,lou.pos.z)<9;if(how==='dodged')d.dodged++;const r=id==='MARCUS'?how==='missed'?'miss':L&&d.dodged%4===2?'dog':'dodge':(how==='missed'?'ms':'mr')+id[0];if(d.mute<day())later(r,'',3);if(how==='dodged'&&id==='MARCUS'&&d.dodged%3===0)behind=3}
  else if(how==='over'){const r={CAVE:'cave',AIR:'air',POND:'pond',VOTE:'vote',SINCE4:'nod'}[key];if(r)later(r,'',14)}
  if(how!=='rings'&&how!=='answered'){held=null;if(h&&!(d.gone&&how!=='missed'&&how!=='dodged'&&how!=='cut'))let_(h.ids);else if(h)let_(h.ids.filter(i=>!d.gone||i!==d.gone.id))}
  G.emit('call',{id,key,how})}
 /* three dodges, and he was calling from right behind you */
 let behind=0;async function sneakUp(){behind=0;const L=life();if(!L||!L.claim('MARCUS','call'))return;try{const n=npc('MARCUS');if(vis(n))return;if(await L.bring('MARCUS',{from:13,speed:2.6}))G.voice&&G.voice.over('MARCUS','...Bro.',{now:1,far:14,t:3});await new Promise(r=>setTimeout(r,2600))}finally{L.release('MARCUS','call')}}
 /* ---- the chat ---- */
 const rested=r=>{const s=D().said[r];return!s||day()-s>=REST};
 const TEST={mush:a=>MUSH.test(a.foe||''),loud:a=>a.b&&(sp(a.b.sp).bond==='GLIDE'||sp(a.b.sp).t[0]===3),warm:a=>a.b&&a.b.sp==='MAGMOSS',saw:a=>a.k==='sawmill',plot:a=>a.k==='plot',up1:a=>a.k!=='sawmill'&&a.k!=='plot',up2:a=>a.k!=='sawmill'&&a.k!=='plot',stone:a=>a.g==='STONESQUIRE',snake:a=>a.g==='PYTHORN',bibilit:()=>(G.save.d.sigils||[]).length>1,snakeday:a=>a.g==='PYTHORN',pig:a=>a.g==='BLOOMBOAR',
  fish:a=>a.b&&sp(a.b.sp).bond==='SWIM',inside:a=>{const n=npc('MARCUS');return a.b&&n&&!n.hidden&&far(n.pos.x,n.pos.z)<40},beds:()=>(G.save.d.builds||[]).some(b=>b.k==='plot'&&!b.con),leg:()=>G.save.d.sigils.length>1,joins:()=>day()>=(D().sig||0)+2,temp:()=>!!D().said.joins,hat:()=>G.save.d.sigils.length>0};
 const NAME={fall:a=>a.r,mail:a=>a.s,inside:a=>a.s};
 function tell(c,a={}){const d=D();if(!d.got||!mended()||d.mute>=day())return'';const L=(CAUSE[c]||[]).filter(r=>rested(r)&&met(ROWS[r][0])&&!q0.some(x=>x.r===r)&&(!TEST[r]||TEST[r](a)));if(!L.length)return'';L.sort((x,y)=>(d.said[x]||0)-(d.said[y]||0));const r=c==='talk'?L[(day()*5+(d.n.k||0))%L.length]:L[0];q0.push({r,a:NAME[r]?NAME[r](a)||'':'',t:G.time});return r}
 const later=(r,a,s)=>{q0.push({r,a,t:G.time+s,own:1})};
 function put(r,a=''){const d=D();if(!ROWS[r])return false;const e=[r,day(),+hour().toFixed(2)];if(a)e.push(a);d.chat.push(e);if(d.chat.length>KEEP)d.chat.splice(0,d.chat.length-KEEP);d.said[r]=day();for(const k in d.said)if(k!=='temp'&&day()-d.said[k]>REST+2)delete d.said[k];if(ROWS[r][0]!=='WILL')d.new=Math.min(40,d.new+1);const nx=ROWS[r][3]&&ROWS[r][3].next;if(nx&&met(ROWS[nx[0]][0])){let h=hour()+nx[1],t=day();while(h>=24){h-=24;t++}d.then.push([nx[0],t,+h.toFixed(2),a])}gapT=GAP;S.ping&&S.ping();return true}
 function chat(dt){gapT-=dt;const d=D();if(d.mute>=day())return;/* what follows from something said comes when it is due, close behind it */for(let i=0;i<d.then.length;i++){const f=d.then[i];if(day()>f[1]||day()===f[1]&&hour()>=f[2]){if(day()-f[1]>2){d.then.splice(i--,1);continue}if(gapT<GAP-6){d.then.splice(i,1);put(f[0],f[3]);return}}}
  if(gapT>0)return;if(d.n.day!==day())d.n={day:day(),k:0};for(let i=0;i<q0.length;i++){const e=q0[i],age=G.time-e.t;if(age<0)continue;if(age>FRESH&&!e.own||!rested(e.r)&&!e.own){q0.splice(i--,1);continue}if(age<4)continue;q0.splice(i,1);if(d.n.k>=PERDAY)return;d.n.k++;since=0;put(e.r,e.a);return}
  /* nothing has happened for a good while: one line about nothing, once a day */since+=1;if(d.n.talk!==day()&&since>90&&hour()>9&&hour()<22){d.n.talk=day();tell('talk')}}
 /* ---- what is going on out there, once a second ---- */
 function watch(){const h=hour(),d=D(),r=(G.world.regionAt(P().x,P().z)||{}).id,e=(k,v)=>{const o=was[k];was[k]=v;return v&&o===false};if(d.said.one===undefined&&mendT>40&&mendT<1e8&&met('GASGUY'))tell('first');
  sunT=r==='WASTES'?sunT+1:0;if(sunT===60)tell('sun');bushT=G.player.hidden?bushT+1:0;if(bushT===30)tell('bush');roadT=r==='SHORE'&&Math.hypot(G.player.vel.x,G.player.vel.z)>4?roadT+1:Math.max(0,roadT-1);if(roadT===25)tell('road');
  if(e('morning',h>=6.5&&h<9))tell('morning');if(e('noon',h>=12&&h<13)&&d.said.beds===day()-1)tell('noon');if(e('dusk',h>=20&&h<21&&r==='TOWN'))tell('dusk');if(life()&&life().supper){if(e('sup',h>=17.5&&h<18.5))tell('supper');if(e('late',h>=19.15&&h<20&&r!=='TOWN'))tell('late')}
  const a=G.asks&&G.asks.now;if(e('pies',!!(a&&a.id==='pies')))tell('pies')}
 const reg=()=>{const r=G.world.regionAt(P().x,P().z);return r&&r.n?r.n.split(' ').map(s=>s[0]+s.slice(1).toLowerCase()).join(' '):'somewhere'},nm=b=>b?b.nick||b.sp[0]+b.sp.slice(1).toLowerCase():'dog';let foe='',down=0,atStall=0;
 G.on('battleStart',o=>{foe=o&&o.foe&&(o.foe.sp||o.foe.id)||''});G.on('battleEnd',o=>{if(o&&o.won===false&&!G.player.dead)tell('beaten')});G.on('faint',()=>{const d=day();if(down===d)tell('again');else tell('faint',{foe:String(foe),r:reg()});down=d});
 G.on('joined',o=>{if(o&&o.to==='box')tell('home',{b:o.buddy})});G.on('built',o=>tell('built',{k:o&&(o.k||o.b&&o.b.k)}));G.on('guardianLit',o=>tell('lit',{g:o&&(o.sp||o.g&&o.g.sp)}));G.on('guardianDay',o=>tell('day',{g:o&&o.sp}));G.on('domeDown',()=>{tell('dome');tell('dome')});G.on('big',o=>{if(o&&o.on)tell('big')});G.on('note',()=>tell('note'));
 G.on('bond',o=>tell('bond',{b:o&&o.buddy,s:nm(o&&o.buddy)}));G.on('unbond',()=>{if((G.world.regionAt(P().x,P().z)||{}).id==='BASE')tell('out')});G.on('visit',o=>{if(o&&!o.on)tell('visit')});
 G.on('lostBuddy',()=>{const d=D();q0.length=0;d.then=[];if(!d.got||!mended()||d.mute>=day())return;d.mute=day();put('dies')});
 /* ---- the phone itself ---- */
 G.on('phoneGiven',()=>{const d=D();if(!d.got){d.got=1;S.fresh&&S.fresh('given')}});
 const mend=()=>{const d=D();d.got=1;d.sig=day();mendT=0;put('back');d.new=Math.max(d.new,31);S.fresh&&S.fresh('mended')};
 let had=null;const reset=()=>{q0=[];held=null;behind=0;calm=0;since=0;gapT=6;was={};sunT=bushT=roadT=0;mendT=1e9;down=0;had=null;plan={day:-1}};
 G.on('newgame',(o={})=>{reset();solo=o.skipIntro&&!o.fresh?1:0;G.save.d.phone=blank(o.skipIntro)});
 G.on('loaded',()=>{reset();solo=0;const d=G.save.d;/* a save from before there was a phone: he has had it all along */if(!d.phone){d.phone=blank(1);d.phone.sig=(d.day||1)-2}D()});
 const L={get D(){return D()},get given(){return!!D().got},get mended(){return mended()},get members(){let n=1;for(const id in G.town&&G.town.npcs||{})if(met(id)&&!/GUARD|LOUIE|RUBY/.test(id))n++;return n},get mute(){return D().mute>=day()},get gone(){return D().gone},get held(){return held},get queue(){return q0},
  patch(){const d=G.save.d;return G.patch&&G.patch.last||Array.isArray(d.patches)&&d.patches[d.patches.length-1]||null},next,ring,dialled,on,tell,put,fits,met,stand,_:{marcus,sneakUp},
  /* tests: let go of whoever is held */drop(){const h=held;held=null;if(h)let_(h.ids)},
  update(dt){if(G.mode==='title'||!G.save.d||!G.town)return;const d=D();if(!G.bond&&!d.got&&q()>0)L.given||(d.got=1);/* a safety net: nobody may walk about without it */if(!d.got&&q()>=4)d.got=1;
   const m=mended();if(had===null)had=m;else if(m&&!had){had=true;mend()}else had=m;if(!d.got)return;
   if(G.mode==='play'||S.on)mendT+=dt;const ok=G.mode==='play'&&S.may()&&!S.ringing&&!(G.asks&&G.asks.busy)&&!(G.inside&&G.inside.in);calm=ok?calm+dt:0;if(behind>0&&ok&&(behind-=dt)<=0)sneakUp().catch(()=>{});
   if((tick+=dt)<1)return;tick=0;if(life())gone();if(!m)return;if(G.mode==='play'){watch();if(calm>3)chat(1)}
   /* a ring needs a really quiet minute: the valley's own (G.life.calm), and yours */
   if(calm>(d.seen.VAN?14:9)&&life()&&life().calm()>12&&mendT>12&&hour()>7.5&&!(G.asks&&G.asks.busy)&&!(life().supper&&hour()>17.5&&hour()<21.5)){const k=next();if(k)ring(k)}}};
 return L}

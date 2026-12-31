/* KNOCKOUT on Will's phone: three fights every evening between people of the valley, bets in petals, the big scenes uncut. docs/phone.md 4, LORE 'KNOCKOUT ON THE PHONE HAS THE FINISHERS'.
   The fights themselves are phone-knockout-cart.js, the original cartridge. It is only started when this page is opened and let go of when the page is left: nothing fights behind the phone.
   createKnockout(G,U,S) -> S.ko {page(), back() true when it had something to leave, leave(), update(dt), news() one line for the reminders or '', due how many bets wait,
     showing the fight on the glass or null, tests: K what is saved, card(day), odds(a,b), bet(i,side), watch(i), skip(), settle(i), cart}
   A FIGHT IS ITS SEED (save, day, number): whoever watches it and whoever only takes the result sees the same fight. It is fought once without a picture BEFORE the first punch is shown,
   booked and paid; so a phone put away, a save, a crash or a flat battery in the middle changes nothing.
   Money: 5, 10 or 25, never the last KEEP petals, three fights a day, odds .92 over how often it really happens (SHARE, measured). Nobody gets rich here and nobody goes under.
   Saved: d.ko={v:1,salt,day the evening it is about,bets:[[side,petals]|0 x3],res:[[winner -1|0|1,how,net]|0 x3],old:{day,bets}|null bets of an evening he slept through,mute,won,lost,said evening} */
import {clamp} from '../core/kit.js';import {createCart} from './phone-knockout-cart.js';import {ROWS} from './phone-chat.js';
export const SPORT=['will','erin','louie','chrome','bibi','kiss','marcus','mama'];
/* how often the first of the two wins, in thousandths: every pair of SPORT in order (0-1, 0-2 ... 6-7), 1500 fights a pair, tests/r7-knockout.mjs counts a few again */
export const SHARE=[226,681,472,453,481,381,431,888,756,716,756,695,749,328,262,340,219,257,475,474,412,455,506,437,485,420,492,574];
const KEEP=10,BETS=[5,10,25],OPEN=20,SHUT=5.5,DT=1/30,HOUSE=.92;
/* who in the valley a fighter is */
const WHO={will:'WILL',erin:'ERIN',louie:'LOUIE',chrome:'BOTTIE',bibi:'BIBI',kiss:'KISS',marcus:'MARCUS',mama:'MAMA'};
/* who had money on the loser: row of phone-chat.js, and when he would have (a: who won, b: who lost) */
const GOSSIP=[['koBibi',(a,b)=>b==='bibi'],['koBot',(a,b)=>b==='chrome'],['koDog',(a,b)=>a==='louie'],['koOld',(a,b)=>b==='louie'],['koMama',(a,b)=>b!=='mama'],['koPie',()=>1],['koGas',()=>1],['koLunch',()=>1],['koSeed',(a,b)=>b!=='erin'],['koLeg',()=>1],['koSav',()=>1],['koHats',()=>1],['koLamp',()=>1]];
const CSS=`
.kop{padding-bottom:10px!important}.kop .ph-t small{display:flex;gap:5px;align-items:center;font-size:16px;color:#ffd8ee;font-weight:900}.kop .ph-t svg{width:20px;height:20px}
.kos{font-size:14px;font-weight:800;color:#fff3b0;margin:-4px 2px 8px}.koh{font-size:12.5px;font-weight:700;color:#a9d0c8;margin:9px 3px 2px;line-height:1.3}
.kog{display:grid;gap:9px}.kof{border-radius:16px;border:2.5px solid var(--ink);overflow:hidden;background:#181024;box-shadow:0 3px 0 rgba(20,16,30,.45)}
.kot{display:grid;grid-template-columns:1fr 1fr;position:relative}.kot:after{content:"VS";position:absolute;left:50%;top:27px;margin:0 0 0 -16px;width:32px;height:32px;border-radius:50%;background:#f8e060;border:2.5px solid #101018;color:#c02020;font-weight:900;font-size:14px;line-height:28px;text-align:center;pointer-events:none;box-sizing:border-box}.kot.done:after{content:"KO"}
.kob{position:relative;display:grid;justify-items:center;align-content:start;gap:1px;min-height:94px;padding:6px 6px 7px!important;color:#fff;border:0!important;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 4px,transparent 4px 8px),var(--c)!important;border-radius:0!important;text-align:center}
.kob canvas{height:46px!important;width:auto!important;image-rendering:pixelated;filter:drop-shadow(0 3px 0 rgba(16,16,24,.5))}.kob b{font-size:14px;font-weight:900;text-shadow:0 1.5px 0 #101018,0 0 3px #101018;line-height:1.1;margin-top:3px}.kob span{font-size:14px;font-weight:900;background:rgba(16,16,24,.72);border-radius:9px;padding:1px 9px 2px;font-variant-numeric:tabular-nums}
.kob.on{box-shadow:inset 0 0 0 4px var(--gold)}.kob.put span{background:#ffd23f;color:#281c30}.kob u{position:absolute;top:6px;text-decoration:none;min-width:34px;height:34px;border-radius:50%;background:#ffa8d8;border:2.5px solid #101018;color:#4a1238;font-size:15px;font-weight:900;line-height:28px;box-shadow:0 2px 0 rgba(16,16,24,.5);box-sizing:border-box;animation:kop .16s ease-out}.kob:first-child u{left:6px}.kob:last-child u{right:6px}@keyframes kop{from{transform:scale(1.7)}}
.kob.out canvas{filter:grayscale(1) brightness(.6);transform:rotate(180deg)}.kob.out{filter:brightness(.55)}
.kor{display:flex;align-items:center;gap:8px;min-height:46px;padding:4px 5px 4px 11px;font-size:13.5px;font-weight:800;line-height:1.18;color:#e8e0f0}.kor span{flex:1;min-width:0}.kor em{font-style:normal;font-weight:900;font-size:17px;font-variant-numeric:tabular-nums}.kor .up{color:#7ee787}.kor .dn{color:#ff8a70}.kor .obt{min-height:44px;padding:7px 12px!important;font-size:14.5px;background:#d83030!important;flex:none}.kor .obt.sm{background:#3a3450!important}.kor .obt.on,.kov .obt.on{box-shadow:0 0 0 3px var(--gold)}
.koo{border-radius:14px;border:2.5px solid #ffd23f;background:#14101e;padding:7px 12px 8px;margin-bottom:9px;font-size:14px;font-weight:800;line-height:1.3}.koo b{display:block;color:#ffd23f;font-size:13px}.koo .up{color:#7ee787}.koo .dn{color:#ff8a70}
.land .kog{grid-template-columns:repeat(3,minmax(0,1fr))}.land .kor{flex-wrap:wrap;padding:5px 7px 6px 9px;align-content:start}.land .kor span{flex:1 1 100%}.land .kor em{flex:1}.land .kor .obt{flex:1 1 40%;text-align:center;padding:7px 3px!important}.land:not(.big) .kob u{min-width:28px;height:28px;line-height:23px;font-size:13px;top:3px}.land:not(.big) .kob:first-child u{left:3px}.land:not(.big) .kob:last-child u{right:3px}.land .kor.ln{flex-wrap:nowrap;padding-left:11px}.land .kor.ln span{flex:1}.land .kor.ln .obt{flex:none;padding:7px 22px!important}.land .kop .kos{margin:-8px 2px 6px}.land .koh{margin-top:6px}
.big .kob{min-height:130px}.big .kob canvas{height:76px!important}.big .kot:after{top:42px}.big .kob b{font-size:18px}.big .kob span,.big .kor{font-size:17px}.big .kos{font-size:17px}.big .koh{font-size:15px}
.kov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0b0812;padding-top:27px}.land .kov{flex-direction:row;padding:0;gap:0;left:-26px;justify-content:flex-end}
.kopic{position:relative;flex:none;cursor:pointer;background:#000;box-shadow:0 0 0 3px #101018,0 0 26px rgba(120,60,200,.35);overflow:hidden}.kopic canvas{display:block;width:100%!important;height:100%!important;image-rendering:pixelated}
.kow{width:100%;padding:0 14px;display:grid;gap:8px;text-align:center;justify-items:center;align-content:start;box-sizing:border-box;min-height:150px}.land .kow{flex:1;min-width:0;padding:0 12px 0 30px;min-height:0}.kow .l{font-size:16px;font-weight:850;line-height:1.2;color:#e8e0f0;text-wrap:balance}.kow .l b{color:#ffd23f}.kow .w{font-size:25px;font-weight:950;line-height:1;color:#fff}.kow .h{font-size:14.5px;font-weight:900;color:#ffa8d8}.kow .n{font-size:30px;font-weight:950;line-height:1;font-variant-numeric:tabular-nums;display:flex;gap:6px;align-items:center}.kow .n svg{width:28px;height:28px}.kow .n.up{color:#7ee787}.kow .n.dn{color:#ff8a70}
.koz{display:flex;gap:9px;width:100%;justify-content:center}.koz .obt{min-height:48px;min-width:104px;font-size:16px;background:#d83030!important;display:flex;gap:7px;align-items:center;justify-content:center}.koz .obt.sm{background:#3a3450!important;min-width:0}.land .koz{flex-direction:column}.koz svg{width:24px;height:24px;display:block}
@media (max-height:700px) and (orientation:portrait){.kow{gap:5px;min-height:140px}.kow .w{font-size:21px}.kow .n{font-size:24px}.koz .obt{min-height:44px}.up .kor{flex-wrap:wrap;padding:6px 7px 7px 10px}.up .kor span{flex:1 1 100%}.up .kor .obt{flex:1 1 40%;text-align:center}.up .kor.ln{flex-wrap:nowrap}.up .kor.ln span{flex:1}.up .kor.ln .obt{flex:none}.up .kor em{flex:1}}
`;
const VOL=on=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path fill="#fff" d="M3 9h4l5-5v16l-5-5H3Z"/>${on?'<path d="M16 8.500c2 2 2 5 0 7M19 5.500c4 4 4 9 0 13"/>':'<path d="m16 9 6 6M22 9l-6 6"/>'}</svg>`;
/* a few numbers out of three others, always the same ones */
const hash=(a,b,c)=>{let h=2166136261;for(const x of[a,b,c]){h=Math.imul(h^(x|0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15}return h|0};
const pair=(a,b)=>a*(15-a)/2+b-a-1;
export function createKnockout(G,U,S){const {h,nav,snd,icon}=U;let cart=null,F=null,out=null,style=null,veil=0,slept=null;
 const day=()=>G.sky&&G.sky.day||1,hour=()=>G.sky&&G.sky.hour||0,eve=()=>hour()<SHUT?day()-1:day(),live=()=>hour()>=OPEN||hour()<SHUT,no=t=>{snd('no');G.ui.toast(t,{icon:'no',now:1})};
 const blank=()=>({v:1,salt:Math.random()*2147483647|0,day:-1,bets:[0,0,0],res:[0,0,0],old:null,mute:0,won:0,lost:0,said:-1});
 const three=a=>Array.isArray(a)&&a.length===3,fine=b=>b===0||Array.isArray(b)&&(b[0]===0||b[0]===1)&&BETS.includes(b[1]);
 function K(){const d=G.save.d;let k=d.ko;if(!k||typeof k!=='object'||k.v!==1||!three(k.bets)||!three(k.res)||!k.bets.every(fine)||!Number.isFinite(k.salt)){const s=k&&Number.isFinite(k.salt)?k.salt:null;k=d.ko=blank();if(s!==null)k.salt=s}if(k.old&&!(three(k.old.bets)&&k.old.bets.every(fine)))k.old=null;return k}
 /* a new evening. What he had bet on the last one and never looked at waits for him */
 function roll(){const k=K(),e=eve();if(k.day===e)return k;const open=k.bets.map((b,i)=>k.res[i]?0:b);if(open.some(Boolean))k.old={day:k.day,bets:open};k.day=e;k.bets=[0,0,0];k.res=[0,0,0];return k}
 /* ---- the card: six of the eight, nobody twice, no pair that is as good as decided. The closest one comes last ---- */
 const share=(a,b)=>(a<b?SHARE[pair(a,b)]:1000-SHARE[pair(b,a)])/1000,odds=(a,b)=>HOUSE/share(a,b),pays=(a,b,n)=>Math.round(n*odds(a,b));
 function card(e){const k=K();for(let t=0;t<200;t++){const L=SPORT.map((_,i)=>[hash(k.salt+t*7919,e,i+11),i]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),C=[[L[0],L[1]],[L[2],L[3]],[L[4],L[5]]];if(C.every(([a,b])=>share(a,b)>=.2&&share(a,b)<=.8))return C.sort((x,y)=>Math.abs(share(...y)-.5)-Math.abs(share(...x)-.5)).map((c,i)=>({a:c[0],b:c[1],seed:hash(k.salt,e,i+101),stage:c[(hash(k.salt,e,i)>>>3)%2]}))}return[]}
 const need=()=>cart||(cart=createCart()),set=f=>need().set({...f,stage:cart.CH[f.stage].stage});
 const nm=i=>{const n=cart.CH[i].n;return n[0]+n.slice(1).toLowerCase().replace(/ (.)/g,(m,c)=>' '+c.toUpperCase())};
 /* ---- money ---- */
 const purse=()=>G.save.d.res.petal||0;
 function bet(i,side){const k=roll();if(k.res[i]||F)return false;const was=k.bets[i],cur=was&&was[0]===side?was[1]:0,have=purse()+(was?was[1]:0)-KEEP;let n=was&&!cur?was[1]:cur?BETS[BETS.indexOf(cur)+1]||0:BETS[0];if(n>have)n=cur?0:[...BETS].reverse().find(b=>b<=have&&b<=n)||0;
  if(!n&&!was){no('The house will not take your last ten.');return false}const diff=n-(was?was[1]:0);if(diff>0)G.save.pay({petal:diff});else if(diff<0)G.save.give('petal',-diff,true);k.bets[i]=n?[side,n]:0;snd(n?'coin':'back',{vol:.5});return true}
 /* fought to the end without a picture, booked and paid. Once */
 function fight(f,b){set(f);cart.run();const r=cart.result(),net=!b||r.w<0?0:r.w===b[0]?pays(b[0]?f.b:f.a,b[0]?f.a:f.b,b[1])-b[1]:-b[1];if(b&&net>=0)G.save.give('petal',b[1]+net,true);const k=K();if(net>0)k.won+=net;else k.lost-=net;return[r.w,r.how,net]}
 function settle(i){const k=roll();if(k.res[i]||!live())return k.res[i]||null;const f=card(k.day)[i];if(!f)return null;k.res[i]=fight(f,k.bets[i]);talk(f,k.res[i],k.bets[i],i);return k.res[i]}
 function settleOld(){const k=K(),o=k.old;if(!o)return;k.old=null;const C=card(o.day);slept=[];o.bets.forEach((b,i)=>{if(!b)return;if(!C[i]){G.save.give('petal',b[1],true);return}const r=fight(C[i],b);slept.push([C[i],r]);talk(C[i],r,b,i)})}
 /* ---- those who had money on the other one. One or two lines an evening, a little after ---- */
 function talk(f,r,b,i){const L=S.line,D=L&&L.D,k=K();if(!D||r[0]<0||!L.mended||L.mute)return;if(k.said!==k.day){k.said=k.day;k.n=0}if(k.n>=2)return;const w=SPORT[r[0]?f.b:f.a],l=SPORT[r[0]?f.a:f.b],fresh=id=>D.said[id]===undefined&&!D.then.some(t=>t[0]===id);let row='';
  if(b&&r[2]>0&&SPORT[b[0]?f.a:f.b]==='will')row='koSelf';else if(b&&r[2]<0&&fresh('koLost'))row='koLost';else if(b&&r[2]>20&&fresh('koWon'))row='koWon';
  if(!row||!fresh(row)){if(!b&&i<2&&k.n===0&&hash(k.salt,k.day,i+31)%3)return;const T=GOSSIP.filter(([id,when])=>fresh(id)&&when(w,l)&&L.met(ROWS[id][0])&&ROWS[id][0]!==WHO[w]);if(!T.length)return;const own=T.filter(t=>/koBibi|koBot|koDog|koOld/.test(t[0]));row=(own.length?own:T)[(hash(k.salt,k.day,i+77)>>>1)%(own.length||T.length)][0]}
  k.n++;let H=hour()+.25+k.n*.45,t=day();if(H>=24){H-=24;t++}D.then.push([row,t,+H.toFixed(2),l==='chrome'?'Bottie':l==='bibi'?'the King':nm(SPORT.indexOf(l))])}
 /* ---- sound: a small speaker of its own, low, gone with the page ---- */
 function speaker(){const c=G.audio&&G.audio.ctx,v=Math.pow(clamp((G.save.d.set.sfx??7)/10,0,1),1.6);if(!c||c.state!=='running'||K().mute||v<=0)return null;if(!out||out.context!==c){out=c.createGain();out.connect(c.destination)}out.gain.value=v*.42;return c}
 const hush=()=>{if(out){try{out.disconnect()}catch(e){}out=null}};
 const VOICE={snd(f,d=.08,f2=0,type='square',vol=.05){const c=speaker();if(!c)return;try{const o=c.createOscillator(),a=c.createGain(),t=c.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(vol*1.3,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(out);o.start(t);o.stop(t+d+.02)}catch(e){}},
  noise(d=.05,vol=.2,freq=2000,type='highpass'){const c=speaker();if(!c)return;try{const n=Math.ceil(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=c.createBufferSource(),l=c.createBiquadFilter(),a=c.createGain();s.buffer=b;l.type=type;l.frequency.value=freq;a.gain.value=vol;s.connect(l);l.connect(a);a.connect(out);s.start()}catch(e){}}};
 /* ---- the fight on the glass. i 0..2 tonight's, -1 last night's big one again ---- */
 function watch(i){if(F&&F.t<.3)return false;const k=roll(),again=i<0||!!k.res[i],e=i<0?k.day-1:k.day,f=card(e)[i<0?2:i];if(!f||i>=0&&!live()&&!again)return false;const p0=purse(),r=i<0?null:settle(i);if(i>=0&&!r)return false;if(!again)veil=purse()-p0;set(f);
  F={i,f,r:r||[0,'',0],b:i<0?0:k.bets[i],again,phase:'vs',t:0,acc:0,el:null};cart.sound(VOICE);redraw();return true}
 function begin(){F.phase='go';F.t=F.acc=0;side()}
 function end(){if(F.phase==='over')return;if(F.phase==='vs')F.phase='go';cart.run();if(F.i<0){const r=cart.result();F.r=[r.w,r.how,0]}F.phase='over';F.t=0;veil=0;side(true);if(F.r[2]>0&&!F.again)snd('coin',{vol:.8});else if(F.r[2]<0&&!F.again)snd('no',{vol:.5})}
 function skip(){if(!F)return false;if(F.phase==='over'){done();return true}if(F.t<.25)return false;if(F.phase==='vs')begin();else end();return true}
 function done(){F=null;veil=0;cart&&cart.sound(null);hush();redraw()}
 const redraw=()=>{if(S.on&&S.page==='ko')S.app('ko')};
 const next=()=>{const k=K();if(F.i<0||F.again||!live())return-1;return k.res.findIndex(r=>!r)};
 const btn=(key,text,go,o={})=>h('button.obt'+(o.c||''),{f:1,key,go},[o.cap&&!U.touch()?U.cap(o.cap):null,o.html?h('i',{html:o.html,style:'display:block'}):null,text?h('span',{text}):null]);
 function side(focus){const w=F.w;if(!w)return;const n=i=>cart.CH[i].n,b=F.b,on=b&&(b[0]?F.f.b:F.f.a),mute=btn('mute','',()=>{const k=K();k.mute=k.mute?0:1;if(k.mute)hush();side()},{c:'.sm',html:VOL(!K().mute)});mute.setAttribute('aria-label',K().mute?'Sound on':'Sound off');const old=nav.cur&&w.contains(nav.cur)?nav.cur._key:null;let kids;
  if(F.phase!=='over')kids=[h('div.l',{html:b?`<b>${b[1]}</b> on <b>${n(on)}</b>. ${F.again?'We know how it ends.':'Pays '+pays(on,b[0]?F.f.a:F.f.b,b[1])+'.'}`:F.i<0?'Last night. Nobody learned anything.':'No bet. Just violence.'}),h('div.koz',{},[btn('res',F.phase==='vs'?'FIGHT':'RESULT',()=>skip(),{cap:'ok'}),mute])];
  else{const r=F.r,W=r[0]<0?null:n(r[0]?F.f.b:F.f.a),nx=next();kids=[h('div.w',{text:W?W+' WINS':'A DRAW'}),h('div.h',{text:W?'by '+r[1]:'Nobody admits it.'}),b?h('div.n'+(r[2]>0?'.up':r[2]<0?'.dn':''),{html:(r[2]>0?'+':'')+r[2]+icon('petal')}):null,h('div.koz',{},[nx>=0?btn('nx','NEXT FIGHT',()=>watch(nx),{cap:'ok'}):null,btn('bk','THE CARD',()=>done(),{c:nx>=0?'.sm':'',cap:nx>=0?'back':'ok'})])]}
  w.replaceChildren(...kids.filter(Boolean));if(S.on&&S.page==='ko'&&nav.top&&nav.top.el.contains(w)){const L=nav.list();nav.cur=null;nav.focusEl(!focus&&L.find(e=>e._key===old)||L.find(e=>w.contains(e)),true);if(U.touch()&&nav.cur)nav.cur.classList.remove('on')}}
 function stageEl(){const [iw,ih]=S.inner,land=S.scr.parentElement.closest('.wph').classList.contains('land'),aw=iw;let H,w,hh;if(land){w=Math.min(aw-Math.max(196,aw*.27),ih*1.1);hh=ih;H=clamp(Math.round(hh*240/w),200,300)}else{const ph=ih-27-(ih<520?164:160);w=aw;H=clamp(Math.round(ph/w*240),190,300);if(H*w/240>ph)w=ph*240/H;hh=w*H/240}
  const c=document.createElement('canvas');c.width=480;c.height=H*2;F.H=H;F.x=c.getContext('2d');const pic=h('div.kopic',{style:`width:${Math.round(w)}px;height:${Math.round(hh)}px`},[c]);pic.addEventListener('click',e=>{e.stopPropagation();if(F&&F.phase!=='over')skip()});F.w=h('div.kow');side();draw();return h('div.kov',{},land?[F.w,pic]:[pic,F.w])}
 const draw=()=>{if(!F||!F.x)return;if(F.phase==='vs')cart.vs(F.x,F.H,F.t);else cart.draw(F.x,F.H)};
 /* ---- the card ---- */
 const face=(i,l)=>{const s=cart.CH[i],q=l?s.headL:s.head,c=document.createElement('canvas');c.width=q.width;c.height=q.height;c.getContext('2d').drawImage(q,0,0);return c};
 function row(f,i,k,on){const r=k.res[i],b=k.bets[i],sideB=s=>{const me=s?f.b:f.a,he=s?f.a:f.b,mine=b&&b[0]===s,lost=r&&r[0]>=0&&r[0]!==s;return h('button.kob'+(mine?'.put':'')+(lost?'.out':''),{f:r?0:1,key:'b'+i+s,style:'--c:'+cart.CH[me].bg,go:()=>{if(!r&&bet(i,s))keep('b'+i+s)}},[face(me,s),h('b',{text:cart.CH[me].n}),h('span',{text:'x'+odds(me,he).toFixed(2)}),mine?h('u',{text:b[1]}):null])};
  const who=b&&(b[0]?f.b:f.a),W=r&&r[0]>=0&&cart.CH[r[0]?f.b:f.a].n;let t,kids=[];
  if(r){t=W?W+' by '+r[1]:'A draw. Nobody admits it.';if(b)kids.push(h('em'+(r[2]>0?'.up':r[2]<0?'.dn':''),{text:(r[2]>0?'+':'')+r[2]}));kids.push(btn('w'+i,'AGAIN',()=>watch(i),{c:'.sm'}))}
  else{t=b?`${b[1]} on ${nm(who)} pays ${pays(who,b[0]?f.a:f.b,b[1])}`:i===2?'Main event. Tap who wins.':'Tap who wins.';if(on)kids.push(btn('w'+i,'WATCH',()=>watch(i)),btn('r'+i,'RESULT',()=>{const p=settle(i);if(p){snd(p[2]>0?'coin':p[2]<0?'no':'tick',{vol:.6});keep('w'+i)}},{c:'.sm'}))}
  return h('div.kof',{},[h('div.kot'+(r?'.done':''),{},[sideB(0),sideB(1)]),h('div.kor',{},[h('span',{text:t}),...kids])])}
 function list(){const k=roll(),on=live(),C=card(k.day),all=k.res.every(Boolean),l=card(k.day-1)[2],pg=h('div.ph-pg.kop',{},[h('div.ph-t',{html:`Knockout<small>${icon('petal')}<span class="num">${purse()-veil}</span></small>`}),
   h('div.kos',{text:all?'That was tonight. Tomorrow there are new teeth.':on?'Fight night. Nobody has stretched.':'Tonight at eight. Bets are open.'}),
   slept&&slept.length?h('div.koo',{},[h('b',{text:'WHILE YOU SLEPT'}),...slept.map(([f,r])=>h('div',{html:(r[0]<0?'A draw':cart.CH[r[0]?f.b:f.a].n+' by '+r[1])+`. You: <span class="${r[2]>0?'up':r[2]<0?'dn':''}">${r[2]>0?'+':''}${r[2]}</span>`}))]):null,
   h('div.kog',{},C.map((f,i)=>row(f,i,k,on))),
   l?h('div.kof',{style:'margin-top:9px'},[h('div.kor.ln',{},[h('span',{text:`Last night: ${nm(l.a)} against ${nm(l.b)}`}),btn('wr','WATCH',()=>watch(-1),{c:'.sm'})])]):null,
   h('div.koh',{text:'Tap again to raise: 5, 10, 25. You always keep ten petals. The house takes 8 in 100. The house is Marcus.'})]);return pg}
 /* the same page again, where it was scrolled to and with the same button under the thumb */
 function keep(key){const m=S.main;if(!m||S.page!=='ko'||F)return;const o=m.querySelector('.kop'),y=o?o.scrollTop:0,e=list();m.replaceChildren(e);e.classList.add('still');e.scrollTop=y;nav.cur=null;const L=nav.list(),f=L.find(q=>q._key===key)||L.find(q=>m.contains(q));if(f){nav.focusEl(f,true);if(U.touch())f.classList.remove('on')}}
 function page(){if(!style){style=document.createElement('style');style.textContent=CSS;U.root.append(style)}need();roll();if(K().old)settleOld();return F?stageEl():list()}
 function leave(){F=null;veil=0;slept=null;hush();if(cart){cart.free();cart=null}}
 const KO={page,leave,card,odds,share,pays,bet,watch,skip,settle,live,get K(){return roll()},get cart(){return cart},get showing(){return F},
  back(){if(!F)return false;if(F.phase!=='over'){if(F.phase==='vs')F.t=1;F.phase='go';end()}done();snd('back',{vol:.5});return true},
  get due(){const k=G.save.d.ko;if(!k||k.v!==1||!S.signal)return 0;const e=eve(),open=three(k.bets)?k.bets.filter((b,i)=>b&&!k.res[i]).length:0;return(k.old?1:0)+(k.day===e?live()?open:0:open)},
  news(){const n=KO.due;if(!n)return'';const k=G.save.d.ko;if(k.old||k.day!==eve())return'KNOCKOUT: they fought while you slept';return'KNOCKOUT is on. You have money in there'},
  update(dt){if(!F||!S.on||S.page!=='ko'||!F.x)return;dt=Math.min(dt,.1);F.t+=dt;if(F.phase==='vs'){if(F.t>3.2)begin();draw();return}F.acc+=dt;let n=0,over=false;while(F.acc>=DT-1e-6&&n++<3){F.acc-=DT;if(F.phase==='over')cart.cheer();else if(cart.step()){over=true;break}}if(F.acc>DT)F.acc=0;if(over)end();if(n)draw()}};
 return KO}

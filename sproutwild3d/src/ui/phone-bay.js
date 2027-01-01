/* LANTERN BAY on Will's phone: the shop for Sunkeep. docs/phone.md 5, docs/decor.md. What there is, what it costs and the parcel itself belong to the yard (G.yard.shop, order, due: home/yard-post.js); this page sells it.
   One tap on ORDER buys one (the ground comes in sixes). Whatever you order while something is still being wrapped goes along in the same load: four or more things are a big order, and those come in the van on a good day.
   Words: phone-bay-list.js. Looks: phone-bay-look.js. The road it takes and Derek: phone-bay-bring.js.
   createBay(G,U,S,{no}) -> S.bay {page(o), order(n,c) -> {ok,why}, update(dt), news() one line for the reminders or '', due parcels that stand at the gate, bring, tests: kinds(k), odd, open(n), pick(k), dir(dx,dy) the arrows on this page}
   Nothing of its own is saved: what is under way is the yard's, and the page is the same for the whole day. */
import {ADS,PLAIN,KINDS,ODD,GONE,KISS,SOLD,STRANGER,SLOGAN,THERE,NOW,WAY,WALKS,WALKS2,END,NONE,TIPS,SHADOW} from './phone-bay-list.js';import {PIC,PAPER,BCSS} from './phone-bay-look.js';import {createBring} from './phone-bay-bring.js';
const SIX=6,CHUNK=8,mix=(a,b)=>{let h=Math.imul(a*73856093^b*19349663,1540483477);h^=h>>>13;h=Math.imul(h,1540483477);return(h^h>>>15)>>>0};
export function createBay(G,U,S,X){const {h,nav,snd,icon}=U;let kind='',el=null,rol=null,grid=null,cards=[],queue=[],shown=0,y0=0,picT=0,said=0,signal=null,openN=0,sayT=0,tk='',tc=0,want=0;
 U.root.append(Object.assign(document.createElement('style'),{textContent:BCSS}));const Y=()=>G.yard,day=()=>G.sky&&G.sky.day||1,met=id=>S.line.met(id),bring=createBring(G,S),boxes=()=>{const p=Y()&&Y().post;return p?p.boxes.length:0};
 const have=k=>(G.save.d.res[k]||0)+(k!=='petal'&&G.home.pile?G.home.pile.n(k):0),pack=q=>q.flat?SIX:1;
 const ad=n=>ADS[n]||PLAIN,kindOf=f=>{const k=KINDS.find(k=>k[2].includes(f));return k?k[0]:'look'};
 /* ---- what lies on the counter today ---- */
 const stock=()=>(Y()?Y().shop():[]).map(q=>({...q,flat:!!Y().def(q.n).flat,one:!!Y().def(q.n).source,kind:kindOf(q.fam)}));
 const oddN=()=>{const L=Object.keys(ODD).map(Number).filter(n=>Y()&&Y().def(n));return L.length?L[mix(day(),7)%2?(day()*5+1)%L.length:day()%L.length]:0};
 const fresh=q=>{const k=G.save.d.know&&G.save.d.know.k,d=k&&k['y'+q.n];return!!d&&day()>1&&day()-d<2&&!q.have&&!q.shed};
 /* the same order all day, another one tomorrow. What you have just learned comes first */
 function list(k){const o=oddN(),L=stock(),K=L.filter(q=>q.known&&(!k||q.kind===k)&&(k||q.n!==o)).sort((a,b)=>fresh(b)-fresh(a)||mix(a.n,day())-mix(b.n,day())),out=[];if(!k){const q=L.find(q=>q.n===o);if(q)out.push({t:'odd',q})}
  const g=GONE.filter(r=>met(r[0]));K.forEach((q,i)=>{if(!k&&g.length&&i===3)out.push({t:'gone',r:g[(day()*7)%g.length]});if(!k&&met('KISS')&&i===6)out.push({t:'kiss'});if(!k&&g.length>4&&i===13)out.push({t:'gone',r:g[(day()*7+3)%g.length]});out.push({t:'ad',q})});
  const nx=G.learn&&G.learn.next,s=nx&&/^y/.test(nx)&&L.find(q=>'y'+q.n===nx&&!q.known);if(s&&s.n!==o&&(!k||s.kind===k))out.push({t:'shadow',q:s});return out}
 /* ---- small pieces ---- */
 const face=(id,px)=>h('div.fc',{},[met(id)?U.photos.pic('@'+id,px||72):h('span',{text:'?'})]),name=id=>met(id)?S.names(id):STRANGER;
 const stars=n=>'★'.repeat(n)+(n<5?'<s>'+'★'.repeat(5-n)+'</s>':''),review=r=>h('div.rvw',{},[face(r[0],56),h('div.t',{},[h('b',{html:name(r[0])+'<i>'+stars(r[1])+'</i>'}),r[0]==='LOUIE'?h('div.pw',{html:PIC.paw}):null,h('span',{text:r[2]})])]);
 const see=e=>{e._still=true;e._sel=()=>{const s=rol;if(!s||!s.contains(e))return;const c=e.closest('.bcd')||e,a=c.getBoundingClientRect(),b=s.getBoundingClientRect(),top=b.top+(s===el&&el.querySelector('.stk')?el.querySelector('.stk').offsetHeight:0)+8;if(a.height>b.bottom-top){const r=e.getBoundingClientRect();if(r.top<top)s.scrollTop-=top-r.top;else if(r.bottom>b.bottom-10)s.scrollTop+=r.bottom-b.bottom+14}else if(a.top<top)s.scrollTop-=top-a.top;else if(a.bottom>b.bottom-8)s.scrollTop+=a.bottom-b.bottom+14;more()};return e};
 /* its photograph, when it is its turn: one at a time, and what is in front of you first */
 const shot=(n,c,px)=>{const e=document.createElement('canvas');e.width=e.height=px;e._n=n;e._c=c;if(Y().draw.shot(Y().def(n),c))draw(e);else queue.push(e);return e};
 const draw=e=>{const g=e.getContext('2d');g.clearRect(0,0,e.width,e.height);g.drawImage(Y().pic(e._n,e.width,e._c),0,0)};
 function develop(){if(!queue.length||--picT>0)return;picT=2;queue=queue.filter(e=>e.isConnected||e._new);const H=innerHeight;let i=queue.findIndex(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<H});if(i<0)i=0;const e=queue.splice(i,1)[0];if(!e)return;const L=[e];queue=queue.filter(q=>q._n===e._n&&q._c===e._c?(L.push(q),false):true);try{L.forEach(draw)}catch(err){console.error('bay '+e._n,err)}}
 /* ---- one listing ---- */
 function price(c){const q=c.q,k=pack(q);c.pc.replaceChildren(...Object.keys(q.cost).map(r=>{const n=q.cost[r]*k,no=have(r)<n;return h('span'+(no?'.no':''),{html:icon(r)+(no?have(r)+'<small>/</small>':'')+n})}));c.can=Object.keys(q.cost).every(r=>have(r)>=q.cost[r]*k);const w=under(q.n),full=q.one&&(q.have||q.shed||w);c.b.classList.toggle('no',!c.can||!!full);c.b.innerHTML=full?'ENOUGH':w?`AGAIN<small>${w} on the way</small>`:'ORDER'}
 const under=n=>{const p=Y().post;return p.due.concat(p.boxes).filter(q=>q.n===n).length};
 function listing(q,odd){const c={q,c:Y().first(q.n),odd,e:h('div.bcd'+(odd?'.odd':''))};c.pc=h('div.pc');c.b=see(h('button.od_',{f:1,key:'buy'+q.n,go:()=>buy(c)}));fill(c);cards.push(c);return c.e}
 function fill(c){const q=c.q,A=ad(q.n),op=openN===q.n,words=h('p',{text:c.odd&&ODD[q.n]||q.say}),R=A.slice(2),n=pack(q),kids=[],D=Y().def(q.n);if(c.odd)kids.push(h('div.ot',{html:'TODAY\'S ODD ONE<i>gone tomorrow</i>'}));
  c.ph=h('div.ph',{style:'--p:'+(PAPER[q.kind]||PAPER[''])},[shot(q.n,c.c,op?384:224),fresh(q)?h('u',{text:'NEW'}):q.shed||q.have?h('u.hv',{text:q.shed?q.shed+' IN THE SHED':'YOU HAVE '+q.have}):null,n>1?h('u.n',{text:'x'+n}):null]);
  kids.push(see(h('button.bo',{f:1,key:'ad'+q.n,go:()=>unfold(c)},[c.ph,h('div.tx',{},[h('h4',{text:A[1]}),h('em',{text:q.name}),h('div.sl',{},[face(A[0]),h('span',{text:name(A[0])})]),op?null:words])])));
  if(op&&q.colours>1)kids.push(h('div.co',{},[h('div.ds',{},q.colours<9&&!TIPS[q.k]?D.tints.map((t,i)=>h('i'+(i===c.c?'.cur':''),{style:'background:'+t})):[h('span',{text:said_(D,c.c),style:'font-size:13.5px;font-weight:850'})]),see(h('button.od_.k2',{f:1,key:'col'+q.n,text:TIPS[q.k]||'OTHER COLOR',go:()=>{c.c=(c.c+1)%q.colours;snd('tick',{vol:.5});fill(c);focus('col'+q.n)}}))]));
  if(op)kids.push(words);if(R.length)kids.push(h('div.rvs',{},(op?R:R.slice(0,1)).map(review)));kids.push(h('div.bt',{},[c.pc,c.b]));c.e.classList.toggle('op',op);c.e.replaceChildren(...kids);price(c)}
 const said_=(D,c)=>D.k==='goose'?Y().suit(c):D.k==='bag'?Y().face(c):'No. '+(c+1);
 const focus=key=>{const L=nav.list(),f=L.find(e=>e._key===key);if(!f)return;nav.cur=null;nav.focusEl(f,true);if(U.touch())f.classList.remove('on')};
 function unfold(c){const was=openN;openN=was===c.q.n?0:c.q.n;for(const o of cards)if(o.q.n===was||o===c)fill(o);focus('ad'+c.q.n);if(openN){const e=nav.cur;e&&e._sel&&e._sel()}}
 function gone(r){return h('div.bcd.bgn',{},[h('div.bgb',{},[h('div.fc.big',{},[U.photos.pic('@'+r[0],128)]),h('div.tx',{},[h('h4',{text:r[1]}),h('p',{text:r[2]}),h('div.sl',{},[h('span',{text:name(r[0])})]),h('div.stp',{text:r[3]})])])])}
 /* he only has the one listing, and you cannot get rid of it */
 function kiss(){let n=0;const when=h('span',{text:'CORBIN. New today'}),e=h('div.bcd.bgn',{},[h('div.bgb',{},[h('div.fc.big',{},[U.photos.pic('@KISS',128)]),h('div.tx',{},[h('h4',{text:KISS[1]}),h('div.sl',{},[when])])])]),b=see(h('button.od_.k2',{f:1,key:'kiss',text:'NO',go:()=>{n++;e.classList.remove('shk');void e.offsetWidth;e.classList.add('shk');when.textContent='CORBIN. Posted again just now'+(n>1?', '+n+' times':'');snd('paper',{vol:.5})}}));e.append(h('div.bt',{},[h('div.pc',{},[h('span',{text:'1 kiss'})]),b]));return e}
 function shadow(q){return h('div.bcd.sh',{},[h('div.bo',{},[h('div.ph',{style:'--p:'+PAPER['']},[shot(q.n,Y().first(q.n),224)]),h('div.tx',{},[h('h4',{text:SHADOW[0]}),h('p',{text:SHADOW[1]})])])])}
 const card=o=>o.t==='odd'?listing(o.q,1):o.t==='ad'?listing(o.q):o.t==='gone'?gone(o.r):o.t==='kiss'?kiss():shadow(o.q);
 /* the next few come when you are nearly there */
 let feed=[],end=null;
 function more(all){if(!rol||!grid||!all&&!rol.clientHeight)return;while(shown<feed.length&&(all||shown<want||rol.scrollTop+rol.clientHeight>rol.scrollHeight-700))for(let i=0;i<CHUNK&&shown<feed.length;i++)grid.append(card(feed[shown++]));if(shown>=feed.length&&!end){end=h('div.bnd',{text:feed.length?END:NONE});rol.append(end);if(feed.length>5)rol.append(see(h('button.bnl',{f:1,key:'up',text:'Back to the top',go:()=>{rol.scrollTop=0;focus('k-'+(kind||'sit'))}})))}}
 /* ---- where the parcel is ---- */
 function where(){const p=Y().post,L=bring.first();if(p.boxes.length&&!L)return{by:'box',k:1,t:'',a:THERE[(day()+p.boxes.length)%THERE.length],list:p.boxes};const m=bring.metres();if(!L){return p.has()?{by:bring.last||'sprouts',k:.97,t:'',a:m?[WALKS[1]+m+WALKS2,WAY.van[3][1]]:NOW,list:[]}:null}
  const by=bring.kind(L),t=Math.max(0,L[0].t),st=t>75?0:t>50?1:t>16?2:3;return{by,k:Math.max(.05,Math.min(.95,1-t/115)),t:m?'':t>90?'2 min':t>40?'1 min':'soon',a:m?[WALKS[0]+m+WALKS2,WAY.derek[3][1]]:WAY[by][st],list:L}}
 function track(){const w=where(),key=w?w.by+w.a[0]+w.t+w.list.length+w.k.toFixed(2):'';if(key===tk&&tc)return;tk=key;tc=1;const o=el&&el.querySelector('.trk');if(!w){if(o)o.remove();return}
  const N=[...new Set(w.list.map(q=>q.n+'.'+q.c))].slice(0,2).map(s=>s.split('.').map(Number)),e=h('div.trk',{},[h('div.c1',{html:PIC[w.by==='box'?'box':w.by]}),h('div.w',{},[h('b',{text:w.a[0]}),h('div.rw',{},[h('div.rd',{},[h('u',{style:'width:'+(w.k*100).toFixed(0)+'%'})]),w.t?h('em',{text:w.t}):null]),h('span',{text:w.a[1]})]),h('div.in',{},[...N.map(([n,c])=>shot(n,c,72)),w.list.length>1?h('s',{text:'x'+w.list.length}):null])]);if(o)o.replaceWith(e);else el.querySelector('.stk').append(e)}
 /* ---- ORDER ---- */
 function order(n,c){const D=Y()&&Y().def(n);if(!D)return{ok:false,why:'Sold out'};if(D.source&&(Y().things.some(t=>t.n===n)||Y().shed[n]>0||under(n)))return{ok:false,why:'One is enough'};
  /* still being wrapped: it goes along */const L=Y().due.filter(q=>q.t>25),eta=L.length?L[L.length-1].t:62+Math.random()*48,r=Y().order([{n,c,count:D.flat?SIX:1}],{by:'BAY',eta});if(r.ok&&G.learn&&!G.learn.knows('y'+n))G.learn.give('y'+n,'BAY');return r}
 function buy(c){const q=c.q,r=order(q.n,c.c);c.e.classList.remove('shk');if(!r.ok){void c.e.offsetWidth;c.e.classList.add('shk');X.no(r.why+'.');return}
  snd('coin',{vol:.8});setTimeout(()=>snd('stamp',{vol:.6}),60);G.input.rumble&&G.input.rumble(.3,.12);const old=el.querySelector('.stp.sd');if(old)old.remove();for(const e of el.querySelectorAll('.say'))e.remove();
  c.ph.append(h('div.stp.sd',{text:'SOLD'}));const s=ad(q.n)[0],W=SOLD[met(s)?s:'']||SOLD[''];c.e.append(h('div.say',{},[face(s),h('span',{text:W[said++%W.length]})]));sayT=2.6;fly(c);
  el.querySelector('.sgn i span').textContent=have('petal');for(const o of cards)price(o);tk='';track();focus('buy'+q.n)}
 /* the picture jumps into the parcel */
 function fly(c){const a=c.ph.getBoundingClientRect(),s=S.scr.getBoundingClientRect(),src=c.ph.querySelector('canvas');requestAnimationFrame(()=>{const t=el&&el.querySelector('.trk .c1');if(!t||!src)return;const b=t.getBoundingClientRect(),f=document.createElement('canvas');f.width=f.height=112;f.className='bfly';f.getContext('2d').drawImage(src,0,0,112,112);const x=a.left+a.width/2-s.left-56,y=a.top+a.height/2-s.top-56;f.style.left=x+'px';f.style.top=y+'px';S.scr.append(f);const dx=b.left+b.width/2-s.left-56-x,dy=b.top+b.height/2-s.top-56-y,off=()=>f.remove();
   try{f.animate([{transform:'none'},{transform:`translate(${dx*.45}px,${dy*.6-46}px) scale(.75) rotate(-24deg)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.16) rotate(20deg)`}],{duration:430,easing:'ease-in'}).onfinish=off}catch(e){off()}setTimeout(off,520)})}
 /* keys and pad: up and down stay on the shelves, however long they are, and do not fall into the bar below. Left of everything are the big kinds */
 function dir(dx,dy){const c=nav.cur;if(!el||!c)return false;if(!el.contains(c))return dy>0;const L=nav.list().filter(e=>e!==c&&el.contains(e)),k=el.querySelector('.stk'),top=e=>k.contains(e),a=c.getBoundingClientRect(),kinds=()=>{const f=L.find(e=>e._key==='k-'+(kind||'sit'));if(f)nav.focusEl(f);return!!f};
  if(dx)return dx<0&&!top(c)&&rol===el&&!L.some(e=>{const r=e.getBoundingClientRect();return!top(e)&&r.right<=a.left+4&&r.bottom>a.top&&r.top<a.bottom})&&kinds();
  const line=k.getBoundingClientRect().bottom,cx=(a.left+a.right)/2,cy=(a.top+a.bottom)/2;let b=null,bs=1e9;for(const e of L){const r=e.getBoundingClientRect(),y=(r.top+r.bottom)/2;if(top(e)!==top(c)&&(dy<0||rol!==el))continue;if(top(c)&&!top(e)?r.bottom<line+20:(y-cy)*dy<4)continue;const g=Math.max(0,dy>0?r.top-a.bottom:a.top-r.bottom),s=g+Math.abs((r.left+r.right)/2-cx)*.12;if(s<bs){bs=s;b=e}}
  if(b){nav.focusEl(b);return true}return dy<0&&!top(c)&&rol===el?kinds():false}
 /* ---- the page ---- */
 const small=()=>{const k=el&&el.querySelector('.stk');if(k)k.classList.toggle('sm',rol===el&&rol.scrollTop>70)};
 const pick=k=>{kind=kind===k?'':k;openN=0;y0=0;want=0;const m=S.main;if(m&&S.page==='bay'){m.replaceChildren(page({keep:1}));m.firstChild.classList.add('still');focus('k-'+(k||'sit'))}};
 function page(o={}){if(!o.keep){if(o.kind!==undefined)kind=o.kind;if(!S._bay){y0=0;want=0;openN=0;if(o.kind===undefined)kind=''}S._bay=1}cards=[];queue=[];shown=0;end=null;tc=0;tk='';const wide=S.scr.closest('.wph').classList.contains('land');
  const top=h('div.top',{},[h('div.awn'),h('div.sgn',{},[h('b',{text:'LANTERN BAY'}),h('i',{html:icon('petal')+'<span class="num">'+have('petal')+'</span>'})]),h('div.slo',{text:SLOGAN})]),kd=h('div.stk',{},[h('div.kd',{},KINDS.map(k=>h('button'+(k[0]===kind?'.cur':''),{f:1,key:'k-'+k[0],html:PIC[k[0]]+k[1],go:()=>pick(k[0])})))]);
  grid=h('div.gr');if(wide){rol=h('div.rol',{},[grid]);el=h('div.ph-pg.bay',{},[h('div.frt',{},[top,kd]),rol])}else{el=h('div.ph-pg.bay',{},[top,kd,grid]);rol=el}
  feed=list(kind);const R=rol;R.addEventListener('scroll',()=>{if(R===rol){y0=R.scrollTop;small();more()}},{passive:true});while(shown<feed.length&&(shown<CHUNK||shown<want))grid.append(card(feed[shown++]));want=shown;track();const y=y0;if(y)setTimeout(()=>{if(R===rol){R.scrollTop=y;small()}},0);return el}
 const B={page,order,dir,bring,pick,list,where,get odd(){return oddN()},get kind(){return kind},get cards(){return cards},open(n){const c=cards.find(c=>c.q.n===n);if(c)unfold(c);return!!c},more:()=>more(true),get busy(){return queue.length},
  get due(){return S.line.mended?boxes():0},
  news(){if(!Y()||!Y().post||!S.line.mended)return'';const n=boxes();if(n)return n>1?n+' parcels stand at the gate':'A parcel stands at the gate';const L=Y().due.length;return L?'LANTERN BAY: '+(L>1?L+' things are':'something is')+' on the way':''},
  update(dt){const p=Y()&&Y().post;/* the day there is a signal Pip's counter closes: it is all on here (yard-post.js, learn.js) */if(p&&signal!==S.line.mended)p.signal=signal=S.line.mended;bring.update(dt);if(!S.on){if(el){el=rol=grid=null;cards=[];queue=[];S._bay=0}return}if(S.page!=='bay'||!el||!el.isConnected)return;if(!end)more();want=shown;develop();if(sayT>0&&(sayT-=dt)<=0)for(const e of el.querySelectorAll('.say'))e.remove();track()}};
 return B}

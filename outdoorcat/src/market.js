/* =====================================================================
   OUTDOOR CAT — THE CROW'S MARKET, AND DIFFICULTY
   THE MARKET  The Crow keeps a stall in the corner of the yard. He buys
     what is in your stash for SHINIES (what a thing is worth, more for
     what he WANTS this week: three things, marked, that change every few
     trips, and on the gate screen too) and he sells:
       for the cat     new collars and coats you can only get here
       for the yard    a bird bath, a cat tower, string lights
       for next trip   a bigger satchel (+2 to carry), a lucky bell (heat
                       cools faster), a map scrap (the three best buried
                       things marked)
       for good        a sewn pouch (+1 to carry, for good) and a seed of
                       knowing (+1 skill point; dearer every time)
   DIFFICULTY  (Settings) COZY: a car knocks you down instead of running
     you over, animal control only ever takes you to the vet, less heat,
     softer bites. OUTDOOR: as it was. FERAL: everything bites harder,
     heat builds faster, and everything you find is worth half again.
   ===================================================================== */
'use strict';
DECOR.push({id:'birdbath',n:'A BIRD BATH',lock:'mkt'},{id:'cattower',n:'THE TALL CAT TOWER',lock:'mkt'},{id:'lights',n:'STRING LIGHTS',lock:'mkt'});
const MKT=[
 {id:'col_bell',n:'GOLD BELL COLLAR',k:'cat',p:120,col:'GOLD BELL',hex:'#e8c040',d:'A collar with a little gold bell.'},
 {id:'col_star',n:'STARRY NIGHT COLLAR',k:'cat',p:160,col:'STARRY NIGHT',hex:'#2a2a6a',d:'Dark blue, with stars.'},
 {id:'col_crow',n:'CROW FEATHER COLLAR',k:'cat',p:220,col:'CROW FEATHER',hex:'#2a2830',d:'He plucked it himself. Do not ask.'},
 {id:'birdbath',n:'A BIRD BATH',k:'yard',p:140,deco:'birdbath',d:'For the yard. Birds come. You watch.'},
 {id:'cattower',n:'THE TALL CAT TOWER',k:'yard',p:200,deco:'cattower',d:'Four floors of carpet. A view.'},
 {id:'lights',n:'STRING LIGHTS',k:'yard',p:110,deco:'lights',d:'Warm lights over the yard at night.'},
 {id:'satchel',n:'A BIGGER SATCHEL',k:'trip',p:45,trip:'satchel',d:'Next trip only: carry two more things.'},
 {id:'bell',n:'A LUCKY BELL',k:'trip',p:40,trip:'bell',d:'Next trip only: heat cools twice as fast.'},
 {id:'mapscrap',n:'A MAP SCRAP',k:'trip',p:55,trip:'map',d:'Next trip only: the three best buried things marked.'},
 {id:'pouch',n:'A SEWN POUCH',k:'perm',p:400,once:1,d:'For good: carry one more thing, every trip.'},
 {id:'seed',n:'A SEED OF KNOWING',k:'perm',p:250,d:'For good: one more skill point. Dearer every time.'}];
const mktPrice=g=>g.id==='seed'?g.p+((SV.mkt&&SV.mkt.seeds)||0)*150:g.p;
const mktOwned=g=>g.col?(SV.mkt&&SV.mkt.own&&SV.mkt.own[g.id]):g.deco?!!(SV.deco.owned[g.deco]):g.once?!!(SV.mkt&&SV.mkt.own&&SV.mkt.own[g.id]):g.trip?!!(SV.mkt&&SV.mkt.next&&SV.mkt.next[g.trip]):false;
function mktS(){return SV.mkt||(SV.mkt={shinies:0,own:{},next:{},seeds:0,want:null,wantAt:-1})}
/* what the Crow wants this week: three common finds, worth two and a half times as much */
function mktWant(){const M=mktS(),t=SV.stats.trips||0;if(!M.want||t-M.wantAt>=3){const pool=Object.keys(ITEMS).filter(i=>{const I=ITEMS[i];return!I.q&&!I.tr&&!I.big&&I.v>=8&&I.v<=60});M.want=[];for(let k=0;k<3&&pool.length;k++)M.want.push(pool.splice((Math.random()*pool.length)|0,1)[0]);M.wantAt=t}return M.want}
function mktValue(it){const I=ITEMS[it];if(!I)return 0;return Math.max(1,Math.round(I.v*(mktWant().includes(it)?2.5:1)*(SV.mode==='feral'?1.5:1)))}
function mktSell(it){if(!(SV.stash[it]>0))return 0;SV.stash[it]--;if(!SV.stash[it])delete SV.stash[it];const v=mktValue(it);mktS().shinies+=v;snd(1046,.05,1318,'square',.025);svSave();return v}
function mktBuy(g){const M=mktS(),p=mktPrice(g);if(M.shinies<p||mktOwned(g)&&!(g.id==='seed'))return false;M.shinies-=p;
 if(g.col){M.own[g.id]=1;mktCollars()}if(g.deco)SV.deco.owned[g.deco]=1;if(g.trip)M.next[g.trip]=1;if(g.once)M.own[g.id]=1;if(g.id==='seed'){M.seeds=(M.seeds||0)+1;SV.lvl++}
 snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.14,0,'triangle'),100);svSave();return true}
/* collars bought here join the list on the cat screen */
function mktCollars(){for(const g of MKT)if(g.col&&SV.mkt&&SV.mkt.own&&SV.mkt.own[g.id]&&!COLLARS.some(c=>c[0]===g.col))COLLARS.push([g.col,g.hex])}
(()=>{const sl=svLoad;svLoad=function(){sl.apply(this,arguments);mktCollars()}})();
/* ---------------- the screen ---------------- */
let mktCol=0,mktSel=0,mktMsg='',mktMsgT=0;
function mktStash(){return Object.keys(SV.stash).filter(i=>SV.stash[i]>0&&ITEMS[i]&&!ITEMS[i].q&&!ITEMS[i].tr).sort((a,b)=>mktValue(b)-mktValue(a))}
function marketUpdate(){if(pressed('left')||pressed('right')){mktCol=1-mktCol;mktSel=0;snd(520,.03,0,'square',.02)}const L=mktCol?MKT:mktStash();   /* the list after any switch: two hands on one menu can press both at once */mktSel=nav(mktSel,Math.max(1,(mktCol?MKT:mktStash()).length));
 if(pressed('b')||pressed('start')){state='home';return}
 if(pressed('a')){if(!mktCol){const it=L[mktSel];if(it){const v=mktSell(it);mktMsg='SOLD '+ITEMS[it].n+' FOR '+v+' SHINIES';mktMsgT=2.5}}
  else{const g=L[mktSel];if(g){if(mktBuy(g)){mktMsg=g.n+'. '+(g.trip?'READY FOR NEXT TRIP.':g.deco?'IT IS IN THE TOY BOX.':g.col?'PICK IT ON THE CAT SCREEN.':g.id==='seed'?'ONE MORE SKILL POINT.':'YOURS.');mktMsgT=3}else{mktMsg=mktOwned(g)?'YOU HAVE THAT ALREADY.':'NOT ENOUGH SHINIES.';mktMsgT=2;snd(200,.1,0,'square',.03)}}}}
 if(pressed('sp')&&!mktCol){/* sell everything that is not wanted by anyone else: the junk */let n=0,v=0;for(const it of mktStash()){if(ITEMS[it].v>20)continue;while(SV.stash[it]>(it==='rope'?3:1)){v+=mktSell(it);n++}}mktMsg=n?'SOLD '+n+' BITS OF JUNK FOR '+v+' SHINIES (KEPT ONE OF EACH)':'NOTHING TO CLEAR OUT';mktMsgT=3}
 if(mktMsgT>0)mktMsgT-=1/60}
function hudMarket(){shell("THE CROW'S MARKET",mktS().shinies+' SHINIES');const W=mktWant(),cw=136;
 {const t='THE CROW WANTS: '+W.map(i=>ITEMS[i].n).join(', ');text(tw(t,1)<=272?t:'THE CROW WANTS WHAT IS IN YELLOW',PX+14,40,1,'#ffd94d',null)}
 for(let c=0;c<2;c++){const x=PX+12+c*(cw+12),on=mktCol===c;text(c?'HE HAS':'YOUR STASH',x,54,1,on?'#ffd94d':'#8d94a8',null);const L=c?MKT:mktStash(),top=clamp((on?mktSel:0)-6,0,Math.max(0,L.length-12));
  L.slice(top,top+12).forEach((e,j)=>{const i=top+j,y=66+j*13,sel=on&&i===mktSel;hitbox(x-2,y-2,cw+4,12,sel,()=>{mktCol=c;mktSel=i});if(sel)r('#2a3242',x-2,y-2,cw+4,12);
   if(!c){const I=ITEMS[e];text((SV.stash[e]>1?SV.stash[e]+'x ':'')+I.n,x,y,1,W.includes(e)?'#ffd94d':'#e8e4f5',null);rtext(String(mktValue(e)),x+cw,y,1,'#a8c8e8',null)}
   else{const own=mktOwned(e)&&e.id!=='seed',afford=mktS().shinies>=mktPrice(e);text(e.n,x,y,1,own?'#5a6070':afford?'#e8e4f5':'#8d94a8',null);rtext(own?'OWNED':String(mktPrice(e)),x+cw,y,1,own?'#5a6070':afford?'#a8f080':'#ff8a7a',null)}});
  if(!L.length)text(c?'':'NOTHING TO SELL',x,66,1,'#5a6070',null)}
 const cur=mktCol?MKT[mktSel]:null;if(cur)text(cur.d,PX+14,VH-58,1,'#c8c8d8',null);
 if(mktMsgT>0)ctext(mktMsg,VH-44,1,'#a8f080',null);
 text(touchSeen?'TAP, TAP AGAIN TO CHOOSE':(keyName('a')+': '+(mktCol?'BUY':'SELL')+' · LEFT/RIGHT: SIDE'+(mktCol?'':' · '+keyName('sp')+': CLEAR JUNK')),PX+12,VH-30,1,'#8d94a8',null);backRow(VH-28)}
/* the stall in the yard */
const MKTPT={x:96,y:252};
(()=>{const ht=homeTargets;homeTargets=function(){const L=ht();L.push({k:'market',x:MKTPT.x,y:MKTPT.y,n:"THE CROW'S MARKET",r:16});return L}})();
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='market'){time+=dt;IN=readIn();marketUpdate();return}gu(dt)}})();
(()=>{const ds=drawScene;drawScene=function(dt){if(state==='market'){ADT=0;const s=state;state='home';try{ds(0)}finally{state=s}return}return ds(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){dh();if(state==='market'){hx.setTransform(hudS,0,0,hudS,0,0);hudMarket()}}})();
/* next-trip goods: used up as the trip starts, gone when you get home */
(()=>{const rs=raidStart;raidStart=function(){const M=mktS();SV.mktOn=Object.assign({},M.next);M.next={};const r0=rs.apply(this,arguments);
 if(SV.mktOn.map&&RUN.digs){const D=RUN.digs.filter(d=>!d.found).sort((a,b)=>(b.treasure?2:0)-(a.treasure?2:0)).slice(0,3);for(const d of D)d.found=true;setTimeout(()=>say('THE MAP SCRAP: THREE BURIED THINGS MARKED.',3,'#ffd94d'),2000)}return r0}})();
(()=>{const he=homeEnter;homeEnter=function(){SV.mktOn=null;return he.apply(this,arguments)}})();
(()=>{const cs=catStats;catStats=function(){const s=cs(),o=SV.mktOn||{};if(o.satchel)s.pack+=2;if(SV.mkt&&SV.mkt.own&&SV.mkt.own.pouch)s.pack+=1;return s}})();
(()=>{const hu=heatUpdate;heatUpdate=function(dt){hu(dt);if(SV.mktOn&&SV.mktOn.bell&&RUN&&RUN.heat>0&&(RUN.heatUnseen||0)>0)RUN.heatUnseen+=dt}})();
/* the gate tells you what he wants */
(()=>{const hd=hudDeploy;hudDeploy=function(){hd();const W=mktWant();wrapPx("THE CROW WANTS: "+W.map(i=>ITEMS[i].n).join(', '),272,1).slice(0,2).forEach((l,i)=>text(l,PX+14,VH-122+i*11,1,'#ffd94d',null))}})();
/* ---------------- difficulty ---------------- */
const MODES=[['outdoor','OUTDOOR'],['cozy','COZY'],['feral','FERAL']];
(()=>{const si=setItems;setItems=function(){const L=si(),i=L.findIndex(x=>x[0]==='tsize');L.splice(i,0,['mode','DIFFICULTY',(MODES.find(m=>m[0]===(SV.mode||'outdoor'))||MODES[0])[1]]);return L}})();
(()=>{const su=settingsUpdate;settingsUpdate=function(){const L=setItems();const id=L[setSel][0];
  if(id==='mode'&&(pressed('a')||pressed('left')||pressed('right'))){const i=MODES.findIndex(m=>m[0]===(SV.mode||'outdoor')),d=pressed('left')?-1:1;SV.mode=MODES[(i+d+3)%3][0];svSave();snd(520,.05);return}su()}})();
(()=>{const hc=hurtCat;hurtCat=function(n,e){const m=SV.mode;if(m==='cozy')n=Math.max(1,Math.round(n*.6));else if(m==='feral')n=Math.round(n*1.4);return hc(n,e)}})();
(()=>{const ha=heatAdd;heatAdd=function(n,why){const m=SV.mode;return ha(n*(m==='cozy'?.6:m==='feral'?1.4:1),why)}})();
/* cozy: a car knocks you down and sends you flying; it does not run you over */
(()=>{const ro=runOver;runOver=function(v){if(SV.mode!=='cozy'||C.down)return ro(v);RUN.shake=14;noise(.3,.5,300,'lowpass');RUN.hitBy=v.kind;const l=Math.hypot(C.x-v.x,C.y-v.y)||1;C.kx=(C.x-v.x)/l*260;C.ky=(C.y-v.y)/l*260;C.daze=1;C.inv=0;hurtCat(30);C.inv=1.5;ftxt(C.x,C.y-8,'THUMP','#ffffff')}})();
/* cozy: animal control only ever takes you to the vet */
(()=>{const ca=caught;caught=function(){if(SV.mode==='cozy'&&!C.down&&!RUN.inside&&vetCatch())return;return ca()}})();
/* feral: everything you bring home is worth half again (in XP) */
(()=>{const ex=extractNow;extractNow=function(){const v=SV.mode==='feral'&&RUN?RUN.pack.reduce((a,i)=>a+(ITEMS[i]?ITEMS[i].v:0),0):0;const r0=ex.apply(this,arguments);if(v)addXP(Math.round(v*.5));return r0}})();
(()=>{const hd=hudDeploy;hudDeploy=function(){hd();if(SV.mode&&SV.mode!=='outdoor')text('DIFFICULTY: '+(SV.mode==='cozy'?'COZY':'FERAL'),PX+200,VH-122+0,1,SV.mode==='cozy'?'#a8f080':'#ff8a7a',null)}})();
(()=>{const dy=drawYard;drawYard=function(){dy.apply(this,arguments);shadow(MKTPT.x,MKTPT.y-14,12,.3);prop(MESH.stall,MKTPT.x,0,MKTPT.y-14,0)}})();
function buildStall(){const b=new MB();b.box(0,5,0,22,10,10,'#8a6238','#a87a48');for(const x of[-10,10])b.box(x,14,-4,1.2,18,1.2,'#5a4030');b.box(0,23,-1,26,1.4,14,'#3a3a5a','#5a5a8a');
 for(let i=0;i<5;i++)b.box(-8+i*4,11,1,2.4,2.4,2.4,['#ffd94d','#c8ccd4','#e84a3a','#58a8f8','#a8f080'][i]);MESH.stall=b.done()}
function buildMktDecor(D){buildStall();
 D('birdbath',b=>{b.cyl(0,0,0,2.4,1.8,10,8,'#b8b8b0','#d8d8d0');b.cyl(0,10,0,8,6,2.4,10,'#b8b8b0','#d8d8d0');b.cyl(0,11.6,0,6.6,6.6,.6,10,'#58a8f8','#88c8ff')});
 D('cattower',b=>{b.box(0,1,0,14,2,14,'#c8a070');for(const[y,s]of[[8,12],[16,10],[24,9],[32,8]]){b.box(0,y,0,s,1.6,s,'#e8d8c0','#f8ecd8');b.cyl(s/3,y-4,0,1.4,1.4,6,6,'#c8a070','#e8c090')}b.box(0,35,0,8,4,8,'#e8d8c0')});
 D('lights',b=>{for(const x of[-14,14])b.box(x,9,0,1,18,1,'#5a4a3a');for(let i=0;i<9;i++){const x=-14+i*3.5,y=17-Math.sin(i/8*3.14)*4;b.box(x,y,0,1.4,1.4,1.4,['#ffe070','#ff9a7a','#9ad0ff'][i%3])}})}

/* ---------------- v0.60 the couch: local multiplayer, up to four on one screen ----------------
   P1 is you, on whatever you like. P2 to P4 each take a device of their own: the keyboard or a pad. Each one gets their own
   copy of every bit of input state (IN, the skill stick's trackers, the move buffers), read only from their device, and their
   skater runs localInput with that copy swapped in. So the skill stick, one-touch dekes and the NHL pad layout work the same for
   everybody. The camera goes wide (TV, side on) so the whole couch can see. The game counts for P1's profile. */
const COUCH={pl:[{dev:-1,team:1,ch:null},{dev:-1,team:0,ch:null},{dev:-1,team:1,ch:null}],p1:'auto',tier:0,mode:'s3'};
const COUCHC=['#ffd94d','#58d8ff','#f078a8','#58d078'];
const ALLF={kb:true,touch:true,pad:()=>true},NOK={};
let DEVF=null,COUCHP=-1;
const couchOn=()=>!!(GM&&GM.couch&&GM.couch.length);
/* what P1 reads while the couch is on: everything nobody else has claimed */
function devP1(){if(!couchOn())return DUO.on&&MENUS.length?duoDev():ALLF;const C=GM.couch;return{kb:!C.some(c=>c.dev==='kb'),touch:true,pad:i=>!C.some(c=>c.dev===i)}}
function devOf(d){return d==='kb'?{kb:true,touch:false,pad:()=>false}:{kb:false,touch:false,pad:i=>i===d}}
function inState(){const I={rx:0,ry:0,mx:0,my:0,cur:{},prev:{},pr:{},rl:{},rep:0,repDir:'',rp:'',touch:false,any:false,dev:'pad'};for(const b of BTN){I.cur[b]=I.prev[b]=I.pr[b]=I.rl[b]=false}
 return{IN:I,RSG:{w:0,armed:true,nz:0,path:[],fired:false,dkArm:-9,had:false,toe:0,p0:0},OTD:{c:-9,m:-9,d:-9,on:false,hold:0,lat:0,lon:0,f:-9},RMV:{path:[],t0:0,rs:0,hold:0,done:false},BMV:{last:-9,hold:0,laxed:false},PSS:{on:false,t:0},KEYS:{}}}
/* trade the contents of a global for a saved copy (the globals are const objects, so their insides move, not the names) */
function swapObj(G,o){const t={};for(const k in G)t[k]=G[k];for(const k in G)delete G[k];Object.assign(G,o);return t}
function swapIn(st,keys){st.IN=swapObj(IN,st.IN);st.RSG=swapObj(RSG,st.RSG);st.OTD=swapObj(OTD,st.OTD);st.RMV=swapObj(RMV,st.RMV);st.BMV=swapObj(BMV,st.BMV);st.PSS=swapObj(PSS,st.PSS);if(keys)st.KEYS=swapObj(KEYS,st.KEYS)}
/* each frame after P1's poll: read every other couch player's own device into their own state */
function couchPoll(dt){if(!couchOn())return;for(const c of GM.couch){const p=GM.P[c.i];if(!p)continue;st0(c);st_in(c,()=>{DEVF=devOf(c.dev);COUCHP=c.i;try{pollInput(dt)}finally{DEVF=null;COUCHP=-1}},false)}}
function st0(c){if(!c.st)c.st=inState()}
function st_in(c,f,keys){swapIn(c.st,keys);try{f()}finally{swapIn(c.st,keys)}}
/* their skater, their input */
function asMe(p,f){if(!p.lp)return f();const c=GM.couch&&GM.couch.find(q=>q.i===p.i);if(!c){p.in.mx=p.in.mz=0;return}st0(c);st_in(c,()=>{COUCHP=p.i;try{f()}finally{COUCHP=-1}},c.dev!=='kb')}
function couchInput(p){asMe(p,()=>localInput(p))}
/* ---- setting it up ---- */
function padsNow(){const L=[];const ps=navigator.getGamepads?navigator.getGamepads():[];for(let i=0;i<ps.length&&i<4;i++)if(ps[i]&&ps[i].connected)L.push(i);return L}
const devName=d=>d==='kb'?'KEYBOARD':d>=0?'PAD '+(d+1):'OFF';
function couchMenu(){const pads=()=>padsNow(),me=myCh();
 const p1dev=()=>COUCH.p1==='auto'?(IN.dev==='pad'&&!IN.touch?'pad':'kb'):COUCH.p1;
 /* the devices a player can take: off, the keyboard if P1 isn't on it, any pad nobody else has */
 const opts=k=>{const used=COUCH.pl.filter((c,j)=>j!==k&&c.dev!==-1).map(c=>c.dev),o=[-1];if(p1dev()!=='kb'&&!used.includes('kb'))o.push('kb');for(const i of pads())if(!used.includes(i)&&!(p1dev()==='pad'&&i===p1pad()))o.push(i);return o};
 const p1pad=()=>{const L=pads();for(const i of L)if(!COUCH.pl.some(c=>c.dev===i))return i;return L[0]};
 const chs=k=>{const taken=[me.id].concat(COUCH.pl.filter((c,j)=>j!==k&&c.ch).map(c=>c.ch));return Object.values(CHX).filter(c=>c.side&&!c.cut&&!c.goalieOnly&&c.id!=='me'&&!taken.includes(c.id))};
 const rows=()=>{const R=[{sep:1,t:'P1 · '+(S.name||me.n)},{t:'P1 PLAYS ON',r:p1dev()==='kb'?'KEYBOARD'+(pads().length?' (OR ANY FREE PAD)':''):'PAD',adj:1,d:'Whatever you pick, P1 also gets every device nobody else has taken.',on:()=>{COUCH.p1=p1dev()==='kb'?'pad':'kb'}}];
  COUCH.pl.forEach((c,k)=>{const n='P'+(k+2),on=c.dev!==-1;R.push({sep:1,t:n+(on?' · '+devName(c.dev):'')});
   R.push({t:n+' PLAYS ON',r:devName(c.dev),rc:on?COUCHC[k+1]:'#8d84a8',adj:1,d:pads().length?'Plug a pad in and pick it here. Each pad is one player.':'No pads found. Plug one in and press any button on it.',on:d=>{const o=opts(k);let i=o.indexOf(c.dev);i=(i+(d||1)+o.length)%o.length;c.dev=o[i];if(c.dev!==-1&&!c.ch){const L=chs(k);c.ch=L.length?L[(hashS(n+Date.now())>>>3)%L.length].id:null}}});
   if(on){R.push({t:'SIDE',r:c.team===0?'WITH P1':'AGAINST P1',rc:c.team===0?'#58d078':'#e84a5f',adj:1,on:()=>{c.team=1-c.team}});
    R.push({t:'SKATER',r:c.ch&&CHX[c.ch]?CHX[c.ch].n:'?',adj:1,d:c.ch&&CHX[c.ch]?CHX[c.ch].tag:'',on:d=>{const L=chs(k);if(!L.length)return;let i=L.findIndex(x=>x.id===c.ch);i=(i+(d||1)+L.length)%L.length;c.ch=L[i].id}})}});
  const n=COUCH.pl.filter(c=>c.dev!==-1).length,unl=TIERS.filter((t,i)=>i===0||rankOf(S.rep)>=(t.rank||0));
  R.push({sep:1,t:'THE GAME'},{t:'RINK',r:TIERS[COUCH.tier].n,adj:1,on:d=>{COUCH.tier=(COUCH.tier+(d||1)+unl.length)%unl.length}},
   {t:'DROP THE PUCK',col:'#58d078',dis:!n,why:'NOBODY ELSE YET',d:n?(n+1)+' on the couch. The rest of each side is the CPU. It counts for P1.':'Give P2 a device first.',on:()=>couchGo(p1dev()==='pad'?p1pad():'kb')});return R};
 openMenu({title:'THE COUCH',sub:()=>'LOCAL PLAY · UP TO FOUR · '+pads().length+' PAD'+(pads().length===1?'':'S')+' FOUND',rows,sel:2})}
function couchGo(p1d){const md=MODES.s3,T=TIERS[COUCH.tier],me=myCh(),os=S.side==='PL'?'MB':'PL',on=COUCH.pl.filter(c=>c.dev!==-1&&c.ch&&CHX[c.ch]);
 const A=[mySpec({})],B=[],used=[me.id].concat(on.map(c=>c.ch));A[0].lp=0;
 on.forEach((c,k)=>{const ch=CHX[c.ch],sp={ch,attr:tAttr(ch,T.ovr*.5),stick:aiStick(ch),human:'local',lp:k+1,celly:hashS(ch.id+'c')%CELLYS.length};(c.team===0&&A.length<md.size?A:B.length<md.size?B:A).push(sp)});
 const fill=(L,side)=>{const P=shuffle(pool(side,used));while(L.length<md.size&&P.length){const ch=P.pop();used.push(ch.id);L.push({ch,attr:tAttr(ch,T.ovr*.5),stick:aiStick(ch),celly:hashS(ch.id+'c')%CELLYS.length})}};
 fill(A,S.side);fill(B,os);
 const gl=[goalieFor(S.side,A.map(s=>s.ch.id)),goalieFor(os,B.map(s=>s.ch.id))];
 closeAll();SCR='match';scrT=0;CALLS.length=0;BOOTHQ=null;LASTCFG=null;
 startMatch({mode:'s3',tier:COUCH.tier,teams:[A,B],goalies:gl,bet:0,couch:1});
 GM.couch=[];GM.P.forEach(p=>{if(p.lp){const c=on[p.lp-1];GM.couch.push({i:p.i,dev:c.dev,col:COUCHC[p.lp],lp:p.lp})}});GM.p1dev=p1d;
 GM.names=[S.side==='MB'?'BAY':'LANTERN',os==='MB'?'BAY':'LANTERN'];save();toast('THE COUCH · '+(GM.couch.length+1)+' PLAYERS','#ffd94d')}

/* ---------------- v0.80 goalies ----------------
   Saves picked by where it's going and who's in there; a second effort when the first one leaves a rebound; four keepers who each do it their own way; and kit for yours.
   Shot chances are still worked out in stepGoalie. This file says which save it is, how it looks, and what he does next. */
/* each trades one thing for another. hi/lo: chance on a high or a low one. mv: how quick across. scr: the second effort. reb: how lively it comes off him. like: what he goes to */
const GSTY={merv:{n:'THE NAP',hi:-.05,lo:.05,mv:.92,scr:-.05,reb:.85,like:{stack:2.4,fly:1.4,mill:.4,split:.2,paddle:.6},d:'Takes up most of it. Wakes up for the low ones.'},
 pappy:{n:'STAND-UP',hi:.015,lo:-.04,mv:.98,scr:.05,reb:1.05,like:{kick:2.2,stack:2,mill:.7,split:.3,paddle:1.6},d:'Learned it before anybody went down. Kicks, stacks, and swings his stick at it.'},
 elder:{n:'STILL',hi:.03,lo:.03,mv:.94,scr:-.08,reb:.7,like:{fly:1.6,mill:.25,split:.35,paddle:.4,kick:1.1},d:'Already there. Does not go looking for a second one.'},
 thorn:{n:'THE SHELL',hi:-.03,lo:.02,mv:1.07,scr:.06,reb:1.3,like:{split:2.2,mill:1.6,paddle:1.2,kick:.7,stack:.6},d:'Goes everywhere. So does the puck, off the shell.'}};
const GST0={n:'',hi:0,lo:0,mv:1,scr:0,reb:1,like:{}};
const gsty=g=>GSTY[g&&g.ch&&g.ch.id]||GST0;
/* a scramble is on while there's a live rebound off him and he hasn't got to his feet */
const scrOn=g=>!!(g.scr>GM.t);
/* which save. lat: + is his blocker side; y: how high it's coming in */
function keeperKind(g,pk,a,lat,y){const L=gsty(g).like,sp=hyp(pk.vx,pk.vz),w=(...K)=>{let t=0;const q=K.map(([k,v])=>{v*=L[k]===undefined?1:L[k];t+=v;return[k,v]});let r=Math.random()*t;for(const[k,v]of q)if((r-=v)<=0)return k;return q[0][0]};
 if(scrOn(g))return y>2.7?(a<1.4?'body':lat<0?'glove':'blk'):a<2.4?'fly':lat>0?w(['paddle',2],['kick',1],['split',.8]):w(['split',1.4],['kick',1]);
 if(y>2.7)return a<1.4?'body':lat<0?(y>3.6&&(a>2||sp>210)?w(['glove',1.6],['mill',1]):'glove'):'blk';
 return a<2.8?'fly':a<5.6?w(['kick',2],['split',sp>170?.9:.3],...(lat>0?[['paddle',.35]]:[])):w(['stack',1.1],['split',1],...(lat>0?[['paddle',1.1]]:[['kick',.3]]))}
/* what his style and his kit do to the odds, and what it costs him to be down already */
function keeperOdds(g,pk,dz){const s=gsty(g);let v=pk.y>2.7?s.hi:s.lo;if(scrOn(g))v+=-.1+s.scr+(dz>5?.08:0);const k=gkKit(g);if(k)v+=(k.buff||0)+(pk.y>2.7?k.hi||0:k.lo||0);return v}
/* he's stopped it and it's loose: down, reaching, and not finished */
function keeperReb(g,pk){const s=gsty(g);pk.vx*=s.reb;pk.vz*=s.reb;g.scr=GM.t+1.4+(s.scr>0?.25:0);g.scN=(g.scN||0)+1}
function keeperSaved(g,sk,was){if(was){pop('ROBBED!',g.x,19,g.z,'#9ff5e8');fxs('ooh');GM.cheer=Math.max(GM.cheer||0,1.2);if(!GM.so&&!GM.dr)playMark('snag',g)}else if(sk==='mill')pop('WINDMILL!',g.x,18,g.z,'#9ff5e8');else if(sk==='split')pop('THE SPLITS!',g.x,16,g.z,'#9ff5e8');else if(sk==='paddle')pop('PADDLE!',g.x,14,g.z,'#9ff5e8')}
/* each step: while it's on he goes after the puck on his knees, and smothers one that's slow enough and near enough */
function keeperStep(g,dt){const pk=GM.puck;if(!g.scr)return;if(GM.phase!=='live'||pk.gown||pk.own&&hyp(pk.x-g.x,pk.z-g.z)>40){g.scr=0;return}if(!scrOn(g)){g.scr=0;return}
 const l=hyp(pk.x-g.x,pk.z-g.z),sp=hyp(pk.vx,pk.vz);if(!pk.own&&g.st==='skate'&&l<15&&sp<105&&(pk.y||0)<3&&Math.random()<dt*(2.6+6*GM.gkq[g.team]*(.6+gsty(g).scr*3))){pk.gown=g;g.hold=.85;g.sv='cover';g.st='gsave';g.t=0;g.miss=0;g.scr=0;g.z=clamp(g.z+clamp(pk.z-g.z,-5,5),-(GW+2),GW+2);fxs('save');pop('SMOTHERED',g.x,15,g.z,'#9ff5e8')}}

/* ---- how each one looks. k: how much of it, T: seconds in, s: side (+ blocker). Every one has a beat of getting there, a stretch past it, and a settle ---- */
const GEDGE={kick:1,split:1,paddle:1,stack:1};
function keeperPose(P,f,k,T,sv,s){const G=s<0,a=G?'l':'r',b=G?'r':'l',e=ss(0,.11,T),o=Math.sin(clamp((T-.09)/.2,0,1)*3.14),q=Math.sin(T*17)*Math.exp(-T*7);
 switch(sv){
  /* the pad goes to the post along the ice, the other knee drops, both hands come down behind it */
  case'kick':ov(P,k,{[a+'hz']:1.18+.12*o,[a+'hx']:.3,[a+'k']:.06,[a+'hy']:-.35,[b+'hx']:1.3,[b+'k']:2.5,[b+'hz']:.42,rr:-.1*s,cz:.24*s,rp:.16,cx:.46,lsx:G?.95:.7,lsz:G?1.35:.8,rsx:G?.7:.85,rsz:G?.6:1.25,le:.25,re:.25,hy:.6*s,hx:.1});return true;
  /* all the way down, a pad to each post */
  case'split':ov(P,k,{lhz:1.4+.08*o,rhz:1.4+.08*o,lhx:.18,rhx:.18,lk:.04,rk:.04,lhy:-.5,rhy:-.5,rp:.2,cx:.5-.12*o,rr:-.08*s,cz:-.18*s,lsx:G?1.1:.5,lsz:G?1.75:1.1,rsx:G?.5:1.1,rsz:G?.9:1.6,le:.12,re:.12,hy:.7*s,hx:-.05});return true;
  /* head first to the blocker side, the stick laid flat out in front of it */
  case'paddle':ov(P,k,{rr:-1.12*s-.08*o*s,rp:.12,cx:.1,cz:-.1*s,lhx:.15,rhx:.55,lk:.35,rk:1.15,lhz:.3,rhz:.12,rsx:.55,rsz:2.55,re:.02,rsy:0,wx:.2,lsx:1.5,lsz:.6,le:.7,hy:.7*s,hx:-.35});return true;
  /* feet first across the crease, one pad on the other, the top arm over it all */
  case'stack':ov(P,k,{rr:1.18*s,rp:.12,lhx:.22+.1*q,rhx:.42-.1*q,lk:.12,rk:.12,lhz:G?.02:.2,rhz:G?.2:.02,cz:-.3*s,cx:.2,lsx:G?2.4:1.3,rsx:G?1.3:2.4,lsz:.9,rsz:.9,le:.15,re:.15,hx:-.1,hy:-.3*s});return true;
  /* the big one: from down by the hip right up and round over the top, snatched out of the air and brought down to look at */
  case'mill':{const u=ss(0,.17,T),v=ss(.2,.5,T);ov(P,k,{lsx:lerp(.15+.2*u,1.45,v),lsz:lerp(lerp(.45,3.5,u),.4,v),le:lerp(.05,.95,v),lsy:0,rr:lerp(.34,.05,v)*u,cz:.2*u*(1-v),cy:lerp(.35,-.2,v),lhx:.6,rhx:.95,lk:.7,rk:1.7,lhz:.75*(1-v)+.35*v,rhz:.4,hy:lerp(-.8,-.25,v),hx:lerp(-.5,.25,v),rsx:.5,rsz:.7});return true}}
 return false}
/* between saves with it loose: up on the knees, pads out, both hands going, whole upper body following it round */
function scramblePose(P,f,Sx,k){const t=Sx.t,h=P.hy,fl=Math.sin(t*15),l=clamp(f.look===undefined?0:wrapA(f.look-(Sx.yaw||0)),-1.3,1.3),s=l<0?-1:1,A=Math.abs(l);
 ov(P,k,{lhx:1.25+.12*fl,rhx:1.25-.12*fl,lk:2.6,rk:2.6,lhz:.6+.25*(l<0?A:0),rhz:.6+.25*(l>0?A:0),rp:.3,cx:.62,cy:.4*l,rr:-.22*l,cz:-.12*l,hy:h,hx:-.35,lsx:1.15+.25*fl,lsz:.6+.7*(l<0?A:0),le:.2,rsx:1.05-.25*fl,rsz:.45+.8*(l>0?A:0),re:.15,wx:1.2,ry:.1*Math.abs(fl)})}
/* standing in the net with nothing on, each one is somebody */
function keeperIdle(P,f,Sx,k){const id=f.ch&&f.ch.id,t=Sx.t,sd=Sx.seed;if(k<=0)return;
 if(id==='merv'){/* he goes. He comes back. He goes */const u=(t*.16+sd)%1,n=ss(.3,.7,u)*(1-ss(.93,.96,u));ov(P,k*n,{hx:.72,cx:.34,lsx:.12,lsz:.25,rsx:.2,rsz:.2,lhx:.3,rhx:.3,lk:.6,rk:.6});if(u>.93&&u<.99)ov(P,k,{hx:-.45,hy:Math.sin(u*400)*.2})}
 else if(id==='pappy'){/* taps one post, then the other, then the ice */const u=(t+sd*7)%5;if(u<1.6){const g=u<.8?1:-1,z=Math.sin((u%.8)/.8*3.14);ov(P,k*z,g>0?{rsz:1.3,rsx:.4,re:.1,hy:.6,rr:-.1}:{lsz:1.3,lsx:.4,le:.1,hy:-.6,rr:.1})}else if(u>2.2&&u<3){P.rsx+=.6*Math.max(0,Math.sin((u-2.2)*24))*k}}
 else if(id==='elder'){/* very upright, very still */ov(P,k*.85,{lhx:.16,rhx:.16,lk:.3,rk:.3,rp:-.02,cx:.02,hx:.04,lsx:.3,lsz:.35,rsx:.35,rsz:.15,cy:0})}
 else if(id==='thorn'){/* can't stop moving */const z=Math.sin(t*6+sd);P.rr+=.09*z*k;P.lhz+=.12*Math.max(0,z)*k;P.rhz+=.12*Math.max(0,-z)*k;P.ry=(P.ry||0)+.12*Math.abs(z)*k}}

/* ---- kit for your keeper ---- */
const GMASKS=[{id:'gm0',n:'NO MASK',cost:0,d:'They have done it this long.'},{id:'gm1',n:'THE CAGE BUCKET',c:'#c8ccd8',cost:180,hi:.006,d:'Steel bars and a bucket. An honest bucket.'},{id:'gm2',n:'LANTERN MASK',c:'#40c8b0',c2:'#ffd94d',cost:320,rank:1,hi:.008,d:'A light over each eye.'},{id:'gm3',n:'BAY MASK',c:'#f0a030',c2:'#24222c',cost:320,rank:1,hi:.008,d:'ZEKE painted it. It ran.'},
 {id:'gm4',n:'STITCHES',c:'#f4f0e8',c2:'#c83030',cost:600,rank:2,hi:.012,d:'PAPPY: "ONE FOR EVERY ONE IT SAVED ME."'},{id:'gm5',n:'THE GOLDEN PERCH',c:'#f8d030',c2:'#2a6a3a',cost:900,need:'b29',needT:'CATCH THE GOLDEN PERCH',hi:.014,d:'It looks surprised. So do they.'},{id:'gm6',n:'NIGHT SHIFT MASK',c:'#1c1a2c',c2:'#9ff5ff',cost:1500,rank:4,hi:.016,d:'You see two eyes. Then you see the puck. Behind you.'}];
const GPADS=[{id:'gp0',n:'PLAIN PADS',cost:0,d:'White. Once.'},{id:'gp1',n:'CEREAL BOX PADS',c:'#e84a5f',c2:'#ffd94d',cost:160,lo:.005,d:'Fully part of a balanced breakfast.'},{id:'gp2',n:'DEEP TEAL PADS',c:'#1f8a86',c2:'#f4f8ff',cost:280,rank:1,lo:.008,d:'Side of the light.'},{id:'gp3',n:'DRAIN PADS',c:'#e88020',c2:'#24222c',cost:280,rank:1,lo:.008,d:'BRICK: "WATERPROOF, BRO."'},
 {id:'gp4',n:'BROWN LEATHER',c:'#8a5a34',c2:'#c8965a',cost:650,rank:2,lo:.012,d:'Older than the pond\'s rules. Heavier wet.'},{id:'gp5',n:'GAS-N-GO PADS',c:'#c83030',c2:'#ffffff',cost:900,rank:3,lo:.014,d:'VERN wants them back.'},{id:'gp6',n:'AURORA PADS',c:'#38c890',c2:'#9070d0',cost:1800,rank:5,lo:.018,d:'They hum a little. Nobody has said anything.'}];
const GGLOVES=[{id:'gg0',n:'TEAM GLOVE',cost:0,d:'Whatever colour they are.'},{id:'gg1',n:'THE WAFFLE',c:'#8a5a34',cost:150,buff:.003,d:'Smells of waffle. Is not one. RUBY checked.'},{id:'gg2',n:'BUTTERFLY NET',c:'#f0f4f8',cost:350,rank:1,buff:.006,d:'It is a net. It counts.'},{id:'gg3',n:'BLACK HOLE',c:'#101018',cost:900,rank:3,buff:.01,d:'ALGO has asked to study it.'},{id:'gg4',n:'GOLD GLOVE',c:'#f8d030',cost:2200,rank:5,buff:.014,d:'GLENN: "I AM TOLD THIS IS HOW YOU BECOME ONE."'}];
GKEYS.push(['gmask',GMASKS],['gpads',GPADS],['gglove',GGLOVES]);
/* only yours wears it, and only in your own games */
function gkKit(g){if(!GM||GM.net||!g||g.team!==0||GM.half||GM.cfg.vs||GM.so)return null;const m=gearOn('gmask'),p=gearOn('gpads'),v=gearOn('gglove');return{m,p,v,hi:m.hi||0,lo:p.lo||0,buff:v.buff||0}}
function drawMask(m){const c=hex(m.c),c2=hex(m.c2||m.c);if(!m.c)return;mPush();mT(0,4.05,5.15);mPush();mS(6.4,6.2,1.2);draw(MESH.cube,{c});mPop();for(const x of[-1.7,1.7]){mPush();mT(x,.9,.66);mS(1.7,1.1,.2);draw(MESH.cube,{c:[.05,.04,.08]});mPop()}
 for(let i=0;i<3;i++){mPush();mT(0,-.75-i*.8,.7);mS(3.6,.26,.26);draw(MESH.cube,{c:[.12,.11,.16]});mPop()}for(const x of[-2.75,2.75]){mPush();mT(x,-.9,.66);mS(.55,2.6,.2);draw(MESH.cube,{c:c2});mPop()}mPush();mT(0,2.3,.66);mS(2.2,.5,.2);draw(MESH.cube,{c:c2});mPop();mPop()}
function keeperRows(){const g=earnS(),rk=rankOf(S.rep),L0=S.side==='PL'?['thorn','elder']:['merv','pappy'],R=[{sep:1,t:'YOUR KEEPER'},{t:'IN YOUR NET',r:S.gkp&&L0.includes(S.gkp)?CHX[S.gkp].n:'EITHER OF THEM',adj:1,d:(q=>q?q.n+'. '+q.d:'Whoever turns up.')(L0.includes(S.gkp)&&GSTY[S.gkp]),on:d=>{const o=[null].concat(L0),i=Math.max(0,o.indexOf(S.gkp||null));S.gkp=o[(i+(d||1)+3)%3];save()}},{sep:1,t:'MASK'}];const row=(key,L)=>it=>{const own=gearHas(it),on=g[key]===it.id,need=it.need&&!S.ach[it.need],lock=!own&&(need||(it.rank||0)>rk),pr=price(it),b=(it.hi||it.lo||it.buff||0)*100;
  R.push({t:it.n,r:on?'ON':own?'OWNED':need?it.needT:lock?RANKS[it.rank][0]:pr+' HC',rc:on?'#58d078':own?'#a8a0c0':lock?'#e84a5f':'#ffd94d',dis:!own&&(lock||S.hc<pr),why:need?it.needT+' FIRST':lock?'RANK UP FIRST':'NOT ENOUGH HC',d:(b?'+'+b.toFixed(1)+'% on '+(it.hi?'high shots':it.lo?'low shots':'every shot')+'. ':'')+it.d+' '+(own?(on?'On now.':'Press to use it.'):'Whoever is in your net wears it.'),
   on:()=>{if(!own){S.hc-=pr;g.own.push(it.id);sfx('buy');toast('BOUGHT '+it.n,'#58d078')}else sfx('ok');g[key]=it.id;save();homeTrophies()}})};
 GMASKS.forEach(row('gmask'));R.push({sep:1,t:'PADS'});GPADS.forEach(row('gpads'));R.push({sep:1,t:'GLOVE'});GGLOVES.forEach(row('gglove'));return R}
COLL.push(['KEEPER KIT',()=>GMASKS.concat(GPADS,GGLOVES).filter(gearHas).length,()=>GMASKS.length+GPADS.length+GGLOVES.length]);

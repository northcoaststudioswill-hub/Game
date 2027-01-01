/* NUMBER TWO, what is true. No pictures, no sound, no clock of its own: the same presses give the same run.
   createRules(seed) -> S {step(I)}. I.sw: 'l' 'r' 'u' 'd' or ''. What happened is in S.ev [name,a,b, ...], emptied by whoever reads it.
   S.mode run | sit (bonked) | fly (beans) | drop (out of the lane that is not there) | scene (S.scene: start, one, two, end, S.st its seconds) */
import {LANE,T1,T2,T3,PULL,KINDS,COURSE} from './course.js';
export const STEP=1/120,F={v:[11.5,13,14.8],up:12.3,g:39.5,side:.14,slide:.55,fly:22,beans:1.2,see:46,late:.34,void:2};
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
export function createRules({seed=1,far=0}={}){let r=seed*7919+13;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
 const items=COURSE.map(([s,k,l,o={}],i)=>({i,s,k,kin:KINDS[k],l,lanes:null,x:0,up:0,t:0,st:'',o,phase:rnd(),near:false,a:o.a,g:o.g||0,qi:o.i||0,down:0,side:1}));
 const S={t:0,run:0,s:0,v:0,x:0,y:0,vy:0,lane:1,from:0,lt:9,part:0,mode:'scene',scene:'start',st:0,fly:0,slide:0,sitT:0,boost:0,ev:[],items,letters:[0,0,0],phews:0,row:0,bonks:0,beans:0,falls:0,voidT:0,safe:0,cut:0,acts:0,pull:0,did:{side:0,up:0,down:0},want:null,buf:'',bufT:0,act:-9,actX:0,actY:0,groups:{},gassed:0,dropT:0};
 const say=(n,a=0,b=0)=>S.ev.push(n,a,b);
 const scene=n=>{S.mode='scene';S.scene=n;S.st=0;S.slide=0;S.fly=0;S.buf='';say('scene',n)};
 const xOf=l=>(l-1)*LANE;
 function show(it){const p=clamp(S.lane,0,2),n=p===1?(rnd()<.5?0:2):1,o=3-p-n,L=[];for(const c of it.l)L.push(c==='p'?p:c==='n'?n:c==='o'?o:c==='s'?-1:+c);if(it.k==='q'){const G=S.groups[it.g]=S.groups[it.g]||{lanes:L,at:-1,by:-1};it.lanes=G.lanes}else it.lanes=L;it.x=it.lanes.length===1?xOf(it.lanes[0]):it.lanes.length===2?(xOf(it.lanes[0])+xOf(it.lanes[1]))/2:0;it.up=1;it.side=it.x<S.x?-1:1}
 const over=(it,x,w)=>it.lanes.some(l=>Math.abs(xOf(l)-x)<w);
 function gas(it,why){if(it.st)return;it.st='gas';it.t=0;S.gassed++;if(it.k==='q'){const G=S.groups[it.g];if(G.at<0){G.at=S.t;G.by=it.qi;say('row',it.g)}}say('gas',it.i,why)}
 function toot(it){S.phews++;S.row++;S.boost=1.5;S.boostT=1.6;gas(it,1);say('phew',S.row,it.i)}
 function bonk(it){it.st='hit';it.t=0;if(it.k==='q'){const G=S.groups[it.g];if(G.at<0){G.at=S.t;G.by=it.qi;say('row',it.g)}}S.bonks++;S.row=0;S.mode='sit';S.sitT=0;S.v=0;S.y=0;S.vy=0;S.slide=0;S.boost=0;S.buf='';S.lane=clamp(Math.round(S.x/LANE)+1,0,2);S.from=S.x;S.lt=0;say('bonk',it.i)}
 function act(k){if(S.mode==='scene'||S.mode==='drop')return false;
  if(k==='l'||k==='r'){const d=k==='l'?-1:1,to=S.lane+d;S.did.side++;if(to<0){say('edge',-1);return true}if(to>3)return true;if(to===3&&S.mode==='sit')return true;S.act=S.t;S.actX=S.x;S.actK='x';S.lane=to;S.from=S.x;S.lt=0;say('side',d,to);if(to===3){S.voidT=0;say('void')}return true}
  if(S.mode!=='run')return false;
  if(k==='u'){S.did.up++;if(S.y>0)return false;S.vy=F.up;S.y=.001;S.slide=0;S.act=S.t;S.actK='y';say('jump',++S.acts);return true}
  if(k==='d'){S.did.down++;if(S.y>0){S.vy=-24;S.want2=1;return true}S.slide=F.slide;S.act=S.t;S.actK='d';say('slide');return true}}
 S.step=I=>{if(S.mode==='done')return;const d=STEP;S.t+=d;S.st+=d;if(!(S.mode==='scene'&&S.scene==='start')&&!(S.mode==='scene'&&S.scene==='end'))S.run+=d;
  if(I.sw){if(!act(I.sw)&&S.mode!=='scene'){S.buf=I.sw;S.bufT=.2}I.sw=''}else if(S.buf){S.bufT-=d;const b=S.buf;if(S.bufT<0)S.buf='';else{S.buf='';if(!act(b)){S.buf=b}}}
  S.safe-=d;S.part=S.s<T1?0:S.s<T2+5?1:2;
  /* sideways: eased, .14 s, whatever else is going on */
  if(S.lt<F.side){S.lt+=d;const u=clamp(S.lt/F.side,0,1),e=1-(1-u)*(1-u);S.x=S.from+(xOf(S.lane)-S.from)*e}
  if(S.mode==='scene')stage(d);
  else{if(S.mode==='sit'){S.sitT+=d;S.s-=Math.max(0,.18-S.sitT)*10*d;if(S.sitT>.7){S.mode='run';S.safe=.5;say('up')}}
   else if(S.mode==='drop'){S.dropT+=d;S.s+=5*d;if(S.dropT>.85){S.mode='run';S.lane=2;S.from=S.x;S.lt=0;S.y=.01;S.vy=9;S.safe=.7;say('back')}}
   else{if(S.boostT>0){S.boostT-=d;if(S.boostT<=0)S.boost=0}
    let to=F.v[S.part]+S.boost;if(S.mode==='fly'){to=F.fly;S.fly-=d;S.y+=(1.05-S.y)*(1-Math.exp(-14*d));S.vy=0;if(S.fly<=0&&S.s<T3-55){S.mode='run';S.vy=2;S.safe=.45;say('flyend')}}
    S.v+=(to-S.v)*(1-Math.exp(-(S.mode==='fly'?9:4.5)*d));S.s+=S.v*d;
    if(S.mode==='run'){if(S.y>0){S.vy-=F.g*d;S.y+=S.vy*d;if(S.y<=0){S.y=0;S.vy=0;say('land');if(S.want2){S.want2=0;S.slide=F.slide;S.act=S.t;S.actK='d';say('slide')}}}if(S.slide>0)S.slide-=d}
    if(S.lane===3){S.voidT+=d;if(S.voidT>F.void){S.mode='drop';S.dropT=0;S.falls++;S.y=0;say('drop')}}}
   things(d);
   if(S.mode!=='sit'&&S.mode!=='drop'){if(!S.one&&S.s>=T1-4&&S.s<T1+5){S.one=1;scene('one')}else if(!S.two&&S.s>=T2-PULL&&S.s<T2){S.two=1;scene('two')}else if(S.s>=T3-1.2)scene('end')}}
  for(const it of items){if(!it.up&&it.s-S.s<F.see)show(it);if(it.st)it.t+=d;if(it.k==='q'&&!it.st){const G=S.groups[it.g];if(G&&G.at>=0&&S.t-G.at>Math.abs(it.qi-Math.min(G.by,14))*.05)gas(it,2)}}
  /* somebody who has not found it out yet: the thing is close and you have never done what it asks */
  S.want=null;if(S.mode==='run'&&S.y===0)for(const it of items){const a=it.s-S.s;if(!it.up||it.st||a<.8||a>S.v*.62)continue;if(it.kin==='tall'&&!S.did.side&&over(it,S.x,.8)){S.want='side';S.wantD=it.lanes.includes(S.lane-1)||S.lane===0?1:-1}else if(it.kin==='low'&&it.lanes.length===3&&!S.did.up)S.want='up';else if(it.kin==='high'&&!S.did.down)S.want='down'}};
 function things(d){for(const it of items){if(!it.up||it.done)continue;if(it.k==='pram'&&!it.st&&it.s-S.s<34&&it.s-S.s>-4)it.s-=4.5*d;const a=it.s-S.s;if(a>1.2||a<-3)continue;
   if(it.kin==='get'){if(!it.st&&Math.abs(a)<.7&&over(it,S.x,.75)&&(it.k==='bean'||Math.abs(S.y+.6-(it.o.y||.6))<1.25)){it.st='got';it.t=0;if(it.k==='bean'){S.beans++;S.mode='fly';S.fly=F.beans+(S.fast||0);S.slide=0;S.boost=0;for(const q of items)if(q.k==='bean'&&q.s===it.s&&!q.st)q.st='gone';say('beans',S.beans)}else{S.letters[it.o.n]=1;say('letter',it.o.n)}}continue}
   if(S.mode==='fly'){if(a<1&&!it.st)gas(it,0);continue}
   if(it.kin==='show'){if(a<0&&!it.st&&it.a!=='sign')gas(it,0);continue}
   if(it.st){continue}
   const inn=over(it,S.x,.82),clear=it.kin==='low'?S.y>.5:it.kin==='high'?(S.slide>.02||S.y>1.5):false;
   if(Math.abs(a)<.42){if(inn){it.near=true;if(!clear&&S.safe<=0&&S.mode==='run'){bonk(it);return}}}
   /* past it. Were you still in its way a moment ago? */
   if(a<-.42&&!it.done){it.done=true;const late=S.t-S.act<F.late+(S.actK==='y'?.06:0);if(S.mode==='run'&&S.lane<3&&late&&(S.actK==='x'?over(it,S.actX,.7):it.near&&clear))toot(it);else if(S.lane<3)say('past',it.i)}}}
 function stage(d){const t=S.st,was=t-d,at=q=>was<q&&t>=q;S.y=S.scene==='two'?S.y:Math.max(0,S.y-6*d);
  if(S.scene==='start'){if(at(.12))say('belly');if(t>1.35){S.mode='run';S.v=4;say('go')}}
  else if(S.scene==='one'){S.v=0;if(S.lane!==1||S.lt>9){S.lane=1;S.from=S.x;S.lt=0}S.s+=(T1-2.3-S.s)*(1-Math.exp(-12*d));if(at(.02))say('knock');if(at(.42))say('open',1);if(at(1.5))say('blast');if(at(1.72))say('fell',1);if(t>2.0){S.mode='run';S.v=9;S.safe=.6;S.s=Math.max(S.s,T1-2);S.y=.01;S.vy=11;say('over')}}
  else if(S.scene==='two'){if(S.lane!==1){S.lane=1;S.from=S.x;S.lt=0}
   if(at(.02))say('hand');if(t<.55){S.v*=Math.exp(-5*d);S.s+=S.v*d}else if(t<2.25){if(at(.56))say('yoink');S.v+=(30-S.v)*(1-Math.exp(-6*d));S.pull=1;S.s=Math.min(T2-2.1,S.s+S.v*d);if(S.s>=T2-2.11&&!S.hitD){S.hitD=1;say('knock');S.st=2.25;S.v=0;S.pull=0}}
   else{S.pull=0;if(at(2.5))say('open',2);if(at(3.35))say('rip');if(at(3.5))say('air');if(at(4.35)){say('fall')}if(t>4.35){S.vy-=26*d;S.y+=S.vy*d;if(S.new)S.s+=9*d;if(t>5.15&&S.y<-3&&!S.new){S.y=9;S.vy=-6;S.s=T2+8;S.new=1;say('newroad')}if(S.new&&S.y<=0){S.y=.01;S.vy=8;S.mode='run';S.v=10;S.safe=.7;say('boing')}}}}
  else if(S.scene==='end'){S.v=0;S.s=Math.min(T3+.8,S.s+16*d);if(at(.10))say('slam');if(at(1.0))say('relief');if(at(1.35))for(const k in S.groups){const G=S.groups[k];if(+k>T2+200&&G.at<0){G.at=S.t;G.by=99;say('row',+k)}}if(at(2.75))say('aah');if(at(3.25))say('flush');if(t>3.35)S.cut=Math.min(1,(t-3.35)/1.35);if(at(4.75))say('gone');if(at(5.15))say('paw');if(at(5.75))say('tube');if(at(6.1))say('ask');if(t>7.6){S.mode='done';say('done')}}}
 if(far)for(const it of items)if(it.s<far){it.up=1;it.lanes=[-9];it.done=true;it.st='gone'}
 if(far){S.s=far;S.mode='run';S.scene='';S.v=11}
 return S}

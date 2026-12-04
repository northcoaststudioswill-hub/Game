/* =====================================================================
   trials.js - Training: combo trials, frame data, and a dummy you can record.
   New for this game. A trial is a list of that fighter's own moves that
   must all land as one real combo (the hit counter never drops).
   Which strings are real combos for which fighter was found by a script
   playing them (test/trials.js) and is baked in below as TRB.
   ===================================================================== */
function trialCands(c){const L=[['x1','x2','x3'],['y1','y2'],['b1','b2'],['x1','x2','y1'],['x1','x2','b1'],['x1','x2','x3','SU'],['y1','y2','SU'],['b1','b2','SU'],['x1','y1'],['x1','b1']];
 for(const sl of SLOTS){const m=c.MV[sl];if(/\d/.test(sl[1]))continue;if(m.eff==='launch')L.push([sl,'x1'],[sl,'x1','x2'],[sl,'y1'],[sl,'SU']);else if(m.eff==='stag')L.push([sl,'x1','x2','x3'],[sl,'y1','y2'],[sl,'x1','x2','x3','SU']);else L.push([sl,'x1','x2'])}
 return L}
/*@TRB*/const TRB={"will":"1,4,10,0","erin":"1,3,10,0","marcus":"1,10,0","louie":"1,15,0","bottie":"1,4,15","bibi":"1,2,0","mama":"1,0,5","corbin":"1,10,0","derek":"1,13,0,5","gasguy":"1,3,13,0,5","nexx":"1,3,10,0,5","ranger":"1,2,0","thorn":"1,2,8","gvir":"1,13,0","elder":"1,3,0,5","oracle":"1,3,13,0","kael":"1,13,0","bobbys":"1,4,0","byron":"1,4,13","ruby":"1,4,15,0","algo":"1,13,0","zeke":"1,13,0,5","june":"1,0,13,15","brick":"1,3,0,5","gary":"1,2,0","beef":"1,12,0","cache":"1,10,0","glenn":"1,2,0","trish":"1,10,13","vern":"1,10,0","desmond":"2,3,13,7","volt":"1,2,8","hank":"1,2,13","merv":"1,10,0","todd":"1,2,0","pappy":"1,2,0","mort":"1,0,13,15","edric":"1,13,0,5","ratchet":"1,0,5","kyron":"1,2,13","saphhy":"1,2,9","feed":"1,0,5","vexa":"1,13,0,5","kaelg":"2,4,10,0"};
const TRNAME=['WARM UP','A SECOND ONE','NOW MEAN IT','THE LONG ONE','SHOW OFF'];
function trialsOf(c){if(c._tr)return c._tr;const C=trialCands(c),ix=(TRB[c.id]||'').split(',').filter(Boolean).map(Number);return c._tr=ix.map(i=>C[i]).filter(Boolean)}
function trialCount(){return CH.concat(BOSS).reduce((n,c)=>n+trialsOf(c).length,0)}
function trialSet(i){const c=FT.f[0].ch,L=trialsOf(c);if(i<0||!L.length){FT.trial=null;return}FT.trial={i:i%L.length,k:0,done:0};const d=FT.f[1].ctl;d.type='dummy';d.mode=0}
function trialHit(att,vic,src){const T=FT.trial;if(!T||att.ix!==0||T.done>0)return;const S=trialsOf(att.ch)[T.i],key=src.melee?att.mvk:src.super?'SU':'SP';
 if(key===S[T.k]&&vic.combo===T.k+1)T.k++;else if(key==='SU'&&T.k>0&&S[T.k-1]==='SU')return;else T.k=key===S[0]&&vic.combo===1?1:0;
 if(T.k>=S.length){T.done=1.8;sfx('sup');announce('TRIAL CLEAR',1.2);const R=SET.tr||(SET.tr={}),a=R[att.ch.id]||(R[att.ch.id]=[]);a[T.i]=1;saveSet()}}
function trialTick(dt){const T=FT.trial;if(!T)return;if(T.done>0){T.done-=dt;if(T.done<=0){const L=trialsOf(FT.f[0].ch);T.i=(T.i+1)%L.length;T.k=0;T.done=0}return}
 if(T.k>0&&FT.f[1].combo===0&&FT.f[1].st==='idle')T.k=0}
function trialStepText(c,key,d){if(key==='SU')return[bl(d,'rt'),c.su.n];const e=CMD.find(m=>m[1]===key),B={X:bl(d,'x'),Y:bl(d,'y'),B:bl(d,'b')};let k=e?e[0]:key;
 if(key[1]>='2')k=k.split(' ').pop();return[k.replace(/[XYB]/g,s=>B[s]).replace(/>/g,'TOWARD +').replace(/</g,'AWAY +').replace(/v/g,'DOWN +'),c.MV[key].nm]}
function trialHud(){const T=FT.trial;if(!T||G.pause)return;const f=FT.f[0],c=f.ch,L=trialsOf(c),S=L[T.i],d=f.ctl.dev,x=12,y0=74,cl=SET.tr&&SET.tr[c.id]&&SET.tr[c.id][T.i];if(!S)return;
 panel(x-4,y0-4,190,22+S.length*13,'#1d1530','#ffd94d');text('TRIAL '+(T.i+1)+' OF '+L.length+'  ·  '+TRNAME[Math.min(T.i,4)]+(cl?'  ·  CLEARED':''),x,y0,1,cl?'#7ff0d8':'#ffd94d');
 S.forEach((k,i)=>{const t=trialStepText(c,k,d),y=y0+13+i*13,ok=i<T.k||T.done>0;text(ok?'✓':String(i+1),x,y,1,ok?'#7ff0d8':'#a8a0c0');fitText(t[0],x+12,y,1,62,ok?'#7ff0d8':'#ffd94d');fitText(t[1],x+78,y,1,104,ok?'#7ff0d8':'#ffffff')});
 if(S.includes('SU')&&f.meter<100)text('WAIT FOR THE METER',x,y0+15+S.length*13,1,'#ff9a6b')}
/* frame data for one move, in sixtieths of a second */
function frameData(c,m){const k=(m.kick||m.sp)?1:c.W.spd;return{su:Math.round(m.su*k*.84*60),ac:Math.max(1,Math.round(m.ac*60)),rc:Math.round(m.rc*k*.78*60),d:Math.round(m.d*1.1*(m.kick?1:c.W.dmg)*c.pow)}}
/* the dummy: record six seconds of yourself playing it, then it plays that back for ever */
const TR_REC=6;
function devIn(d){const A=CAMF.a,ca=Math.cos(A),sa=Math.sin(A);return{wx:d.mx*ca+d.my*sa,wz:-d.mx*sa+d.my*ca,dn:d.my>.55&&d.my>Math.abs(d.mx)*1.1,g:d.cur.a,x:d.pr.x,y:d.pr.y,b:d.pr.b,gp:d.pr.a,th:d.pr.rb,s1:d.pr.lb,s2:d.pr.lt,su:d.pr.rt,hx:d.cur.x,hy:d.cur.y,hb:d.cur.b,cmb:null}}
function tapeStart(){FT.trial=null;FT.tape={t:TR_REC,buf:[]};const c=FT.f[1].ctl;c.type='dummy';c.mode=5}
function tapeTick(dt){const T=FT.tape;if(!T)return;T.t-=dt;if(T.t<=0){const c=FT.f[1].ctl;c.tape=T.buf;c.tp=0;c.mode=T.buf.length?4:0;FT.tape=null;sfx('ok')}}
function tapeHud(){const c=FT.f[1]&&FT.f[1].ctl;if(FT.tape){r('#c83030',VW/2-92,58,184,16);ctext('RECORDING THE DUMMY  '+FT.tape.t.toFixed(1),61,1,'#ffffff')}else if(c&&c.type==='dummy'&&c.mode===4)ctext('THE DUMMY IS PLAYING YOUR RECORDING',61,1,'#ff9a6b')}

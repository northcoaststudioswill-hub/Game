/* Everything that speaks: one queue, so two things can never talk at once. While something is up, mode is 'talk'. */
import {TYPES,MOVES,EVO,sp} from '../core/data.js';import {icon,face,who,logo,sproutSvg} from './ui-art.js';
export const BONDS={GLOW:['GLOW','Lights up dark places and shows hidden things.'],SMASH:['SMASH','Charges through trees and rocks.'],DIG:['DIG','Slips under the ground, where nobody sees you.'],SWIM:['SWIM','Swims fast, dives, and never tires.'],GLIDE:['GLIDE','Leaps high and flies a long way.'],DASH:['DASH','Runs like the wind and charges.'],CLIMB:['CLIMB','Walks straight up steep rock.']};
export function createTalk(G,U){const {h,root}=U,Q=[];let cur=null,back='play',cd=0;
 const lay=h('div.stage.off');root.append(lay);
 const next=()=>{if(cur||!Q.length)return;cur=Q.shift();if(G.mode!=='talk'){back=G.mode==='title'?'play':G.mode;G.setMode('talk')}lay.classList.remove('off');lay.replaceChildren();cur.el=null;cd=.12;let over=false;
  cur.end=v=>{if(over)return;over=true;const q=cur;cur=null;U.nav.pop(q);lay.replaceChildren();if(!Q.length){lay.classList.add('off');if(G.mode==='talk')G.setMode(back);U.eat()}q.res(v);if(Q.length)next()};
  try{cur.run(cur.end,cur)}catch(e){console.error('talk',e);cur.end(cur.dflt)}};
 const stage=(run,dflt)=>new Promise(res=>{Q.push({run,res,dflt});next()});
 const snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}};
 const C=id=>['WILL','ERIN','MARCUS','ELDER','PIP','RANGER','KISS','DEREK','MAMA','BIBI','GUARD','BOTTIE','LOUIE'].includes(id);
 const PITCH={MARCUS:.8,BIBI:.75,BOTTIE:.6,LOUIE:1.5,PIP:1.5,ERIN:1.25,MAMA:1.1,ELDER:.7,GUARD:.85};
 function box(id){const p=who(id),nar=!id,buddy=id&&sp(id);const el=h('div.dlg'+(nar?'.nar':'.pt'));if(!nar){el.style.setProperty('--c',buddy?TYPES[buddy.t[0]].d:p.c);el.style.setProperty('--bg',id==='BOTTIE'?'#24485a':id==='BIBI'||id==='GUARD'?'#b8c4e8':'#a8dcf4');el.append(h('div.who',{text:p.n}));}
  const bx=h('div.bx');if(!nar)bx.append(buddy?h('div.pic',{},[U.photos.pic(id,196)]):h('div.pic',{},[C(id)?U.photos.pic('@'+id,294):h('span',{html:face(id)})]));const tx=h('div.tx'),go=h('div.go',{},[h('span',{text:U.touch()?'TAP':'NEXT'}),h('i')]);bx.append(tx,go);el.append(bx);return{el,tx,go}}
 /* typewriter: the whole line is laid out at once so the box never jumps */
 function type(b,id,txt,then){const a=document.createTextNode(''),s=document.createElement('s');s.textContent=txt;b.tx.replaceChildren(a,s);b.go.classList.remove('y');let n=0,last=0,wait=0,done=false;const fin=()=>{if(done)return;done=true;a.data=txt;s.textContent='';b.go.classList.add('y');then&&then()};
  return{get done(){return done},fin,tick(dt){if(done)return;wait-=dt;if(wait>0)return;n=Math.min(txt.length,n+dt*52);const k=Math.floor(n);if(k!==last){for(let i=last;i<k;i++)if(/[.!?]/.test(txt[i])&&txt[i+1]===' '){wait=.16;break}if((k>>2)!==(last>>2)&&/\w/.test(txt[k-1]||''))snd('talk',{who:id,pitch:PITCH[id]||1,vol:.5});last=k;a.data=txt.slice(0,k);s.textContent=txt.slice(k)}if(k>=txt.length)fin()}}}
 const T={
  get busy(){return!!cur||Q.length>0},get kind(){return cur&&cur.kind},
  say(id,lines){id=id==='WILL'||id==='LOUIE'?id:id||'';if(typeof lines==='string')lines=[lines];lines=(lines||[]).filter(Boolean);if(!lines.length)return Promise.resolve();
   return stage((end,q)=>{q.kind='say';const b=box(id);let i=0,t=type(b,id,lines[0]);const adv=()=>{if(!t.done){t.fin();return}if(++i>=lines.length)return end();snd('tick',{vol:.4});t=type(b,id,lines[i])};
    lay.append(b.el);lay.onclick=()=>cd<=0&&adv();q.tick=dt=>{t.tick(dt);if(G.ui.auto)end()};U.nav.push({owner:q,el:lay,ok:adv,back:()=>{t.done?adv():t.fin()}})})},
  choice(question,opts){const m=/^([A-Z]+): (.*)$/s.exec(question||''),id=m&&(sp(m[1])||who(m[1]).skin)?m[1]:'';return stage((end,q)=>{q.kind='choice';const b=box(id),txt=id?m[2]:question||'';lay.append(b.el);b.el.classList.add('ch');
    const os=h('div.opts'+(opts.length>3?'.many':''));opts.forEach((o,i)=>os.append(h('button.tile',{f:1,go:()=>end(i)},[h('div.mid',{},[h('div.a',{text:typeof o==='string'?o:o.text})])])));os.style.visibility='hidden';b.el.append(os);const show=()=>{os.style.visibility='';b.go.classList.remove('y')};const t=type(b,id,txt,show);
    lay.onclick=()=>{if(!t.done)t.fin()};q.tick=dt=>{t.tick(dt);if(G.ui.auto)end(0)};U.nav.push({owner:q,el:lay,ok:()=>{if(!t.done){t.fin();return true}},back:()=>{if(!t.done)t.fin();else U.nav.focusEl(os.lastChild)}})},0)},
  card({title='',sub='',art=''}={}){return stage((end,q)=>{q.kind='card';let t=0;const a=h('div.art');if(title==='SPROUTWILD'){a.innerHTML=logo();a.style.width='min(420px,80vw)'}else if(art instanceof Element)a.append(art);else if(/^</.test(art))a.innerHTML=art;else if(sp(art))a.append(U.photos.pic(art,256));else if(C(art))a.append(U.photos.pic('@'+art,360));else a.innerHTML=icon(art||'lantern');
    lay.append(h('div.cardv',{},[h('div',{},[a,title==='SPROUTWILD'?null:h('h2',{text:title}),h('p',{text:sub}),h('div.tap',{text:U.touch()?'TAP TO GO ON':'PRESS TO GO ON'})])]));const ok=()=>t>.5&&end();lay.onclick=ok;q.tick=dt=>{t+=dt;if(G.ui.auto)end()};U.nav.push({owner:q,el:lay,ok,back:ok})})},
  reveal(b){if(!b||!sp(b.sp))return Promise.resolve();const old=shown.get(b);if(old)return old;const p=stage((end,q)=>{q.kind='reveal';joy(b.sp,'A NEW FRIEND!',b.lv,end,q)});shown.set(b,p);return p},
  grow(b){const to=EVO[b.sp];if(!to)return Promise.resolve();return stage((end,q)=>{q.kind='grow';const from=b.sp;U.photos.want(to);let t=0,st=0,pop=null;const el=rays(from,from+' IS GROWING!'),pc=el.querySelector('.pc'),c=U.photos.pic(from,512);el.classList.add('gr');pc.append(c);lay.append(el);snd('grow');
    q.tick=dt=>{t+=dt;if(st===0){const k=Math.min(1,t/2.4);c.style.transform=`scale(${1+Math.sin(t*t*7)*.12*k})`;c.classList.toggle('white',k>.35&&Math.sin(t*t*9)>-k);if(t>2.4||G.ui.auto){st=1;G.party.grow(b);lay.replaceChildren();snd('join');joy(b.sp,'IT GREW!',b.lv,end,q,pop=1)}}};U.nav.push({owner:q,el:lay,ok(){},back(){}})})},
  update(dt){cd-=dt;if(cur&&cur.tick)cur.tick(dt)}};
 const shown=new WeakMap();
 function rays(id,head){const T=TYPES[sp(id).t[0]],el=h('div.rev',{},[h('div.rays'),h('div.glow')]);el.style.setProperty('--c',T.c);el.style.setProperty('--l',T.l);el.style.setProperty('--d',T.d);for(let i=0;i<16;i++){const p=h('i.pt');p.style.cssText=`left:${(i*61)%100}%;animation-delay:${-(i*.37)%2.6}s;animation-duration:${2.2+(i%5)*.4}s;background:${['#ffd23f','#7ee787','#fff','#ff9ad0'][i%4]}`;el.append(p)}el.append(h('div.in',{},[h('div.hd2',{text:head}),h('div.pc')]));return el}
 function joy(id,head,lv,end,q){const s=sp(id),B=BONDS[s.bond]||['',''],el=rays(id,head);let t=0;el.querySelector('.pc').append(U.photos.pic(id,512));
  el.querySelector('.in').append(h('div.pl',{},[h('div',{},[h('div.nl',{},[h('h2',{text:id}),h('span.lv',{text:'Lv '+lv}),...s.t.map(U.chip)]),h('p',{text:s.d}),h('div.bnd',{html:icon(s.bond)+`<span><b>BOND: ${B[0]}</b><br>${B[1]}</span>`}),h('div.tap',{text:U.touch()?'TAP TO GO ON':'PRESS TO GO ON'})])]));lay.append(el);if(head!=='IT GREW!')snd('reveal');
  const ok=()=>t>.6&&end();lay.onclick=ok;q.tick=dt=>{t+=dt;if(G.ui.auto)end()};U.nav.push({owner:q,el:lay,ok,back:ok})}
 return T}

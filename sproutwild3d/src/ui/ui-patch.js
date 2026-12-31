/* G.patch: Will pushes a build, and there is a sheet about it (LORE 'PATCH NOTES'). Short, one at a time, a tap or nine seconds, never over a fight or a talk.
   ship({v:'BOND v1.0',lines:['FIXED: ...',...],sub}) -> Promise when it has been put away · on: one is up or waiting · last {v,lines,day} · list the last twelve, oldest first (d.patches) · event patched{v} as it goes up */
const T9=9,CSS=`.pushed{position:absolute;inset:0;z-index:7;display:none;place-items:center;pointer-events:auto;background:radial-gradient(circle at 50% 46%,rgba(8,12,24,.62),rgba(8,12,24,.28) 60%,rgba(8,12,24,.1))}.pushed.on{display:grid}
.pushed .c{width:min(430px,calc(100% - var(--sl) - var(--sr) - 12px));max-height:calc(100% - var(--st) - var(--sb) - 8px);overflow:hidden;background:#101828;border:3px solid var(--ink);border-radius:18px;box-shadow:inset 0 0 0 2px #2c4a5e,0 7px 0 rgba(20,16,30,.5);padding:0 0 13px;animation:ptu .34s cubic-bezier(.2,1.5,.5,1)}
.pushed .t{display:flex;gap:7px;padding:10px 14px 9px;background:#1b2a40;border-bottom:2px solid #2c4a5e}.pushed .t i{width:11px;height:11px;border-radius:50%;background:#ff7a5a}.pushed .t i:nth-child(2){background:#ffd23f}.pushed .t i:nth-child(3){background:#7ee787}
.pushed h3{font:900 clamp(27px,8vw,36px)/1.05 ui-monospace,Menlo,Consolas,monospace;letter-spacing:-.02em;color:#fff3b0;margin:15px 18px 1px}.pushed .s{font-size:15px;font-style:italic;font-weight:700;color:#8fb4c8;margin:0 18px 8px}
.pushed p{margin:0 18px;padding:7px 0;font-size:16.500px;line-height:1.34;font-weight:750;color:#eaf4f8;text-align:left;opacity:0;animation:ptl .22s both}.pushed p b{font:900 14px/1 ui-monospace,Menlo,Consolas,monospace;margin-right:7px;color:var(--k,#7ee787)}
.pushed .o{text-align:center;font-size:13px;font-weight:900;letter-spacing:.1em;color:#8fb4c8;margin-top:9px}
@keyframes ptu{from{transform:translateY(34px) scale(.9);opacity:0}}@keyframes ptl{from{opacity:0;transform:translateX(-9px)}to{opacity:1}}
@media (orientation:landscape) and (max-height:420px){.pushed .c{width:min(560px,calc(100% - var(--sl) - var(--sr) - 12px))}.pushed .t{padding:7px 14px 6px}.pushed h3{font-size:27px;margin-top:9px}.pushed .s{margin-bottom:3px}.pushed p{padding:4px 0;font-size:15.500px}.pushed .o{margin-top:4px}}`;
const COL=[[/^FIXED/,'#7ee787'],[/^(CHANGED|ADDED|NEW)/,'#ffd23f'],[/^(KNOWN|WONTFIX|REVERTED)/,'#ff9ac0']],PRESS=['act','jump','throw','dodge','bond','menu','map'];
export function createPatch(G){let el=null,cur=null,t=0,own=false,tok=0;const Q=[],P=G.player,snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 const list=()=>Array.isArray(G.save.d.patches)?G.save.d.patches:[];
 const free=()=>(G.mode==='play'||G.mode==='scene')&&!(G.battle&&(G.battle.active||G.battle.guardian))&&!(G.ui&&(G.ui.talking||G.ui.meeting))&&!(G.joins&&G.joins.busy)&&!P.dead&&!P.bonded&&!(G.guardians&&G.guardians.event);
 function show(){cur=Q.shift();const s=cur.s,d=G.save.d;t=0;d.patches=list().concat([{v:s.v,lines:s.lines.slice(),day:G.sky.day||1}]).slice(-12);G.emit('patched',{v:s.v});if(G.ui&&G.ui.auto)return close();
  if(!el){const st=document.createElement('style');st.textContent=CSS;el=h('div','pushed');el.addEventListener('click',()=>{if(t>.5)close()});document.getElementById('ui').append(st,el)}
  own=G.mode==='play';if(own){G.setMode('scene');P.frozen=true;P.vel.x=P.vel.z=0}const c=h('div','c'),bar=h('div','t');bar.append(h('i'),h('i'),h('i'));c.append(bar,h('h3','',s.v),h('div','s',s.sub||'Pushed to main.'));
  s.lines.forEach((l,i)=>{const p=h('p'),m=/^([A-Z][A-Z ]+):\s*(.*)$/s.exec(l);if(m){const b=h('b','',m[1]+':');b.style.setProperty('--k',(COL.find(q=>q[0].test(m[1]))||[0,'#7ee7ff'])[1]);p.append(b,m[2])}else p.textContent=l;p.style.animationDelay=.25+i*.16+'s';c.append(p)});
  c.append(h('div','o',G.input.device==='touch'?'TAP TO GO ON':'PRESS TO GO ON'));el.replaceChildren(c);el.classList.add('on');snd('patch',{vol:.9})}
 const hide=()=>{if(el){el.classList.remove('on');el.replaceChildren()}};
 function close(){const q=cur;cur=null;hide();if(own){own=false;P.frozen=false;if(G.mode==='scene')G.setMode('play')}for(const k of PRESS)G.input.eat(k);if(q)q.ok()}
 const reset=()=>{Q.length=0;cur=null;own=false;hide()};G.on('newgame',reset);G.on('loaded',reset);
 return{get on(){return!!cur||Q.length>0},get last(){const L=list();return L[L.length-1]||null},get list(){return list()},ship:s=>new Promise(ok=>Q.push({s,ok})),close:()=>{if(cur)close()},
  update(dt){if(!cur){if(Q.length&&free())show();return}t+=dt;if(t>T9){close();return}if(t>.5)for(const k of PRESS)if(G.input.pressed(k)){close();return}}}}

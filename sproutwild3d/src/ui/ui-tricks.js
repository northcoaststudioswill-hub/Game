/* Will's phone in a fight, on the glass: a small taped phone with the move's word on it. Empty battery, it fills; full, the screen lights up.
   On glass it IS the USE button (ui-hud.js hands it over: lay() and thumb()), on keys and pad a phone of its own beside the moves with E or X on it.
   Also the note when he has learned one, the word where to go, and MOVES, the page on the big phone (G.phoneUI.addApp, if there is one). */
import {icon} from './ui-art.js';
const CSS=`.trk i{position:relative;display:grid;place-items:center;width:100%;height:100%;border-radius:11px;background:#1b1a26;overflow:hidden;box-shadow:inset 0 0 0 2.5px #35324a}
.trk i>b{position:absolute;left:4px;right:4px;bottom:4px;top:4px;border-radius:7px;background:#0c0d15}.trk i>b:before{content:"";position:absolute;left:0;right:0;bottom:0;height:calc(var(--k,1)*100%);border-radius:7px;background:linear-gradient(#4d9a63,#2f6b46)}
.trk i>svg{position:relative;width:72%;height:auto;margin-top:-9px;opacity:.5;transition:opacity .2s}
.trk i>u{position:absolute;left:0;right:0;bottom:6px;text-decoration:none;text-align:center;font-size:11px;font-weight:900;line-height:1;letter-spacing:.02em;color:#fff;font-style:normal}
.trk i>u.lg{font-size:9px;letter-spacing:-.04em}
.trk i:after{content:"";position:absolute;left:-6px;right:-6px;top:5px;height:7px;background:#e4d8ae;opacity:.92;transform:rotate(-24deg) translate(-16px,-2px)}
.trk.rdy i{box-shadow:inset 0 0 0 2.5px var(--gold)}.trk.rdy i>b:before{background:linear-gradient(#f2fbff,#a9dcf5)}.trk.rdy i>svg{opacity:1}.trk.rdy i>u{color:var(--ink)}
.tb.trk{border-radius:14px!important;background:var(--ink)!important;border:2px solid var(--ink)!important;box-shadow:0 3px 0 rgba(20,16,30,.55)}.tb.trk .l{display:none}.tb.trk:before,.tb.trk:after{border-radius:16px!important}
.tb.trk.down{background:var(--gold)!important}.tb.trk svg{width:72%;height:auto}
.trd{position:absolute;width:56px;height:68px;border-radius:14px;background:var(--ink);padding:2px;box-shadow:0 3px 0 rgba(20,16,30,.55)}.trd .key{position:absolute;right:-7px;top:-9px;z-index:2}
.trd.good,.trd.new{animation:trg .5s infinite alternate ease-in-out}@keyframes trg{to{transform:translateY(-4px) scale(1.05);box-shadow:0 0 0 3px var(--gold),0 6px 0 rgba(20,16,30,.45)}}
.tb.trk.good,.tb.trk.new{animation:trb .5s infinite alternate ease-in-out}@keyframes trb{to{box-shadow:0 0 0 4px var(--gold),0 3px 0 rgba(20,16,30,.55)}}
.trp{display:grid;gap:10px;align-content:start}.trp .m1{display:grid;grid-template-columns:58px 1fr auto;gap:12px;align-items:center;min-height:76px;padding:8px 12px 8px 10px;border-radius:16px;background:rgba(255,255,255,.09);border:2.5px solid transparent;color:#fff;text-align:left;width:100%;font:inherit}
.trp .m1.sel{border-color:var(--gold);background:rgba(255,210,63,.16)}.trp .m1.on{outline:3px solid #fff;outline-offset:2px}.trp .m1 svg{width:54px;height:54px}.trp .m1 b{display:block;font-size:17px;font-weight:900;line-height:1.1}.trp .m1 span{font-size:15px;line-height:1.2;color:#d5dfe6;font-weight:650}.trp .m1 em{font-style:normal;font-weight:900;font-size:13px;background:var(--gold);color:var(--ink);border-radius:8px;padding:3px 7px}
.trp h3{margin:0;font-size:24px;font-weight:900}`;
const face=(art,l)=>'<i><b></b>'+art+'<u'+(l.length>6?' class="lg"':'')+'>'+l+'</u></i>';
export function createTricksUI(G,T){let dk=null,key='',box=null,hud=null,css=false,lastK=-1,tick=0;const need=()=>{if(!css){css=true;document.getElementById('ui').append(Object.assign(document.createElement('style'),{textContent:CSS}))}};
 const touch=()=>G.input.device==='touch',cap=()=>G.input.device==='pad'?'X':'E',bat=()=>!!((G.battle.active||G.battle.guardian)&&G.party.lead);
 /* the glow means: press it now, somebody would feel it. Until he has used it twice it asks louder */
 const state=(e,k,CL)=>{const q=Math.round(k*40)/40;if(e._k!==q){e._k=q;e.style.setProperty('--k',q)}CL(e,'rdy',k>=1);const fresh=T.used<2;CL(e,'good',T.good&&!fresh);CL(e,'new',k>=1&&T.fight&&fresh)};
 const CL=(e,c,on)=>{on=!!on;const k='_q'+c;if(e[k]!==on){e[k]=on;e.classList.toggle(c,on)}};
 const U={
  /* USE in a fight: where nothing else is, near the thumb that dodges, and never over Will */
  lay({tb,R,B,W,H,tall,col}){const b=tb.act,s=b.style;U.slot=true;s.width='52px';s.height='62px';if(tall&&W<350){s.right=R+100+'px';s.bottom=B+242+'px'}else if(tall){s.right=R+160+'px';s.bottom=B+120+'px'}else if(col){s.right=R+184+'px';s.bottom=B+64+'px'}else{s.right=R+132+'px';s.bottom=B+66+'px'}},
  /* every frame on glass, after ui-hud.js has drawn USE for what stands near */
  thumb(b,o){need();const f=bat(),m=T.cur,mine=!!m&&!G.player.bonded&&(f?!T.bomb:!o);if(f)U.vis(b,mine);CL(b,'trk',mine);if(!mine){if(b._tr!==''){b._tr='';b._i.innerHTML=icon('hand');b._l.textContent='USE';b.style.removeProperty('--k');b._k=null;CL(b,'rdy',0);CL(b,'good',0);CL(b,'new',0)}return}
   if(b._tr!==m){b._tr=m;b._i.innerHTML=face(T.art,T.label)}state(b,T.ready,CL);b.style.opacity=f?'1':T.ready>=1?'.8':'.5'},
  vis(b,on){const d=on?'':'none';if(b.style.display!==d)b.style.display=d},
  /* keys and pad */
  update(dt){if((tick-=dt)>0)return;tick=.1;const on=!touch()&&bat()&&!!T.cur&&!G.player.bonded&&!T.bomb&&G.mode==='play';if(!on){if(dk)dk.style.display='none';key='';return}
   need();hud=hud||document.querySelector('.hud');if(!hud)return;if(!dk){dk=document.createElement('div');dk.className='trd trk';dk.innerHTML='<span></span><span class="key"></span>';hud.append(dk);dk._f=dk.firstChild;dk._c=dk.lastChild;dk._f.style.cssText='display:block;width:100%;height:100%'}
   const mv=document.querySelector('.hud .moves'),r=mv&&!mv.classList.contains('off')?mv.getBoundingClientRect():null,k=T.cur+cap()+innerWidth+'x'+innerHeight+(r?Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.height):'');
   if(k!==key){key=k;dk.style.display='';dk._f.innerHTML=face(T.art,T.label);dk._c.textContent=cap();dk._c.classList.toggle('rnd',cap()==='X');if(r){const left=r.left-72;if(left>150||innerWidth>innerHeight&&left>90){dk.style.left=left+'px';dk.style.top=r.bottom-68+'px'}else{dk.style.left=Math.max(12,r.left)+'px';dk.style.top=r.top-82+'px'}}}
   state(dk,T.ready,CL)},
  /* he has learned one. A patch note, if somebody ships those; else a paper card */
  note(m){const lines=m.notes.map(l=>l.replace('{key}',touch()?'Tap '+m.label:'Press '+cap()));if(G.patch&&G.patch.ship){try{G.patch.ship({v:m.name+' v1.0',lines});return}catch(e){console.error('patch',e)}}
   if(G.ui.slip)G.ui.slip({kind:'news',gold:1,keep:1,eye:'ON WILL\'S PHONE',icon:'star',title:m.name+' v1.0',text:lines[1],sub:lines[2],t:4.8})},
  tell(){if(G.ui.slip)G.ui.slip({kind:'news',keep:1,icon:'star',title:'OPEN UP THE PHONE',text:G.desk&&G.desk.on?'At your computer, in the cottage.':G.relay&&!G.relay.done||G.desk?'Once you have a computer again.':'At the box in your cottage.',sub:'It could do more than ring.',t:4.8})}};
 /* ---- MOVES on the big phone ---- */
 function page(){need();const e=document.createElement('div');e.className='ph-pg trp';e.append(Object.assign(document.createElement('h3'),{textContent:'Moves'}));
  /* _f, _key and _go are what ui.js looks for: so keys and pad find the rows too */
  const draw=()=>{while(e.children.length>1)e.lastChild.remove();for(const m of T.list){if(!T.own[m.id])continue;const b=document.createElement('button'),go=()=>{if(T.pick(m.id))draw()};b.type='button';b.tabIndex=-1;b.className='m1'+(T.cur===m.id?' sel':'');b._f=1;b._key='mv-'+m.id;b._go=go;b.innerHTML=m.art+`<div><b>${m.name}</b><span>${m.text}</span></div><em${T.cur===m.id?'':' style="visibility:hidden"'}>ON</em>`;b.addEventListener('click',v=>{v.stopPropagation();try{G.audio.play('select')}catch(x){}go()});e.append(b)}};draw();return e}
 U.page=page;G.on('ready',()=>{const p=G.phoneUI;if(p&&p.addApp)try{p.addApp({id:'moves',name:'Moves',c:'#7a6ae0',art:'<svg viewBox="0 0 48 48" stroke="#14101e" stroke-width="2.600" stroke-linejoin="round"><path fill="#fff" d="M24 4 29 17l14-5-6 13 8 10-13-1-5 11-7-11-13 4 5-12L4 15l14 1Z"/><circle cx="24" cy="24" r="5" fill="#ffd23f"/></svg>',page,when:()=>!!T.cur})}catch(e){console.error('moves app',e)}});
 return U}

/* ---- Controllers, and a second player on the same screen (ours, twentieth pass) ----
   Will: "this game needs to work on Xbox controller on desktop and work well and have good controls, like MVP 2005" and "we need local 2-player, and it can just be like the same camera."
   Laid out the way MVP Baseball 2005 lays a pad out: every pitch has its own button and the same press starts the windup, the stick puts it where you want it,
   the four face buttons are the four bases when the ball is in play. With two players the pitcher's target and pitch are not drawn, because the hitter is looking at the same screen. */
const PB={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,BACK:8,START:9,UP:12,DOWN:13,LEFT:14,RIGHT:15};
/* A, X and B are the pitcher's three, in the order the buttons show them; Y or RT is the signature */
const PADPITCH=[[PB.A,0],[PB.X,1],[PB.B,2],[PB.Y,3],[PB.RT,3]];
const PADHINT={pp:'STICK AIMS. A, X AND B ARE THEIR THREE PITCHES · Y IS THE SIGNATURE. ANY OF THEM AGAIN IN THE GREEN.',
 bp:'A SOFT · X DRAG · B POWER AS THE BALL REACHES THE PLATE. LB AND RB AIM IT. Y IS THE SUPER.',fd:'B FIRST · Y SECOND · X THIRD · A HOME. RT TAGS.',fds:'B FIRST · Y SECOND · X THIRD · A HOME: RUN IT THERE. RT CHASES THE RUNNER.',rp:'A SENDS EVERYBODY ONE MORE.'};
Object.assign(UI,{
 pprev:{},padN:0,pf:null,pfKey:'',navT:0,
 pads(){let a=[];/* some browsers refuse this inside a frame and throw: no controllers then, not a dead game */try{a=typeof navigator!=='undefined'&&navigator.getGamepads?navigator.getGamepads()||[]:[]}catch(e){a=[]}const o=[];for(const g of a)if(g&&g.connected&&g.buttons&&g.buttons.length>=10)o.push(g);return o},
 two(){const G=this.G;return!!(G&&this.inGame&&G.t[0].human&&G.t[1].human)},
 /* who holds which side. One player: the keyboard and the first pad are the same hands. Two players: a pad each if there are two, keyboard and pad if there is one, and a shared keyboard if there is none. */
 own(ti){const G=this.G;if(!G||!G.t[ti].human)return null;if(!this.two())return{kb:true,pad:0};const p1=ti===this.youIx,n=this.padN;return n>=2?{kb:p1,pad:p1?0:1}:n===1?{kb:p1,pad:p1?-1:0}:{kb:true,pad:-1}},
 kbT(team){const G=this.G,o=G?this.own(G.t.indexOf(team)):null;return!!(o&&o.kb)},
 rumble(ti,strong,ms){const o=this.own(ti);if(!o||o.pad<0)return;const g=this.pads()[o.pad],v=g&&g.vibrationActuator;if(v&&v.playEffect)try{v.playEffect('dual-rumble',{duration:ms||140,strongMagnitude:strong,weakMagnitude:strong*.7}).catch(()=>{})}catch(e){}},
 /* moving round a menu with the stick or the d-pad: the nearest thing that way */
 navEls(){/* (forty-fourth pass) not only buttons: the franchise's trade rows are rows you tap, and a pad could not get to them */return $$('#menu button,#menu [data-act]').filter(e=>{if(e.disabled)return false;const q=e.getBoundingClientRect();return q.width>4&&q.height>4&&getComputedStyle(e).visibility!=='hidden'})},
 navKey(e){return e?(e.dataset.act||'')+'|'+(e.dataset.set||'')+'|'+(e.dataset.ch||'')+'|'+(e.dataset.filter||'')+'|'+(e.dataset.cyc||'')+'|'+e.textContent.trim().slice(0,24):''},
 navFocus(e){if(this.pf&&this.pf!==e)this.pf.classList.remove('pf');this.pf=e;if(e){e.classList.add('pf');this.pfKey=this.navKey(e);if(e.scrollIntoView)e.scrollIntoView({block:'nearest',inline:'nearest'})}},
 navFix(){if(this.pf&&document.body.contains(this.pf)&&!this.pf.disabled)return;const L=this.navEls();if(!L.length){this.pf=null;return}
  this.navFocus(L.find(e=>this.navKey(e)===this.pfKey)||L.find(e=>e.classList.contains('big')&&!e.classList.contains('alt'))||L[0])},
 navMove(dx,dy){this.navFix();const c=this.pf;if(!c)return;const a=c.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bs=1e9;
  for(const e of this.navEls()){if(e===c)continue;const q=e.getBoundingClientRect(),x=q.left+q.width/2-ax,y=q.top+q.height/2-ay,al=x*dx+y*dy,pe=Math.abs(x*dy)+Math.abs(y*dx);if(al<6)continue;const s=al+pe*2.4;if(s<bs){bs=s;best=e}}
  if(best){this.navFocus(best);SND.play('click')}},
 navBack(){const L=this.navEls(),b=L.find(e=>/^(BACK|RESUME|NOT NOW|CLOSE)/.test(e.textContent.trim()))||L.find(e=>e.dataset.act==='resume'||e.dataset.act==='title');if(b)b.click()},
 padPoll(dt){
  const gps=this.pads(),G=this.G;if(gps.length!==this.padN){this.padN=gps.length;document.body.classList.toggle('pad',gps.length>0);this.mode=null}
  if(!gps.length)return;const menu=!$('#menu').classList.contains('hide'),dz=v=>Math.abs(v)<.22?0:v;this.navT-=dt;
  gps.forEach((gp,pi)=>{const pv=this.pprev[gp.index]||(this.pprev[gp.index]={}),dn=b=>!!(gp.buttons[b]&&(gp.buttons[b].pressed||gp.buttons[b].value>.5)),hit=b=>dn(b)&&!pv[b];
   const lx=dz(gp.axes[0]||0),ly=dz(gp.axes[1]||0),D={L:dn(PB.LEFT)||lx<-.6,R:dn(PB.RIGHT)||lx>.6,U:dn(PB.UP)||ly<-.6,D:dn(PB.DOWN)||ly>.6},edge=k=>D[k]&&!pv['d'+k];
   if(menu){ /* menus: move, A presses, B goes back, START resumes a paused game */
    const any=D.L||D.R||D.U||D.D,fresh=edge('L')||edge('R')||edge('U')||edge('D');
    if(any&&(fresh||this.navT<=0)){this.navT=fresh?.32:.11;this.navMove(D.R?1:D.L?-1:0,D.R||D.L?0:D.D?1:-1)}
    if(hit(PB.A)){this.navFix();if(this.pf){this.pf.click()}}else if(hit(PB.B))this.navBack();else if(hit(PB.START)&&this.paused){this.paused=false;$('#menu').classList.add('hide')}
    if(!this.pf||!document.body.contains(this.pf))this.navFix();
    /* (forty-fourth pass) the right stick scrolls: a long page, or the write-up box under the faces */{const ry=dz(gp.axes[3]||0);if(ry){const bx=$('#menu .dtl'),m=$('#menu'),t=bx&&bx.scrollHeight>bx.clientHeight+2?bx:m;t.scrollTop+=ry*dt*900}}}
   else if(G&&this.inGame&&!this.paused&&this.rp){if(hit(PB.A)||hit(PB.B)||hit(PB.START))this.rpEnd()}
   else if(G&&this.inGame&&!this.paused){const ph=G.phase,blind=this.two();
    if(hit(PB.START)){this.pause();this.navFix()}
    else if(ph==='dead'&&hit(PB.X)&&this.rfLast){this.rpGo()}
    else if(ph==='switch'){if(hit(PB.A))G.skipBreak()}
    else if(ph==='final'){if(hit(PB.A)&&G.pt>1)G.pt=9}
    else for(let ti=0;ti<2;ti++){const o=this.own(ti);if(!o||o.pad!==pi)continue;const T=G.t[ti];
     if(G.def===T){
      if(ph==='select'||ph==='intro'||ph==='windup'){const Z=G.zone,cy=(Z.y0+Z.y1)/2,hy=(Z.y1-Z.y0)/2;
       /* with a hitter watching the same screen there is no target to see, so the stick is the spot itself: let go and it is down the middle */
       if(blind)G.setAim(lx*(Z.x+.2),cy-ly*(hy+.2));else if(lx||ly)G.setAim(G.aim.x+lx*dt*.95,G.aim.y-ly*dt*.95);
       if(ph==='windup'){if(PADPITCH.some(q=>hit(q[0])))G.release()}
       else for(const q of PADPITCH)if(hit(q[0])){const pk=repOf(G.pitcher()).concat('sig')[q[1]];G.setPitch(pk);if(ph==='select'&&G.ptype===pk)G.startWindup();break}}
      else if(ph==='live'){const b=hit(PB.B)||edge('R')?1:hit(PB.Y)||edge('U')?2:hit(PB.X)||edge('L')?3:hit(PB.A)||edge('D')?4:0;if(b)this.fieldBtn(String(b));else if(hit(PB.RT)||hit(PB.RB)||hit(PB.LB)||hit(PB.LT))this.fieldBtn('tag')}}
     else if(G.off===T){
      if(ph==='live'){if(hit(PB.A)||hit(PB.RT))this.goBtn()}
      else{if(hit(PB.LB)||edge('L'))this.aimBy(-1);else if(hit(PB.RB)||edge('R'))this.aimBy(1);
       if(hit(PB.Y))G.useSuper();
       if(ph==='flight'){if(hit(PB.A))this.buntBtn('soft');else if(hit(PB.X))this.buntBtn('aim');else if(hit(PB.B))this.buntBtn('power')}}}}}
   for(let b=0;b<gp.buttons.length;b++)pv[b]=dn(b);for(const k in D)pv['d'+k]=D[k]})}
});
/* the pad says something back: a tick when you let go of a pitch, a thump on contact, more on a perfect one, both pads on a home run */
{const on0=UI.on;UI.on=function(e){on0.call(this,e);if(!this.padN||!this.G)return;const G=this.G,oi=G.t.indexOf(G.off),di=1-oi;
  if(e.e==='release')this.rumble(di,.25,60);else if(e.e==='bunt'&&!e.whiff)this.rumble(oi,e.perfect?.95:.5,e.perfect?220:120);else if(e.e==='k'){this.rumble(oi,.7,220);this.rumble(di,.3,120)}
  else if(e.e==='hr'){this.rumble(0,1,450);this.rumble(1,1,450)}else if(e.e==='out'&&e.how!=='k')this.rumble(oi,.35,100);else if(e.e==='flyout'||e.e==='catch')this.rumble(di,.3,80)}}
{const f0=UI.frame;UI.frame=function(now){const dt=Math.min(.05,(now-(this.last||now))/1000);try{this.padPoll(dt)}catch(e){console.error(e)}return f0.call(this,now)};
 if(typeof window!=='undefined'){window.addEventListener('gamepadconnected',()=>{UI.mode=null});window.addEventListener('gamepaddisconnected',()=>{UI.mode=null})}}

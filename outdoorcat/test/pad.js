/* The controller and the desktop HUD. An Xbox-style pad plays the way an action game on a pad does (A jumps, X claws,
   B hisses, Y snares, LT sneaks, the right stick looks ahead, the d-pad and VIEW open the map, MENU pauses), while
   every menu keeps A OK and B BACK. And on a desktop screen the HUD keeps to the edges: nothing it draws sits on the
   ground round the cat.  usage: node test/pad.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:1920,height:1080}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 /* a pretend Xbox pad, plugged in */
 await pg.addInitScript(()=>{const P={connected:true,id:'Xbox Wireless Controller',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  window.__pad=P;navigator.getGamepads=()=>[P,null,null,null]});
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc,null,{timeout:120000});
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=5;SV.introSeen=1;__oc.OCF.home();TODAY='quiet';state='home';__oc.OCF.go();__oc.OCF.clear();RUN.noTraffic=true;
  /* press a button for a frame, see what the game reads */
  window.__press=(n,frames)=>{const P=__pad,o=[];P.buttons[n].pressed=true;P.buttons[n].value=1;for(let i=0;i<(frames||1);i++){pollInput(1/60);o.push(readIn())}P.buttons[n].pressed=false;P.buttons[n].value=0;pollInput(1/60);o.push(readIn());return o}});
 /* out on the trip */
 const t=await ev(()=>{const r={};const pr=(n,k)=>__press(n).some(o=>o[k]);
  r.Aj=pr(0,'pdash');r.Xc=pr(2,'pa');r.RT=pr(7,'pa');r.B=pr(1,'pb');r.Y=pr(3,'psp');r.LB=pr(4,'pdash');r.RB=pr(5,'pdash');r.Aclaw=pr(0,'pa');r.Xjump=pr(2,'pdash');
  r.LT=__press(6,3)[1].sup;
  __press(10);pollInput(1/60);r.L3on=readIn().sup;__press(10);pollInput(1/60);r.L3off=!readIn().sup;
  r.dpadStill=__press(14,3).every(o=>!o.mx&&!o.my&&!o.left);
  r.lbl={a:bn('a'),dash:bn('dash'),b:bn('b'),sp:bn('sp'),sup:bn('sup')};
  /* the right stick looks ahead, and lets go */
  const x0=PEEK.x;__pad.axes[2]=1;for(let i=0;i<40;i++)pollInput(1/60);r.peek=PEEK.x-x0;__pad.axes[2]=0;for(let i=0;i<60;i++)pollInput(1/60);r.peekBack=Math.abs(PEEK.x)<3;
  const cd=SV.camd||0;__press(11);r.cam=(SV.camd||0)!==cd;
  /* d-pad down: the town map, and B shuts it back to the trip */
  __press(13);r.map=state;for(let i=0;i<3;i++){pollInput(1/60);gameUpdate(1/60)}__pad.buttons[1].pressed=true;pollInput(1/60);gameUpdate(1/60);__pad.buttons[1].pressed=false;pollInput(1/60);r.back=state;
  /* VIEW opens it too */
  __press(8);r.view=state;state='raid';for(let i=0;i<3;i++)pollInput(1/60);
  return r});
 ok(t.Aj&&!t.Aclaw,'A pounces (the jump button), and does not claw');
 ok(t.Xc&&t.RT&&!t.Xjump,'X claws and uses things, RT claws too');
 ok(t.B&&t.Y,'B hisses, Y sets a snare (hold it to sniff)');
 ok(t.LB&&t.RB,'either bumper pounces as well');
 ok(t.LT,'hold LT to sneak');
 ok(t.L3on&&t.L3off,'click the left stick to sneak without holding anything, again to stop');
 ok(t.dpadStill,'the d-pad does not walk the cat out on the trip (it is for shortcuts)');
 ok(t.lbl.a==='X'&&t.lbl.dash==='A'&&t.lbl.sp==='Y'&&t.lbl.sup==='LT','the prompts name the pad buttons as they are out here: '+JSON.stringify(t.lbl));
 ok(t.peek>40&&t.peekBack,'the right stick looks ahead ('+Math.round(t.peek)+' out) and the view comes back when you let go');
 ok(t.cam,'R3 changes how far back the camera sits');
 ok(t.map==='map'&&t.back==='raid'&&t.view==='map','d-pad down opens the town map, B goes straight back to the trip ('+t.map+' > '+t.back+'), VIEW opens it too');
 /* menus keep A OK, B BACK */
 const m=await ev(()=>{const r={};state='pause';pauseFrom='raid';for(let i=0;i<3;i++)pollInput(1/60);
  r.lbl=bn('a');__pad.buttons[0].pressed=true;pollInput(1/60);r.Aok=pressed('a');__pad.buttons[0].pressed=false;pollInput(1/60);
  __pad.buttons[2].pressed=true;pollInput(1/60);r.Xnot=!pressed('a');__pad.buttons[2].pressed=false;pollInput(1/60);
  __pad.buttons[13].pressed=true;pollInput(1/60);r.dpad=pressed('down');__pad.buttons[13].pressed=false;pollInput(1/60);
  /* hold X out on the trip, pause: nothing in the menu thinks it was just pressed */
  state='raid';__pad.buttons[2].pressed=true;for(let i=0;i<3;i++)pollInput(1/60);state='pause';pollInput(1/60);r.flip=!Object.values(DEV.gp0.pr).some(Boolean);__pad.buttons[2].pressed=false;pollInput(1/60);
  /* and the photo: A snaps while the collar cam is up */
  state='raid';SV.cam=1;C.camOn=true;for(let i=0;i<2;i++)pollInput(1/60);r.snapLbl=bn('a');const o=__press(0);r.snap=o.some(x=>x.pa)&&!o.some(x=>x.pdash);C.camOn=false;
  return r});
 ok(m.lbl==='A'&&m.Aok&&m.Xnot,'in a menu A is OK again (and X is not)');
 ok(m.dpad,'and the d-pad moves through the menu');
 ok(m.flip,'a button held when the game pauses does not count as pressed in the menu');
 ok(m.snap&&m.snapLbl==='A','with the collar cam up, A takes the photo instead of jumping');
 /* the desktop HUD keeps to the edges */
 const h=await ev(()=>{const M=CITY;state='raid';C.camOn=false;
  const e=M.edges?null:null;let best=null;for(const c of M.chains){if(c.k<2)continue;const q=plAt(c.P,plLen(c.P)/2);if(Math.hypot(q[0]-M.home.x,q[1]-M.home.y)>900){best=q;break}}
  const q=nbWalkable(M,best[0],best[1]+40);__oc.OCF.tp(q[0],q[1]);
  for(let i=0;i<30;i++){pollInput(1/60);gameUpdate(1/60)}
  RUN.npcs=[];RUN.txt=[];RUN.warn=null;for(const f of RUN.foes)f.dead=true;
  /* everything the HUD can show at once */
  C.hp=catStats().hp*.2;C.wet=6;C.stink=4;C.sneak=true;C.mouth=Object.keys(ITEMS)[0];RUN.heat=2.4;say('BADGE: A TEST OF THE BANNER',3);
  PROMPT={k:'cont',n:'SEARCH THE BIN',x:C.x,y:C.y};RUN.pack=RUN.pack.slice(0,2);
  const R=[],X=hx,T=X.getTransform.bind(X),k=1/hudS;let rec=false;
  const put=(x,y,w,h)=>{if(!rec)return;const m=T(),a=[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f],b=[m.a*(x+w)+m.c*(y+h)+m.e,m.b*(x+w)+m.d*(y+h)+m.f];R.push([Math.min(a[0],b[0])*k,Math.min(a[1],b[1])*k,Math.max(a[0],b[0])*k,Math.max(a[1],b[1])*k])};
  const fr=X.fillRect,ft=X.fillText;let full=0;X.fillRect=function(x,y,w,h){if(rec&&w*h>=VW*VH*.9){if(typeof X.fillStyle==='string')full++}else put(x,y,w,h);return fr.apply(this,arguments)};
  X.fillText=function(s,x,y){const w=X.measureText(s).width,al=X.textAlign,bl=X.textBaseline,hh=parseFloat(X.font)||9;const x0=al==='center'?x-w/2:al==='right'?x-w:x,y0=bl==='top'?y:bl==='bottom'?y-hh:y-hh/2;put(x0,y0,w,hh);return ft.apply(this,arguments)};
  uiFade=0;rec=true;drawHud();rec=false;X.fillRect=fr;X.fillText=ft;
  const p=project(C.x,6,C.y),zone=[p.x-VW*.2,p.y-VH*.24,p.x+VW*.2,p.y+VH*.16];
  const bad=R.filter(b=>b[2]>zone[0]&&b[0]<zone[2]&&b[3]>zone[1]&&b[1]<zone[3]);
  return{VW,VH,hudS,n:R.length,bad:bad.length,full,zone:zone.map(Math.round),badEx:bad.slice(0,4).map(b=>b.map(Math.round))}});
 ok(h.VH>400&&h.hudS<2.8,'on a 1080p screen the HUD is drawn smaller, giving the world the room ('+Math.round(h.VW)+'x'+Math.round(h.VH)+' units, '+h.hudS.toFixed(2)+' px each)');
 ok(h.n>40&&h.bad===0,'with everything showing (hurt, wet, stinky, sneaking, wanted, a banner, a prompt) nothing of the HUD sits on the ground round the cat ('+h.bad+' of '+h.n+' pieces'+(h.bad?' '+JSON.stringify(h.badEx):'')+')');
 ok(h.full===0,'and nothing washes over the whole screen (low health reddens the edges only)');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();

/* =====================================================================
   THE SEEP: the wheel. Hold a trigger, point the left stick, let go.
   (Tap the trigger instead and the wheel stays open: stick, then A.)
   RT in a fight is the move wheel; LT on the street is the quick wheel.
   ===================================================================== */
let WHEEL=null;
function wheelOpen(items,btn,seat,title){if(!items.length)return;WHEEL={items,btn,seat,title,sel:-1,t:0,latch:false};SFX.sel()}
function wheelUpdate(dt){const W=WHEEL,inp=seatIn(W.seat);W.t+=dt;const m=Math.hypot(inp.lx,inp.ly),n=W.items.length;
 if(m>.45){let a=Math.atan2(inp.lx,-inp.ly);if(a<0)a+=6.2832;const i=Math.round(a/6.2832*n)%n;if(i!==W.sel){W.sel=i;SFX.sel()}}
 else if(W.latch){if(inp.r||inp.dn){W.sel=(W.sel+1)%n;SFX.sel()}if(inp.l||inp.u){W.sel=(W.sel+n-1)%n;SFX.sel()}}
 const pick=()=>{const it=W.items[W.sel];WHEEL=null;if(!it){SFX.no();return}if(it.dis){toast(it.dis,1.4);SFX.no()}else{SFX.ok();it.go()}};
 if(inp.bp){WHEEL=null;SFX.no();return}
 if(W.latch){if(inp.ap)pick();else if(inp[W.btn+'p']){WHEEL=null;SFX.no()}return}
 if(!inp[W.btn]){if(W.sel<0&&W.t<.3){W.latch=true;W.sel=0}else pick()}}
function wheelDraw(){const W=WHEEL,n=W.items.length,cx=(HL+VW-HR)/2,cy=VH/2-6,R0=Math.min(84,VH*.3),k=Math.min(1,W.t*9);
 r('rgba(7,5,14,.5)',0,0,VW,VH);hx.fillStyle='rgba(20,14,34,.92)';hx.beginPath();hx.arc(cx,cy,(R0+26)*k,0,7);hx.fill();hx.strokeStyle='#ffd94d';hx.lineWidth=1.5;hx.stroke();
 W.items.forEach((it,i)=>{const a=i/n*6.2832,x=cx+Math.sin(a)*R0*k,y=cy-Math.cos(a)*R0*k,sel=i===W.sel;
  if(sel){hx.fillStyle='rgba(255,217,77,.22)';hx.beginPath();hx.moveTo(cx,cy);hx.arc(cx,cy,(R0+26)*k,a-1.5708-3.1416/n,a-1.5708+3.1416/n);hx.fill()}
  hx.fillStyle='#0c0814';hx.beginPath();hx.arc(x,y,sel?13:10,0,7);hx.fill();hx.fillStyle=it.dis?'#3a3350':it.col||'#555c66';hx.beginPath();hx.arc(x,y,sel?11.5:8.5,0,7);hx.fill();
  if(it.ic)sproutIcon(it.ic,x,y+1,sel?6:4.6,!!it.dis);
  const L=wrapPx(it.n,62,1).slice(0,2);L.forEach((l,j)=>ctext(l,y+(sel?15:12)+j*8,1,it.dis?'#806878':sel?'#fff':'#c8c0e0',undefined,x))});
 const it=W.items[W.sel];hx.fillStyle='#1d1530';hx.beginPath();hx.arc(cx,cy,34*k,0,7);hx.fill();
 if(it){const L=wrapPx(it.n,60,2).slice(0,2);L.forEach((l,j)=>ctext(l,cy-10+j*11-(L.length-1)*5,2,'#fff',undefined,cx));if(it.sub)ctext(it.sub,cy+12,1,it.dis?'#e23b5e':'#ffc8e8',undefined,cx)}
 else ctext(W.title||'',cy-5,2,'#ffd94d',undefined,cx);
 if(it&&it.d){const w=Math.min(300,VW-HL-HR-8),L=wrapPx(it.dis||it.d,w-12,1).slice(0,3);panel(cx-w/2,cy+R0+34,w,L.length*9+8,'#1d1530');L.forEach((l,j)=>ctext(l,cy+R0+38+j*9,1,it.dis?'#e23b5e':'#e8e4f5',null,cx))}
 hints(W.latch?[['a','CHOOSE'],['b','CLOSE']]:[[W.btn,'LET GO TO CHOOSE'],['b','CANCEL']],12)}

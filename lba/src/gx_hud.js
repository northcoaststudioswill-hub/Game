/* gx_hud.js: graphics swarm (fortieth pass). Ours.
   The 2D furniture: the LBA mark, the picture cards, where the HUD's boxes stand so none of them sits on another.
   Nothing here changes what a menu does or what the game does. The look lives in the "ONE SYSTEM" block at the end of the CSS in shell.html. */
const GXH={
 /* THE MARK (ours). Three toy-block letters under a string of bunting, a lantern on the end of the string.
    Drawn with text and one small SVG, sized in em so every screen's own font-size for .lba still decides how big it is. */
 logo(){const cols=['#35d8ae','#ffbe3b','#ff6a5c','#fff1d6'],N=9;let fl='';
  /* the string sags like a parabola; each pennant hangs square off it */
  for(let i=0;i<N;i++){const u=(i+.5)/N,x=8+u*284,y=6+26*(1-(2*u-1)*(2*u-1));fl+='<path d="M'+(x-13).toFixed(1)+' '+(y-1).toFixed(1)+'h26l-13 27z" fill="'+cols[i%4]+'" stroke="#061110" stroke-width="2.5" stroke-linejoin="round"/>'}
  return'<div class="lba" role="img" aria-label="LBA"><svg class="lbunt" viewBox="0 0 300 64" aria-hidden="true"><path d="M2 4Q150 60 298 4" fill="none" stroke="#061110" stroke-width="3" stroke-linecap="round"/>'+fl+'</svg>'+
   '<span class="l3" aria-hidden="true"><b data-l="L">L</b><b data-l="B">B</b><b data-l="A">A</b></span>'+
   '<svg class="llamp" viewBox="0 0 24 44" aria-hidden="true"><path d="M12 0v9" stroke="#061110" stroke-width="2.5"/><circle class="glow" cx="12" cy="25" r="11" fill="#ffbe3b" opacity=".35"/><path d="M7 9h10v4H7zM5 13h14l2 5v14l-2 5H5l-2-5V18zM7 37h10v5H7z" fill="#14382f" stroke="#061110" stroke-width="2.5" stroke-linejoin="round"/><path d="M7.5 17h9v16h-9z" fill="#ffbe3b"/><path d="M10 20h4v9h-4z" fill="#fff1d6"/></svg></div>'},
 /* PICTURE CARDS (ours). The 3D snapshot comes back on one flat colour; that flat colour is swapped for a backdrop:
    the console's people get a pixel-grid sky, the show's people get a studio sunburst, both in the character's own colour.
    Done once per face at boot from the pixels the snapshot already read back; nothing per frame. */
 dress(V,c,size,url){try{const buf=V.pbuf;if(!buf||buf.length<size*size*4)return url;const cv=GXH._cv||(GXH._cv=document.createElement('canvas'));cv.width=cv.height=size;const g=cv.getContext('2d');
   const col=new T3.Color(c.col),hex=k=>'#'+col.clone().multiplyScalar(k).getHexString(),lite='#'+col.clone().lerp(new T3.Color(0xffffff),.35).getHexString();
   const gr=g.createRadialGradient(size*.5,size*.42,size*.05,size*.5,size*.5,size*.78);gr.addColorStop(0,lite);gr.addColorStop(.55,hex(.62));gr.addColorStop(1,hex(.24));g.fillStyle=gr;g.fillRect(0,0,size,size);
   if(c.side==='MB'){g.save();g.translate(size*.5,size*.46);g.fillStyle='rgba(255,255,255,.1)';for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.beginPath();g.moveTo(0,0);g.lineTo(-size*.11,-size);g.lineTo(size*.11,-size);g.fill()}g.restore()}
   else{g.fillStyle='rgba(6,17,16,.16)';const s=Math.max(4,Math.round(size/16));for(let y=0;y<size;y+=s)g.fillRect(0,y,size,1);for(let x=0;x<size;x+=s)g.fillRect(x,0,1,size)}
   const bg=g.getImageData(0,0,size,size),d=bg.data,r0=buf[0],g0=buf[1],b0=buf[2];
   /* keep every pixel that is not the flat backdrop colour (the corner pixel says which colour that is) */
   for(let y=0;y<size;y++){const row=(size-1-y)*size*4;for(let x=0;x<size;x++){const s=row+x*4,o=(y*size+x)*4;if(Math.abs(buf[s]-r0)+Math.abs(buf[s+1]-g0)+Math.abs(buf[s+2]-b0)>6){d[o]=buf[s];d[o+1]=buf[s+1];d[o+2]=buf[s+2]}}}
   g.putImageData(bg,0,0);const sh=g.createLinearGradient(0,size*.7,0,size);sh.addColorStop(0,'rgba(6,17,16,0)');sh.addColorStop(1,'rgba(6,17,16,.38)');g.fillStyle=sh;g.fillRect(0,size*.7,size,size*.3);
   return cv.toDataURL('image/png')}catch(e){return url}},
 /* WHERE THE BOXES STAND. The right column (meters, pause, the zone tracker, the radar chip, a super card) and the left column
    (scorebug, who is up) are measured once per layout and handed to the CSS as lengths, so a walk-up card or a line of chat
    goes in the space between them instead of over them. Called from UI.layout (on resize and when the buttons change), never per frame. */
 layout(){const q=s=>document.querySelector(s),h=q('#hud'),b=q('#bug'),hy=q('#hype'),p=q('#pause'),k=q('#ktrk'),w=q('#who');if(!h||!b||!b.offsetHeight)return;const st=h.style;
  st.setProperty('--bugr',(b.offsetLeft+b.offsetWidth)+'px');st.setProperty('--hyw',(h.clientWidth-hy.offsetLeft)+'px');st.setProperty('--whot',(b.offsetTop+b.offsetHeight+8)+'px');
  const kt=p.offsetTop+p.offsetHeight+8;st.setProperty('--ktop',kt+'px');st.setProperty('--etop',(kt+(k.offsetHeight||70)+8)+'px')},
 /* the radar chip: what it was, and how fast it really went */
 saw(name,mph){return'<small>THAT WAS</small><b>'+name+'</b>'+(mph?'<i>'+mph+'<em>MPH</em></i>':'')}
};
/* every face goes through the card backdrop on its way out of the camera */
if(typeof View!=='undefined'&&View.prototype.portraitOf){const _po=View.prototype.portraitOf;View.prototype.portraitOf=function(c,size){const url=_po.call(this,c,size);return GXH.dress(this,c,size||160,url)}}
/* the loading screen wears the same mark as the title */
{const l=document.querySelector('#menu .lock .lba');if(l)l.outerHTML=GXH.logo()}

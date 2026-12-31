/* Letters made of geometry: every one is a few strokes of a fat pen. word('TWO HILLS',{r,style:'round'|'flat',depth,gap,colour(i,ch)}) ->
   [{ch,x,w,geo}] each around its own middle (so it can fall, wobble and be pressed alone), 1 unit high. Nothing loaded, no font file. */
import {THREE,part,merge} from '../core/kit.js';
const arc=(cx,cy,rx,ry,a,b,n=10)=>{const p=[];for(let i=0;i<=n;i++){const t=(a+(b-a)*i/n)*Math.PI/180;p.push([cx+Math.cos(t)*rx,cy+Math.sin(t)*ry])}return p};
/* w wide, 1 high; strokes are runs of points */
const O=w=>[arc(w/2,.5,w/2,.5,0,360,20)],G={
 A:[.74,[[0,0],[.37,1],[.74,0]],[[.14,.34],[.60,.34]]],B:[.62,[[0,1],[0,0]],[[0,1],...arc(.32,.76,.24,.24,90,-90),[0,.52]],[[.3,.52],...arc(.34,.26,.28,.26,90,-90),[0,0]]],
 C:[.70,arc(.42,.5,.42,.5,48,312,16)],D:[.70,[[0,0],[0,1],...arc(.22,.5,.48,.5,90,-90,14),[0,0]]],E:[.54,[[.54,1],[0,1],[0,0],[.54,0]],[[0,.52],[.44,.52]]],F:[.54,[[.54,1],[0,1],[0,0]],[[0,.50],[.42,.50]]],
 G:[.76,[...arc(.42,.5,.42,.5,48,360,18),[.46,.5]]],H:[.66,[[0,1],[0,0]],[[.66,1],[.66,0]],[[0,.5],[.66,.5]]],I:[.02,[[.01,1],[.01,0]]],J:[.5,[[.5,1],...arc(.25,.27,.25,.27,0,-180,9)]],K:[.62,[[0,1],[0,0]],[[.60,1],[.04,.44]],[[.22,.6],[.62,0]]],
 L:[.50,[[0,1],[0,0],[.50,0]]],M:[.84,[[0,0],[.06,1],[.42,.3],[.78,1],[.84,0]]],N:[.68,[[0,0],[0,1],[.68,0],[.68,1]]],O:[.80,...O(.80)],P:[.60,[[0,0],[0,1],...arc(.32,.73,.28,.27,90,-90),[0,.46]]],Q:[.80,...O(.80),[[.50,.26],[.82,-.06]]],
 R:[.62,[[0,0],[0,1],...arc(.32,.74,.28,.26,90,-90),[0,.48]],[[.30,.48],[.62,0]]],S:[.60,[...arc(.31,.74,.29,.26,42,250,10),...arc(.29,.25,.31,.25,70,-140,10)]],T:[.68,[[0,1],[.68,1]],[[.34,1],[.34,0]]],U:[.68,[[0,1],...arc(.34,.33,.34,.33,180,360,12),[.68,1]]],
 V:[.72,[[0,1],[.36,0],[.72,1]]],W:[1.02,[[0,1],[.25,0],[.51,.76],[.77,0],[1.02,1]]],X:[.66,[[0,1],[.66,0]],[[.66,1],[0,0]]],Y:[.68,[[0,1],[.34,.48],[.68,1]],[[.34,.48],[.34,0]]],Z:[.62,[[0,1],[.62,1],[0,0],[.62,0]]],
 0:[.62,...O(.62)],1:[.24,[[0,.78],[.24,1],[.24,0]]],2:[.58,[...arc(.29,.72,.29,.28,170,-20,10),[0,0],[.60,0]]],3:[.58,[...arc(.28,.75,.26,.25,150,-90,10),...arc(.28,.26,.30,.26,90,-150,10)]],4:[.62,[[.46,0],[.46,1],[0,.32],[.62,.32]]],5:[.58,[[.52,1],[.08,1],[.03,.56],...arc(.28,.31,.30,.31,120,-145,11)]],
 6:[.60,[[.46,1],...arc(.30,.29,.30,.29,150,510,16)]],7:[.56,[[0,1],[.56,1],[.18,0]]],8:[.60,arc(.30,.74,.25,.26,0,360,14),arc(.30,.26,.30,.26,0,360,14)],9:[.60,[...arc(.30,.71,.30,.29,-30,330,16),[.14,0]]],
 _:[.6,[[0,-.06],[.6,-.06]]],"'":[.06,[[.05,1.02],[.02,.82]]],'.':[.02,[[.01,0],[.011,0]]],':':[.02,[[.01,.12],[.011,.12]],[[.01,.62],[.011,.62]]],'?':[.54,[...arc(.27,.74,.27,.26,165,-60,9),[.27,.36],[.27,.30]],[[.27,0],[.271,0]]],'-':[.36,[[0,.5],[.36,.5]]],'!':[.04,[[.02,1],[.02,.34]],[[.02,0],[.021,0]]]};
/* small ones, as wide as each other, like in an editor: word(text,{mono:1.0}) */
const g={u:[.50,[[0,.66],...arc(.25,.24,.25,.24,180,360,9),[.50,.66]],[[.5,.3],[.5,0]]],n:[.50,[[0,0],[0,.66]],[[0,.40],...arc(.25,.42,.25,.24,170,0,9),[.5,0]]],t:[.44,[[.18,.94],[.18,.18],...arc(.34,.18,.16,.18,180,290,6)],[[0,.66],[.44,.66]]],i:[.40,[[.04,.66],[.22,.66],[.22,0]],[[.02,0],[.42,0]],[[.20,.93],[.201,.93]]],
 l:[.40,[[.04,1],[.22,1],[.22,0]],[[.02,0],[.42,0]]],e:[.52,[[.02,.33],[.52,.33],...arc(.27,.33,.26,.33,0,310,14)]],d:[.52,arc(.26,.33,.26,.33,0,360,16),[[.52,1],[.52,0]]]};
/* the outline of a stroke with its corners filled: for flat letters cut from a board */
const sweep=(pts,r,flat,d,col,out)=>{for(let i=0;i<pts.length;i++){const[x,y]=pts[i],n=pts[i+1];
  out.push(flat?part(new THREE.CylinderGeometry(r,r,d,14),col,{p:[x,y,0],r:[Math.PI/2,0,0]}):part(new THREE.SphereGeometry(r,14,9),col,{p:[x,y,0]}));if(!n)break;const dx=n[0]-x,dy=n[1]-y,l=Math.hypot(dx,dy);if(l<.004)continue;
  out.push(flat?part(new THREE.BoxGeometry(l,2*r,d),col,{p:[x+dx/2,y+dy/2,0],r:[0,0,Math.atan2(dy,dx)]}):part(new THREE.CylinderGeometry(r,r,l,14,1,true),col,{p:[x+dx/2,y+dy/2,0],r:[0,0,Math.atan2(dy,dx)-Math.PI/2]}))}};
export function word(text,{r=.13,style='round',depth=.22,gap=.16,space=.42,mono=0,colour=()=>'#ffffff',edge=null}={}){const L=[];let x=0;[...(mono?text:text.toUpperCase())].forEach((ch,i)=>{if(ch===' '){x+=space;return}const gl=mono&&g[ch]||G[ch.toUpperCase()]||G['?'],w=gl[0],ps=[],c=colour(i,ch);
  for(const s of gl.slice(1)){sweep(s,r,style==='flat',depth,c,ps);if(edge)sweep(s,r+edge.w,style==='flat',depth*.7,edge.c,ps.e=ps.e||[])}
  if(ps.e)for(const q of ps.e)ps.push(q.translate(0,0,-(edge.back??depth*.35)));
  L.push({ch,x:mono?x+mono/2:x+r+w/2,w:w+2*r,geo:merge(ps).translate(-w/2,-.5,0)});x+=mono||w+2*r+gap});const W=mono?x:x-gap;for(const l of L)l.x-=W/2;L.width=W;return L}
/* small print: a picture with one line of words on it, on a plane. For what has to be read at 15 px */
export function label(text,{size=64,color='#ffffff',bg=null,font='900 %px ui-rounded,"SF Pro Rounded","Avenir Next",system-ui,sans-serif',h=1,pad=.35,line=null}={}){const c=document.createElement('canvas'),g=c.getContext('2d'),t=new THREE.CanvasTexture(c),m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false}));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 m.set=s=>{if(s===m.text)return;m.text=s;const f=font.replace('%',size);g.font=f;const w=Math.ceil(g.measureText(s).width+size*pad*2);c.width=Math.max(8,w);c.height=Math.ceil(size*1.36);if(bg){g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(0,0,c.width,c.height,size*.3):g.rect(0,0,c.width,c.height);g.fill()}g.font=f;g.textBaseline='middle';g.textAlign='center';if(line){g.lineJoin='round';g.lineWidth=size*.22;g.strokeStyle=line;g.strokeText(s,c.width/2,c.height*.53)}g.fillStyle=color;g.fillText(s,c.width/2,c.height*.53);t.dispose();t.needsUpdate=true;m.scale.set(h*c.width/c.height,h,1)};
 m.kill=()=>{t.dispose();m.material.dispose();m.geometry.dispose();m.parent&&m.parent.remove(m)};m.set(text);return m}

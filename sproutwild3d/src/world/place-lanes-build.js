/* What the lanes are made of: boards, logs, the box the pins live in, the barrel, the shoes. Lane coordinates: x across (his lane +1.75, the other -1.75), y up from the boards, z along it.
   build(G,W,K,AT) -> {M, dyn a group that lies along the lane, wall(state,lane) , score(rows)}      AT {x,z,yaw,y} */
import {THREE,part,merge,box,cyl,ball,rng,MAT} from '../core/kit.js';import {rough,mix} from '../home/home-kit.js';import {letters} from '../home/life-things-models.js';import {PROFILE,PIN} from './place-lanes-pins.js';
export const LX=1.75,LINE=-7,HEAD=5.2,END=7.2,BACK=8.45,HALF=1.08,GUT=1.26,WALL=1.42,PIT=.34,GD=.13;
const RED='#c23d34',CREAM='#f6e8c6',INK='#3a2734',BLUE='#3d6d8c',WOOD=['#e0a955','#e8b562','#d89c48','#edc074','#dba350'],DARK=['#a8693a','#b57443','#9c5f34','#ad6d3d'],WALLC=['#8c4f38','#96573d','#824831','#9d5f43'],GUTC='#6e4630',PI=Math.PI;
/* a pin as thick as PROFILE says, two red rings, a scuffed foot */
export function pinGeo(seg=8,s=1){const P=[[.0,.001]];for(const q of PROFILE){if(q[0]===.60){P.push([.555,.076],[.557,.076],[.60,.066],[.628,.069],[.630,.069]);continue}P.push(q)}P.push([PIN.h+.004,.001]);const g=new THREE.LatheGeometry(P.map(([y,r])=>new THREE.Vector2(r*s,(y-PIN.com)*s)),seg);
 return part(g,(x,y)=>{y=y/s+PIN.com;return y>.556&&y<.629?'#d23a34':y<.03?'#b9a88c':y>.8?'#fffdf6':'#fbf4e4'})}
export function build(G,W,K,AT){const s=Math.sin(AT.yaw),c=Math.cos(AT.yaw),TO=new THREE.Matrix4().makeRotationY(AT.yaw).setPosition(AT.x,AT.y,AT.z),M=K.mark('lanes'),R=rng(134),v=(L)=>L[(R()*L.length)|0];
 const lay=(g,glow)=>{g.applyMatrix4(TO);const q=g.attributes.color.array,C=new THREE.Color();let i=0;M[glow?'glow':'rock'](g,()=>{C.fromArray(q,i*3);i++;return C})},put=(g,col,o)=>lay(part(g,col,o));
 /* flat strips: [x0,y0,x1,y1] seen from above, from z0 to z1 */
 let pos=[],nor=[],col=[];/* the light of the tube lies on the boards */const glare=z=>1+1.1*Math.max(0,1-Math.abs(z-5.6)/2.4),C=new THREE.Color(),quad=(a,b,d,e,n,k)=>{C.set(k);for(const p of[a,b,d,a,d,e]){pos.push(...p);nor.push(...n);col.push(C.r,C.g,C.b)}},strip=(x0,y0,x1,y1,z0,z1,k)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy);quad([x0,y0,z0],[x0,y0,z1],[x1,y1,z1],[x1,y1,z0],[-dy/l,dx/l,0],k)};
 /* his feet, then the line, then the boards: every plank its own yellow */
 for(const L of[LX,-LX]){const n=7,w=HALF*2/n;for(let i=0;i<n;i++){const cut=[LINE,...[0,1,2].map(j=>LINE+3.55*(j+1)+(((i*2)%3)-1)*.65-.5),5.4,END];for(let j=0;j<5;j++)strip(L-HALF+i*w,0,L-HALF+(i+1)*w,0,cut[j],cut[j+1],mix(v(WOOD),'#a86a30',R()*.12+(i===0||i===n-1?.12:0)))}
  for(const q of[-1,1]){const a=[[HALF,0],[HALF+.045,-GD*.8],[HALF+.17,-GD*1.25],[HALF+.295,-GD*.8],[1.40,.05]];for(let i=0;i<4;i++){const[p0,p1]=q>0?[a[i],a[i+1]]:[a[i+1],a[i]];strip(L+q*p0[0],p0[1],L+q*p1[0],p1[1],LINE,END,mix(GUTC,'#2c1a20',i===1||i===2?.32:.05))}}
  /* the arrows and the dots, let into the wood */
  for(let i=-3;i<=3;i++){const x=L+i*.29,z=-3.1-Math.abs(i)*.42;quad([x-.055,.012,z-.16],[x,.012,z+.16],[x+.055,.012,z-.16],[x,.012,z-.10],[0,1,0],'#8c3a28')}for(let i=-2;i<=2;i++)for(const z of[LINE+1.1,-9.6])quad([x4(L,i)-.035,.012,z],[x4(L,i),.012,z+.05],[x4(L,i)+.035,.012,z],[x4(L,i),.012,z-.05],[0,1,0],'#8c3a28');}
 function x4(L,i){return L+i*.36}
 /* between them, the trough that brings everything home */
 for(const q of[-1,1])strip(q>0?.21:-.35,.05,q>0?.35:-.21,.05,LINE-.9,END,DARK[1]);{const a=[[-.21,.05],[-.17,-.10],[0,-.15],[.17,-.10],[.21,.05]];for(let i=0;i<4;i++)strip(a[i][0],a[i][1],a[i+1][0],a[i+1][1],LINE-.9,END,mix(GUTC,'#2c1a20',i%3?.4:.15))}
 for(const q of[-1,1]){strip(q>0?3.15:-3.42,.05,q>0?3.42:-3.15,.05,LINE,END,DARK[2])}
 strip(-3.42,-.17,3.42,-.17,LINE-.95,END,'#3a2620');
 /* where you stand: darker boards, worn pale down the middle of each lane */
 {const n=19,w=6.84/n;for(let i=0;i<n;i++){const x=-3.42+i*w,m=x+w/2,k=Math.max(0,1-Math.abs(Math.abs(m)-LX)*1.4),z=-9.6+(((i*5)%7)-3)*.45;for(const[a,b]of[[-12,z],[z,Math.abs(m)<.3?LINE-.9:LINE]])strip(x,0,x+w,0,a,b,mix(v(DARK),'#dba35c',k*.5+R()*.08))}}
 quad([-3.42,.014,LINE-.06],[-3.42,.014,LINE+.05],[-.36,.014,LINE+.05],[-.36,.014,LINE-.06],[0,1,0],'#2b1c26');quad([.36,.014,LINE-.06],[.36,.014,LINE+.05],[3.42,.014,LINE+.05],[3.42,.014,LINE-.06],[0,1,0],'#2b1c26');
 /* behind the pins: a dark pit, straw in it */
 strip(-3.42,-PIT+.015,3.42,-PIT+.015,END,BACK+.1,'#4d3730');quad([-3.42,-PIT,END],[-3.42,0,END],[3.42,0,END],[3.42,-PIT,END],[0,0,1],'#3a2830');
 /* the sides of the floor, down into the grass */
 quad([3.42,0,-12],[-3.42,0,-12],[-3.42,-.9,-12],[3.42,-.9,-12],[0,0,-1],'#7a4a2c');quad([3.42,0,LINE],[3.42,0,-12],[3.42,-1,-12],[3.42,-1,LINE],[1,0,0],'#7a4a2c');quad([-3.42,0,-12],[-3.42,0,LINE],[-3.42,-1,LINE],[-3.42,-1,-12],[-1,0,0],'#7a4a2c');
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));lay(g)}
 /* a way up from the front and one from the side people come from */
 {const n=6,w=6.6/n;for(let i=0;i<n;i++)put(rough(w-.04,.09,1.95,.012,i+3),mix(v(DARK),'#c98f52',.2),{p:[-3.3+(i+.5)*w,-.325,-12.86],r:[-.35,0,0]})}
 {const n=5,w=3.4/n;for(let i=0;i<n;i++)put(rough(2.15,.09,w-.04,.012,i+13),mix(v(DARK),'#c98f52',.2),{p:[4.36,-.485,-11.4+(i+.5)*w],r:[0,0,-.485]})}
 /* two long logs, one on each side, and short ones round the floor */
 const log=(x,y,z0,z1,r,sd)=>{const g=cyl(r*.94,r*1.04,z1-z0,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),k=1+.07*Math.sin(a*3+sd)+.05*Math.sin(a*5+p.getY(i)*2+sd);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();put(g,(a,b,d,nx,ny)=>Math.abs(ny)>.8?(Math.hypot(a,d)<r*.55?'#e8c48a':'#cf9f66'):mix('#7d5236','#5d3b2a',(Math.sin(Math.atan2(a,d)*4+sd)+1)*.35),{p:[x,y,(z0+z1)/2],r:[PI/2,0,0]});for(let i=0;i<2;i++)put(cyl(.05,.07,.2,6),'#9a7048',{p:[x+(x>0?1:-1)*r*.8,y+.12,z0+(z1-z0)*(.25+.4*i+.1*R())],r:[0,0,(x>0?-1:1)*1.0]})};
 log(3.68,.05,LINE+.1,3.9,.27,1);log(-3.68,.05,LINE+.1,-1.2,.27,2);log(-3.66,.03,-1.05,3.9,.25,3);log(-3.66,.0,-11.9,LINE-.05,.24,4);log(3.64,.0,-7.95,LINE-.05,.22,5);
 /* a stub of moss here and there */
 for(const[x,y,z,r]of[[3.7,.3,-3.4,.2],[3.72,.28,-2.9,.15],[-3.7,.3,1.6,.2],[3.66,.3,2.6,.17],[-3.68,.26,-9.4,.16]])put(ball(r,1),(a,b)=>mix('#4c8a34','#86c34e',b*3+.4),{p:[x,y,z],s:[1,.45,1.5]});
 /* the box: walls, posts, a roof that slopes off behind, the painted front */
 const H0=1.86,H1=3.72;
 for(const q of[-1,1]){for(let i=0;i<5;i++)put(rough(.13,4.25-i*.13,.91,.012,i+30+q),v(WALLC),{p:[q*3.52,1.42-i*.075,4.72+i*.87+.02]});put(rough(.2,4.5,.22,.015,40+q),'#6e3a2a',{p:[q*3.52,1.5,4.24]});strip2(q)}
 function strip2(q){put(rough(.05,.34,4.1,.01,44+q),'#f0dcb0',{p:[q*3.61,1.05,6.4]})}
 put(rough(.17,2.7,.2,.012,43),'#6e3a2a',{p:[0,1.1,4.24]});
 /* inside, everything dark but the pins */
 for(const q of[-1,1])put(box(.05,2.7,4.1),'#6a4440',{p:[q*3.43,1.1,6.4]});put(box(.12,.55,3.6),'#8a5a48',{p:[.0,.2,6.7]});put(box(6.9,.06,4.2),'#2c1d2a',{p:[0,2.55,6.4]});
 /* the roof: four rows of long shingles, with a dip in it */
 for(let i=0;i<4;i++)for(let j=0;j<6;j++){const x=-3.25+j*1.3+(i%2?.12:-.1);put(rough(1.36,.1,1.36,.03,i*7+j),mix('#4f7f9a','#2f5470',R()*.7),{p:[x,3.84-i*.24-.05*Math.cos(x*.8),4.35+i*1.2],r:[.2,0,(R()-.5)*.03]})}
 /* the front: names over his lane, scratches over the other one */
 put(rough(7.0,H1-H0,.12,.012,50),new THREE.Color(CREAM).multiplyScalar(1.35),{p:[0,(H0+H1)/2,4.16]});for(const y of[H0,H1])put(rough(7.3,.15,.2,.014,y*9|0),RED,{p:[0,y,4.12]});for(const x of[-3.56,0,3.56])put(rough(.15,H1-H0+.1,.2,.012,x*3+60|0),RED,{p:[x,(H0+H1)/2,4.11]});
 /* 134, in fives, and nothing next to them */
 {const P=[];let n=0;const bar=(x,y,X,Y,w=.014)=>{const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy),a=dy/l*w,b=-dx/l*w;for(const[p,q]of[[x+a,y+b],[X+a,Y+b],[X-a,Y-b],[x+a,y+b],[X-a,Y-b],[x-a,y-b]])P.push(p,q,0)};
  for(let r=0;r<4;r++)for(let g=0;g<7&&n<134;g++){const x=.25+g*.445+R()*.03,y=3.42-r*.40+R()*.03;for(let i=0;i<4&&n<134;i++,n++)bar(x+i*.07+R()*.02,y,x+i*.07+R()*.02,y-.26+R()*.03);if(n<134&&(r<3||g<5)){bar(x-.05,y-.21,x+.29,y-.04+R()*.02);n++}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===2?1:0),3));put(g,'#6a4a44',{p:[0,0,4.085],r:[0,PI,0]});M.tally=n}
 /* one of them went up on the roof and nobody has brought it down */
 lay(pinGeo(10,2.35).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(1.05,4.62,4.9),new THREE.Quaternion().setFromEuler(new THREE.Euler(-.10,0,.19)),new THREE.Vector3(1,1,1))));
 /* the tube that has been about to go for years */
 lay(part(box(5.9,.07,.09),'#fff6dc',{p:[0,2.12,4.55]}),1);
 /* where the balls come back out: a little hood with a mouth, and a tray */
 put(rough(.78,.5,.62,.02,70),RED,{p:[0,.27,LINE-.42]});put(cyl(.39,.39,.62,10,1),mix(RED,'#ffffff',.12),{p:[0,.5,LINE-.42],r:[PI/2,0,0],s:[1,1,.6]});put(cyl(.24,.24,.03,12),'#24161f',{p:[0,.3,LINE-.74],r:[PI/2,0,0]});
 for(const q of[-1,1])put(rough(.09,.16,1.35,.012,72+q),'#6e3a2a',{p:[q*.36,.12,LINE-1.42]});put(rough(.8,.16,.1,.012,75),'#6e3a2a',{p:[0,.12,LINE-2.1]});
 for(const[x,z,k]of[[-.12,LINE-1.86,'#7c3f8c'],[.13,LINE-1.52,'#2f8f86']]){put(ball(.185,2),(a,b,d)=>mix(k,'#ffffff',Math.sin(a*19+b*11)*Math.sin(d*17)>.35?.28:0),{p:[x,.19,z]});for(const[a,b]of[[0,.03],[.05,-.03],[-.05,-.03]])put(cyl(.018,.018,.02,5),'#1c1220',{p:[x+a,.37,z+b]})}
 /* shoes. Everybody's */
 {const X=-3.02,Z=-11.45;for(let i=0;i<3;i++)put(rough(.42,.05,1.0,.01,80+i),'#8a5a34',{p:[X,.06+i*.36,Z]});for(const q of[-1,1])put(rough(.42,.82,.05,.01,84+q),'#7a4c2c',{p:[X,.42,Z+q*.5]});put(rough(.04,.8,1,.01,87),'#6b4128',{p:[X-.2,.42,Z]});
  const K2=[['#d2463c','#3d6d8c'],['#3d6d8c','#efe0bc'],['#efe0bc','#d2463c'],['#4d9a6a','#d2463c'],['#d2463c','#efe0bc']];let k=0;for(let r=0;r<3;r++)for(let i=0;i<2;i++){if(k>4)break;const[a,b]=K2[k++],big=k===5?1.5:1;for(const q of[-1,1]){const z=Z-.24+i*.48+q*.085*big,y=.085+r*.36;put(box(.27*big,.05,.12*big),'#efe6d0',{p:[X+.03,y+.03,z]});put(ball(.07*big,1),a,{p:[X+.1*big,y+.08*big,z],s:[1.1,.8,.8]});put(box(.13*big,.12*big,.105*big),b,{p:[X-.03*big,y+.11*big,z]})}}
  K.solid({x:AT.x+s*Z+c*X,z:AT.z+c*Z-s*X,w:.5,d:1.1,yaw:AT.yaw,y0:AT.y-1,y1:AT.y+.85})}
 /* the bar */
 {const X=-3.0,Z=-9.2;put(cyl(.27,.27,.34,10),'#a8693a',{p:[X,.17,Z]});put(cyl(.27,.31,.02,10),'#4a4650',{p:[X,.2,Z]});const g=new THREE.LatheGeometry([[.25,0],[.31,.2],[.33,.38],[.31,.58],[.25,.76],[.001,.77]].map(p=>new THREE.Vector2(...p)),11);put(g,(x,y,z)=>y>.755?'#c98f52':Math.abs(y-.17)<.05||Math.abs(y-.6)<.05?'#4a4650':v(DARK),{p:[X,0,Z]});
  for(const[a,b,q]of[[.09,.08,0],[-.12,-.06,1],[.02,-.17,0]]){put(cyl(.062,.058,.17,8),q?'#efe6d0':'#e8a83a',{p:[X+a,.855,Z+b]});if(!q)put(ball(.066,1),'#fffaf0',{p:[X+a,.95,Z+b],s:[1,.55,1]});put(new THREE.TorusGeometry(.045,.014,4,7),'#d8d2c4',{p:[X+a+.07,.855,Z+b]})}K.solid({x:AT.x+s*Z+c*X,z:AT.z+c*Z-s*X,r:.33,top:AT.y+.77})}
 M.done();for(const m of M.meshes)m.material=K.thin(m.material);
 const dyn=new THREE.Group();dyn.position.set(AT.x,AT.y,AT.z);dyn.rotation.y=AT.yaw;G.scene.add(dyn);dyn.updateMatrixWorld(true);
 /* the back wall, whole, with somebody's shape through it, or mended the next day */
 const HOLE=[[-.95,.55,1.0],[-.8,.12,1.42],[-.6,.05,1.62],[-.4,.02,2.25],[-.2,-.05,1.78],[0,-.05,1.72],[.2,-.05,1.78],[.4,.02,2.2],[.6,.05,1.6],[.8,.15,1.45],[.95,.6,1.05]];
 const wallGeo=(state,lane)=>{const L=[],r=rng(9),X=lane?-LX:LX,w=.29;for(let x=-3.4;x<3.4;x+=w){const m=x+w/2,c0=mix('#7a4e4a','#593640',r()),top=2.55,bot=-.6,q=state&&HOLE.reduce((a,b)=>Math.abs(b[0]-(m-X))<Math.abs(a[0]-(m-X))?b:a);
   if(q&&Math.abs(q[0]-(m-X))<.16){const j=r()*.16,k=r()*.16,a=q[1]-j,b=q[2]+k;for(const[y0,y1]of[[bot,a],[b,top]]){L.push(part(rough(w+.02,y1-y0,.09,.008,(x*50|0)+y0*9|0),c0,{p:[m,(y0+y1)/2,BACK+.08]}));const up=y0===bot;L.push(part(new THREE.ConeGeometry(.09,.2,4),'#d8a468',{p:[m+(r()-.5)*.1,up?y1+.06:y0-.06,BACK+.10],r:[up?0:PI,r(),0],s:[1.1,1,.45]}))}}
   else L.push(part(rough(w+((x*50|0)%4===1?-.03:.03),top-bot,.09,.008,x*50|0),c0,{p:[m,(top+bot)/2,BACK+.08]}))}
  if(state===2)for(const[y,a,k]of[[.45,.10,0],[.95,-.13,1],[1.45,.07,2],[1.95,-.05,0]]){L.push(part(rough(2.35,.34,.06,.02,y*20|0),['#e0b070','#c98f52','#d9a05e'][k],{p:[X+(k-1)*.08,y,BACK],r:[0,0,a]}));for(const e of[-1.05,1.05])L.push(part(cyl(.025,.025,.03,5),'#5a5560',{p:[X+(k-1)*.08+e*Math.cos(a),y+e*Math.sin(a),BACK-.04],r:[PI/2,0,0]}))}
  return merge(L)};
 const wallM=new THREE.Mesh(wallGeo(0,0),MAT);wallM.castShadow=wallM.receiveShadow=true;dyn.add(wallM);let ws='00';const wall=(st,lane)=>{const k=st+''+(st?lane:0);if(k===ws)return;ws=k;wallM.geometry.dispose();wallM.geometry=wallGeo(st,lane)};
 /* the names, in one hand */
 const text=rows=>{const L=[];for(const[str,x,y,h,seed,k,tilt=0]of rows)L.push(part(letters(str,h,{seed,w:k===1?.24:.19,wob:k===1?.04:.09,fit:3.1}),k===1?'#c23d34':INK,{p:[x,y,4.08],r:[0,PI,tilt]}));return merge(L)};
 const scoreM=new THREE.Mesh(text([['MARCUS 3OO',LX,3.4,.3,1]]),K.thin(MAT));scoreM.castShadow=false;scoreM.receiveShadow=true;dyn.add(scoreM);const score=rows=>{scoreM.geometry.dispose();scoreM.geometry=text(rows)};
 return{M,dyn,wall,score}}

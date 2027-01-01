/* untitled_1, the title: twelve past three. A cursor types the name, does not like it, deletes the 1, types it again. The three answers are three lines of the code it all stands on. */
import {THREE,part,merge,box,ball,cyl,rng,clamp,lerp,damp,MAT,GLOWMAT} from '../core/kit.js';import {titleBase,sec} from './shell-title.js';import {word,label} from './shell-letters.js';
const V3=THREE.Vector3,CODE=['#ff7f9d','#ffd257','#63e0c6','#8ea6ff','#ffa35a','#cfc6ff'],MONO='900 %px ui-monospace,Menlo,Consolas,monospace';
export function makeTitle(G,game,snd){const T=titleBase(G,{colors:game.colors}),{scene,cam,keep}=T,R=rng(312);scene.fog=new THREE.Fog('#241c52',18,70);
 const skyM=keep(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{b:{value:0},a:{value:1},y:{value:.55}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`varying vec2 v;uniform float b,a,y;void main(){vec3 c=mix(vec3(.25,.14,.42),vec3(.055,.045,.165),smoothstep(.2,.95,v.y));c+=vec3(.90,.42,.22)*exp(-length((v-vec2(.5,y))*vec2(a,1.)*vec2(.8,1.6))*4.2)*(.55+.14*b);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`})),sky=new THREE.Mesh(keep(new THREE.PlaneGeometry(2,2)),skyM);sky.frustumCulled=false;sky.renderOrder=-9;scene.add(sky);
 const hemi=new THREE.HemisphereLight('#cfc8ff','#51408a',1.8),key=new THREE.DirectionalLight('#ffe2b8',2.6),rim=new THREE.DirectionalLight('#58e0d0',1.5);key.position.set(-4,7,9);rim.position.set(5,3,-6);scene.add(hemi,key,rim);
 const glowM=keep(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})),nofog=keep(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false}));
 /* the sun he was going to paint later */
 const tb=(pts,r,c)=>part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[0],p[1],0))),30,r,8),c),SUN='#ffae4a',sun=new THREE.Mesh(keep(merge([tb([[.02,.62],[-.42,.86],[-.95,.62],[-1.08,0],[-.82,-.62],[-.35,-.82],[0,-.55]],.085,SUN),tb([[-.02,.62],[.42,.86],[.95,.62],[1.08,0],[.82,-.62],[.35,-.82],[0,-.55]],.085,SUN),tb([[0,.66],[.05,.2],[-.04,-.2],[0,-.55]],.075,SUN),tb([[-.30,1.12],[0,1.0],[.30,1.12]],.07,SUN)])),nofog);sun.renderOrder=-5;scene.add(sun);
 /* the cliff: one page of code, deep and wide, with a cream edge to stand on */
 const W=26,ps=[part(box(W,16,5),(x,y)=>new THREE.Color('#3d3478').lerp(new THREE.Color('#1d174a'),clamp(-y/9,0,1)),{p:[0,-8.3,-1.5]}),part(box(W+.3,.42,5.3),(x,y,z,nx,ny)=>ny>.5?'#dcb77e':'#d9964a',{p:[0,-.21,-1.5]})];
 for(const s of[-1,1])ps.push(part(cyl(.5,.54,.2,16),'#9a93c8',{p:[s*7.9,-1.3,1.05],r:[Math.PI/2,0,0]}),part(box(.76,.13,.08),'#1a1638',{p:[s*7.9,-1.3,1.17],r:[0,0,s*.6]}));
 const tube=(pts,r,c)=>part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),40,r,10),(x,y,z,nx,ny)=>new THREE.Color(c).lerp(new THREE.Color(ny>.3?'#a99cf0':'#2a2260'),ny>.3?.35:.45));
 ps.push(tube([[-13,15,-9],[-7,6,-8],[-3,1.0,-9],[2,-4,-9]],.85,'#5b3a86'),tube([[13,17,-12],[8,8,-11],[5,3,-10],[7,-5,-9]],1.1,'#4b3f94'),tube([[-4,20,-16],[-1,14,-15],[4,13,-15],[12,20,-16]],.7,'#36508f'));
 /* windows he never closed */
 const gl=[],win=(x,y,z,w,h,a)=>{const m=new THREE.Matrix4().makeRotationY(a),put=(b,g,c,px,py,pz)=>{const v=new V3(px,py,pz).applyMatrix4(m);b.push(part(g,c,{p:[x+v.x,y+v.y,z+v.z],r:[0,a,0]}))};put(ps,box(w,h,.4),'#2a2360',0,0,0);put(ps,box(w,.8,.5),'#6a5cc0',0,h/2,0);for(let k=0;k<3;k++)put(gl,ball(.18,1),['#ff7f6a','#ffd257','#6fe08a'][k],-w/2+.5+k*.55,h/2,.32);let ind=0;for(let r=0;r<(h-1.3)/.55;r++){if(R()<.14)continue;ind=clamp(ind+(R()<.45?1:-1),0,3);let px=-w/2+.6+ind*.6;for(let q=1+(R()*2|0);q>0;q--){const l=.7+R()*1.9;if(px+l>w/2-.4)break;put(gl,box(l,.23,.05),new THREE.Color(CODE[R()*6|0]).lerp(new THREE.Color('#2a2360'),.38),px+l/2,h/2-1.0-r*.55,.24);px+=l+.3}}};
 win(-8.5,8.5,-13,8,7,.22);win(8.8,4.6,-12,7,6,-.24);win(4.6,17,-18,9,7,-.1);win(-6.5,19.5,-20,9,6,.12);
 /* line numbers and lines all the way down */
 const lines=new THREE.Group();scene.add(lines);let ind=0;for(let r=0;r<20;r++)for(const s of[-1,0,1]){if(s===0&&r<8)continue;const x0=s*8.6-3.6,y=-1.15-r*.62,f=r/20;gl.push(part(box(.2,.16,.03),new THREE.Color('#6f64b4').lerp(new THREE.Color('#241c52'),f),{p:[x0,y,1.02]}));if(R()<.15)continue;ind=clamp(ind+(R()<.4?1:-1),0,3);let px=x0+.5+ind*.5;for(let n=1+(R()*3|0);n>0;n--){const l=.5+R()*1.6;if(px+l>x0+7.4)break;gl.push(part(box(l,.22,.03),new THREE.Color(CODE[R()*6|0]).lerp(new THREE.Color('#241c52'),.2+f*.75),{p:[px+l/2,y,1.02]}));px+=l+.2}}
 T.add(merge(ps));T.add(merge(gl),glowM);
 /* the name */
 const opt={r:.115,style:'flat',depth:.42,mono:1,colour:(i,c)=>c==='_'||c==='1'?'#ffd257':'#fff3d0'},A=T.line('untitled',opt,1),B=T.line('_1',opt,1);
 const cur=new THREE.Mesh(keep(part(box(.62,1.0,.5),(x,y,z,nx,ny)=>ny>.5?'#b8fff0':'#63e0c6').translate(0,.5,0)),keep(new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));scene.add(cur);
 /* the three lines you can press */
 const rows=[['play','play()','#63e0c6',.98],['who','whoGoesIn = ','#ffffff',.66],['best','bestRun = ','#ffffff',.66]].map(([id,s,c,h],i)=>{const bar=new THREE.Mesh(keep(new THREE.PlaneGeometry(1,1)),keep(new THREE.MeshBasicMaterial({color:i?'#4a3f8c':'#6a3f96',transparent:true,opacity:i?.55:.95,toneMapped:false})));const n=keep(label(String(i+1),{color:'#8f84d8',font:MONO,size:52,h:h*.7})),l=keep(label(s,{color:c,font:MONO,size:72,h,pad:.1}));scene.add(bar,n,l);return{id,bar,n,l,h,k:0}});
 const blob=new THREE.Mesh(keep(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2)),keep(new THREE.MeshBasicMaterial({color:'#2a1240',transparent:true,opacity:.4,depthWrite:false})));scene.add(blob);
 T.spot=new V3();const all=[...A,...B],pos=[];let typed=all.length,step=0,wait=2,go=-1,cx=0,cy=0,by=0,bv=0,air=0,sq=0,sv=0,bs=1.7,cs=1,one=0,tall=false,think=3;
 T.layout=a=>{tall=a<1;const z1=1.05;if(tall){cam.fov=34;const w=9.4,z=w/(2*Math.tan(17*Math.PI/180)*a);cam.position.set(0,2.2,z);cam.lookAt(0,1.0,0);bs=1.9;cs=1.25;/* two storeys: untitled above, _1 with the cursor below */const s=1.06;A.forEach((l,i)=>{l.s=s;l.p.set((i-3.5)*s,4.15,0)});B.forEach((l,i)=>{l.s=1.9;l.p.set(-3.0+i*1.75,0,0)});sun.position.set(.4,7.4,-24);sun.scale.setScalar(4.4);skyM.uniforms.y.value=.72;
   rowsAt(-1.75,[1.5,1.15,1.15],8.3,1.06,1.16)}
  else{cam.fov=24;const w=17.5,z=Math.max(w/(2*Math.tan(12*Math.PI/180)*a),9.6/(2*Math.tan(12*Math.PI/180)));cam.position.set(0,1.0,z);cam.lookAt(0,.15,0);bs=1.6;cs=1.2;const s=1.38;A.forEach((l,i)=>{l.s=s;l.p.set((i-5.4)*s,0,0)});B.forEach((l,i)=>{l.s=s;l.p.set((i+8-5.4)*s,0,0)});sun.position.set(-1.2,3.5,-24);sun.scale.setScalar(3.4);skyM.uniforms.y.value=.66;rowsAt(-1.2,[1.05,.86,.86],9,.86,1)}
  scene.fog.near=cam.position.z+3;scene.fog.far=cam.position.z+52;
  /* the storey the upper word stands on */
  shelf.visible=tall;T.spot.set(tall?1.6:4.4,0,0)};
 const shelf=new THREE.Mesh(keep(merge([part(box(9.0,.26,1.5),(x,y,z,nx,ny)=>ny>.5?'#dcb77e':'#d9964a',{p:[0,3.96,0]}),part(box(8.4,.5,1.2),'#3d3478',{p:[0,3.60,0]})])),MAT);scene.add(shelf);
 function rowsAt(y,hs,w,k,ts){T.items=[];rows.forEach((r,i)=>{const h=hs[i];y-=h/2;r.bar.position.set(0,y,1.12);r.bar.scale.set(w,h*.92,1);r.y=y;r.w=w;r.ts=ts;T.items.push({id:r.id,hit:{p:new V3(0,y,1.12),w,h}});y-=h/2+.08});place()}
 function place(){for(const r of rows){if(!r.w)continue;const k=r.ts,sc=(m,h,x)=>{const w=m.material.map.image.width/m.material.map.image.height;let hh=h;const mx=r.w-1.1;if(w*hh>mx)hh=mx/w;m.scale.set(w*hh,hh,1);m.position.set(x+w*hh/2,r.y,1.16)};sc(r.n,r.h*k*.62,-r.w/2+.12);sc(r.l,r.h*k,-r.w/2+.78)}}
 T.names=()=>{const b=T.best;rows[1].l.set('whoGoesIn = '+(T.B?T.B.species:'null'));rows[2].l.set('bestRun = '+(b&&b.time?sec(b.time):'null')+(b&&b.marks?' '+b.marks.map(m=>m?'*':'.').join(''):''));place()};
 T.enter=()=>{if(!T.hushed){typed=0;step=0;wait=.05}one=0;by=3.5;bv=-6;air=1};T.rest();
 T.hush=()=>{typed=0;step=0;wait=.04;T.hushed=1;cx=A[0].p.x;cy=A[0].p.y};T.poof=()=>{for(let i=0;i<14;i++){const a=i/14*6.28;G.creatures.motes.emit(cx+Math.cos(a)*.3,cy+1.6,.4,Math.cos(a)*2,Math.sin(a)*2,.6,.4,.2,.05,.02,2,'#63e0c6',1)}by=1.2;bv=3;air=1;snd.play('pop',{vol:.9})};
 T.press=i=>{rows[i].k=1;if(i===0){go=0;snd.play('ui_ok');snd.play('jump')}else snd.play('clack',{rate:1.2})};T.tune='ttl_untitled';T.music=()=>snd.music('ttl_untitled');T.going=()=>go>.55;T.reset=()=>{go=-1;typed=all.length;step=1;wait=4;T.rest()};
 const key1=()=>snd.play('clack',{vol:.5,rate:1.3+R()*.5});const V=new V3();
 T.update=dt=>{if(!T.asp)T.size();T.t+=dt;const t=T.t,b=1-(t*1.6)%1;skyM.uniforms.b.value=b*b;
  /* typing: all of it, a look at it, the 1 goes, a think, the 1 comes back. "Fine." */
  if((wait-=dt)<0){if(step===0){typed++;key1();const l=all[typed-1];l.sq=-.25;l.sv=6;if(typed>=all.length){step=1;wait=T.here?3.4:9}else wait=.045+R()*.05}else if(step===1){typed--;key1();step=2;wait=1.1}else if(step===2){typed++;key1();all[typed-1].sv=6;step=1;wait=6+R()*5}}
  all.forEach((l,i)=>{l.sv+=(-340*l.sq-15*l.sv)*dt;l.sq=clamp(l.sq+l.sv*dt,-.3,.3);const s=1+l.sq,k=l.s;l.m.visible=i<typed;l.m.scale.set(k,k*s,k);l.m.position.set(l.p.x,l.p.y+(.5+.115)*k*s,l.p.z)});
  sun.position.y+=Math.sin(t*.6)*.0016;sun.rotation.z=.03*Math.sin(t*.8);
  /* the cursor, and who stands on it */
  const n=Math.min(typed,all.length-1),l=all[n],w=l.s;const tx=typed<all.length?l.p.x:l.p.x+w*(tall?.92:.98),ty=l.p.y;cx=damp(cx,tx,30,dt);cy=damp(cy,ty,26,dt);if(Math.abs(cy-ty)>2.5&&!T.here){cx=tx;cy=ty}cur.position.set(cx,cy,0);const on=typed<all.length||(t*1.7)%1<.62;cur.scale.set(w*.9,cs*(on?1:.12)*(tall?1.0:.95),1);
  for(let i=0;i<3;i++){const r=rows[i],f=T.sel===i&&T.pad;r.k=Math.max(0,r.k-dt*5);r.bar.material.opacity=(i?.55:.92)+(f?.35:0)+r.k*.1;r.bar.material.color.set(r.k>.3?'#ff9a3c':f?'#8a5ad0':i?'#4a3f8c':'#7a45b0');r.bar.position.z=1.12+r.k*.05;if(!i)r.bar.scale.x=r.w*(1+.008*Math.sin(t*5))}
  const B2=T.B;if(B2&&T.here){const top=cy+cs*(tall?1:.95);if(go>=0){go+=dt;const k=go/.55;V.set(cx+k*k*11,top+Math.sin(Math.min(1,k)*Math.PI)*2.6-k*k*2.4,.2);B2.kick=.7;B2.stand(V,Math.PI/2-.3,bs*(1),.12);B2.update(dt,0,{air:1})}
   else{if(air){bv-=26*dt;by+=bv*dt;if(by<=0){by=0;air=0;sv=-5;snd.play('land',{vol:.7})}}else if(!on&&typed>=all.length&&by<=0&&(think-=dt)<0){/* the cursor blinks away under it. Every time a surprise */think=1.5}
    sv+=(-300*sq-13*sv)*dt;sq=clamp(sq+sv*dt,-.35,.3);const y=on?top:cy+cs*.12;T.fy=T.fy===undefined?y:T.fy<y?damp(T.fy,y,40,dt):Math.max(y,T.fy-dt*7);V.set(cx,T.fy+by,.2);B2.kick=0;B2.stand(V,.35+.2*Math.sin(t*.5),bs,sq);B2.update(dt,0,air||T.fy>y+.05?{air:1}:undefined);T.spot.copy(V)}
   blob.visible=go<0;blob.position.set(cx,cy+.012+cur.scale.y,.2);blob.scale.setScalar(Math.max(.1,B2.wide*bs*.8))}else blob.visible=false};
 T.size();T.names();return T}

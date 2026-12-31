/* Faces: which one goes with a line, and the small picture of it beside the words. Each picture is taken once, one a frame, and kept.
   createFaces(G) -> {mood(id,text), put(canvas,id,face), tick()} */
import {THREE} from '../core/kit.js';
const S=320,INK='#14101e',CUT={LOUIE:.62,PIP:.52,BIBI:.52,ELDER:.52,RUBY:.74,HATS:.5,BAKER:.5,SCOUT:.48,GUARD:.5,GVIR:.44};
/* a small default: a question lifts the brows, an exclamation is bright, and Bottie is cross */
export function mood(id,text=''){if(id==='BOTTIE')return'angry';const s=text.trim();return/\?["']?$/.test(s)?'surprised':/!/.test(s)?'happy':'neutral'}
/* other(canvas,id): somebody else's picture of them, if ours cannot be made */
export function createFaces(G,other){const shots={},any={},asks=[];let scene,cam,rt,buf,idle=0;const LUT=new Uint8Array(256);for(let i=0;i<256;i++){const c=i/255;LUT[i]=Math.round(255*(c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055))}
 function setup(){if(!scene){scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(24,1,.1,60);const s=new THREE.DirectionalLight('#fff4dc',2.6),b=new THREE.DirectionalLight('#8fc0ff',.9);s.position.set(3,5,6);b.position.set(-4,2,-3);scene.add(new THREE.HemisphereLight('#f4faff','#8a9a78',1.9),s,b)}if(!rt){rt=new THREE.WebGLRenderTarget(S,S,{samples:4});buf=new Uint8Array(S*S*4)}}
 function shoot(id,face){setup();let m=null;try{m=G.chars.make(id);m.setExpression&&m.setExpression(face);const r=m.root;r.parent&&r.parent.remove(r);scene.add(r);r.position.set(0,0,0);r.rotation.set(0,.38,0);m.setMove(0,{});m.lookAt&&m.lookAt(null);for(let i=0;i<8;i++)m.update(.05);r.updateMatrixWorld(true);
   /* measure the head and shoulders */
   const v=new THREE.Vector3(),pts=[];let hi=-9,lo=9;r.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry)return;const p=o.geometry.attributes.position,st=Math.max(1,Math.floor(p.count/420));for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i);if(o.isSkinnedMesh)o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);pts.push(v.x,v.y,v.z);if(v.y>hi)hi=v.y;if(v.y<lo)lo=v.y}});
   const cut=hi-(hi-lo)*(CUT[id]||.42),B=new THREE.Box3();for(let i=0;i<pts.length;i+=3)if(pts[i+1]>=cut)B.expandByPoint(v.set(pts[i],pts[i+1],pts[i+2]));const c=B.getCenter(new THREE.Vector3()),h=B.max.y-B.min.y;cam.position.set(c.x,c.y+h*.02,c.z+20);cam.lookAt(c);cam.updateMatrixWorld();cam.zoom=1;cam.updateProjectionMatrix();
   let x0=9,x1=-9,y0=9,y1=-9;for(let i=0;i<pts.length;i+=3){if(pts[i+1]<cut)continue;v.set(pts[i],pts[i+1],pts[i+2]).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}y0=y1-(y1-y0)*.97;const z=1.94/(y1-y0);cam.zoom=z;cam.setViewOffset(S,S,(x0+x1)/4*S*z,-(y0+y1)/4*S*z,S,S);cam.updateProjectionMatrix();
   const R=G.renderer,ot=R.getRenderTarget(),oc=R.getClearColor(new THREE.Color()),oa=R.getClearAlpha(),sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(scene,cam);R.readRenderTargetPixels(rt,0,0,S,S,buf);R.setRenderTarget(ot);R.setClearColor(oc,oa);R.shadowMap.autoUpdate=sh;cam.clearViewOffset();
   const a=canvas(),im=a.getContext('2d').createImageData(S,S),D=im.data;let n=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=((S-1-y)*S+x)*4,j=(y*S+x)*4,al=buf[i+3];if(!al)continue;n++;const f=255/al;D[j]=LUT[Math.min(255,buf[i]*f|0)];D[j+1]=LUT[Math.min(255,buf[i+1]*f|0)];D[j+2]=LUT[Math.min(255,buf[i+2]*f|0)];D[j+3]=al}if(n<200)throw 0;a.getContext('2d').putImageData(im,0,0);
   /* the ink line round it */
   const k=canvas(),kg=k.getContext('2d');kg.drawImage(a,0,0);kg.globalCompositeOperation='source-in';kg.fillStyle=INK;kg.fillRect(0,0,S,S);const out=canvas(),g=out.getContext('2d');for(let i=0;i<16;i++)g.drawImage(k,Math.cos(i/16*6.283)*5,Math.sin(i/16*6.283)*5);g.drawImage(a,0,0);return out}
  catch(e){return null}finally{if(m)try{scene.remove(m.root);m.dispose()}catch(e){}}}
 const canvas=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c};
 const paint=(c,im)=>{const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height)};
 return{mood,
  /* paint it now if it is ready, else as soon as it is; until then the canvas keeps what it shows */
  put(c,id,face){const k=id+':'+face;c._face=k;if(shots[k]){paint(c,shots[k]);return}if(shots[k]===null){other&&other(c,id);return}if(any[id])paint(c,any[id]);const a=asks.find(q=>q.k===k);if(a){if(c&&!a.c.includes(c))a.c.push(c)}else asks.push({k,id,face,c:[c]})},
  tick(dt){const q=asks.shift();if(!q){if(rt&&(idle+=dt)>25){rt.dispose();rt=buf=null}return}idle=0;if(shots[q.k]===undefined)shots[q.k]=shoot(q.id,q.face);const s=shots[q.k];if(s)any[q.id]=any[q.id]||s;for(const c of q.c)if(c._face===q.k)s?paint(c,s):other&&other(c,q.id)}}}

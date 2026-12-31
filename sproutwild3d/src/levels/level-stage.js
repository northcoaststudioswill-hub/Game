/* The camera of a level and how it gets on the glass: far away, a narrow lens, from the side and a little above. No shadow map, no post. */
import {THREE} from '../core/kit.js';
const FOV=22,PITCH=.150,T=Math.tan(FOV*Math.PI/360);
export function createStage(G){const R=G.renderer,cam=new THREE.PerspectiveCamera(FOV,1,.5,400),cc=new THREE.Color();
 return{cam,draw(D,torn){const W=innerWidth,H=innerHeight,a=W/H;D.aspect=a;cam.aspect=a;const K=D.cam,h=K.w/a||20,d=h/2/T,up=a<1?.04:.10,ly=K.y+.55+h*up;
   cam.position.set(K.x,ly+Math.sin(PITCH)*d,Math.cos(PITCH)*d);cam.rotation.set(-PITCH,0,0);cam.near=Math.max(1,d-24);cam.far=d+110;cam.updateProjectionMatrix();cam.updateMatrixWorld();const f=D.scene.fog;f.near=d+2;f.far=d+62;
   const tm=R.toneMapping,sh=R.shadowMap.enabled,ac=R.autoClear,al=R.getClearAlpha();R.getClearColor(cc);R.toneMapping=THREE.NoToneMapping;R.shadowMap.autoUpdate=false;R.autoClear=true;R.setRenderTarget(null);R.setClearColor(0x140f36,1);
   if(torn){/* a crash: the picture stands still in three torn strips */R.setScissorTest(true);const y=[0,.30,.58,1],o=[.045,-.07,.03];for(let i=0;i<3;i++){cam.setViewOffset(W,H,o[i]*W*torn,0,W,H);R.setScissor(0,Math.floor(H*y[i]),W,Math.ceil(H*(y[i+1]-y[i])));R.render(D.scene,cam)}cam.clearViewOffset();R.setScissorTest(false)}
   else R.render(D.scene,cam);
   R.toneMapping=tm;R.shadowMap.autoUpdate=true;R.autoClear=ac;R.setClearColor(cc,al)}}}

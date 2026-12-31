import {THREE,part,mesh,ball,cap} from '../core/kit.js';
export function createChars(G){return{make(id){const root=new THREE.Group();root.add(mesh([part(cap(.28,.6),'#30a898',{p:[0,.7,0]}),part(ball(.28),'#f8dcb0',{p:[0,1.45,0]})]));G.scene.add(root);return{id,root,height:1.75,hand:root,play(){},setMove(){},lookAt(){},update(){},dispose(){G.scene.remove(root)}}},update(){}}}

/* A pose of his own: it goes on while he walks, until play(null). f(P,c,t) as in actors/chars-poses.js. */
import {LOOP,WALKS} from '../actors/chars-poses.js';import {PLAYS} from '../actors/chars-rig.js';
export const pose=(name,f)=>{LOOP[name]=f;PLAYS[name]=.5;WALKS[name]=1};

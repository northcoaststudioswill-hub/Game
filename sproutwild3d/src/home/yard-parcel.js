/* one brown parcel with a string round it */
import {THREE,part,merge,box,MAT} from '../core/kit.js';export {THREE,part,merge,box,MAT};
export const blob_=()=>merge([part(box(.5,.4,.42),'#c99a5e',{p:[0,.2,0]}),part(box(.52,.42,.05),'#fff3dc',{p:[0,.2,0]}),part(box(.05,.42,.44),'#fff3dc',{p:[0,.2,0]}),part(box(.16,.06,.1),'#e8456e',{p:[.05,.43,0],r:[0,.5,.2]}),part(box(.16,.06,.1),'#e8456e',{p:[-.05,.43,0],r:[0,-.5,-.2]})]);

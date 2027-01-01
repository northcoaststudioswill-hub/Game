/* A light tick under the thumb. iPhone Safari has no vibration call, but a real tap on a label tied to a hidden switch makes the phone
   tick once, so the thumb buttons are labels with a switch inside. Phones that do have a vibration call get a very short one instead.
   addTick(label) puts the switch in; setTicks(on) turns them all on or off (G.save.d.set.ticks, on unless it is 0 or false).
   Nothing here may ever throw or take the finger away from the button: the switch cannot be touched, focused or seen. */
const all=[];let on=true;
const buzz=()=>{if(on)try{navigator.vibrate&&navigator.vibrate(7)}catch(e){}};
export function addTick(label){try{const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.setAttribute('aria-hidden','true');i.tabIndex=-1;i.className='tk';i.disabled=!on;
  /* a focused switch would eat the space bar, and its own click must not count as another press */
  i.addEventListener('focus',()=>i.blur());i.addEventListener('click',e=>e.stopPropagation());label.append(i);all.push(i);
  label.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')buzz()});return i}catch(e){return null}}
export function setTicks(v){v=!(v===0||v===false);if(v===on)return on;on=v;for(const i of all)i.disabled=!on;return on}
export const ticksOn=()=>on;

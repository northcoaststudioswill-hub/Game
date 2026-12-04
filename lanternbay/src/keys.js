/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — OPTIONS > KEYBOARD KEYS (ours)
   Rebinds the first keyboard (the WASD side). Pick a row, press the key.
   A key already in use swaps with it. The numpad side and pads stay as
   they are. Saved with the options.
   ===================================================================== */
'use strict';
const KROWS=[['up','MOVE UP'],['down','MOVE DOWN'],['left','MOVE LEFT'],['right','MOVE RIGHT'],['x','HORIZONTAL (X)'],['y','VERTICAL (Y)'],['b','KICK (B)'],['a','GUARD (A)'],['rb','THROW (RB)'],['lb','SPECIAL 1 (LB)'],['lt','SPECIAL 2 (LT)'],['rt','SUPER (RT)'],['start','PAUSE (START)']];
function keyName(c){if(!c)return'-';if(c.startsWith('Key'))return c.slice(3);if(c.startsWith('Digit'))return c.slice(5);if(c.startsWith('Arrow'))return c.slice(5).toUpperCase();if(c.startsWith('Numpad'))return'NUM '+c.slice(6).toUpperCase();
 return({Space:'SPACE',Enter:'ENTER',ShiftLeft:'L SHIFT',ShiftRight:'R SHIFT',ControlLeft:'L CTRL',ControlRight:'R CTRL',AltLeft:'L ALT',AltRight:'R ALT',Tab:'TAB',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`'})[c]||c.toUpperCase()}
/* the prompts and How To Play show the keys as bound */
function kbLabels(){for(const k of['a','b','x','y','lb','rb','lt','rt','start'])BL.kb1[k]=keyName(kc(k))}
function keysCapture(e){if(G.scr!=='keys'||!G.listen)return false;e.preventDefault();
 if(e.code==='Escape'){G.listen=null;sfx('back');return true}
 const k=G.listen,K=Object.assign({},KB1D,SET.keys||{}),old=K[k],other=Object.keys(K).find(n=>n!==k&&K[n]===e.code);
 K[k]=e.code;if(other)K[other]=old;SET.keys=K;G.listen=null;G.keyHold=e.code;kbLabels();saveSet();sfx('ok');return true}
function keysUpdate(any){if(G.listen)return;if(G.keyHold){if(KEYS[G.keyHold])return;G.keyHold=null}const n=KROWS.length+1;
 if(any.up){G.sel=(G.sel+n-1)%n;sfx('move')}if(any.down){G.sel=(G.sel+1)%n;sfx('move')}
 if(any.back){sfx('back');go('opt');G.sel=G.kret||OPTS.findIndex(o=>o[1]==='keys');return}
 if(any.ok){if(G.sel===KROWS.length){delete SET.keys;kbLabels();saveSet();sfx('ok')}else{G.listen=KROWS[G.sel][0];sfx('ok');for(const c in KEYS)KEYS[c]=false}}}
function keysDraw(){const cx=VW/2;r('rgba(8,4,16,.7)',0,0,VW,VH);ctext('KEYBOARD KEYS',10,4,'#ffd94d');ctext('THE FIRST KEYBOARD (WASD SIDE). PADS AND THE NUMPAD SIDE STAY AS THEY ARE.',40,1,'#a8a0c0');
 const RS=Math.min(16,200/(KROWS.length+1));KROWS.concat([['reset','PUT THEM ALL BACK']]).forEach((o,i)=>{const on=i===G.sel,y=54+i*RS;if(on)panel(cx-150,y-2,300,RS-.6,'#3a2a68','#ffd94d');text(o[1],cx-140,y,RS<14?1:2,on?'#fff':'#a8a0c0');
  if(o[0]!=='reset'){const lis=G.listen===o[0];rtext(lis?((G.t*3|0)%2?'PRESS A KEY':''):keyName(kc(o[0])),cx+140,y,RS<14?1:2,lis?'#ff7a6b':SET.keys&&SET.keys[o[0]]?'#7ff0d8':'#e8e4f5')}});
 ctext(G.listen?'ESC CANCELS':gp('{a} CHANGE · {b} BACK · A KEY IN USE SWAPS'),VH-14,1,'#a8a0c0')}
kbLabels();

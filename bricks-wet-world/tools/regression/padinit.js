window.__pad={axes:[0,0,0,0],b:new Array(17).fill(false)};
navigator.getGamepads=()=>[{id:'Xbox Wireless Controller (STANDARD GAMEPAD)',connected:true,mapping:'standard',axes:window.__pad.axes,buttons:window.__pad.b.map(p=>({pressed:p,value:p?1:0})),vibrationActuator:{playEffect:(t,o)=>{window.__rum=(window.__rum||0)+1;return Promise.resolve('complete')}}}];

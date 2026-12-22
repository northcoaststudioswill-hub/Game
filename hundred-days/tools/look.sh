#!/bin/sh
# The standard beauty check. usage: tools/look.sh name [day] [hour]  -> <shots>/name.png (2x3 contact sheet)
#   plaza from the south | overlook | conversation | street | crowd line-up of six archetypes | their faces
R=$(cd "$(dirname "$0")/.." && pwd); D=${SHOTS:-/tmp/claude-0/s/294831860602/scratchpad/shots/$(basename "$(dirname "$R")")}
S=$(cat <<'J'
[["eval","(()=>{const G=__api.G;document.querySelectorAll('#toast,#debug').forEach(e=>e.style.visibility='hidden');G.player.body.pos.set(3,0,13);G.cam.yaw=0.25;G.cam.pitch=0.16;G.cam.dist=5})()"],["wait",1500],["shot","1"],
["eval","(()=>{const G=__api.G;G.cam.dist=9;G.cam.pitch=0.6;G.cam.yaw=2.4})()"],["wait",1500],["shot","2"],
["eval","(()=>{const G=__api.G;const c=G.citizens.filter(c=>c.awake&&!c.busy&&c.state!=='rundown').sort((a,b)=>a.pos.distanceTo(G.player.pos)-b.pos.distanceTo(G.player.pos))[0];if(!c)return;G.player.body.pos.copy(c.pos).x+=1.1;__api.openChat(c)})()"],["wait",2500],["shot","3"],
["eval","(()=>{const G=__api.G;G.dialog&&document.querySelector('#dlgOpts').lastChild.click()})()"],["wait",1500],["eval","(()=>{const G=__api.G;G.player.body.pos.set(22,0,0);G.cam.yaw=1.4;G.cam.pitch=0.1;G.cam.dist=4.6})()"],["wait",1500],["shot","4"],
["eval","(()=>{const G=__api.G,T=__api.THREE;const L=['worker','merchant','soldier','elder','youth','aristocrat'].map(a=>G.citizens.find(c=>c.arch===a));window.__line=L;const u=G.cam.update;L.forEach((c,i)=>{c.busy=true;c.state='idle';c.path=null;c.body.setVisible?.(true);c.body.pos.set(9.5,0,(i-2.5)*0.95);c.body.yaw=Math.PI/2;c.standFacing?.(new T.Vector3(16,0,(i-2.5)*0.95))});G.player.body.pos.set(20,0,8);window.__cam=[13.6,1.25,0, 9.5,0.95,0];G.cam.update=()=>{const k=__cam;G.camera.position.set(k[0],k[1],k[2]);G.camera.lookAt(k[3],k[4],k[5])}})()"],["wait",2500],["shot","5"],
["eval","window.__cam=[11.3,1.55,-0.9, 9.5,1.5,-0.9]"],["wait",1500],["shot","6"]]
J
)
sh "$R/tools/g.sh" "?new&debug&day=${2:-3}&h=${3:-10}" "$1_" "$S"
cd "$D" && montage $1_1.png $1_2.png $1_3.png $1_4.png $1_5.png $1_6.png -tile 2x3 -geometry 960x600+3+3 $1.png

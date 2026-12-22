#!/bin/sh
# Drive the interface with the simulated Xbox pad only. usage: tools/ui.sh name '<steps>' [w h] ["?query"]
# extra steps: ["press",button,times] ["hold",button,ms] ["stick",axis,value,ms]
R=$(cd "$(dirname "$0")/.." && pwd)
S=$(node -e '
const pad=require("fs").readFileSync(process.argv[1],"utf8");const out=[["eval",pad]];
for(const s of JSON.parse(process.argv[2])){
 if(s[0]==="press")for(let i=0;i<(s[2]||1);i++)out.push(["eval",`(async()=>{const f=__api.G.frame;__pad.buttons[${s[1]}]={pressed:true,value:1};await new Promise(r=>{const w=()=>__api.G.frame>f+1?r():setTimeout(w,15);w()});const g=__api.G.frame;__pad.buttons[${s[1]}]={pressed:false,value:0};await new Promise(r=>{const w=()=>__api.G.frame>g+1?r():setTimeout(w,15);w()})})()`]);
 else if(s[0]==="hold")out.push(["eval",`(async()=>{__pad.buttons[${s[1]}]={pressed:true,value:1};await new Promise(r=>setTimeout(r,${s[2]}));__pad.buttons[${s[1]}]={pressed:false,value:0}})()`]);
 else if(s[0]==="stick")out.push(["eval",`(async()=>{__pad.axes[${s[1]}]=${s[2]};await new Promise(r=>setTimeout(r,${s[3]}));__pad.axes[${s[1]}]=0})()`]);
 else out.push(s)}
console.log(JSON.stringify(out))' "$R/tools/pad.js" "$2")
sh "$R/tools/g.sh" "${5-?new}" "$1" "$S" ${3:-1280} ${4:-720}

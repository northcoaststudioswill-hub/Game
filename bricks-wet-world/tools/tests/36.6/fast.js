// node -r fast.js test.js : the old tests, without drawing every frame (10-30x faster). window.__draw=true draws again.
const pw=require('playwright');const L=pw.chromium.launch.bind(pw.chromium);
const init=()=>{const t=setInterval(()=>{const R=window.__bww&&window.__bww.renderer;if(!R||R.__r)return;R.__r=R.render.bind(R);R.render=(s,c)=>{if(window.__draw)R.__r(s,c)};clearInterval(t)},20)};
pw.chromium.launch=async o=>{const b=await L(o);const np=b.newPage.bind(b),nc=b.newContext.bind(b);b.newPage=async o=>{const p=await np(o);await p.addInitScript(init);return p};b.newContext=async o=>{const c=await nc(o);await c.addInitScript(init);return c};return b};

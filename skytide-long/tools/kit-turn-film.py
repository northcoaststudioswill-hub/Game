import re
s=open('tools/kit-turn.mjs').read(); a=s.index("eval(first => {")+len("eval(first => {"); b=s.index("return out.join"); body=s[a:b]
body=body.replace("run = (s, f = () => ({}), u) => { let t = 0; while (t < s && !u?.()) { G.test.run(1 / 60, f(t), 60); t += 1 / 60; } t0 += t; return t; }","RUN = async (s, f = () => ({}), u) => { let t = 0; while (t < s && !u?.()) { G.test.run(1 / 60, f(t), 60); t += 1 / 60; t0 += 1 / 60; if (window.WANT.length && t0 >= window.WANT[0]) { G.test.draw(); await window.snap(String(window.WANT.shift())); } } return t; }")
body=re.sub(r"(?<![\w.])run\(","await RUN(",body); body=body.replace("walk = (x, z, s = 7) => await RUN","walk = async (x, z, s = 7) => await RUN")
for n in ['leave','call','down1','down2','CL','HP']: body=body.replace(n+" = () => {",n+" = async () => {"); body=re.sub(r"(?<=[;{] )"+n+r"\(\);","await "+n+"();",body)
body=re.sub(r"(?<=[;{] )walk\(","await walk(",body)
open('tools/kit-turn-film.mjs','w').write("""// the same hand in stills (Kit): node tools/kit-turn-film.mjs <prefix> 0.5,2,... [0|1]
import { openGame } from './lib.mjs'; const out = process.argv[2], want = process.argv[3].split(',').map(Number), g = await openGame({ level: 'try_turn', q: process.env.Q || 'low', w: +(process.env.W || 640), h: +(process.env.H || 360) }); let n = 0; await g.page.exposeFunction('snap', async t => { await g.page.waitForTimeout(30); await g.page.screenshot({ path: `${out}-${String(n++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 86 }); }); await g.eval(w => { window.WANT = w; }, want);
console.log(await g.eval(async first => {"""+body+""" return out.slice(-3).join('\\n') + JSON.stringify(G.errors.slice(0, 3)); }, +(process.argv[4] || 0))); await g.close(); process.exit(0);
""")

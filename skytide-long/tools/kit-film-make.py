import re
s=open('tools/kit-scales.mjs').read(); a=s.index("eval(mash => {")+len("eval(mash => {"); body=s[a:s.index("out.push('falls '")]
body=body.replace("const run = (sec, f, until) => { let t = 0; while (t < sec && !until?.()) { G.test.run(1 / 60, f(t), 60); t += 1 / 60; } T += t; return t; }","const RUN = async (sec, f, until) => { let t = 0; while (t < sec && !until?.()) { G.test.run(1 / 60, f(t), 60); t += 1 / 60; T += 1 / 60; if (window.WANT.length && T >= window.WANT[0]) { G.test.draw(); await window.snap(String(window.WANT.shift())); } } return t; }")
body=re.sub(r"(?<![\w.])run\(",r"await RUN(",body); body=body.replace("leave = () =>","leave = async () =>").replace("call = () =>","call = async () =>").replace("walk = (x, z, s = 8) =>","walk = async (x, z, s = 8) =>"); body=re.sub(r"(?<=[; ])call\(\);","await call();",body); body=re.sub(r"(?<![\w.] )(?<=[; ])leave\(\);",r"await leave();",body)
body=re.sub(r'(?<=; )walk\(','await walk(',body)
f=open('tools/kit-scales-film.mjs').read(); i=f.index("eval(async mash => {")+len("eval(async mash => {"); j=f.index(" return out.slice(-2)"); open('tools/kit-scales-film.mjs','w').write(f[:i]+body+f[j:])

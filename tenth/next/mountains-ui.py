import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]); from r import F; f=F(sys.argv[1])
f.r("import createPace from './pace.js';","import createPace from './pace.js';\nimport { M, MOUNTAINS } from './mountains.js';")
f.r("  const ti = el(","  // every mountain remembers its own fires\n  if (!mem.own) mem.own = { 0: { lit: mem.lit, best: mem.best, pw: mem.pw } }; const me = mem.own[M.id] ??= {}, travel = id => { mem.m = id; keep(); const u = new URL(location.href); u.searchParams.delete('m'); if (G.TEST) { G.went = id; return; } if (u.href !== location.href) location.href = u.href; else location.reload(); }, next = MOUNTAINS[(M.id + 1) % MOUNTAINS.length];\n  const ti = el(")
for k in ['lit','best','pw']:
    a,b=f.t.split("const me = mem.own[M.id]",1)[0], None
    i=f.t.index("const ti = el("); f.t=f.t[:i]+f.t[i:].replace('mem.'+k,'me.'+k)
f.r("The faster you run, the further you see.</p>'","The faster you run, the further you see.</p>' + (M.id ? `<p>${M.name}</p>` : '')")
f.r("home(0); pause(false); }]]","home(0); pause(false); }], [next.name, () => travel(next.id)]]")
f.r("en.append(b); });","const c = document.createElement('button'); c.textContent = next.name; c.className = 'two'; c.onclick = () => travel(next.id); const r = document.createElement('div'); r.append(b, c); en.append(r); sel = 0; b.classList.add('on'); });")
f.r("  let clock = 0, top = 0,","  let sel = 0, clock = 0, top = 0,")
f.r("rest <= 0 && I.foot.pressed) again(); return; }","rest <= 0) { const B = en.querySelectorAll('button'), x = I.stick.x > .5 ? 1 : I.stick.x < -.5 ? 0 : -1; if (x >= 0 && B[x] && x !== sel) { sel = x; B.forEach((b, i) => b.classList.toggle('on', i === sel)); } if (I.foot.pressed && I.kind !== 'touch' && !en.matches(':hover')) B[sel]?.click(); } return; }")
f.r("#en button{font:inherit;font-weight:700;color:#160d04;background:#ffc46a;border:0;","#en div{display:flex;gap:.7em;flex-wrap:wrap}#en button.on{background:#ffc46a;color:#160d04}#en button{font:inherit;font-weight:700;color:#fff6e2;background:#0a0e1c99;border:0;")
f.w()

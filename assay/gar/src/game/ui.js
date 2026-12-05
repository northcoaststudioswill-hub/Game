// The Assay's interface is paperwork: ledger cards, ruled bars, stamped results, captions set like a
// clerk's record. Ivory stock, iron-gall ink, a gilt rule. Nothing glows that the world would not.
export class UI {
  constructor() {
    const css = document.createElement('style');
    css.textContent = `
      :root{--ink:#1d1812;--paper:#e9e1cc;--paper2:#d9cfb6;--gilt:#c9a04a;--violet:#4b2a70;--teal:#1f6e69;--red:#8e2a1e}
      .ui{position:fixed;pointer-events:none;font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;color:var(--ink);z-index:10}
      .card{background:linear-gradient(180deg,var(--paper),var(--paper2));border:1px solid #8d7f62;box-shadow:0 2px 0 rgba(0,0,0,.25),0 8px 24px rgba(0,0,0,.25);padding:8px 12px 9px}
      .lbl{font:600 10px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;opacity:.75}
      .nm{font-size:16px;letter-spacing:.06em;margin:2px 0 6px;font-variant:small-caps}
      .bar{position:relative;height:9px;border:1px solid var(--ink);background:rgba(255,255,255,.35)}
      .bar i{position:absolute;inset:0 auto 0 0;background:var(--ink);transition:width .18s}
      .bar u{position:absolute;inset:0 auto 0 0;background:var(--red);opacity:.55;transition:width .6s .25s}
      .bar.ticks{background-image:repeating-linear-gradient(90deg,transparent 0 9.5%,rgba(29,24,18,.5) 9.5% 10%)}
      .thin{height:5px;margin-top:5px}
      .thin i{background:var(--gilt)}
      #hudL{left:16px;top:14px;width:290px}
      #hudR{right:16px;top:14px;width:290px;text-align:right}
      #hudR .bar i{left:auto;right:0}#hudR .bar u{left:auto;right:0}
      #hudC{left:50%;top:14px;transform:translateX(-50%);text-align:center;color:#f2ead6;text-shadow:0 1px 2px rgba(0,0,0,.6)}
      #hudC .lbl{opacity:.9}
      .mark{display:inline-block;margin-top:6px;padding:1px 6px;border:1px solid var(--ink);font:600 10px ui-monospace,monospace;letter-spacing:.14em;opacity:.25}
      .mark.on{opacity:1;background:var(--ink);color:var(--paper)}
      #cap{left:50%;bottom:9vh;transform:translateX(-50%);max-width:min(860px,86vw);text-align:center;color:#f4ecd8;font-size:clamp(15px,2.1vw,22px);letter-spacing:.09em;line-height:1.45;text-shadow:0 1px 3px rgba(0,0,0,.8),0 0 18px rgba(0,0,0,.45);opacity:0;transition:opacity .25s}
      #cap.show{opacity:1}
      #big{inset:0;display:grid;place-items:center;align-content:center;gap:10px;text-align:center;opacity:0;transition:opacity .5s}
      #big.show{opacity:1}
      #big h1{margin:0;font-weight:500;font-size:clamp(34px,7vw,84px);letter-spacing:.22em;color:#f4ecd8;text-shadow:0 2px 12px rgba(0,0,0,.6)}
      #big p{margin:0;font-style:italic;font-size:clamp(14px,2vw,22px);letter-spacing:.08em;color:#efe5cf;text-shadow:0 1px 6px rgba(0,0,0,.7)}
      #big hr{width:min(340px,50vw);border:0;border-top:1px solid var(--gilt);margin:4px auto}
      #veil{inset:0;background:#0d0b09;opacity:0;transition:opacity .6s}
      #veil.show{opacity:1}
      .pop{position:fixed;transform:translate(-50%,-50%);color:#fff6dc;font:700 18px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;text-shadow:0 1px 0 #000,0 0 6px rgba(0,0,0,.8);pointer-events:none;z-index:9;animation:pop .7s ease-out forwards;white-space:nowrap}
      .pop.big{font-size:30px;color:#ffd77a}.pop.gold{font-size:20px;color:#ffcf6a;letter-spacing:.2em}.pop.dim{font-size:13px;color:#cfd6da;letter-spacing:.2em}.pop.hurt{color:#ff7a66;font-size:22px}
      @keyframes pop{0%{opacity:0;margin-top:6px;scale:1.5}12%{opacity:1;scale:1}70%{opacity:1}100%{opacity:0;margin-top:-46px}}
      #bloom{inset:0;background:linear-gradient(0deg,rgba(255,110,40,.75),rgba(255,110,40,0) 70%);opacity:0;transition:opacity .8s}
      #bloom.show{opacity:1}
      #hint{left:16px;bottom:12px;color:#efe6cf;font:500 11px/1.6 ui-monospace,Menlo,monospace;letter-spacing:.06em;text-shadow:0 1px 2px rgba(0,0,0,.8);opacity:.85}
      #hint b{display:inline-block;min-width:16px;padding:0 4px;margin-right:3px;border:1px solid rgba(239,230,207,.6);text-align:center;font-weight:600}
      #voice{left:16px;top:120px;max-width:340px;color:#f4ecd8;font-style:italic;font-size:14px;letter-spacing:.05em;text-shadow:0 1px 3px rgba(0,0,0,.85);opacity:0;transition:opacity .3s}
      #voice.show{opacity:1}
      #taunt{right:16px;top:120px;max-width:300px;text-align:right;color:#dff1ee;font-size:14px;letter-spacing:.08em;text-shadow:0 1px 3px rgba(0,0,0,.85);opacity:0;transition:opacity .3s}
      #taunt.show{opacity:1}
      @media (max-height:520px),(max-width:700px){
        #hudL,#hudR{width:min(200px,28vw);padding:5px 8px 6px;top:8px}#hudL{left:8px}#hudR{right:8px}
        .nm{font-size:13px;margin:1px 0 3px}.lbl{font-size:8px}.bar{height:6px}.thin{height:4px;margin-top:3px}
        #hudC{display:none}#voice,#taunt{top:84px;font-size:12px;max-width:42vw}
        #rec{padding:12px 16px 10px;max-height:94vh;overflow:auto}#rec h2{font-size:17px}#rec table{font-size:12px;margin:6px 0 8px}#rec td{padding:2px 0}
        #big h1{font-size:clamp(26px,6vw,60px)}
      }
      #rec{left:50%;top:50%;transform:translate(-50%,-50%) rotate(-.6deg);width:min(460px,88vw);padding:22px 26px 18px;opacity:0;transition:opacity .5s;pointer-events:none}
      #rec.show{opacity:1;pointer-events:auto}
      #rec h2{margin:0 0 2px;font-weight:500;letter-spacing:.14em;font-size:22px}
      #rec table{width:100%;border-collapse:collapse;margin:10px 0 12px;font-size:14px}
      #rec td{padding:4px 0;border-bottom:1px dotted rgba(29,24,18,.45)}#rec td+td{text-align:right;font-family:ui-monospace,monospace}
      #rec .stamp{position:absolute;right:18px;top:16px;transform:rotate(8deg);border:3px double var(--red);color:var(--red);padding:3px 10px;font:700 14px ui-monospace,monospace;letter-spacing:.2em;opacity:.85}
      .btn{pointer-events:auto;cursor:pointer;display:inline-block;margin:4px 6px 0 0;padding:6px 12px;border:1px solid var(--ink);background:transparent;font:600 11px ui-monospace,monospace;letter-spacing:.14em;color:var(--ink)}
      .btn:hover{background:var(--ink);color:var(--paper)}
      #pause{left:50%;top:50%;transform:translate(-50%,-50%);width:min(380px,88vw);display:none}
      #pause.show{display:block;pointer-events:auto}
      #pause h2{margin:0 0 8px;font-weight:500;letter-spacing:.16em;font-size:18px}
      #pause p{font-size:13px;line-height:1.55;margin:8px 0}
      #load{inset:0;display:grid;place-items:center;align-content:center;gap:12px;background:#14110e;color:#e9e1cc;transition:opacity .6s;pointer-events:auto}
      #load .bar{width:min(320px,70vw);border-color:#e9e1cc}#load .bar i{background:#e9e1cc}
      #flash{inset:0;background:#fff8e8;opacity:0;transition:opacity .25s}
      .ui.hide{opacity:0!important}
      .lab{left:50%;bottom:12px;transform:translateX(-50%);color:#efe6cf;font:500 10px ui-monospace,monospace;letter-spacing:.14em;opacity:.6}
    `;
    document.head.appendChild(css);
    const el = (id, html, cls = '') => { const d = document.createElement('div'); d.id = id; d.className = 'ui ' + cls; d.innerHTML = html; document.body.appendChild(d); return d; };
    this.load = el('load', `<div class="lbl" style="opacity:.8">THE ASSAY · DAY NINETEEN</div><div class="nm" style="font-size:20px">Assaying the field</div><div class="bar"><i style="width:0%"></i></div><div class="lbl" id="loadmsg" style="opacity:.6">&nbsp;</div>`);
    this.veil = el('veil', '');
    this.bloom = el('bloom', '');
    this.flashEl = el('flash', '');
    this.L = el('hudL', `<div class="lbl">Cadet · House Violet</div><div class="nm">Sorrel</div><div class="bar ticks"><u></u><i></i></div><div class="lbl" style="margin-top:6px">Reserve</div><div class="bar thin"><i></i></div><span class="mark" id="breachMark">BREACH</span>`, 'card');
    this.R = el('hudR', `<div class="lbl">Captain · House Teal</div><div class="nm">Vant</div><div class="bar ticks"><u></u><i></i></div><div class="lbl" style="margin-top:6px">Guard</div><div class="bar thin"><i></i></div>`, 'card');
    this.C = el('hudC', `<div class="lbl">The Ford</div><div class="lbl" style="font-size:9px;opacity:.75">Single combat for the crossing</div>`);
    this.cap = el('cap', '');
    this.big = el('big', '');
    this.hintEl = el('hint', '');
    this.voiceEl = el('voice', ''); this.tauntEl = el('taunt', '');
    this.rec = el('rec', '', 'card');
    this.pauseEl = el('pause', '', 'card');
    this.hud(false);
  }
  progress(f, msg) { this.load.querySelector('i').style.width = (f * 100).toFixed(0) + '%'; if (msg) this.load.querySelector('#loadmsg').textContent = msg; }
  loaded() { this.load.style.opacity = 0; setTimeout(() => this.load.remove(), 700); }
  hud(v) { for (const e of [this.L, this.R, this.C, this.hintEl]) e.classList.toggle('hide', !v); }
  bars(k, v) {
    const set = (card, hp, sub) => { const [u, i] = card.querySelectorAll('.bar.ticks u, .bar.ticks i'); i.style.width = (hp * 100) + '%'; u.style.width = (hp * 100) + '%'; card.querySelector('.thin i').style.width = (sub * 100) + '%'; };
    set(this.L, k.hp / k.maxHp, k.fury / 100); set(this.R, v.hp / v.maxHp, Math.max(0, v.poise / v.maxPoise));
    this.L.querySelector('#breachMark').classList.toggle('on', k.fury >= 100);
  }
  caption(text, dur = 3) {
    clearTimeout(this.capT); clearInterval(this.capI);
    const c = this.cap; c.textContent = ''; c.classList.add('show');
    let n = 0; this.capI = setInterval(() => { n += 2; c.textContent = text.slice(0, n); if (n >= text.length) clearInterval(this.capI); }, 18);
    if (dur > 0) this.capT = setTimeout(() => c.classList.remove('show'), dur * 1000);
  }
  clearCaption() { clearInterval(this.capI); this.cap.classList.remove('show'); }
  card(title, sub, dur = 0, extra = '') {
    this.big.innerHTML = `${title ? `<h1>${title}</h1>` : ''}${sub ? `<hr><p>${sub}</p>` : ''}${extra}`;
    this.big.classList.add('show');
    clearTimeout(this.bigT); if (dur) this.bigT = setTimeout(() => this.big.classList.remove('show'), dur * 1000);
  }
  hideCard() { this.big.classList.remove('show'); }
  fin(name, l1, l2) { this.card(name, l1, 3.6, `<p style="font-style:normal;letter-spacing:.14em;font-size:clamp(12px,1.6vw,17px);opacity:.9">${l2}</p>`); }
  voice(t, d = 3.2) { this.voiceEl.textContent = t; this.voiceEl.classList.add('show'); clearTimeout(this.vT); this.vT = setTimeout(() => this.voiceEl.classList.remove('show'), d * 1000); }
  taunt(t, d = 2.4) { this.tauntEl.textContent = t; this.tauntEl.classList.add('show'); clearTimeout(this.tT); this.tT = setTimeout(() => this.tauntEl.classList.remove('show'), d * 1000); }
  setVeil(v) { this.veil.classList.toggle('show', v); }
  setBloom(v) { this.bloom.classList.toggle('show', v); }
  hurt() { const f = this.flashEl; f.style.transition = 'none'; f.style.background = '#b3261a'; f.style.opacity = 0.22; requestAnimationFrame(() => { f.style.transition = 'opacity .3s'; f.style.opacity = 0; setTimeout(() => (f.style.background = ''), 320); }); }
  flash() { const f = this.flashEl; f.style.transition = 'none'; f.style.opacity = 0.85; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; }); }
  pop(text, x, y, cls = '') {
    if ((this.pops = (this.pops || 0) + 1) > 28) { this.pops--; return; }
    const d = document.createElement('div'); d.className = 'pop ' + cls; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px';
    document.body.appendChild(d); setTimeout(() => { d.remove(); this.pops--; }, 720);
  }
  foe(label, name, sub) { const l = this.R.querySelectorAll('.lbl'); l[0].textContent = label; this.R.querySelector('.nm').textContent = name; l[1].textContent = sub; }
  place(a, b) { const l = this.C.querySelectorAll('.lbl'); l[0].textContent = a; l[1].textContent = b; }
  hint(mode) {
    const k = { keyboard: [['WASD', 'move'], ['J', 'cut'], ['K', 'wide cut'], ['L', 'boot'], ['U', 'ram'], ['H', 'hook'], ['Q', 'breach'], ['␣', 'dash'], ['I', 'parry']], pad: [['L', 'move'], ['X', 'cut'], ['Y', 'wide cut'], ['B', 'boot'], ['RB', 'ram'], ['LT', 'hook'], ['RT', 'breach'], ['A', 'dash'], ['LB', 'parry']] }[mode];
    this.hintEl.innerHTML = k ? k.map(([a, b]) => `<b>${a}</b>${b}`).join(' &nbsp;') : '';
  }
  record(rows, title, stamp, onAgain) {
    this.rec.innerHTML = `<div class="lbl">The Assay · Record of the day</div><h2>${title}</h2><div class="lbl" style="opacity:.6">Day nineteen · the Ford · Violet against Teal</div><span class="stamp">${stamp}</span>
      <table>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>
      <div class="lbl" style="opacity:.6;margin-bottom:6px">Positions are provisional. Debts are not.</div><button class="btn" id="again">Enter again</button>`;
    this.rec.classList.add('show');
    this.rec.querySelector('#again').onclick = () => { this.rec.classList.remove('show'); onAgain(); };
  }
  pause(show, opts) {
    this.pauseEl.classList.toggle('show', show);
    if (!show) return;
    this.pauseEl.innerHTML = `<div class="lbl">Recess</div><h2>${opts.melee ? 'The Ford · melee' : 'The Ford'}</h2>
      <p>${opts.melee ? 'Teal cadets, one after another, for as long as you like. Not part of the day’s record.' : 'Take the crossing from House Teal.'} Cut, reverse cut, leaping overhead. Dash through what you cannot turn. Parry on the blow and the Turn puts you behind him. The boot, the ram and the Wide Cut go through a guard; the hook drags a man in. A blow landed at the end of his wind-up stops it. Fill the reserve and the ram will Breach.</p>
      <p class="lbl" style="opacity:.7">Quality: ${opts.quality}</p>
      <button class="btn" id="pRes">Resume</button><button class="btn" id="pM">${opts.melee ? 'Back to the duel' : 'Melee: Teal cadets'}</button><button class="btn" id="pQ">Quality</button><button class="btn" id="pRe">Restart</button>`;
    this.pauseEl.querySelector('#pRes').onclick = opts.resume;
    this.pauseEl.querySelector('#pM').onclick = opts.toggleMelee;
    this.pauseEl.querySelector('#pQ').onclick = opts.quality2;
    this.pauseEl.querySelector('#pRe').onclick = opts.restart;
  }
}

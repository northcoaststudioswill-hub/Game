// The Assay's interface is paperwork: ledger cards, ruled bars, stamped results, captions set like a
// clerk's record. Ivory stock, iron-gall ink, a gilt rule. Nothing glows that the world would not.
// shown on the pause card, so a playtest note can say which build it was
import { Voice } from './voice.js';
import { called } from './glimpse.js';
export const BUILD = '2026-12-23';
export class UI {
  constructor() {
    const css = document.createElement('style');
    css.textContent = `
      :root{--ink:#1d1812;--paper:#e9e1cc;--paper2:#d9cfb6;--gilt:#c9a04a;--gold:#e8c25a;--violet:#4b2a70;--teal:#1f6e69;--hv:#7a5ac8;--ht:#2aa6a0;--red:#8e2a1e}
      .ui{position:fixed;pointer-events:none;font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;color:var(--ink);z-index:10}
      .card{background:linear-gradient(180deg,var(--paper),var(--paper2));border:1px solid #8d7f62;box-shadow:0 2px 0 rgba(0,0,0,.25),0 8px 24px rgba(0,0,0,.25);padding:8px 12px 9px}
      .lbl{font:600 11px/1.25 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;opacity:.8}
      .row2{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:6px 0 3px;font:600 11px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase}
      .row2 b{font-weight:700;letter-spacing:.04em;opacity:.9}.row2 em{font-style:normal;opacity:.7;letter-spacing:.06em;text-transform:none;font-size:11px}.row2 em.hot{opacity:1;color:#7a4a00;font-weight:700}
      .nm{font-size:19px;letter-spacing:.05em;margin:1px 0 2px;font-variant:small-caps}
      .bar{position:relative;height:12px;border:1px solid var(--ink);background:rgba(255,255,255,.35)}
      .bar i{position:absolute;inset:0 auto 0 0;background:var(--ink);transition:width .18s}
      .bar u{position:absolute;inset:0 auto 0 0;background:var(--red);opacity:.55;transition:width .6s .25s}
      .bar.ticks{background-image:repeating-linear-gradient(90deg,transparent 0 9.5%,rgba(29,24,18,.5) 9.5% 10%)}
      .thin{height:8px}
      .thin i{background:var(--gilt)}
      #hudL{left:16px;top:14px;width:300px;border-top:3px solid var(--hv)}
      #hudR{right:16px;top:14px;width:300px;text-align:right;border-top:3px solid var(--ht)}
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
      #bloom{inset:0;background:radial-gradient(ellipse 95% 75% at 50% 112%,rgba(255,112,40,.62),rgba(255,96,30,.2) 55%,rgba(255,96,30,0) 100%);opacity:0;transition:opacity .5s;mix-blend-mode:screen}
      #bloom.show{opacity:1}
      /* the controls, down the left side, as the buttons themselves */
      #hint{left:16px;top:168px;display:flex;flex-direction:column;gap:3px;color:#efe6cf;font:500 13px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 1px 2px rgba(0,0,0,.9)}
      #hint .tab{display:flex;align-items:center;gap:8px;padding:4px 10px 4px 4px;background:rgba(14,11,8,.6);border-radius:3px;font-size:12px;opacity:.85;width:max-content}
      #hint:not(.open) div[data-a]{display:none}
      #hint.open{display:grid;grid-template-columns:auto auto;column-gap:6px;background:linear-gradient(90deg,rgba(14,11,8,.72),rgba(14,11,8,.35) 70%,rgba(14,11,8,0));padding:6px 22px 8px 4px;border-radius:4px}
      #hint.open .tab{background:none;opacity:.7;grid-column:1/3}
      #hint div[data-a]{display:flex;align-items:center;gap:8px;padding:3px 8px 3px 3px;background:linear-gradient(90deg,rgba(14,11,8,.55),rgba(14,11,8,0));border-radius:3px;transition:opacity .2s}
      #hint div.dim{opacity:.38}#hint div.hot{color:#ffe3a0}
      #hint .g{min-width:64px;display:flex;justify-content:flex-end;align-items:center}.plus{font-weight:400;opacity:.7;margin:0 2px}
      /* a button, drawn: keycaps for the keyboard, coloured faces and shoulders for a pad */
      .k{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;box-sizing:border-box;border-radius:4px;background:linear-gradient(180deg,#f4ecd8,#cfc4a8);color:#1d1812;border:1px solid #6d6150;box-shadow:0 2px 0 #6d6150,0 3px 4px rgba(0,0,0,.45);font:700 12px/1 ui-monospace,Menlo,monospace;letter-spacing:0;text-shadow:none;vertical-align:middle;margin:0 1px 2px}
      .k.w{min-width:58px}.k.m{min-width:30px}
      .k.pa{border-radius:50%;width:24px;min-width:24px;height:24px;padding:0;color:#fff;border-color:rgba(0,0,0,.5);box-shadow:0 2px 0 rgba(0,0,0,.45),inset 0 -2px 0 rgba(0,0,0,.2);font-size:12px;text-shadow:0 1px 1px rgba(0,0,0,.5)}
      .k.pa.A{background:#3f9a3c}.k.pa.B{background:#c8452e}.k.pa.X{background:#3a6ac8}.k.pa.Y{background:#d8a428}
      .k.ps{border-radius:8px 8px 4px 4px;background:linear-gradient(180deg,#5a5a60,#2e2e33);color:#f4ecd8;border-color:#111;box-shadow:0 2px 0 #111;font-size:10px;min-width:30px}
      .k.st{border-radius:50%;width:24px;min-width:24px;padding:0;background:radial-gradient(circle at 40% 35%,#6a6a70,#2e2e33);color:#f4ecd8;border-color:#111;font-size:9px}
      .k.hold{position:relative}.k.hold:after{content:"HOLD";position:absolute;top:-11px;left:50%;transform:translateX(-50%);font:700 7px/1 ui-monospace,monospace;letter-spacing:.1em;color:#ffe3a0;text-shadow:0 1px 1px #000}
      /* what he can spend: says so, big, beside his card */
      #ready{left:16px;bottom:18px;display:flex;flex-direction:column;gap:6px}
      #ready div{display:none;align-items:center;gap:10px;padding:6px 14px 6px 8px;background:linear-gradient(90deg,rgba(30,20,6,.85),rgba(30,20,6,.0));border-left:3px solid var(--gold);color:#ffe3a0;font:700 15px/1 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;letter-spacing:.2em;text-shadow:0 0 10px rgba(232,194,90,.6),0 1px 2px #000}
      #ready div.on{display:flex;animation:rdy 1s ease-in-out infinite alternate}
      #ready small{font:500 10px ui-monospace,monospace;letter-spacing:.08em;color:#efe6cf;opacity:.85;text-shadow:0 1px 2px #000}
      @keyframes rdy{from{border-left-color:var(--gold);box-shadow:none}to{border-left-color:#fff3c8;box-shadow:-6px 0 18px -6px rgba(232,194,90,.8)}}
      #readyPop{left:50%;top:32%;transform:translate(-50%,-50%);text-align:center;opacity:0;color:#ffe3a0;font:600 clamp(22px,4vw,40px)/1.2 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;letter-spacing:.24em;text-shadow:0 0 18px rgba(232,194,90,.75),0 2px 4px #000}
      #readyPop.show{animation:rpop 2.2s ease-out both}
      #readyPop small{display:block;margin-top:8px;font:500 12px ui-monospace,monospace;letter-spacing:.1em;color:#efe6cf}
      @keyframes rpop{0%{opacity:0;scale:1.4}10%{opacity:1;scale:1}75%{opacity:1}100%{opacity:0}}
      /* a lesson on the first night: what to press, and why */
      #lesson{left:50%;bottom:13vh;transform:translateX(-50%);min-width:min(420px,80vw);max-width:min(560px,90vw);text-align:center;padding:10px 18px 12px;opacity:0;transition:opacity .3s}
      #lesson.show{opacity:1}
      #lesson .t{font-size:20px;letter-spacing:.14em;font-variant:small-caps;margin:2px 0 4px}
      #lesson .t .k{margin-left:8px}
      #lesson .s{font-size:13.5px;line-height:1.45}
      #lesson .n{position:absolute;right:10px;top:7px;font:600 10px ui-monospace,monospace;letter-spacing:.1em;opacity:.55}
      #lesson.done{box-shadow:0 0 0 2px var(--gold),0 8px 24px rgba(0,0,0,.25)}
      #lesson .now{display:block;height:0;overflow:hidden;font:700 13px/1 ui-monospace,monospace;letter-spacing:.3em;color:#8a5a10;transition:height .08s}
      #lesson.cue .now{height:18px;margin-top:4px}#lesson.cue{box-shadow:0 0 0 2px #e8c25a,0 0 22px rgba(232,194,90,.7)}
      #lesson.done .t:after{content:"  ✓";color:#5a7a2a}
      #where{left:50%;top:7vh;transform:translateX(-50%);text-align:center;color:#f4ecd8;opacity:0;transition:opacity .6s;text-shadow:0 1px 3px rgba(0,0,0,.9)}
      #where.show{opacity:1}
      #where .lbl{opacity:.85;color:#f4ecd8}#where .nm{font-size:22px;margin:4px 0 0;letter-spacing:.14em}
      #voice{left:16px;top:120px;max-width:340px;color:#f4ecd8;font-style:italic;font-size:14px;letter-spacing:.05em;text-shadow:0 1px 3px rgba(0,0,0,.85);opacity:0;transition:opacity .3s}
      #voice.show{opacity:1}
      #voice,#taunt{background:linear-gradient(90deg,rgba(14,11,8,.66),rgba(14,11,8,.5) 78%,rgba(14,11,8,0));padding:6px 26px 7px 11px;border-left:2px solid rgba(201,162,58,.75);line-height:1.4;box-sizing:border-box}   /* a line over grass has to be read in a glance */
      #taunt{background:linear-gradient(270deg,rgba(14,11,8,.66),rgba(14,11,8,.5) 78%,rgba(14,11,8,0));border-left:0;border-right:2px solid rgba(110,190,180,.75);padding:6px 11px 7px 26px;right:16px;top:120px;max-width:300px;text-align:right;color:#dff1ee;font-size:14px;letter-spacing:.08em;text-shadow:0 1px 3px rgba(0,0,0,.85);opacity:0;transition:opacity .3s}
      #taunt.show{opacity:1}
      @media (max-height:520px),(max-width:700px){
        #hudL,#hudR{width:min(200px,28vw);padding:5px 8px 6px;top:8px}#hudL{left:8px}#hudR{right:8px}
        .nm{font-size:14px;margin:1px 0 2px}.lbl,.row2,.row2 em{font-size:9px}.row2{margin:3px 0 2px}.bar{height:7px}.thin{height:5px}
        #hudC{display:none}#voice,#taunt{top:84px;font-size:12px;max-width:42vw}
        #hint{gap:2px;font-size:10px;top:auto;bottom:8px}#hint .k{height:18px;min-width:18px;font-size:9px}#hint .g{min-width:44px}
        #ready{bottom:auto;top:92px}#ready div{font-size:12px;padding:4px 10px 4px 6px}
        #rec{padding:12px 16px 10px;max-height:94vh;overflow:auto}#rec h2{font-size:17px}#rec table{font-size:12px;margin:6px 0 8px}#rec td{padding:2px 0}
        #big h1{font-size:clamp(24px,5.2vw,60px);letter-spacing:.15em;padding:0 5vw}
        .rsN,.sbN{white-space:nowrap}
        div#pause.show{display:flex;flex-direction:column}#pause>*{flex:none}#pause .acts{order:1;display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px}#pause .ab{order:0;margin:2px 0 6px}#pause .hd{order:-1}#pause .rest{order:2}#pause .acts .btn{margin:0;padding:11px 13px}
      }
      #rec{left:50%;top:50%;transform:translate(-50%,-50%) rotate(-.6deg);width:min(460px,88vw);padding:22px 26px 18px;opacity:0;transition:opacity .5s;pointer-events:none}
      #rec:not(.show){visibility:hidden;transition:opacity .5s,visibility 0s .5s}#rec:not(.show) .btn{pointer-events:none}#rec.show{opacity:1;pointer-events:auto}
      #rec.aside{left:auto;right:max(3vw,14px);transform:translate(0,-50%) rotate(-.6deg);width:min(400px,50vw)}
      #rec h2{margin:0 0 2px;font-weight:500;letter-spacing:.14em;font-size:22px}
      #rec table{width:100%;border-collapse:collapse;margin:10px 0 12px;font-size:14px}
      #rec td{padding:4px 0;border-bottom:1px dotted rgba(29,24,18,.45)}#rec td+td{text-align:right;font-family:ui-monospace,monospace}
      #rec .stamp{position:absolute;right:18px;top:16px;transform:rotate(8deg);border:3px double var(--red);color:var(--red);padding:3px 10px;font:700 14px ui-monospace,monospace;letter-spacing:.2em;opacity:.85}
      .btn{pointer-events:auto;cursor:pointer;display:inline-block;margin:4px 6px 0 0;padding:6px 12px;border:1px solid var(--ink);background:transparent;font:600 11px ui-monospace,monospace;letter-spacing:.14em;color:var(--ink)}
      .btn:hover{background:var(--ink);color:var(--paper)}
      #pause{left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,92vw);max-height:92vh;overflow:auto;box-sizing:border-box;display:none}
      #pause .ctl{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:4px 12px;align-items:center;margin:8px 0 10px;font:500 12.5px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.04em}#pause .ctl span:nth-child(odd){text-align:right}
      #pause.show{display:block;pointer-events:auto;box-shadow:0 0 0 200vmax rgba(10,8,6,.46)}
      #roster{left:50%;top:50%;transform:translate(-50%,-50%);width:min(760px,94vw);height:min(86vh,720px);box-sizing:border-box;display:none;z-index:45}
      #roster.show{display:flex;flex-direction:column;pointer-events:auto}
      #roster h2{margin:0 0 8px;font-weight:500;letter-spacing:.16em;font-size:18px}
      #roster .tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}#roster .tabs .btn{margin:0}#roster .tabs .btn.on{background:#2a2118;color:#f1e7cf}
      #roster .list{flex:1;overflow:auto;padding-right:8px;border-top:1px solid rgba(42,33,24,.25);border-bottom:1px solid rgba(42,33,24,.25)}
      #roster .sc{font:600 11px ui-monospace,Menlo,monospace;letter-spacing:.2em;text-transform:uppercase;opacity:.7;margin:16px 0 4px}
      #roster .en{padding:8px 0 10px;border-bottom:1px dotted rgba(42,33,24,.3)}#roster .en h4{margin:0 0 3px;font-weight:600;font-size:16px;font-variant:small-caps;letter-spacing:.06em}
      #roster .en .w{font:500 10.5px ui-monospace,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;opacity:.65;margin:5px 0 2px}
      #roster .en p{margin:3px 0;font-size:14px;line-height:1.5}#roster .en p.n{font-style:italic}#roster .en p.c{font-size:12.5px;letter-spacing:.07em}
      #roster .en p b{font:600 10.5px ui-monospace,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;margin-right:6px}
      #roster .blank{opacity:.5}#roster .bl{letter-spacing:.08em}
      #roster .foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px}#roster .foot .lbl{opacity:.7}
      #pause h2{margin:0 0 8px;font-weight:500;letter-spacing:.16em;font-size:18px}
      #pause .btn i{font-style:normal;opacity:.65;margin-left:6px;letter-spacing:.04em;text-transform:none}#pause .btn.warn,#acc .btn.warn{border-color:var(--red);color:var(--red)}
      #pause p{font-size:14px;line-height:1.55;margin:8px 0}
      #load{inset:0;display:grid;place-items:center;align-content:center;gap:12px;background:#14110e;color:#e9e1cc;transition:opacity .6s;pointer-events:auto}
      #load .bar{width:min(320px,70vw);border-color:#e9e1cc}#load .bar i{background:#e9e1cc}
      #flash{inset:0;background:#fff8e8;opacity:0;transition:opacity .25s}
      #bolt{inset:0;background:radial-gradient(ellipse at 50% 20%,#eef2ff,#b9c6f0 70%);opacity:0;mix-blend-mode:screen}
      #entry{right:max(4vw,18px);top:50%;width:min(330px,78vw);padding:16px 20px 14px;opacity:0;transform:translateY(-50%) translateX(26px) rotate(1.2deg);transition:opacity .35s,transform .45s cubic-bezier(.2,.9,.3,1.2)}
      #entry.show{opacity:1;transform:translateY(-50%) rotate(-.8deg)}
      #entry .lbl{font:600 10px ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;opacity:.65}
      #entry h3{margin:2px 0 2px;font-weight:500;font-size:22px;letter-spacing:.14em}
      #entry .pl{font-style:italic;font-size:14px;opacity:.85;margin-bottom:8px;border-bottom:1px solid rgba(29,24,18,.45);padding-bottom:7px}
      #entry .r{display:flex;justify-content:space-between;gap:14px;font-size:15px;line-height:1.75;border-bottom:1px dotted rgba(29,24,18,.35);opacity:0;transform:translateX(-6px);transition:opacity .2s,transform .2s}
      #entry .r.on{opacity:1;transform:none}#entry .r b{font-weight:600;font-variant-numeric:tabular-nums}
      #entry .seal{position:absolute;right:14px;bottom:-16px;width:84px;height:84px;border-radius:50%;border:3px double rgba(142,42,30,.85);color:rgba(142,42,30,.9);display:grid;place-items:center;text-align:center;font:700 10px/1.15 ui-monospace,monospace;letter-spacing:.12em;opacity:0;transform:scale(1.9) rotate(-24deg);background:radial-gradient(circle,rgba(142,42,30,.08),rgba(142,42,30,0) 70%)}
      #entry .seal.on{animation:seal .32s cubic-bezier(.3,1.6,.5,1) forwards}
      @keyframes seal{0%{opacity:0;transform:scale(1.9) rotate(-24deg)}70%{opacity:1;transform:scale(.94) rotate(-13deg)}100%{opacity:.92;transform:scale(1) rotate(-14deg)}}
      .hpfill{width:100%;height:10px;margin:12px auto 2px;border:1px solid var(--ink);position:relative;background:rgba(255,255,255,.35)}
      .hpfill i{position:absolute;inset:0 auto 0 0;width:var(--a);background:linear-gradient(90deg,#c9a04a,#f1d58a);animation:hpup 1.3s .35s cubic-bezier(.3,.8,.3,1) forwards}
      @keyframes hpup{to{width:var(--b)}}
      #choice.stage{background:linear-gradient(0deg,rgba(13,11,9,.78) 0%,rgba(13,11,9,.4) 38%,rgba(13,11,9,0) 62%);align-content:end;padding-bottom:6vh}
      .ui.hide{opacity:0!important}
      #strip{display:flex;gap:5px;justify-content:center;margin-top:6px}
      #stripN{margin-top:5px;font:500 11px ui-monospace,Menlo,monospace;letter-spacing:.1em;opacity:.85}
      #strip i{width:13px;height:5px;border:1px solid rgba(242,234,214,.75);box-sizing:border-box;box-shadow:0 1px 2px rgba(0,0,0,.4)}
      #strip i.done{background:rgba(242,234,214,.85)}#strip i.now{background:var(--gold);border-color:var(--gold)}#strip i.last{width:24px}#strip i.set{width:18px}
      /* the grade: one look for each place, laid over the picture. A vignette and grain that tighten in the big moments; a gilt line round a memory of the Assay */
      #grade{position:fixed;inset:0;pointer-events:none;z-index:5}
      #grade b{position:absolute;inset:0;display:block}
      #grade .grain{inset:-96px;opacity:.05}
      #grade .line{inset:7px;border:1px solid rgba(232,194,90,.55);box-shadow:0 0 0 1px rgba(20,14,8,.25),inset 0 0 0 1px rgba(20,14,8,.25);opacity:0;transition:opacity .8s}
      /* the Assay's calendar: nine beats, the lit day pulsing */
      .acal{display:flex;width:min(92vw,560px);margin:16px auto 0;position:relative;font:600 clamp(7px,1.05vw,10px)/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em;color:rgba(244,236,216,.62);text-shadow:0 1px 2px rgba(0,0,0,.85)}
      .acal span{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;border-top:1px solid rgba(244,236,216,.6);white-space:nowrap}
      .acal i{width:7px;height:7px;margin-top:-4px;border-radius:50%;border:1px solid rgba(244,236,216,.8);background:#1d1812;box-sizing:border-box}
      .acal .past i{background:rgba(244,236,216,.9)}
      .acal .on{color:var(--gold)}.acal .on i{background:var(--gold);border-color:var(--gold);animation:lit 1.5s .5s both}
      .acal.life{width:min(94vw,620px)}.acal.life b{font-weight:500;opacity:.75;letter-spacing:.06em}.acal.life span:last-child i{border-color:var(--gold);box-shadow:0 0 0 2px rgba(201,160,74,.35)}
      #plate{position:fixed;inset:0;opacity:0;transition:opacity .28s;pointer-events:none;background:#0d0b09 center/cover no-repeat}
      #plate.show{opacity:1}#plate.push{animation:push 7s ease-out both}
      #plate:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(20,10,4,0) 42%,rgba(20,10,4,.72) 100%)}
      /* a memory coming up in the middle of a thought: in fast and a little out of true, held, and gone; in a fight only a ghost of it, clear in the middle */
      #glimpse{position:fixed;inset:0;opacity:0;pointer-events:none;background:center/cover no-repeat;transition:opacity .5s ease-in,filter .5s;filter:sepia(.35) blur(6px) brightness(1.5)}
      #glimpse.show{opacity:1;transition:opacity .14s ease-out,filter .5s ease-out;filter:sepia(.22) contrast(1.05)}#glimpse.push{animation:push 5s ease-out both}
      #glimpse.dim{z-index:10}#glimpse.dim.show{filter:sepia(.3) brightness(.62) contrast(1.05)}#glimpse.dim.lit.show{filter:sepia(.2) brightness(1.5) contrast(.95)}#glimpse.dim.lit:after{opacity:.55}
      #glimpse:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(24,12,4,0) 34%,rgba(24,12,4,.86) 100%)}
      #glimpse.ghost.show{opacity:.42}#glimpse.ghost{mix-blend-mode:screen;-webkit-mask-image:radial-gradient(ellipse at 50% 58%,transparent 26%,#000 74%);mask-image:radial-gradient(ellipse at 50% 58%,transparent 26%,#000 74%)}#glimpse.ghost:after{display:none}
      @keyframes push{from{transform:scale(1)}to{transform:scale(1.07)}}
      .acal u{position:absolute;top:-6px;width:3px;height:11px;margin-left:-1.5px;background:var(--gold);animation:lit 1.5s .5s both}
      @keyframes lit{0%{box-shadow:0 0 0 0 rgba(232,194,90,0)}35%{box-shadow:0 0 0 7px rgba(232,194,90,.5)}100%{box-shadow:0 0 0 2px rgba(232,194,90,.28)}}
      #big.tr-strip:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 72%,rgba(232,194,90,.6),rgba(232,194,90,0) 70%);animation:wash 1.7s ease-out both}
      #big.tr-strip .acal{animation:slide 1.1s cubic-bezier(.2,.8,.2,1) both}
      @keyframes wash{from{opacity:1}to{opacity:0}}
      @keyframes slide{from{transform:translateX(18vw);opacity:0}to{transform:none;opacity:1}}
      /* a memory from below: soot over the picture, ash falling */
      #choice.ash{background:rgba(13,11,9,.72)}
      #ash{position:absolute;inset:0;overflow:hidden;pointer-events:none;display:none}
      #choice.ash #ash{display:block}
      #choice h3,#choice .sub,#slips{position:relative;z-index:1}
      #ash i{position:absolute;top:-3vh;border-radius:50%;background:#c9c9d0;animation:ash linear infinite}
      @keyframes ash{from{transform:translate(0,0)}to{transform:translate(var(--dx,3vw),108vh)}}
      @media (prefers-reduced-motion:reduce){#ash i,.acal .on i,.acal u,#big.tr-strip:before,#big.tr-strip .acal{animation:none}}
      #mem{left:50%;top:84px;transform:translateX(-50%);text-align:center;max-width:min(560px,max(200px,calc(100vw - 690px)));color:#f2ead6;font:500 11.5px/1.8 ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;text-shadow:0 1px 2px rgba(0,0,0,.8);opacity:.9}
      #mem span{display:inline-block;margin:0 5px 3px 0;padding:0 5px;border:1px solid rgba(242,234,214,.5)}
      #mem .w{border-color:var(--gilt);color:#ffd98a}#mem .h{border:0;opacity:.7;padding:0}
      #choice.pad .k.no,#choice.touch .k.no{display:none}#choice.touch .slip .no~h4{padding-right:0}#choice.touch .slip .tg{margin-right:0}
      #choice{inset:0;display:none;place-items:center;align-content:center;gap:14px;background:rgba(13,11,9,.55);text-align:center}
      #choice.show{display:grid;pointer-events:auto}
      #choice h3{margin:0;font-weight:500;font-size:clamp(18px,3vw,30px);letter-spacing:.2em;color:#f4ecd8;text-shadow:0 2px 8px rgba(0,0,0,.7)}
      #choice .sub{color:#e6dcc4;font-style:italic;font-size:clamp(12px,1.6vw,16px);letter-spacing:.06em;text-shadow:0 1px 4px rgba(0,0,0,.8)}
      #slips{display:flex;gap:16px;justify-content:center;align-items:stretch;flex-wrap:wrap;max-width:96vw}
      .slip{display:flex;flex-direction:column;justify-content:flex-start;pointer-events:auto;cursor:pointer;position:relative;width:min(250px,29vw);text-align:left;padding:14px 16px 14px;transition:transform .12s,box-shadow .12s;font-family:inherit;color:var(--ink)}
      .slip:nth-child(odd){transform:rotate(-.7deg)}.slip:nth-child(even){transform:rotate(.6deg)}
      .slip.on,.slip:hover{transform:translateY(-8px) rotate(0);box-shadow:0 0 0 2px var(--gilt),0 14px 30px rgba(0,0,0,.45)}
      .slip .no{position:absolute;right:10px;top:8px}.slip .no~h4{padding-right:28px}
      .slip .tg{display:block;font:600 10px ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin:0 22px 3px 0}.slip p b{display:block;margin-top:5px;font-weight:600}
      .slip h4{margin:2px 0 6px;font-weight:500;font-size:19px;letter-spacing:.05em;font-variant:small-caps}
      .slip q{display:block;font-style:italic;font-size:14px;line-height:1.4;margin:0 0 8px;opacity:.85;quotes:"“" "”"}
      .slip p{margin:0;font-size:14.5px;line-height:1.45;border-top:1px dotted rgba(29,24,18,.5);padding-top:7px}
      .slip .use{display:block;margin-top:8px;padding-top:6px;border-top:1px solid rgba(29,24,18,.18);font-size:13.5px;line-height:2;opacity:.95}
      .slip .use:before{content:"IN A FIGHT";display:block;font:600 10px/1.4 ui-monospace,monospace;letter-spacing:.14em;opacity:.6}
      #book{inset:0;display:none;place-items:center;pointer-events:none}
      #book.show{display:grid}
      #book .pages{pointer-events:auto;display:grid;grid-template-columns:1fr 1fr;width:min(880px,94vw);max-height:92vh;transform:rotate(-.4deg);box-shadow:0 18px 50px rgba(0,0,0,.6)}
      #book .pg{padding:16px 22px 14px;overflow:auto;max-height:92vh;box-sizing:border-box;border:1px solid #8d7f62;background:linear-gradient(180deg,var(--paper),var(--paper2))}
      #book .pg+.pg{border-left:0;box-shadow:inset 14px 0 18px -14px rgba(0,0,0,.35)}
      #book h2{margin:2px 0 2px;font-weight:500;letter-spacing:.14em;font-size:21px}
      #book .rule{border:0;border-top:1px solid var(--gilt);margin:8px 0 10px}
      #book table{width:100%;border-collapse:collapse;font-size:14px;margin:4px 0 10px}
      #book td{padding:2.5px 0;border-bottom:1px dotted rgba(29,24,18,.4);vertical-align:top}
      #book td:first-child{width:46%;opacity:.8;font:600 11px/1.9 ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase}
      #book tr.shut td{opacity:.38}
      #book tr.open td{opacity:1}
      #book .ent{font-size:14px;line-height:1.5;margin:0 0 5px;padding-bottom:5px;border-bottom:1px dotted rgba(29,24,18,.35)}
      #book .ent b{font:600 10px ui-monospace,monospace;letter-spacing:.1em;margin-right:6px}
      #book .ent.broken{opacity:.72}
      #book .mems span{display:inline-block;margin:0 5px 5px 0;padding:2px 7px;border:1px solid rgba(29,24,18,.6);font:600 11px ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase}
      #book .mems span.no{opacity:.3;border-style:dashed}
      #book .mrow{font-size:12.5px;line-height:1.4;margin:0 0 4px}#book .mrow b{font:600 10.5px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;margin-right:7px}#book .mrow.no{opacity:.7}#book .mrow.no b{border-bottom:1px dashed currentColor}
      #book .btn.go{display:block;width:100%;box-sizing:border-box;margin:4px 0 6px;background:var(--ink);color:var(--paper);padding:12px 14px;font-size:15px;letter-spacing:.16em;text-align:center}#book .btn.go:hover{background:#3a2f22}
      #pause .btn.sel{outline:2px solid #c9a23a;outline-offset:2px}
      #book .btn.sel{outline:2px solid #c9a23a;outline-offset:2px}#book .btn.go.sel{outline-color:#e8c25a}
      #book .btn .k{margin:0 0 0 8px;height:20px;min-width:20px;font-size:10px}
      #book .acct{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px;font-size:13px}#book .acct .btn{margin:0 0 0 auto;font-size:10.5px;padding:5px 9px}#book .acct .btn i,#book .btn.go i{font-style:normal;opacity:.6;margin-left:6px;text-transform:none;letter-spacing:.04em}
      #book .prac{display:grid;grid-template-columns:1fr;gap:4px;margin:4px 0 8px}#book .prac .btn{margin:0;text-align:left;font-size:12px;padding:7px 10px;text-transform:none;letter-spacing:.06em}#book .prac .btn i{font-style:normal;opacity:.6;margin-left:6px}
      #book .foot{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}
      #book .small{font-size:13.5px;line-height:1.5;opacity:.85;margin:6px 0}
      #deskhint{left:18px;top:16px;color:#eadfc6;text-shadow:0 1px 4px rgba(0,0,0,.9);display:none}
      #deskhint.show{display:block}
      #deskhint .t{font-size:clamp(18px,2.4vw,26px);letter-spacing:.2em;font-weight:500}
      #deskhint .s{font-style:italic;font-size:clamp(12px,1.4vw,15px);letter-spacing:.04em;opacity:.85;margin:2px 0 8px}
      #deskhint .how{font:500 12px/1.9 ui-monospace,Menlo,monospace;letter-spacing:.06em;opacity:.85}
      #hubp{left:50%;bottom:7vh;z-index:22;transform:translateX(-50%);text-align:center;color:#f2ead6;text-shadow:0 1px 3px rgba(0,0,0,.9);opacity:0;transition:opacity .2s}
      @media (orientation:portrait) and (pointer:coarse){#hubp{bottom:112px}}
      #hubp.show{opacity:1}#hubp:not(.show){visibility:hidden;transition:opacity .2s,visibility 0s .2s}
      #hubp .nm,#hubp .note{text-shadow:0 0 3px #000,0 0 8px rgba(0,0,0,.95),0 1px 14px rgba(0,0,0,.8)}
      #hubp .nm{font-size:clamp(18px,2.4vw,24px);margin:0 0 6px;letter-spacing:.08em}
      #hubp .note{font-style:italic;font-size:15px;max-width:min(560px,86vw);margin:0 auto;line-height:1.45}
      #hubp button{pointer-events:auto;cursor:pointer;display:inline-flex;align-items:center;gap:10px;padding:7px 14px 7px 8px;background:rgba(20,15,10,.72);border:1px solid rgba(232,194,90,.6);color:#f2ead6;font:600 13px ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase}
      #hubp button:hover{background:rgba(60,44,20,.85)}
      #rsub{left:50%;bottom:8vh;transform:translateX(-50%);width:min(820px,88vw);text-align:center;color:#f4ecd8;opacity:0;transition:opacity .25s;text-shadow:0 1px 3px rgba(0,0,0,.9),0 0 16px rgba(0,0,0,.5)}
      #rsub.show{opacity:1}
      #rsub .who{font:600 12px ui-monospace,Menlo,monospace;letter-spacing:.26em;text-transform:uppercase;color:var(--gilt);margin-bottom:6px}
      #rsub .t{display:inline-block;font-size:clamp(16px,2.1vw,22px);line-height:1.5;letter-spacing:.02em;padding:6px 16px;background:radial-gradient(ellipse at center,rgba(8,6,4,.62),rgba(8,6,4,.38) 60%,rgba(8,6,4,0) 100%)}
      #rsub.narr .t{font-style:italic;color:#eadfc8}
      #rsub.caps .t{letter-spacing:.09em;font-size:clamp(14px,1.8vw,19px)}
      #rsub.caps em{font-style:italic;color:#f6e2b0}
      #rsub.hint .t{display:inline-block;font:500 13px/1.6 ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;background:rgba(14,10,8,.7);border:1px solid rgba(232,194,90,.5);padding:8px 14px}
      #rbar{right:16px;top:14px;color:#eadfc6;font:500 12px/1.9 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-shadow:0 1px 3px rgba(0,0,0,.9);opacity:0;transition:opacity .3s;text-align:right}
      #rbar.show{opacity:.85}
      #rbar .nm{font:500 clamp(13px,1.5vw,16px) Georgia,serif;letter-spacing:.2em;text-transform:uppercase}
      #hubp .seen.new{opacity:1;color:#e8c25a}
      #hubp .seen{text-shadow:0 0 3px #000,0 0 8px rgba(0,0,0,.95);display:block;margin-top:6px;font:500 11px ui-monospace,monospace;letter-spacing:.12em;opacity:.65;text-transform:uppercase}
      #deskhint .btn{color:#eadfc6;border-color:#eadfc6}#deskhint .btn:hover{background:#eadfc6;color:#1d1812}
      @media (max-height:520px),(max-width:700px){
        #mem{top:8px;font-size:8px;max-width:calc(100vw - 2 * min(200px,28vw) - 172px)}
        #slips{gap:8px;margin-top:4px}.slip{padding:8px 10px;width:min(200px,30vw)}.slip.on,.slip:hover{transform:translateY(-4px) rotate(0)}.slip h4{font-size:14px;margin:0 0 3px;min-height:22px}.slip q{font-size:10.5px;margin-bottom:4px}.slip p{font-size:10.5px;padding-top:4px}
        #choice{gap:6px}#book .pg{padding:10px 12px}#book h2{font-size:15px}#book table,#book .ent{font-size:11px}
      }
      @media (max-width:700px) and (orientation:portrait){#book .pages{grid-template-columns:1fr;overflow:auto}#book .pg{max-height:none}#book .pg+.pg{order:-1;border-left:1px solid #8d7f62;border-bottom:0}.slip{width:86vw}}
      .thin.half{background-image:linear-gradient(90deg,transparent 49.4%,rgba(29,24,18,.75) 49.4% 50.6%,transparent 50.6%)}
      #elMark.on{background:var(--gilt);border-color:var(--gilt);color:var(--ink);animation:elp .7s ease-in-out infinite alternate}
      @keyframes elp{from{box-shadow:0 0 0 0 rgba(201,160,74,.0)}to{box-shadow:0 0 0 4px rgba(201,160,74,.45)}}
      /* ELEVEN: the furnace under the picture, the count in chalk over it */
      #eleven{inset:0;opacity:0;transition:opacity .18s;background:linear-gradient(0deg,rgba(255,96,24,.5),rgba(255,96,24,.12) 34%,rgba(0,0,0,0) 60%),radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 36%,rgba(8,5,3,.82) 100%)}
      #eleven.show{opacity:1}
      #eleven:before,#eleven:after{content:"";position:absolute;left:0;right:0;height:8.5vh;background:#0b0907}
      #eleven:before{top:0}#eleven:after{bottom:0}
      #count{inset:0;display:none}
      #count.show{display:block}
      #count b{position:absolute;transform:translate(-50%,-50%) rotate(var(--r,-3deg));font:700 clamp(48px,13vw,170px)/1 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;letter-spacing:.06em;color:#f1eada;filter:url(#chalk);text-shadow:0 0 1px #f1eada,3px 4px 0 rgba(12,9,7,.55);animation:cnt .11s cubic-bezier(.2,1.6,.4,1) both;white-space:nowrap}
      #count b.last{font-size:clamp(64px,20vw,270px);letter-spacing:.1em;animation:cnt .16s cubic-bezier(.2,1.6,.4,1) both}
      #count b.inv{color:#12100e;text-shadow:0 0 1px #12100e}
      @keyframes cnt{from{scale:2.1;opacity:.2}to{scale:1;opacity:1}}
      #tally{left:50%;bottom:11vh;transform:translateX(-50%);display:none;gap:7px;filter:url(#chalk)}
      #tally.show{display:flex}
      #tally i{width:5px;height:34px;background:#f1eada;opacity:.16;transform:rotate(var(--r,4deg));border-radius:2px}
      #tally i.on{opacity:.95}#tally i.gap{margin-right:13px}
      #imp{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;display:none;mix-blend-mode:difference}
      #imp.show{display:block}
      .lab{left:50%;bottom:12px;transform:translateX(-50%);color:#efe6cf;font:500 10px ui-monospace,monospace;letter-spacing:.14em;opacity:.6}
    `;
    document.head.appendChild(css);
    const el = (id, html, cls = '') => { const d = document.createElement('div'); d.id = id; d.className = 'ui ' + cls; d.innerHTML = html; document.body.appendChild(d); return d; };
    this.load = el('load', `<div class="lbl" style="opacity:.8">SOOTBORN · THE ASSAY</div><div class="nm" style="font-size:20px">Opening the ledger</div><div class="bar"><i style="width:0%"></i></div><div class="lbl" id="loadmsg" style="opacity:.6">&nbsp;</div>`);
    this.plateEl = document.createElement('div'); this.plateEl.id = 'plate'; document.body.appendChild(this.plateEl); this.plates = {};
    this.glimEl = document.createElement('div'); this.glimEl.id = 'glimpse'; document.body.appendChild(this.glimEl); this.glimT = [];
    // the grade sits over the picture and under everything written on it
    this.gradeEl = document.createElement('div'); this.gradeEl.id = 'grade'; this.gradeEl.innerHTML = '<b class="vig"></b><b class="grain"></b><b class="line"></b>'; document.body.appendChild(this.gradeEl);
    { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), d = g.createImageData(96, 96);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * Math.random() * 255; }
      g.putImageData(d, 0, 0); this.gradeEl.querySelector('.grain').style.backgroundImage = `url(${c.toDataURL()})`; }
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.veil = el('veil', ''); this.veil.after(this.glimEl);
    this.bloom = el('bloom', '');
    this.flashEl = el('flash', ''); this.boltEl = el('bolt', ''); this.entryEl = el('entry', '', 'card');
    this.L = el('hudL', `<div class="lbl">You · Cadet · House Violet</div><div class="nm">Sorrel</div><div class="row2"><span>Health</span><b class="hpN"></b></div><div class="bar ticks"><u></u><i></i></div><div class="row2"><span>Reserve</span><em class="rsN"></em></div><div class="bar thin half"><i></i></div>`, 'card');
    this.R = el('hudR', `<div class="lbl">Captain · House Teal</div><div class="nm">Vant</div><div class="row2"><b class="hpN"></b><span>Health</span></div><div class="bar ticks"><u></u><i></i></div><div class="row2"><em class="sbN"></em><span class="sb">Guard</span></div><div class="bar thin"><i></i></div>`, 'card');
    this.C = el('hudC', `<div class="lbl">The Ford</div><div class="lbl" style="font-size:10px;opacity:.8">Single combat for the crossing</div><div id="strip"></div><div id="stripN"></div>`);
    this.memEl = el('mem', '');
    this.choiceEl = el('choice', '');
    this.bookEl = el('book', '');
    this.deskEl = el('deskhint', ''); this.hubEl = el('hubp', ''); this.subEl = el('rsub', ''); this.barEl = el('rbar', '');
    this.cap = el('cap', '');
    this.big = el('big', '');
    this.hintEl = el('hint', '');
    this.readyEl = el('ready', '<div id="rB"></div><div id="rE"></div>'); this.readyPop = el('readyPop', '');
    this.lessonEl = el('lesson', '', 'card'); this.whereEl = el('where', '');
    this.mode = 'keyboard';
    try { this.ctlOpen = localStorage.getItem('gar.ctl') === '1'; } catch { this.ctlOpen = false; }
    this.voiceEl = el('voice', ''); this.tauntEl = el('taunt', '');
    this.rec = el('rec', '', 'card');
    this.pauseEl = el('pause', '', 'card');
    this.rosterEl = el('roster', '', 'card');
    this.elEl = el('eleven', ''); this.countEl = el('count', ''); this.tallyEl = el('tally', Array.from({ length: 11 }, (_, i) => `<i class="${i % 5 === 4 ? 'gap' : ''}" style="--r:${(Math.sin(i * 7.3) * 7).toFixed(1)}deg;height:${30 + (i * 5) % 9}px"></i>`).join(''));
    // a rough edge for anything drawn in chalk
    const sv = document.createElement('div'); sv.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    sv.innerHTML = '<svg width="0" height="0"><filter id="chalk" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/><feComposite in="d" in2="n" operator="arithmetic" k1="1.5" k2="0.25" k3="0" k4="0"/></filter></svg>';
    document.body.appendChild(sv);
    this.impEl = document.createElement('canvas'); this.impEl.id = 'imp'; document.body.appendChild(this.impEl);
    this.hud(false);
  }
  progress(f, msg) { this.load.querySelector('i').style.width = (f * 100).toFixed(0) + '%'; if (msg) this.load.querySelector('#loadmsg').textContent = msg; }
  loaded() { this.load.style.opacity = 0; setTimeout(() => this.load.remove(), 700); }
  hud(v) { this.hudOn = v; for (const e of [this.L, this.R, this.C, this.hintEl, this.memEl, this.readyEl]) e.classList.toggle('hide', !v); }
  bars(k, v) {
    const set = (card, hp, sub) => { const [u, i] = card.querySelectorAll('.bar.ticks u, .bar.ticks i'); i.style.width = (hp * 100) + '%'; u.style.width = (hp * 100) + '%'; card.querySelector('.thin i').style.width = (sub * 100) + '%'; };
    set(this.L, k.hp / k.maxHp, k.fury / 100); set(this.R, v.hp / v.maxHp, Math.max(0, v.poise / v.maxPoise));
    this.L.querySelector('.hpN').textContent = `${Math.max(0, Math.ceil(k.hp))} / ${k.maxHp}`;
    const rs = this.L.querySelector('.rsN'), f = k.fury;
    rs.textContent = f >= 100 ? 'Full: ELEVEN ready' : f >= 50 ? 'Half: Breach ready' : innerHeight < 520 || innerWidth < 700 ? '½ Breach · full ELEVEN' : 'Breach at ½ · ELEVEN at full'; rs.classList.toggle('hot', f >= 50);
    this.R.querySelector('.hpN').textContent = `${Math.max(0, Math.ceil(v.hp))} / ${v.maxHp}`;
    const sb = this.R.querySelector('.sbN'), sk = this.subKind;
    sb.textContent = sk === 'guard' ? (v.poise <= 0 ? 'Broken: hit him now' : 'Break it to stagger him') : sk === 'count' ? `${Math.max(0, Math.round(v.poise))} of ${v.maxPoise}` : '';
    this.ready(k.fury);
  }
  // ELEVEN: the furnace comes up under the picture; each blow is counted in chalk
  eleven(on) { this.elEl.classList.toggle('show', on); this.countEl.classList.toggle('show', on); this.tallyEl.classList.toggle('show', on); if (on) { this.countEl.innerHTML = ''; this.tallyEl.querySelectorAll('i').forEach(e => e.classList.remove('on')); } }
  count(word, i, last) {
    const spots = [[26, 30], [74, 32], [24, 66], [76, 64], [30, 28], [72, 68], [22, 40], [78, 36], [28, 70], [70, 26]];
    const [x, y] = last ? [50, 46] : spots[i % spots.length];
    this.countEl.innerHTML = `<b class="${last ? 'last' : ''}" style="left:${x}%;top:${y}%;--r:${last ? -2 : ((i * 37) % 13) - 6}deg">${word}</b>`;
    this.tallyEl.querySelectorAll('i').forEach((e, k) => e.classList.toggle('on', k <= i));
  }
  countInk(dark) { this.countEl.firstChild?.classList.toggle('inv', dark); }
  // the impact frame's line work: chalk strokes thrown out from where the blow landed
  impact(x, y, k = 1) {
    const c = this.impEl, w = c.width = Math.round(innerWidth / 2), h = c.height = Math.round(innerHeight / 2), g = c.getContext('2d');
    g.clearRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineCap = 'round';
    const cx = x / 2, cy = y / 2, R = Math.hypot(w, h), n = Math.round(22 + 16 * k);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.25, r0 = (0.07 + Math.random() * 0.1) * R * (1.1 - 0.2 * k), r1 = r0 + (0.2 + Math.random() * 0.8) * R;
      g.lineWidth = 0.6 + Math.random() * Math.random() * 7 * k; g.globalAlpha = 0.5 + Math.random() * 0.5;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke();
    }
    c.classList.add('show');
  }
  impactOff() { this.impEl.classList.remove('show'); }
  caption(text, dur = 3) {
    clearTimeout(this.capT); clearInterval(this.capI);
    { const v = Voice.play(null, text, 'cap'); if (v && dur > 0) dur = Math.max(dur, v + 0.3); } this.remember(null, text);
    const c = this.cap; c.textContent = ''; c.classList.add('show');
    let n = 0; this.capI = setInterval(() => { n += 2; c.textContent = text.slice(0, n); if (n >= text.length) clearInterval(this.capI); }, 18);
    if (dur > 0) this.capT = setTimeout(() => c.classList.remove('show'), dur * 1000);
  }
  clearCaption() { clearInterval(this.capI); this.cap.classList.remove('show'); Voice.stop('cap'); this.forget(); }
  // tr: how the card arrives. 'strip' is the jump into the Assay (a gold wash, the calendar sliding in);
  // inside the Assay the lit day only pulses.
  card(title, sub, dur = 0, extra = '', tr = '') {
    this.voiceEl?.classList.remove('show'); this.tauntEl?.classList.remove('show');   /* a line left over from the fight does not sit across a title */
    this.big.innerHTML = `${title ? `<h1>${title}</h1>` : ''}${sub ? `<hr><p>${sub}</p>` : ''}${extra}`;
    this.big.classList.remove('tr-strip'); if (tr === 'strip' && !this.still) { void this.big.offsetWidth; this.big.classList.add('tr-strip'); }
    this.big.classList.add('show');
    clearTimeout(this.bigT); if (dur) this.bigT = setTimeout(() => this.big.classList.remove('show'), dur * 1000);
  }
  hideCard() { this.big.classList.remove('show'); }
  // The Assay's calendar strip, as every Assay card carries it: nine beats. A day between two beats is a gilt tick on the line.
  cal(day, night = false) {
    const B = [[1, 1, 'NIGHT 1'], [3, 0, 'DAY 3'], [19, 0, 'DAY 19'], [25, 1, 'NIGHT 25'], [26, 0, 'DAY 26'], [28, 1, 'NIGHT 28'], [31, 0, 'DAY 31'], [40, 0, 'DAY 40'], [50, 0, 'LAST DAY']];
    let k = B.findIndex(b => b[0] === day && !!b[1] === !!night); if (k < 0) k = B.findIndex(b => b[0] === day);
    let tick = '';
    if (k < 0) { let j = 0; while (j < B.length - 2 && B[j + 1][0] <= day) j++; const f = Math.min(1, Math.max(0, (day + (night ? 0.5 : 0) - B[j][0]) / (B[j + 1][0] - B[j][0]))); tick = `<u style="left:${((j + 0.5 + f) / B.length * 100).toFixed(2)}%"></u>`; }
    return `<div class="acal">${B.map((b, i) => `<span class="${i === k ? 'on' : b[0] < day ? 'past' : ''}"><i></i>${b[2]}</span>`).join('')}${tick}</div>`;
  }
  // His life, on one line: where in it this is. Every jump in time carries it (the desk, a run, a memory, the ring), and the last mark,
  // where he is remembering from, is always ringed. The years are the story's, counted as it counts them, from the furnace; the strip is OURS
  life(k) {
    const B = [['CINDERWELL', 'before'], ['THE FURNACE', 'year 0'], ['THE PIT', 'to year 4'], ['THE ASSAY', 'year 4'], ['THE RING', 'years 4 to 6'], ['THE DESK', 'year 9']];
    return `<div class="acal life">${B.map(([a, b], i) => `<span class="${i === k ? 'on' : i < k ? 'past' : ''}"><i></i>${a}<b>${b}</b></span>`).join('')}</div>`;
  }
  // something he has seen before, for the length of a phrase: a still of the game's own scene (plates/), under the words. Nothing to show
  // (the pictures live beside the page, not in it) is nothing shown
  plate(name) {
    const e = this.plateEl; if (!name) { e.classList.remove('show'); return; }
    this.loadPlates([name]); if (!this.plates[name].ok) return;
    e.style.backgroundImage = `url(plates/${name}.webp)`; e.classList.remove('push'); if (!this.still) { void e.offsetWidth; e.classList.add('push'); } e.classList.add('show');
  }
  // a thought that calls something up: the still comes on the word, if it is his to remember (this.has, set by the game)
  remember(who, text, len = 0) {
    this.forget(); if (who || !text) return;
    const L = Voice.len(null, text) || len || Math.max(2.6, text.length * 0.05);
    for (const [name, at, secs, from] of called(text)) { if (from && !this.has?.(from)) continue; this.loadPlates([name]); this.glimT.push(setTimeout(() => this.glimpse(name, secs), Math.max(120, at * L * 1000 - 80))); }
  }
  forget() { for (const x of this.glimT) clearTimeout(x); this.glimT.length = 0; this.glimEl.classList.remove('show'); }
  glimpse(name, secs = 1.6, tries = 4, dim = false) {
    this.loadPlates([name]); const e = this.glimEl;
    if (!this.plates[name].ok) { if (tries > 0) this.glimT.push(setTimeout(() => this.glimpse(name, secs, tries - 1, dim), 160)); return; }
    if (this.plateEl.classList.contains('show')) return;   /* the scene is already showing him one */
    e.style.backgroundImage = `url(plates/${name}.webp)`; e.classList.toggle('ghost', !dim && !!this.fighting?.()); e.classList.toggle('dim', !!dim); e.classList.toggle('lit', dim === 'lit');   /* dim: behind the words of a card */ e.classList.remove('push'); if (!this.still) { void e.offsetWidth; e.classList.add('push'); } e.classList.add('show');
    this.glimT.push(setTimeout(() => e.classList.remove('show'), secs * 1000));
  }
  loadPlates(names) { for (const n of names) if (!this.plates[n]) { const im = this.plates[n] = new Image(); im.onload = () => { im.ok = true; }; im.src = `plates/${n}.webp`; } }
  // the look of the place. name: assay | grey | ford | night | spire
  attach(canvas) { this.canvas = canvas; }
  grade(name) {
    const G = { assay: ['saturate(1.1) contrast(1.03)', '24,16,8', 0.3, 0.045, 1], grey: ['saturate(.98) contrast(1.04)', '18,18,20', 0.36, 0.055, 1],
      ford: ['sepia(.08) saturate(1.16) contrast(1.05)', '30,10,28', 0.46, 0.05, 1], night: ['saturate(.92) contrast(1.08)', '3,5,16', 0.6, 0.055, 1],
      storm: ['saturate(.86) contrast(1.12)', '6,10,18', 0.52, 0.06, 1],
      spire: ['saturate(.82) brightness(1.05) contrast(1.02)', '10,16,30', 0.3, 0, 0],
      before: ['sepia(.16) saturate(.92) contrast(1.06)', '22,10,4', 0.5, 0.06, 1] }[name];
    if (!G || this.gradeName === name) return; this.gradeName = name; this.G = G;
    if (this.canvas) this.canvas.style.filter = G[0];
    this.gradeEl.querySelector('.line').style.opacity = G[4];
    this.tight = -1; this.tension(0, 0);
  }
  // k: 0 at rest, 1 in the biggest moments. The vignette closes and the grain coarsens. t: the clock, for the grain's step.
  tension(k, t) {
    const G = this.G; if (!G) return;
    if (Math.abs(k - this.tight) > 0.015) {
      this.tight = k;
      this.gradeEl.querySelector('.vig').style.background = `radial-gradient(ellipse at 50% 46%,rgba(${G[1]},0) ${(60 - k * 20).toFixed(1)}%,rgba(${G[1]},${(G[2] + k * 0.3).toFixed(3)}) 122%)`;
      this.gradeEl.querySelector('.grain').style.opacity = (G[3] * (1 + k * 1.3)).toFixed(3);
    }
    // the grain steps at twelve a second, with the animation
    const f = this.still ? 0 : Math.floor(t * 12); if (f !== this.grainF) { this.grainF = f; this.gradeEl.querySelector('.grain').style.transform = `translate(${(f * 37) % 96}px,${(f * 61) % 96}px)`; }
  }
  fin(name, l1, l2) { { const a = Voice.play(null, l1, 'fin'); if (a) setTimeout(() => Voice.play(null, l2, 'fin'), (a + 0.15) * 1000); }
    this.card(name, l1, 3.6, `<p style="font-style:normal;letter-spacing:.14em;font-size:clamp(12px,1.6vw,17px);opacity:.9">${l2}</p>`); }
  // his line under his panel and the other man's under his, wherever the panels end on this screen
  under(e, pan) { const r = pan.getBoundingClientRect(); if (r.height) e.style.top = Math.round(r.bottom + 8) + 'px'; }
  // his thought sits under his card, and under whatever else is written there: the controls chip, and on a small screen the reserve's prompt
  placeVoice() { this.under(this.voiceEl, this.L); for (const e of [this.hintEl, this.readyEl]) { const h = e.getBoundingClientRect(); if (h.height > 4 && h.bottom < innerHeight * 0.62 && h.bottom + 8 > parseFloat(this.voiceEl.style.top || 0)) this.voiceEl.style.top = Math.round(h.bottom + 8) + 'px'; } }
  voice(t, d = 3.2, who = null) { this.remember(who, t); { const v = Voice.play(who, t, 'bark'); if (v) d = Math.max(d, v + 0.3); } this.placeVoice(); this.voiceEl.textContent = t; this.voiceEl.classList.add('show'); clearTimeout(this.vT); this.vT = setTimeout(() => this.voiceEl.classList.remove('show'), d * 1000); }
  // a foe's shout over the fight; `who` (his name) lets it be heard in his own voice if it was recorded
  taunt(t, d = 2.4, who = null) { if (who) { const v = Voice.play(who, t, 'taunt'); if (v) d = Math.max(d, v + 0.3); } this.under(this.tauntEl, this.R); this.tauntEl.textContent = t; this.tauntEl.classList.add('show'); clearTimeout(this.tT); this.tT = setTimeout(() => this.tauntEl.classList.remove('show'), d * 1000); }
  setVeil(v) { this.veil.classList.toggle('show', v); }
  setBloom(v) { this.bloom.classList.toggle('show', v); }
  // the colour going out of the world as a memory breaks (and back when the desk is lit again)
  drain(v) {
    const c = this.canvas; if (!c) return; const base = this.G?.[0] || '';
    c.style.transition = v ? 'filter 2.6s ease-in' : 'none'; c.style.filter = v ? `${base} grayscale(.9) brightness(.7) contrast(1.1)` : base;
    if (!v) requestAnimationFrame(() => { c.style.transition = ''; });
  }
  hurt() { const f = this.flashEl; f.style.transition = 'none'; f.style.background = '#b3261a'; f.style.opacity = 0.22; requestAnimationFrame(() => { f.style.transition = 'opacity .3s'; f.style.opacity = 0; setTimeout(() => (f.style.background = ''), 320); }); }
  // lightning on the screen: the first stroke, then the return strokes after it
  bolt(k = 0.4) {
    if (this.still) k *= 0.4; const e = this.boltEl, n = 2 + (Math.random() * 2 | 0);
    for (let i = 0; i < n; i++) setTimeout(() => { e.style.transition = 'none'; e.style.opacity = (k * (i ? 0.55 + Math.random() * 0.35 : 1)).toFixed(3); requestAnimationFrame(() => { e.style.transition = 'opacity .16s'; e.style.opacity = 0; }); }, i * (60 + Math.random() * 90));
  }
  // the clerk's entry for a day: rows written in one by one, then the seal. o null puts it away
  tally(o) {
    const e = this.entryEl; if (!o) { e.classList.remove('show'); clearInterval(this.entryI); return; }
    e.innerHTML = `<div class="lbl">The Count · ${o.day}</div><h3>${o.title}</h3><div class="pl">${o.place}${o.hour ? ', ' + o.hour : ''}</div>${o.rows.map(([a, b]) => `<div class="r"><span>${a}</span><b>${b}</b></div>`).join('')}${o.bar ? `<div class="hpfill"><i style="--a:${(o.bar[0] * 100).toFixed(1)}%;--b:${(o.bar[1] * 100).toFixed(1)}%"></i></div>` : ''}${o.seal === false ? '' : '<div class="seal">ENTERED<br>· E.S. ·</div>'}`;
    void e.offsetWidth; e.classList.add('show');
    const rows = [...e.querySelectorAll('.r')]; let i = 0; clearInterval(this.entryI);
    this.entryI = setInterval(() => { if (i < rows.length) rows[i++].classList.add('on'); else clearInterval(this.entryI); }, 220);
  }
  tallyStamp() { this.entryEl.querySelectorAll('.r').forEach(r => r.classList.add('on')); this.entryEl.querySelector('.seal')?.classList.add('on'); }
  flash() { const f = this.flashEl; f.style.transition = 'none'; f.style.opacity = 0.85; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; }); }
  pop(text, x, y, cls = '') {
    if ((this.pops = (this.pops || 0) + 1) > 28) { this.pops--; return; }
    const d = document.createElement('div'); d.className = 'pop ' + cls; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px';
    document.body.appendChild(d); setTimeout(() => { d.remove(); this.pops--; }, 720);
  }
  // sub: what the thin bar under his health means. 'Guard' is his guard; anything else is a count of men
  foe(label, name, sub) { this.R.querySelector('.lbl').textContent = label; this.R.querySelector('.nm').textContent = name; this.R.querySelector('.sb').textContent = sub; this.subKind = /guard/i.test(sub) ? 'guard' : /fell|plant/i.test(sub) ? 'felled' : 'count'; }
  place(a, b) { const l = this.C.querySelectorAll('.lbl'); l[0].textContent = a; l[1].textContent = b; }
  // A button as it looks on the device in hand. Six buttons (strike kick jump dodge guard hook); every other
  // move is one of them held, or guard held with another. Older names (chain, heavy, ram, parry) still work.
  btn(a, mode = this.mode) {
    const SEQ = { chain: ['strike'], heavy: ['guard', 'strike'], wide: ['guard', 'strike'], butt: ['guard', 'kick'], throw: ['guard', 'kick'], breach: ['guard', 'jump'], roar: ['guard', 'hook'],
      ram: ['hook'], parry: ['guard'], eleven: ['strike'], launch: ['strike'], boot: ['kick'] }[a] || [a];
    const hold = a === 'eleven' || a === 'launch' || a === 'boot';
    const one = (b, h) => {
      if (mode === 'pad') { const P = { strike: ['X', 'pa X'], kick: ['Y', 'pa Y'], jump: ['A', 'pa A'], dodge: ['B', 'pa B'], guard: ['RB', 'ps'], hook: ['LB', 'ps'], move: ['L', 'st'], pause: ['☰', 'st'] }[b]; return P ? `<span class="k ${P[1]}${h ? ' hold' : ''}">${P[0]}</span>` : ''; }
      if (mode === 'touch') { const T = { strike: 'CUT', kick: 'KICK', jump: 'JUMP', dodge: 'DASH', guard: 'GUARD', hook: 'HOOK', move: 'PAD', pause: 'II' }[b]; return T ? `<span class="k m${h ? ' hold' : ''}">${T}</span>` : ''; }
      const K = { strike: 'E', kick: 'C', jump: 'F', dodge: 'X', guard: 'V', hook: 'Q', move: 'WASD', pause: 'ESC' }[b]; return K ? `<span class="k${K.length > 2 ? ' w' : ''}${h ? ' hold' : ''}">${K}</span>` : '';
    };
    return SEQ.map((b, i) => one(b, hold && i === SEQ.length - 1)).join('<b class="plus">+</b>');
  }
  // text with {action} in it, the buttons drawn in
  // (on a phone the button is the word: "Hook [HOOK]" is said once)
  keys(t, mode = this.mode) { if (mode === 'touch') t = String(t).replace(/(\w+) \{(\w+)\}/g, (m, w, a) => (this.btn(a, mode).replace(/<[^>]*>/g, '') === w.toUpperCase() ? `{${a}}` : m)); return String(t).replace(/\{(\w+)\}/g, (_, a) => this.btn(a, mode)); }
  hint(mode) {
    if (mode) this.mode = mode;
    if (!mode || mode === 'touch') { this.hintEl.innerHTML = ''; this.ready(this.fury0 || 0, true); return; }
    const tab = `<div class="tab">${mode === 'pad' ? '<span class="k st">⧉</span>' : '<span class="k m">TAB</span>'}<span>${this.ctlOpen ? 'Hide controls' : 'Controls'}</span></div>`;
    const rows = [['move', 'move'], ['strike', 'cut ×3 · hold: heavy'], ['kick', 'kick ×3 · hold: boot'], ['jump', 'jump'], ['dodge', 'dash'], ['guard', 'tap: parry · hold: guard'], ['hook', 'hook · close: ram'],
      ['heavy', 'wide cut'], ['butt', 'throw · headbutt'], ['roar', 'roar'], ['breach', 'breach'], ['eleven', 'eleven']];
    this.hintEl.innerHTML = tab + rows.map(([a, l]) => `<div data-a="${a}"><span class="g">${this.btn(a, mode)}</span>${l}</div>`).join('');
    this.hintEl.classList.toggle('open', !!this.ctlOpen);
    this.ready(this.fury0 || 0, true);
  }
  // the controls list: shut by default, opened with Tab (or the pad's View button), remembered
  controls(open = !this.ctlOpen) { this.ctlOpen = open; try { localStorage.setItem('gar.ctl', open ? '1' : '0'); } catch {} this.hint(this.mode); }
  controlRows(mode = this.mode) {
    const rows = [['move', 'Move'], ['strike', 'Cut (×3 chain) · hold: heavy'], ['kick', 'Kick (×3) · hold: boot'], ['jump', 'Jump'], ['dodge', 'Dash'], ['guard', 'Tap: parry · hold: guard'], ['hook', 'Hook line · up close: ram'],
      ['heavy', 'Wide cut'], ['butt', 'Throw or headbutt'], ['roar', 'Roar'], ['breach', 'Breach (half reserve)'], ['eleven', 'ELEVEN (full reserve)'], ['pause', 'Pause']];
    return rows.map(([a, l]) => `<span>${this.btn(a, mode)}</span><span>${l}</span>`).join('');
  }
  // Breach at half the reserve, ELEVEN at all of it: said plainly, beside his card, and once in the middle of the screen
  ready(f, force = false) {
    const b = f >= 50, e = f >= 100;
    if (!force && b === this.rb && e === this.re) return;
    const rose = (!this.rb && b) ? 'b' : (!this.re && e) ? 'e' : null;
    this.rb = b; this.re = e; this.fury0 = f;
    const rB = this.readyEl.querySelector('#rB'), rE = this.readyEl.querySelector('#rE');
    rB.innerHTML = `BREACH ${this.btn('breach')}<small>ready</small>`; rE.innerHTML = `ELEVEN ${this.btn('eleven')}<small>hold</small>`;
    rB.classList.toggle('on', b && !e); rE.classList.toggle('on', e);
    for (const d of this.hintEl.querySelectorAll('div')) { const a = d.dataset.a; if (a === 'breach') { d.classList.toggle('dim', !b); d.classList.toggle('hot', b); } if (a === 'eleven') { d.classList.toggle('dim', !e); d.classList.toggle('hot', e); } }
    if (this.voiceEl.classList.contains('show')) this.placeVoice();
    if (rose && this.hudOn) {
      const p = this.readyPop;
      p.innerHTML = rose === 'e' ? `ELEVEN<small>hold ${this.btn('eleven')} · eleven blows, one for each second</small>` : `BREACH<small>${this.btn('breach')} · half the reserve: a blow that goes through anything</small>`;
      p.classList.remove('show'); void p.offsetWidth; p.classList.add('show');
    }
  }
  // the first night's lessons. title null hides it.
  lesson(title, key, sub, i, n) {
    const e = this.lessonEl; if (!title) { e.classList.remove('show'); return; }
    e.classList.remove('done');
    e.innerHTML = `<span class="n">${i + 1} / ${n}</span><div class="lbl">The forms</div><div class="t">${title}${key ? ' ' + key : ''}</div><div class="s">${this.keys(sub)}</div><span class="now">NOW ${key || ''}</span>`;
    e.classList.add('show');
  }
  lessonDone() { this.lessonEl.classList.add('done'); this.lessonEl.classList.remove('cue'); }
  lessonCue(on) { this.lessonEl.classList.toggle('cue', !!on); }
  // where he is: a plate over the picture, for the opening
  where(name, note) { const e = this.whereEl; if (!name) { e.classList.remove('show'); return; } e.innerHTML = `<div class="lbl">${note || ''}</div><div class="nm">${name}</div>`; e.classList.add('show'); }
  // the calendar strip: one mark a day of this memory, the Ford last
  strip(run) {
    const e = this.C.querySelector('#strip'); if (!run) { e.innerHTML = ''; this.C.querySelector('#stripN').textContent = ''; return; }
    e.innerHTML = run.rooms.map((r, i) => `<i class="${i < run.i ? 'done' : i === run.i ? 'now' : ''}${r.kind === 'ford' || r.set === 'pinning' ? ' last' : r.kind === 'boss' ? ' set' : ''}"></i>`).join('');
    this.C.querySelector('#stripN').textContent = `This run: ${Math.min(run.i + 1, run.rooms.length)} of ${run.rooms.length} · ${run.rooms.at(-1)?.set === 'pinning' ? 'the Pinning' : run.rooms.at(-1)?.set === 'keep' ? 'the Keep' : 'the Ford'} is last`;
  }
  // what he is carrying, and how many times he can still get up
  carried(names, winds) { this.memEl.innerHTML = (winds > 0 || names.length ? '<span class="h">Carried:</span>' : '') + (winds > 0 ? `<span class="w" title="If he falls, he gets up">Second wind${winds > 1 ? ' ×' + winds : ''}</span>` : '') + names.map(n => `<span>${n}</span>`).join(''); }
  // slips of paper to choose between. opts: [{ name, line, text }]
  choice(title, sub, opts, onPick, ash = false, onSel = null) {
    const c = this.choiceEl; c.classList.toggle('stage', ash === 'stage'); if (ash === 'stage') ash = false; c.classList.toggle('ash', !!ash); this.choiceOnSel = onSel;
    const flakes = ash && !this.still ? `<div id="ash">${Array.from({ length: 26 }, (_, i) => { const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1, z = 2 + r(1) * 3; return `<i style="left:${(r(2) * 100).toFixed(1)}%;width:${z.toFixed(1)}px;height:${z.toFixed(1)}px;opacity:${(0.25 + r(3) * 0.5).toFixed(2)};--dx:${((r(4) - 0.3) * 9).toFixed(1)}vw;animation-duration:${(7 + r(5) * 9).toFixed(1)}s;animation-delay:-${(r(6) * 14).toFixed(1)}s"></i>`; }).join('')}</div>` : '';
    c.innerHTML = `${flakes}<h3>${title}</h3><div class="sub">${sub || ''}</div><div id="slips">${opts.map((o, i) => `<button class="slip card" data-i="${i}"><span class="k no">${i + 1}</span>${o.tag ? `<span class="tg">${o.tag}</span>` : ''}<h4>${o.name}</h4>${o.line ? `<q>${o.line}</q>` : ''}${o.text ? `<p>${o.text}</p>` : ''}${o.use ? `<span class="use">${this.keys(o.use)}</span>` : ''}</button>`).join('')}</div>`;
    c.classList.add('show');
    this.choiceN = opts.length; this.choiceI = -1; this.choiceCb = onPick; this.choiceAt = performance.now();
    // on a pad the first slip is marked from the start (A takes it), and its number is not a button there
    c.classList.toggle('pad', this.mode === 'pad'); c.classList.toggle('touch', this.mode === 'touch'); if (this.mode === 'pad') this.choiceSel(0); else onSel?.(0);
    c.querySelectorAll('.slip').forEach(b => { b.onclick = () => this.choicePick(+b.dataset.i); b.onmouseenter = () => this.choiceSel(+b.dataset.i); });
    if (!this.choiceKeys) { this.choiceKeys = true; addEventListener('keydown', (e) => { if (!this.choiceCb) return; const n = +e.key; if (n >= 1 && n <= this.choiceN) this.choicePick(n - 1); }); }
  }
  choiceSel(i) { if (!this.choiceCb) return; if (i !== this.choiceI) this.sfx?.('move'); this.choiceI = ((i % this.choiceN) + this.choiceN) % this.choiceN; this.choiceEl.querySelectorAll('.slip').forEach((b, k) => b.classList.toggle('on', k === this.choiceI)); this.choiceOnSel?.(this.choiceI); }
  // a pick in the first moments is the press that was moving the words on, not a choice
  choicePick(i) { const cb = this.choiceCb; if (!cb || i < 0 || i >= this.choiceN || performance.now() - (this.choiceAt || 0) < 450) return; this.choiceCb = null; this.choiceOnSel = null; this.choiceEl.classList.remove('show'); this.sfx?.('page'); cb(i); }
  // the desk: a prompt over the room, then the book itself
  desk(show, out) {
    if (out !== undefined) this.deskOut = out;   // out on the ring: the ledger is back in his room
    this.deskEl.classList.toggle('show', !!show); this.hubSpot = null; if (!show) { this.hubPrompt(null); return; }
    const m = this.mode, walk = m === 'pad' ? '<span class="k st">L</span>' : m === 'touch' ? 'Slide your left thumb to' : '<span class="k w">WASD</span>';
    this.deskEl.innerHTML = `<div class="lbl" style="opacity:.8">Nine years after the furnace · the Sun Spire, fourth ring · the night before the Stair</div><div class="t">THE COUNT</div><div class="s">Edric Sorrel, Clerk. His room, and the ring outside his door. The things on the ring are nights he walked it.</div>
      <div class="how">${walk} walk · ${this.btn('strike')} look at what is near${m === 'touch' || this.deskOut ? '' : ` · ${m === 'pad' ? '<span class="k pa A">A</span>' : '<span class="k m">ENTER</span>'} the ledger`}</div>`;
  }
  // a memory from before: a line (who, text), narration (who null), Kael's captions (o.caps), or a note (o.hint, html)
  sub(who, text, o = {}) {
    const e = this.subEl; this.tip = !!(text && o.hint); if (!text) { e.classList.remove('show'); Voice.stop('sub'); this.forget(); return; }
    if (!o.hint) this.remember(who, text);
    if (!o.hint) Voice.play(who, text, 'sub');   /* his recorded lines and thoughts speak; everyone else is read */
    const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const body = o.hint ? text : o.caps ? esc(text).replace(/\*([^*]+)\*/g, '<em>$1</em>') : esc(text);
    e.className = 'ui ' + (who ? '' : o.hint ? 'hint' : o.caps ? 'narr caps' : 'narr');
    e.innerHTML = `${who ? `<div class="who">${esc(who)}</div>` : ''}<div class="t">${body}</div>`;
    void e.offsetWidth; e.classList.add('show');
  }
  // the bar in a memory: its name, and how to go on or leave
  recallBar(name, when) {
    const e = this.barEl; this.barArgs = name ? [name, when] : null; if (!name) { e.classList.remove('show'); return; }
    const m = this.mode, next = m === 'pad' ? '<span class="k pa A">A</span>' : m === 'touch' ? 'tap' : '<span class="k m">ENTER</span>';
    e.innerHTML = `<div class="nm">${name}</div><div style="opacity:.75;font-style:italic;font-family:Georgia,serif;letter-spacing:.04em">${when || ''}</div><div>${next} next · <span id="rleave" style="pointer-events:auto;cursor:pointer;display:inline-block;padding:10px 0 10px 12px">${this.mode === 'touch' ? 'tap here to' : this.btn('pause')} leave the memory</span></div>`; e.querySelector('#rleave').onclick = (ev) => { ev.stopPropagation(); this.onLeave?.(); };
    e.classList.add('show');
  }
  // what he has stopped by: a name, and either a thing to do (a button) or a note. seen: remembered before
  // gives: null for a thing with nothing to remember, '' for a night on the ring, or the name of the power it brings to the runs
  hubPrompt(spot, onAct, seen, gives = null) {
    const e = this.hubEl; if (!spot) { e.classList.remove('show'); this.hubSpot = null; return; }
    if (this.hubSpot === spot && !!seen === this.hubSeen && this.hubMode === this.mode) return; this.hubSpot = spot; this.hubSeen = !!seen; this.hubMode = this.mode;
    e.innerHTML = `<div class="nm">${spot.label}</div>${spot.verb ? `<button id="hubAct">${this.btn('strike')}${spot.verb}</button>${gives == null ? '' : seen ? `<span class="seen">✓ Remembered${gives ? ` · ${gives} is with him in the runs` : ''}</span>` : `<span class="seen new">● Not yet remembered${gives ? ` · brings ${gives} to the runs` : ''}</span>`}` : `<div class="note">${spot.note || ''}</div>`}`;
    const b = e.querySelector('#hubAct'); if (b) b.onclick = (ev) => { ev.stopPropagation(); onAct(); };
    e.classList.add('show');
  }
  // L: the ledger; cal: the Assay's calendar; mems: [{ name, on }]; h: { open, melee, duel, close, forget }
  ledger(show, L, cal, mems, h) {
    const b = this.bookEl; b.classList.toggle('show', !!show); if (!show) return;
    const word = (r) => r.result === 'taken' ? `<b>${String(r.n).padStart(3, '0')}</b>${r.memory === 'ford' ? 'Day nineteen. The Ford taken.' : 'The last day. The sun is pinned.'} Cost ${r.cost}.` : `<b>${String(r.n).padStart(3, '0')}</b>${r.result === 'shut' ? 'The book shut' : 'The memory broke'} at ${r.at.toLowerCase().replace(/^the /, 'the ')}, ${r.day >= 50 ? 'the last day' : 'day ' + r.day}. Cost ${r.cost}.`;
    const runs = [...L.runs].reverse().slice(0, 7);
    const got = mems.filter(m => m.on).length;
    b.innerHTML = `<div class="pages">
      <div class="pg"><div class="lbl">The Count · kept by E. Sorrel, Clerk</div><h2>Your runs</h2><hr class="rule">
        ${runs.length ? runs.map(r => `<p class="ent ${r.result === 'taken' ? '' : 'broken'}">${word(r)}${r.mem.length ? `<br><span style="opacity:.7">Carried: ${r.mem.map(id => (mems.find(m => m.id === id) || { name: id }).name).join(', ')}.</span>` : ''}</p>`).join('') : '<p class="small">No runs yet. A run is one of Kael\'s memories of the Assay: open it and he is back there. If he falls, the memory breaks and he is back at this desk. Nothing is lost, and the next run can bring more back.</p>'}
        <div class="lbl" style="margin-top:12px">Memories · ${got} of ${mems.length} back</div><hr class="rule">
        <p class="small" style="margin-top:2px">In a run you pick memories to carry: each one changes how he fights.</p>
        <div class="lbl" style="margin-top:8px">✓ Unlocked</div>
        ${mems.filter(m => m.on).map(m => `<p class="mrow"><b>${m.name}</b>${m.text}</p>`).join('')}
        ${mems.some(m => !m.on) ? `<div class="lbl" style="margin-top:10px">✕ Locked · how each comes back</div>${mems.filter(m => !m.on).map(m => `<p class="mrow no"><b>${m.name}</b>${m.how}</p>`).join('')}` : '<p class="small">All of them have come back.</p>'}
        ${h.ring ? `<div class="lbl" style="margin-top:12px">The fourth ring</div><hr class="rule"><p class="small" style="margin:4px 0">Nights remembered: <b>${h.ring.got} of ${h.ring.all}</b> · Noticed: <b>${h.ring.noticed} of ${h.ring.max}</b><br>Found: <b>${h.ring.finds.length} of ${h.ring.findsAll}</b>${h.ring.finds.length ? ' (' + h.ring.finds.join(', ') + ')' : ''}<br>The Array board's copy: <b>${h.ring.book ? 'carried across, in black' : 'open on the table'}</b></p>` : ''}
        <div class="lbl" style="margin-top:14px">The pages in a run</div>
        <table>${cal.filter(c => c[2]).map(([d, n]) => `<tr class="open"><td>${d}</td><td>${n}</td></tr>`).join('')}</table>
        ${cal.some(c => !c[2]) ? `<p class="small" style="opacity:.6;margin-top:-4px">Later pages (${cal.filter(c => !c[2]).map(c => c[1].replace(/^The /, '')).join(', ')}) are not in this build.</p>` : ''}
      </div>
      <div class="pg"><div class="lbl">The Assay · one season, fifty days</div><h2>Play</h2><hr class="rule">
        <p class="acct">Account: <b>${h.account?.name || 'Ledger'}</b><button class="btn" id="bAcct">Accounts<i>· switch, new, rename, delete</i></button></p>
        ${L.cont ? `<button class="btn go" id="bCont">Continue the run<i>· ${L.cont.place}${L.cont.day ? '' : ''}</i></button><p class="small">Taken up again at the start of that day, with what he carried.</p>` : ''}
        <button class="btn go" id="bOpen" style="margin-top:6px">${L.cont ? 'Begin a new run<i>· gives up the open one</i>' : 'Begin a run'}</button>
        <p class="small">One memory of the Assay from the first night to the last day: the Pairing, the camp, the war for the river and Vant at the Ford; then the Island, the Standard, the Lamp, the Assayer, the vent stack, the Valley, the Keep and the Pinning. Between fights you choose a path, a memory to carry, or bread. The run is saved at the start of every day.</p>
        <div class="lbl" style="margin-top:10px">Practice · not recorded</div>
        <div class="prac"><button class="btn" id="bSpar">The forms<i>· learn the moves on Dorian</i></button><button class="btn" id="bDuel">The Ford alone<i>· Vant, the boss duel</i></button><button class="btn" id="bMelee">Teal cadets<i>· an endless brawl</i></button></div>
        <div class="foot"><button class="btn" id="bClose">Close the book${this.mode === 'pad' ? '<span class="k pa B">B</span>' : this.mode === 'touch' ? '' : '<span class="k m">C</span>'}</button><button class="btn" id="bRoster">The roster<i>· the cast, what he has learned, the story</i></button><button class="btn" id="bAbout">About this playtest<i>· bugs, the road ahead</i></button><a href="#" id="bForget" class="small" style="color:inherit;opacity:.6">Blot this account's ledger (erase its progress)</a></div>
      </div></div>`;
    b.querySelector('#bOpen').onclick = h.open; b.querySelector('#bAcct').onclick = h.accounts; if (L.cont) b.querySelector('#bCont').onclick = h.cont; b.querySelector('#bDuel').onclick = h.duel; b.querySelector('#bMelee').onclick = h.melee; b.querySelector('#bSpar').onclick = h.spar; b.querySelector('#bClose').onclick = h.close; b.querySelector('#bAbout').onclick = h.about; b.querySelector('#bRoster').onclick = h.roster;
    { const f = b.querySelector('#bForget'); f.onclick = (e) => { e.preventDefault(); if (f.dataset.sure) return h.forget(); f.dataset.sure = 1; f.style.opacity = 1; f.style.color = 'var(--red)'; f.textContent = 'Click again to erase everything in this account. It cannot be undone.'; }; }
    // the stick (or the arrows) walks a mark down the page's buttons; A or Enter takes the one marked
    this.bookBtns = ['#bCont', '#bOpen', '#bAcct', '#bSpar', '#bDuel', '#bMelee', '#bClose', '#bRoster', '#bAbout'].map(q => b.querySelector(q)).filter(Boolean); this.bookSel(0);
  }
  bookSel(i) { const n = this.bookBtns?.length || 0; if (!n) return; if (this.bookI != null && i !== this.bookI) this.sfx?.('move'); this.bookI = ((i % n) + n) % n; this.bookBtns.forEach((e, k) => e.classList.toggle('sel', k === this.bookI));
    const cur = this.bookBtns[this.bookI]; cur.scrollIntoView?.({ block: 'nearest' });
    // the key that takes it rides on the marked button, not always on the first
    this.bookG?.remove(); if (this.mode !== 'touch') { const g = this.bookG = document.createElement('span'); g.className = this.mode === 'pad' ? 'k pa A' : 'k m'; g.textContent = this.mode === 'pad' ? 'A' : 'ENTER'; cur.insertBefore(g, cur.querySelector('i')); } }
  pauseSel(i) { const n = this.pauseBtns?.length || 0; if (!n) return; if (this.pauseI != null && i !== this.pauseI) this.sfx?.('move'); this.pauseI = ((i % n) + n) % n; this.pauseBtns.forEach((e, k) => e.classList.toggle('sel', k === this.pauseI)); }
  pausePick() { this.sfx?.('ok'); this.pauseBtns?.[this.pauseI ?? 0]?.click(); }
  bookPick() { this.sfx?.('ok'); this.bookBtns?.[this.bookI ?? 0]?.click(); }
  // the record of a memory, as it goes into the ledger
  summary(o, onDone) {
    this.rec.innerHTML = `<div class="lbl">The Count · entry ${String(o.n).padStart(3, '0')}</div><h2>${o.title}</h2><div class="lbl" style="opacity:.6">${o.sub}</div><span class="stamp">${o.stamp}</span>
      <table>${o.rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>
      ${o.note ? `<div style="font-size:13px;line-height:1.45;margin:0 0 10px">${o.note}</div>` : ''}<button class="btn" id="again">Back to the desk</button>`;
    this.rec.classList.toggle('aside', !!o.aside); this.rec.classList.add('show');
    this.rec.querySelector('#again').onclick = () => { this.rec.classList.remove('show'); onDone(); };
  }
  record(rows, title, stamp, onAgain) {
    this.rec.innerHTML = `<div class="lbl">The Assay · Record of the day</div><h2>${title}</h2><div class="lbl" style="opacity:.6">Day nineteen · the Ford · Violet against Teal</div><span class="stamp">${stamp}</span>
      <table>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>
      <div class="lbl" style="opacity:.6;margin-bottom:6px">Positions are provisional. Debts are not.</div><button class="btn" id="again">Enter again</button>`;
    this.rec.classList.add('show');
    this.rec.querySelector('#again').onclick = () => { this.rec.classList.remove('show'); onAgain(); };
  }
  pause(show, opts) {
    this.pauseEl.classList.toggle('show', show); this.hintEl.classList.toggle('hide', !!show || !this.hudOn);
    if (!show) return;
    this.pauseEl.innerHTML = `<div class="lbl hd">Paused · Recess</div><h2 class="hd">${opts.title}</h2>
      <p class="ab">${opts.about}</p>
      <div class="rest"><div class="lbl">Controls</div><div class="ctl">${this.controlRows()}</div>
      <p style="font-size:13px;opacity:.85">A parry (guard tapped as his blow lands) puts you behind him. The boot, the ram, the heavy and the Wide Cut break a guard. The reserve fills as you hit and are hit: half buys a Breach, all of it ELEVEN.</p>
      ${opts.carried && opts.carried.length ? `<p style="font-size:13px"><span class="lbl">Carried</span><br>${opts.carried.map(m => `<b style="font-variant:small-caps;letter-spacing:.04em">${m.name}.</b> ${m.text}`).join('<br>')}</p>` : ''}
      <p class="lbl" style="opacity:.7">Quality: ${opts.quality} · Impact frames: ${opts.flashes ? 'on' : 'off'} · Sound: ${opts.sound ? 'on' : 'off'}${this.mode === 'touch' ? '' : ' (M)'} · Build ${BUILD}</p></div>
      <div class="acts"><button class="btn" id="pRes">Resume</button><button class="btn" id="pRo">Roster</button><button class="btn" id="pQ">Quality</button><button class="btn" id="pF">Impact frames</button><button class="btn" id="pS">Sound</button>${opts.restart ? '<button class="btn" id="pRe">Restart</button>' : ''}<button class="btn" id="pD">${opts.leave}</button>${opts.giveUp ? '<button class="btn" id="pG">Give up the run<i>· written in the ledger as unfinished</i></button>' : ''}</div>`;
    this.pauseEl.querySelector('#pRes').onclick = opts.resume;
    this.pauseEl.querySelector('#pD').onclick = opts.desk;
    this.pauseEl.querySelector('#pQ').onclick = opts.quality2;
    this.pauseEl.querySelector('#pF').onclick = opts.flashes2;
    this.pauseEl.querySelector('#pS').onclick = opts.sound2;
    if (opts.restart) this.pauseEl.querySelector('#pRe').onclick = opts.restart;
    if (opts.giveUp) { const g = this.pauseEl.querySelector('#pG'); g.onclick = () => { if (g.dataset.sure) return opts.giveUp(); g.dataset.sure = 1; g.innerHTML = 'Give up: press again<i>· the run ends here</i>'; g.classList.add('warn'); }; }
    this.pauseEl.querySelector('#pRo').onclick = opts.roster;
    // the pad: the stick along the row, A to take one, B (or the Menu button again) to go back to the fight
    this.pauseBtns = [...this.pauseEl.querySelectorAll('.btn')]; this.pauseSel(this.pauseI ?? 0);
  }
  // the roster, over the pause panel: three lists, blank until found. data: { tabs: [{ name, got, of, html }] }, or null to shut it
  roster(data, onShut) {
    const e = this.rosterEl; this.rosterOn = !!data; e.classList.toggle('show', !!data); this.pauseEl.style.visibility = data ? 'hidden' : ''; if (!data) return;
    this.rosterData = data; this.rosterShut = onShut; this.rosterTab(this.rosterI ?? 0);
  }
  rosterTab(i) {
    const d = this.rosterData, n = d.tabs.length; this.rosterI = i = ((i % n) + n) % n; const t = d.tabs[i], e = this.rosterEl;
    e.innerHTML = `<div class="lbl">The roster · what he has heard and seen</div><h2>${t.name} · ${t.got} of ${t.of}</h2>
      <div class="tabs">${d.tabs.map((x, k) => `<button class="btn${k === i ? ' on' : ''}" data-k="${k}">${x.name} <span style="opacity:.7">${x.got}/${x.of}</span></button>`).join('')}</div>
      <div class="list">${t.html}</div>
      <div class="foot"><span class="lbl">Talk to them and look at things: what is said is kept here, run to run.</span><button class="btn" id="roB">Back</button></div>`;
    e.querySelectorAll('.tabs .btn').forEach(b => { b.onclick = () => { this.sfx?.('move'); this.rosterTab(+b.dataset.k); }; });
    e.querySelector('#roB').onclick = () => this.rosterShut?.();
  }
  rosterScroll(d) { const l = this.rosterEl.querySelector('.list'); if (l) l.scrollTop += d; }
}

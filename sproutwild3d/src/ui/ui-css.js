/* All of the UI's styles. Slate, ink, gold and cream: the 2D game's menus, drawn crisp. */
export const CSS=`
#ui{--slate:#101820;--tile:#1f2a36;--tile2:#2c3b4a;--ink:#14101e;--gold:#ffd23f;--gold2:#e0a81c;--cream:#fff3b0;--paper:#f8f4e0;--paper2:#e4dcc0;--moss:#1d2b18;--leaf:#7ee787;--dim:#a9b8c6;--red:#e0503c;--rust:#a33b2e;
--st:max(10px,env(safe-area-inset-top));--sb:max(12px,env(safe-area-inset-bottom));--sl:max(12px,env(safe-area-inset-left));--sr:max(12px,env(safe-area-inset-right));
color:#fff;font-size:15px;line-height:1.3;font-weight:600;letter-spacing:.005em;-webkit-font-smoothing:antialiased;z-index:5;overflow:hidden;overflow:clip}
:where(#ui) *{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}
:where(#ui) button{font:inherit;color:inherit;background:none;border:0;padding:0;text-align:inherit;cursor:pointer;pointer-events:auto;outline:none}
:where(#ui) svg{display:block;flex:none;overflow:visible}
:where(#ui) canvas{display:block}
#ui .off{display:none!important}
.num{font-variant-numeric:tabular-nums}
/* ---------- HUD ---------- */
.hud{position:absolute;inset:0;transition:opacity .25s}
.hud.hide{opacity:0;visibility:hidden}
.hud .sh,.sh{text-shadow:0 1px 0 var(--ink),0 0 3px var(--ink),0 0 4px rgba(20,16,30,.9),0 2px 3px rgba(20,16,30,.6)}
.fadeable{transition:opacity .6s}.quiet{opacity:.42}
.st{position:absolute;left:var(--sl);top:var(--st);display:flex;gap:9px;align-items:center}
.st .face{position:relative;width:54px;height:54px;pointer-events:auto}
.st .face canvas,.st .face .none{position:absolute;inset:5px;width:44px;height:44px;border-radius:50%;background:#26344a}
.st .face .none{display:grid;place-items:center}
.st .face svg.ring{position:absolute;inset:0}
.st .face .lv{position:absolute;right:-5px;bottom:-3px;background:var(--gold);color:var(--ink);border:2px solid var(--ink);border-radius:9px;font-size:11px;font-weight:900;line-height:1;padding:2px 4px;min-width:20px;text-align:center}
.hearts{display:flex;gap:2px}.hearts i{position:relative;width:19px;height:17px;display:block}.hearts i svg{position:absolute;inset:0}.hearts i b{position:absolute;left:0;top:0;bottom:0;overflow:hidden}
.st .bn{font-size:12px;font-weight:800;letter-spacing:.03em;margin:4px 0 2px;white-space:nowrap}
.bar{position:relative;height:8px;border-radius:5px;background:rgba(16,24,32,.8);border:1.5px solid var(--ink);overflow:hidden}
.bar b{position:absolute;inset:0;transform-origin:0 50%;background:var(--leaf);border-radius:3px;display:block}
.bar b.lag{background:#fff;opacity:.75}
.st .bar{width:98px}
.low{animation:low .7s infinite alternate}@keyframes low{to{filter:brightness(1.7)}}
.tr{position:absolute;right:var(--sr);top:var(--st);display:flex;gap:8px;align-items:center}
.clock{display:flex;align-items:center;gap:5px;font-size:14px;font-weight:800;height:32px;padding:0 10px 0 6px;border-radius:16px;background:rgba(16,24,32,.62)}
.clock svg{width:20px;height:20px}
.pbtn{width:44px;height:44px;border-radius:12px;background:rgba(16,24,32,.72)!important;border:2px solid var(--ink)!important;display:grid;place-items:center}
.pbtn:active{background:var(--gold)!important;color:var(--ink)}
.cmp{position:absolute;left:50%;top:var(--st);transform:translateX(-50%);width:250px;text-align:center}
.cmp canvas{width:250px;height:30px;margin:0 auto}
.cmp{pointer-events:auto;cursor:pointer}.cmp:after{content:"";position:absolute;inset:-7px 0 -8px}
.obj{animation:pill .3s cubic-bezier(.2,1.4,.5,1);position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--st) + 36px);display:flex;align-items:center;gap:7px;max-width:min(440px,calc(100% - 28px));background:rgba(16,24,32,.72);border-left:3px solid var(--gold);border-radius:8px;padding:5px 12px 5px 11px;font-size:14px;font-weight:700;line-height:1.22;width:max-content}@keyframes pill{from{opacity:0;transform:translateX(-50%) scale(.86)}}
.obj .d{color:var(--gold);font-weight:900;white-space:nowrap}
.edge{position:absolute;left:0;top:0;will-change:transform;width:0;height:0}
.edge .dot{position:absolute;left:-12px;top:-12px;width:24px;height:24px}
.edge .arr{position:absolute;left:-22px;top:-22px;width:44px;height:44px}
.gains{position:absolute;left:var(--sl);top:calc(var(--st) + 128px);display:flex;flex-direction:column;gap:5px;align-items:flex-start}
.gain{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:800;padding:3px 11px 3px 5px;border-radius:14px;background:rgba(16,24,32,.78);animation:gin .28s cubic-bezier(.2,1.6,.5,1)}
.gain svg{width:22px;height:22px}.gain.bump{animation:bump .22s}.gain.out{opacity:0;transform:translateX(-14px);transition:.3s}
.gains{transition:margin .2s}
/* paper slips: one small card at the edge */
.slip{position:absolute;left:0;top:calc(var(--st) + 84px);width:max-content;max-width:min(252px,64vw);display:flex;align-items:center;gap:9px;padding:7px 13px 8px calc(var(--sl) - 3px);background:var(--paper);color:#2c2430;border:2.5px solid var(--ink);border-left:0;border-radius:0 13px 13px 0;box-shadow:inset 0 -3px 0 var(--paper2),3px 4px 0 rgba(20,16,30,.42);transform:rotate(-1.2deg);transform-origin:0 50%;z-index:2}
.slip.in{animation:slip .38s cubic-bezier(.2,1.35,.45,1)}@keyframes slip{from{transform:translateX(-105%) rotate(-7deg)}}
.slip.out{transform:translateX(-108%) rotate(-5deg);transition:transform .24s ease-in}
.slip.gold{box-shadow:inset 0 -3px 0 #e8c860,inset 0 3px 0 var(--gold),3px 4px 0 rgba(20,16,30,.42)}
.slip .ph2{position:relative;flex:none;width:52px;height:52px;border-radius:10px;border:2px solid var(--ink);background:radial-gradient(circle at 50% 40%,#fff,var(--b,#d8ecc8) 78%);overflow:hidden;transform:rotate(-2deg)}.slip .ph2 canvas{width:100%;height:100%}.slip .ph2 .ic{position:absolute;inset:8px}.slip .ph2 .ic svg{width:100%;height:100%}
.slip.nt .md{padding-right:15px}.slip .md{min-width:0;font-size:12.5px;font-weight:700;line-height:1.22}.slip .ey{font-size:10px;font-weight:900;letter-spacing:.07em;color:#8a5a20;line-height:1.1;margin-bottom:1px}.slip b{display:block;font-size:15px;font-weight:900;letter-spacing:.03em;line-height:1.12}.slip .su{font-size:11.5px;font-weight:800;color:#7a6c58;margin-top:2px}.slip .chip{font-size:9.5px;padding:0 5px;border-radius:5px;margin-right:2px;vertical-align:1px}
.slip.mm{max-width:min(284px,74vw)!important}.slip .ln{display:flex;align-items:center;gap:6px;margin-top:3px;white-space:nowrap}.slip .ln i{width:9px;height:9px;border-radius:50%;background:var(--c);border:1.5px solid var(--ink);flex:none}.slip .ln b{font-size:13.5px}.slip .ln span{font-size:11px;color:#7a6c58;font-weight:800;overflow:hidden;text-overflow:ellipsis}
.slip .stp{position:absolute;right:-15px;top:-13px;width:42px;height:42px;--s1:#3f9c4c;--s2:#1f5c2c;opacity:0;transform:rotate(-12deg)}.slip.gold .stp{--s1:#e8a81c;--s2:#8a5a08}.slip .stp svg{width:100%;height:100%}
.slip .stp.on{opacity:1;animation:stp .26s cubic-bezier(.3,1.5,.5,1)}@keyframes stp{from{transform:scale(2.6) rotate(18deg);opacity:0}}
@keyframes gin{from{transform:translateX(-24px) scale(.7);opacity:0}}@keyframes bump{40%{transform:scale(1.14)}}
.toasts{position:absolute;left:50%;top:calc(var(--st) + 82px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;width:min(420px,calc(100% - 32px));z-index:6}
.toasts.pgs{top:auto!important;bottom:calc(var(--sb) + 56px);z-index:9}
.toast{display:flex;align-items:center;gap:9px;background:var(--cream);color:var(--ink);border:2px solid var(--ink);border-radius:12px;padding:7px 14px 7px 9px;font-size:15px;font-weight:800;line-height:1.2;box-shadow:0 3px 0 rgba(20,16,30,.55);animation:tin .3s cubic-bezier(.2,1.5,.5,1)}
.toast svg,.toast canvas{width:26px;height:26px;flex:none}.toast.out{opacity:0;transform:translateY(-8px);transition:.25s}
@keyframes tin{from{transform:translateY(-16px) scale(.9);opacity:0}}
.banner{position:absolute;left:0;right:0;top:23%;text-align:center;opacity:0;transform:translateY(10px);transition:opacity .5s,transform .5s;pointer-events:none}
.banner.on{opacity:1;transform:none}
.banner h2{font-size:clamp(27px,6.6vmin,46px);font-weight:900;letter-spacing:.09em;line-height:1.08;padding:0 16px;text-shadow:0 2px 0 var(--ink),0 0 14px rgba(20,16,30,.75)}
.banner .rule{display:flex;align-items:center;justify-content:center;gap:10px;margin:7px 0 5px}.banner .rule i{height:3px;width:74px;background:var(--gold);border-radius:2px;box-shadow:0 1px 0 var(--ink)}.banner .rule svg{width:24px;height:24px}
.banner p{font-size:16px;font-weight:700;color:var(--cream);padding:0 20px}.banner p span{display:inline-block;background:rgba(16,24,32,.78);border-radius:11px;padding:4px 13px 5px;text-wrap:balance}
.bld{position:absolute;display:flex;align-items:center;gap:7px;height:46px;padding:0 13px 0 8px;border-radius:14px;background:rgba(16,24,32,.76);border:2px solid var(--ink);box-shadow:inset 0 0 0 1.5px rgba(255,210,63,.75);font-size:15px;font-weight:900;letter-spacing:.05em}.bld svg{width:27px;height:27px}.bld.up{flex-direction:column;justify-content:center;gap:0;width:52px;height:43px;padding:0;border-radius:12px;font-size:11px;letter-spacing:.03em;line-height:1.05}.bld.up svg{width:24px;height:24px}.bld.up:after{content:"";position:absolute;inset:-3px -6px -8px}.bld:active{background:var(--gold);color:var(--ink)}
.banner.boss{top:calc(var(--st) + 2px)}.banner.boss:not(.on){transition-duration:.25s}.banner.boss h2{font-size:clamp(23px,6vmin,38px)}.banner.boss .rule{margin:4px 0 2px}.banner.boss p{font-size:14px}
@media (orientation:landscape){#ui .banner.boss{top:36%;left:calc(var(--sl) + 1.5vw);right:auto;width:35vw;text-align:left}#ui .banner.boss h2,#ui .banner.boss p{padding:0}#ui .banner.boss h2{letter-spacing:.04em;font-size:min(3.9vw,44px)}#ui .banner.boss .rule{justify-content:flex-start}#ui .banner.boss .rule i:last-child{display:none}}
.sq{position:absolute;display:flex;align-items:center;gap:7px;height:50px;padding:0 13px 0 6px;border-radius:14px;background:rgba(16,24,32,.76)!important;border:2px solid var(--ink)!important}
.sq .ic{width:38px;height:38px}.sq .ic svg{width:38px;height:38px}
.sq .n{font-size:23px;font-weight:900;line-height:1}.sq .c{font-size:11px;font-weight:800;color:var(--dim);line-height:1.1;margin-top:2px;white-space:nowrap}
.sq .pips{display:flex;gap:2px;margin-left:2px;flex-direction:column}.sq .pips i{width:5px;height:5px;border-radius:50%;background:#3a4656}.sq .pips i.has{background:var(--c)}.sq .pips i.on{outline:1.5px solid #fff}
.sq .bp{position:absolute;left:-9px;top:-10px;width:25px;height:25px;border-radius:50%;background:var(--slate);border:2px solid var(--ink);display:grid;place-items:center;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35)}.sq .bp svg{width:17px;height:17px}.sq .bp.on{background:var(--cream);box-shadow:0 0 0 2px var(--gold)}
.sq{transition:transform .26s cubic-bezier(.2,2.4,.4,1)}.sq.down{transform:scale(.9);transition-duration:.05s}.sq.empty .ic{filter:grayscale(1);opacity:.5}
.key{display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 6px;border-radius:6px;background:var(--paper);color:var(--ink);font-size:13px;font-weight:900;border:2px solid var(--ink);border-bottom-width:4px;line-height:1;text-shadow:none}
.key.rnd{border-radius:50%;padding:0;width:26px;height:26px}
.pr{position:absolute;display:flex;align-items:center;gap:9px;height:46px;padding:0 17px 0 12px;border-radius:14px;background:var(--gold)!important;color:var(--ink)!important;border:2px solid var(--ink)!important;font-weight:900!important;font-size:16px;white-space:nowrap;box-shadow:0 3px 0 rgba(20,16,30,.6);max-width:calc(100% - 24px);animation:tin .2s}
.pr.soft{background:rgba(32,28,44,.82)!important;color:var(--cream)!important}
.pr span.t{overflow:hidden;text-overflow:ellipsis}.pr svg{width:24px;height:24px}.pr:active{background:var(--cream)!important}
/* by touch USE itself lights up, so its words are only a small tag. The thumb gets a little more room than the eye */
#ui .hud:not(.desk) .pr{height:auto;min-height:32px;max-width:178px;padding:4px 11px 4px 7px;gap:5px;border-radius:11px;font-size:13px;line-height:1.1;white-space:normal;text-align:left;box-shadow:0 2px 0 rgba(20,16,30,.6)}#ui .hud:not(.desk) .pr svg{width:20px;height:20px}.hud:not(.desk) .pr:after{content:"";position:absolute;inset:-6px 0}
.hints{position:absolute;left:var(--sl);bottom:var(--sb);display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:800;transition:opacity .5s}.hints div{display:flex;align-items:center;gap:7px}
/* wild tags */
.tag{position:absolute;left:0;top:0;width:0;height:0;will-change:transform;transition:opacity .2s}
.tag .in{position:absolute;bottom:0;left:0;transform:translateX(-50%);display:flex;align-items:center;gap:6px;white-space:nowrap;padding:3px 9px 3px 3px;border-radius:17px;background:rgba(16,24,32,.76)}
.tag .m{position:relative;width:28px;height:28px}.tag .m svg{width:28px;height:28px}.tag .m b{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;font-weight:900}
.tag .nm{font-size:12.5px;font-weight:900;line-height:1.1;display:flex;align-items:center;gap:4px}.tag .nm i{width:8px;height:8px;border-radius:50%;border:1px solid var(--ink)}
.tag .bar{height:5px;margin-top:3px;border-width:1px;min-width:62px}
.tag .bar.po{height:4px;border:0;margin-top:2px;background:rgba(255,255,255,.18)}.tag .po b{background:#c9b6ff}
.tag .nw{font-size:13px;font-weight:900;letter-spacing:.04em;line-height:1.1;color:var(--ink)}.tag .in.open{background:var(--gold);box-shadow:0 0 0 2px var(--ink);animation:opn .5s infinite alternate ease-in-out}.tag .open .bar.po{height:6px;background:rgba(20,16,30,.28)}.tag .open .po b{background:#fffbe0}.tag .open .m{border-radius:50%;background:var(--slate)}@keyframes opn{to{background:#ffe88a}}
.tag .eye{position:absolute;left:0;bottom:37px;transform:translateX(-50%);width:34px;height:22px}.tag .eye svg{position:absolute;left:0;top:0;width:34px;height:22px}.tag .eye b{position:absolute;left:0;right:0;bottom:0;overflow:hidden;display:block}.tag .eye b svg{top:auto;bottom:0}
.tag .sgn{position:absolute;left:-12px;bottom:37px;width:24px;height:24px}.tag .sgn svg{width:24px;height:24px}
.tag .bang{position:absolute;left:-8px;bottom:36px;width:16px;text-align:center;font-size:34px;font-weight:900;line-height:1;color:#ff6a4a;-webkit-text-stroke:5px var(--ink);paint-order:stroke fill;animation:bang .3s cubic-bezier(.2,2,.5,1)}
@keyframes bang{from{transform:translateY(14px) scale(.2)}}
.ret{position:absolute;left:0;top:0;width:0;height:0}
.ret .r{position:absolute;left:-26px;top:-26px;width:52px;height:52px;transition:transform .12s}.ret.hit .r{transform:scale(1.22) rotate(45deg)}
.ret .need{position:absolute;left:34px;top:-22px;white-space:nowrap;display:flex;align-items:center;gap:5px;background:rgba(16,24,32,.85);border-radius:10px;padding:4px 10px 4px 5px;font-size:16px;font-weight:900}.ret .need svg{width:24px;height:24px}.ret.lf .need{left:auto;right:34px}.ret .need small{white-space:nowrap;color:var(--gold);font-size:12px;font-weight:900}
.stam{position:absolute;left:0;top:0;width:0;height:0;transition:opacity .3s}.stam svg{position:absolute;left:-17px;top:-17px;width:34px;height:34px}
/* battle */
.gb{position:absolute;left:50%;top:var(--st);transform:translateX(-50%);width:min(430px,calc(100% - 30px));text-align:center}
.gb .nm{font-size:16px;font-weight:900;letter-spacing:.09em;display:flex;justify-content:center;align-items:center;gap:8px}.gb .nm svg{width:20px;height:20px}
.gb .bar{height:13px;border-width:2px;border-radius:8px;margin-top:4px}.gb .bar b{border-radius:5px}.gb .bar.sh2{height:9px;margin-top:3px}.gb .ph{font-size:13.5px;font-weight:800;line-height:1.2;margin:7px auto 0;color:var(--cream);width:max-content;max-width:100%;background:rgba(16,24,32,.78);border-radius:11px;padding:4px 12px;text-shadow:none;text-wrap:balance}.gb .ph.pop1{animation:tin .28s cubic-bezier(.2,1.5,.5,1)}
.tb,.mv{pointer-events:auto;cursor:pointer}.tk{position:absolute;left:0;top:0;width:1px;height:1px;margin:0;opacity:0;pointer-events:none}
.mv{position:relative;overflow:hidden;border-radius:12px;border:2px solid var(--ink)!important;background:var(--tile)!important;display:flex;flex-direction:column;justify-content:center;padding:0 5px 0 12px!important;box-shadow:0 3px 0 rgba(20,16,30,.6);width:100px;height:54px}
.mv:before{content:"";position:absolute;left:0;top:0;bottom:0;width:7px;background:var(--c)}
.mv .n{font-size:12.5px;font-weight:900;line-height:1.08;position:relative;z-index:2}.mv .s{font-size:10.5px;letter-spacing:-.02em;font-weight:800;color:var(--dim);position:relative;z-index:2;display:flex;gap:3px;align-items:center;margin-top:3px;line-height:1;white-space:nowrap}
.mv .s em{font-style:normal;font-weight:900;color:var(--leaf)}.mv .s em.bad{color:#ff9a84}
.mv .cd{position:absolute;inset:0;background:rgba(8,10,16,.72);transform-origin:50% 0;z-index:3}
.mv .hold{position:absolute;left:0;right:0;bottom:0;height:5px;background:var(--gold);transform-origin:0 50%;transform:scaleX(0);z-index:4}
.mv.full{background:var(--gold)!important;color:var(--ink)!important}.mv.full .s,.mv.full .s em{color:#5a4a28}.mv{transition:transform .26s cubic-bezier(.2,2.4,.4,1)}.mv.down{transform:scale(.92,.86);transition-duration:.05s}.moves.col .mv.long .n{font-size:11px;letter-spacing:-.02em}
.mv.new{box-shadow:0 0 0 2.5px var(--gold),0 3px 0 2px rgba(20,16,30,.6)}.mv.new:after{content:"";position:absolute;top:-20%;bottom:-20%;left:0;width:34%;background:linear-gradient(90deg,transparent,rgba(255,250,210,.75),transparent);transform:translateX(-120%) skewX(-18deg);animation:shn 1.7s infinite;z-index:1;pointer-events:none}@keyframes shn{45%,to{transform:translateX(340%) skewX(-18deg)}}
.mv.pulse{box-shadow:0 0 0 3px var(--gold),0 3px 0 rgba(20,16,30,.6);animation:mpl .45s infinite alternate ease-in-out}@keyframes mpl{to{transform:scale(1.05)}}
.mv.empty{opacity:.3}
.mv .key{position:absolute;right:5px;top:5px;min-width:19px;height:19px;font-size:11px;padding:0 3px;border-width:1.5px;border-bottom-width:3px;z-index:5}
.moves.col{gap:5px}.moves.col .mv .s{margin-top:2px}.hud .moves.col .free{right:0;bottom:calc(100% + 8px)}.moves.lo .mv{opacity:.62}.mv .s em.lt{color:#d9c4ff}
.free{position:absolute;right:0;bottom:calc(100% + 8px);background:var(--gold);color:var(--ink);border:2px solid var(--ink);border-radius:10px;padding:3px 11px;font-size:14px;font-weight:900;white-space:nowrap;animation:tin .25s}
.moves{position:absolute;display:grid;grid-template-columns:repeat(2,auto);gap:7px}
.desk .moves{grid-template-columns:repeat(4,auto)}.desk .mv{width:124px;height:56px}.desk .mv .n{padding-right:22px}
.perf{position:absolute;left:0;top:0;width:240px;text-align:center;font-size:30px;line-height:1.15;font-weight:900;font-style:italic;letter-spacing:.06em;color:var(--gold);-webkit-text-stroke:6px var(--ink);paint-order:stroke fill;pointer-events:none}
.vig{position:absolute;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 90px 30px rgba(200,30,20,.75)}
.hedge{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse 58vmax 34vmax at var(--x,50%) var(--y,0%),rgba(226,36,16,.92),rgba(214,30,16,.55) 38%,transparent 72%)}
.bloom{position:absolute;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 70px 26px rgba(255,214,110,.8),inset 0 0 190px 40px rgba(255,190,120,.42)}
.warn{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:3}.warn svg{position:absolute;left:-29px;top:-29px;width:58px;height:58px}
/* thumbs */
.tb{position:absolute;border-radius:50%!important;background:rgba(16,24,32,.62)!important;border:2px solid rgba(20,16,30,.9)!important;box-shadow:inset 0 0 0 2px rgba(255,255,255,.16);display:grid;place-items:center;touch-action:none}
.tb{transition:transform .28s cubic-bezier(.2,2.6,.4,1)}.tb svg{width:54%;height:54%}
.tb.pulse:after,.tb.pulse:before{content:"";position:absolute;inset:-3px;border-radius:50%;border:4px solid var(--gold);pointer-events:none;animation:pls 1s infinite cubic-bezier(.2,.6,.4,1)}.tb.pulse:before{animation-delay:.5s}.tb.pulse{border-color:var(--cream)!important}@keyframes pls{from{transform:scale(.96);opacity:1}to{transform:scale(1.42);opacity:0}}
.tb .l{position:absolute;left:-20px;right:-20px;bottom:-3px;text-align:center;font-size:10.5px;font-weight:900;letter-spacing:.04em;line-height:1;pointer-events:none;z-index:2;color:#fff}
.tb.down{background:var(--gold)!important;transform:scale(.86);transition-duration:.05s;color:var(--ink)}.tb.lit{background:var(--gold)!important;color:var(--ink)}.tb.tog{box-shadow:inset 0 0 0 3px var(--gold)}
.tb.big{background:rgba(255,210,63,.9)!important;box-shadow:inset 0 0 0 3px var(--cream),0 3px 0 rgba(20,16,30,.55)}.tb.big svg{width:64%;height:64%}.tb.big.down{background:var(--cream)!important}
.tb .rg{position:absolute;inset:-2px;width:auto;height:auto}
.stick{position:absolute;left:0;top:0;width:0;height:0;transition:opacity .25s}.stick .o{position:absolute;left:-56px;top:-56px;width:112px;height:112px;border-radius:50%;background:rgba(16,24,32,.3);border:2px solid rgba(255,255,255,.45)}.stick .k{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;background:rgba(255,243,176,.92);border:2px solid var(--ink)}
.stick.rest .k{opacity:.4}.stick.rest .o{opacity:.5}
/* ---------- screens ---------- */
.scr{position:absolute;inset:0;background:rgba(16,24,32,.965);display:flex;flex-direction:column;pointer-events:auto;animation:scr .18s ease-out;background-image:radial-gradient(#1a2733 1.6px,transparent 2px),radial-gradient(#1a2733 1.6px,transparent 2px);background-size:46px 46px;background-position:0 0,23px 23px}
@keyframes scr{from{opacity:0;transform:translateY(10px)}}
.scr.noan{animation:none}
.hd{flex:none;background:var(--gold);color:var(--ink);padding:calc(var(--st) - 2px) var(--sr) 0 var(--sl);border-bottom:3px solid var(--ink);box-shadow:0 3px 0 var(--gold2)}
.hd .rw{display:flex;align-items:center;gap:9px;height:50px}
.hd h1{font-size:21px;font-weight:900;letter-spacing:.055em;white-space:nowrap;line-height:1}.hd .mk{width:30px;height:30px}
.hd .rt{margin-left:auto;font-size:14px;font-weight:800;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.hd .xb{width:44px;height:40px;border-radius:10px;background:var(--ink)!important;color:var(--cream)!important;display:grid;place-items:center;flex:none;margin-right:-2px}.hd .xb svg{width:20px;height:20px}.hd .xb:active{background:var(--rust)!important}
.bd{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:15px var(--sr) 15px var(--sl);-webkit-overflow-scrolling:touch;touch-action:pan-y;scrollbar-width:none}.bd::-webkit-scrollbar{display:none}
.bd>.wrap{max-width:1060px;margin:0 auto}
.ft{flex:none;border-top:2px solid var(--ink);background:#0c1218;padding:9px var(--sr) calc(var(--sb) - 3px) var(--sl)}
.ft .hk{display:flex;gap:18px;font-size:13px;font-weight:800;color:var(--dim);max-width:1060px;margin:0 auto;align-items:center}.ft .hk span{display:flex;gap:7px;align-items:center}
.t{position:relative}
.tile{display:flex;align-items:center;gap:12px;width:100%;border-radius:12px;background:var(--tile)!important;border:2px solid var(--ink)!important;box-shadow:inset 0 2px 0 var(--tile2);padding:10px 12px!important;min-height:52px;transition:transform .08s}
.tile.on{background:var(--cream)!important;color:#281c30!important;box-shadow:0 0 0 3px var(--gold),0 5px 0 3px rgba(12,10,20,.6)}
.tile:active{transform:translateY(2px)}.tile.dis{opacity:.55}
.tile .ib{width:46px;height:46px;border-radius:10px;background:#16202a;display:grid;place-items:center;flex:none}.tile .ib svg{width:30px;height:30px}.tile.on .ib{background:var(--gold)}
.tile .ib.fc{width:66px;height:66px;overflow:hidden;background:#a8dcf4!important;border:2px solid var(--ink)}.tile .ib.fc canvas{width:100%;height:100%}
.tile .a{font-size:16px;font-weight:900;letter-spacing:.03em;line-height:1.12}.tile .b{font-size:13px;font-weight:650;color:var(--dim);line-height:1.25;margin-top:2px}.tile.on .b{color:#5a4a28}
.tile .r{margin-left:auto;text-align:right;font-weight:900;white-space:nowrap}
.tile .mid{min-width:0;flex:1}
.pg{display:grid;grid-template-columns:1fr 1fr;gap:11px}.pg .tile{min-height:74px}.pg .last{grid-column:1/-1}
.pg .now{grid-column:1/-1;order:-1}.pg .now .a{font-size:15px;letter-spacing:0;line-height:1.25;font-weight:800}.pg .now .b{color:var(--gold);font-weight:900;letter-spacing:.09em;font-size:12px;margin:0 0 2px}.pg .now.on .b{color:var(--rust)}
.sg{display:flex;gap:6px;align-items:center}.sg svg{width:23px;height:26px}
.sup{display:grid;grid-template-columns:repeat(4,1fr);gap:7px 8px;max-width:1060px;margin:0 auto}.sup div{display:flex;align-items:center;gap:6px;font-weight:900;font-size:16px;min-width:0}.sup svg{width:24px;height:24px}
.lab{font-size:13px;font-weight:900;letter-spacing:.09em;color:var(--gold);margin:16px 0 8px;display:flex;align-items:center;gap:8px}.lab:first-child{margin-top:0}.lab:after{content:"";flex:1;height:2px;background:#2a3846}.lab small{color:var(--dim);font-size:12px;letter-spacing:.02em}
.stack{display:flex;flex-direction:column;gap:9px}
.two{display:grid;gap:18px}
.card{background:var(--tile);border:2px solid var(--ink);border-radius:14px;padding:14px;box-shadow:inset 0 2px 0 var(--tile2)}
.chip{display:inline-flex;align-items:center;gap:5px;border-radius:7px;padding:2px 8px;font-size:12px;font-weight:900;letter-spacing:.04em;color:var(--ink);background:var(--c);line-height:1.35;white-space:nowrap}
.cost{display:flex;gap:9px;flex-wrap:wrap;margin-top:5px}.cost span{display:flex;gap:3px;align-items:center;font-size:14px;font-weight:900}.cost svg{width:19px;height:19px}.cost .no{color:#ff8a70}.tile.on .cost .no{color:#b02818}
.bc{display:flex;flex-direction:column;align-items:center;text-align:center;padding:8px 5px 8px!important;border-radius:12px;background:var(--tile)!important;border:2px solid var(--ink)!important;box-shadow:inset 0 2px 0 var(--tile2);position:relative;min-width:0;width:100%}
.bc.on{background:var(--cream)!important;color:#281c30!important;box-shadow:0 0 0 3px var(--gold)}
.bc.sel:after{content:"";position:absolute;left:50%;bottom:-9px;margin-left:-7px;border:7px solid transparent;border-top-color:var(--gold);border-bottom:0}
.bc canvas{width:76px;height:76px}.bc .n{font-size:12px;font-weight:900;line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.01em}.bc .n.lg{font-size:10.5px;letter-spacing:-.03em}.bc .l{font-size:12px;font-weight:800;color:var(--dim);margin-top:2px}.bc.on .l{color:#5a4a28}
.bc .ld{position:absolute;left:-5px;top:-7px;background:var(--gold);color:var(--ink);border:2px solid var(--ink);border-radius:8px;font-size:11px;font-weight:900;padding:1px 6px}
.bc .bar{width:78%;margin-top:5px;height:6px}
.bc.sil{background:#2a3846!important}.sil canvas{filter:brightness(0) opacity(.55)}.bc.on.sil canvas{filter:brightness(0) opacity(.8)}
.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:11px}.gridb{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:9px}.gridb canvas{width:70px;height:70px}
.det .top{display:flex;gap:14px;align-items:center}.det .big{width:112px;height:112px;border-radius:14px;background:radial-gradient(circle at 50% 38%,var(--g,#3a5a6a),#16202a);flex:none;border:2px solid var(--ink)}.det .big canvas{width:108px;height:108px}
.det h2{font-size:22px;font-weight:900;letter-spacing:.03em;line-height:1.1}.det .chips{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0}
.det p{font-size:15px;line-height:1.38;font-weight:550;color:#d8e0e8}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:11px 0}.stats div{background:#16202a;border-radius:9px;text-align:center;padding:5px 2px;font-size:19px;font-weight:900;line-height:1.15}.stats small{display:block;font-size:11px;color:var(--dim);letter-spacing:.06em;font-weight:800}
.mvs{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px}.mvs div{background:#16202a;border-left:6px solid var(--c);border-radius:8px;padding:6px 8px;font-size:13px;font-weight:900;line-height:1.15}.mvs small{display:block;color:var(--dim);font-size:12px;font-weight:650;margin-top:2px}
.bnd{display:flex;gap:10px;align-items:center;background:#16202a;border-radius:10px;padding:8px 10px;margin-top:9px;font-size:14px;font-weight:650;line-height:1.25}.bnd svg{width:28px;height:28px}.bnd b{color:var(--gold);letter-spacing:.05em}
.acts{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:9px;margin-top:12px}.acts .tile{justify-content:center;font-weight:900;min-height:48px;text-align:center}
.xp{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;color:var(--dim);margin-top:5px}.xp .bar{flex:1}.xp i{font-style:normal;width:22px;color:#fff}
.tabs{display:flex;gap:8px;margin-bottom:14px}.tabs .tile{justify-content:center;font-weight:900;min-height:44px;padding:6px 4px!important;font-size:14px;letter-spacing:.03em;flex:1}.tabs .cur:not(.on){box-shadow:inset 0 -5px 0 var(--gold)}
.goal{display:flex;align-items:center;gap:9px;font-size:14px;font-weight:700;padding:5px 0}.goal svg{width:21px;height:21px}.goal.done{color:var(--leaf)}.goal .r{margin-left:auto;font-weight:900}
.gls{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:0 18px}
.sld{display:flex;gap:3px;margin-top:7px;max-width:230px}.sld i{flex:1;height:15px;border-radius:3px;background:#0f171f;border:1.5px solid var(--ink)}.sld i.f{background:var(--gold)}.tile.on .sld i{background:#e4d28c}.tile.on .sld i.f{background:var(--rust)}
.step{width:44px;height:44px;border-radius:10px;background:#16202a!important;display:grid;place-items:center;font-size:24px!important;font-weight:900!important;flex:none}.tile.on .step{background:var(--gold)!important}
.seg{display:flex;margin-left:auto;gap:4px}.seg button{padding:9px 11px!important;min-height:44px;border-radius:9px;background:#16202a!important;font-size:13px!important;font-weight:900!important;color:var(--dim)!important}.seg button.f{background:var(--gold)!important;color:var(--ink)!important}.tile.on .seg button:not(.f){background:#e4d28c!important;color:#5a4a28!important}.tile.on .seg button.f{background:var(--rust)!important;color:#fff!important}
/* map */
.map{position:relative;margin:0 auto;border:3px solid var(--ink);border-radius:14px;overflow:hidden;background:#24506e;box-shadow:0 0 0 2px var(--gold2)}
.map canvas{width:100%;height:100%}.map svg.ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.pin{position:absolute!important;width:44px;height:44px;margin:-22px 0 0 -22px!important;display:grid;place-items:center;border-radius:50%}.pin svg{width:27px;height:27px;filter:drop-shadow(0 2px 0 rgba(20,16,30,.7))}.pin.on{background:rgba(255,243,176,.85)!important;box-shadow:0 0 0 3px var(--gold),0 0 0 5px var(--ink)}
.map .mbig{position:absolute;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 50% 40%,#fffbe0,var(--c));border:2.5px solid var(--ink);box-shadow:0 0 0 2.5px var(--c),0 3px 0 2px rgba(20,16,30,.5);animation:mbig 1.1s infinite alternate ease-in-out}.map .mbig canvas{width:100%;height:100%}@keyframes mbig{to{transform:scale(1.1)}}.mbk{display:flex;gap:5px;align-items:center;color:#fff}.mbk canvas{width:24px;height:24px;border-radius:50%;background:var(--c);border:1.5px solid var(--ink)}.mbk i{font-style:normal}
.you{position:absolute;width:0;height:0;pointer-events:none}.you svg{position:absolute;left:-15px;top:-15px;width:30px;height:30px}
/* title */
.title{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;pointer-events:none;padding:calc(var(--st) + 5vh) var(--sr) calc(var(--sb) + 14px) var(--sl);background:linear-gradient(180deg,rgba(16,24,32,.34),transparent 45%,rgba(16,24,32,.62))}
.title .logo{width:min(86vw,470px,72vh);filter:drop-shadow(0 8px 14px rgba(20,16,30,.4));animation:logo .9s cubic-bezier(.2,1.5,.4,1)}.title .logo svg{width:100%;height:auto}
@keyframes logo{from{transform:translateY(-40px) scale(.86);opacity:0}}
.title .tag2{font-size:15px;font-weight:800;margin-top:9px;text-align:center;color:var(--cream)}
.title .tm{display:flex;flex-direction:column;gap:10px;width:min(330px,86vw)}.title .tile{background:rgba(24,34,46,.93)!important;min-height:58px}.title .tile.on{background:var(--cream)!important}
.title .cr{font-size:12px;font-weight:700;color:#d8e0e8;margin-top:12px;text-align:center}
.pop{position:absolute;inset:0;background:rgba(8,12,18,.72);display:grid;place-items:center;pointer-events:auto;padding:20px;z-index:3}
.pop .card{max-height:100%;overflow-y:auto;touch-action:pan-y;scrollbar-width:none;max-width:400px;width:100%;padding:20px;animation:tin .22s}.pop h3{font-size:20px;font-weight:900;line-height:1.15;margin-bottom:6px}.pop p{font-size:15px;color:#d8e0e8;font-weight:600;margin-bottom:15px}
/* ---------- talk ---------- */
.stage{position:absolute;inset:0;z-index:8;pointer-events:auto}
.dlg{position:absolute;left:0;right:0;bottom:var(--sb);margin:0 auto;width:min(680px,calc(100% - 24px));animation:dlg .2s ease-out}
@keyframes dlg{from{transform:translateY(24px);opacity:0}}
.dlg .bx{position:relative;background:var(--paper);color:#282838;border:3px solid var(--ink);border-radius:16px;box-shadow:inset 0 4px 0 var(--c,var(--gold)),0 5px 0 rgba(20,16,30,.55);padding:19px 18px 25px 18px;min-height:112px}
.dlg.pt .bx{padding-left:122px;min-height:122px}
.dlg .pic{position:absolute;left:11px;bottom:12px;width:98px;height:98px;border-radius:13px;border:3px solid var(--ink);background:var(--bg,#9fd4f4);overflow:hidden}.dlg .pic svg,.dlg .pic canvas{width:100%;height:100%}
.dlg .who{position:absolute;top:-19px;left:14px;background:var(--c);color:#fff;border:3px solid var(--ink);border-radius:10px;font-size:15px;font-weight:900;letter-spacing:.07em;padding:2px 12px;line-height:1.45;z-index:2}.dlg.pt .who{left:16px}
.dlg .tx{font-size:18px;line-height:1.36;font-weight:650;min-height:49px;overflow-wrap:break-word}.dlg .tx s{text-decoration:none;opacity:0}
.dlg .go{position:absolute;right:13px;bottom:6px;font-size:12px;font-weight:900;color:#6a6258;display:flex;gap:5px;align-items:center;visibility:hidden;letter-spacing:.05em}.dlg .go.y{visibility:visible}.dlg .go i{border:6px solid transparent;border-top:8px solid var(--rust);border-bottom:0;animation:nod .5s infinite alternate}@keyframes nod{to{transform:translateY(3px)}}
.dlg.nar .bx{background:rgba(16,24,32,.95);color:var(--cream);text-align:center;min-height:98px}.dlg.nar .go{color:var(--dim)}
.opts{display:flex;flex-direction:column;gap:9px;margin-top:11px}.opts .tile{font-size:17px;font-weight:900;min-height:52px}@media (orientation:landscape) and (max-height:559px){.opts.row{flex-direction:row}.opts.row .tile{flex:1}}
.dim{position:absolute;inset:0;background:rgba(10,14,20,.42)}
.cardv{position:absolute;inset:0;background:rgba(12,17,24,.93);display:grid;place-items:center;text-align:center;padding:24px}
.cardv .art{width:min(180px,40vh);margin:0 auto 14px}.cardv .art svg,.cardv .art canvas{width:100%;height:auto}.cardv h2{font-size:clamp(28px,7.4vmin,54px);font-weight:900;letter-spacing:.07em;color:var(--gold);line-height:1.08}.cardv p{font-size:18px;line-height:1.5;margin-top:13px;white-space:pre-line;font-weight:600}.cardv .tap,.rev .tap{font-size:13px;font-weight:900;letter-spacing:.1em;color:var(--dim);margin-top:22px;animation:low 1s infinite alternate}
.rev{position:absolute;inset:0;overflow:hidden;background:var(--d)}
.rev .rays{position:absolute;left:50%;top:38%;width:220vmax;height:220vmax;margin:-110vmax;background:repeating-conic-gradient(var(--c) 0 9deg,var(--l) 9deg 18deg);animation:spin 60s linear infinite;opacity:.95}.rev .glow{position:absolute;inset:0;background:radial-gradient(circle at 50% 38%,#fff 0,rgba(255,243,176,.75) 16%,transparent 48%)}
@keyframes spin{to{transform:rotate(360deg)}}
.rev .in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(var(--st) + 10px) 0 0}
.rev .hd2{font-size:clamp(22px,6vmin,38px);font-weight:900;letter-spacing:.08em;color:var(--cream);-webkit-text-stroke:7px var(--ink);paint-order:stroke fill;text-align:center;animation:logo .5s .15s both}
.rev .pc{flex:1;min-height:0;width:100%;display:grid;place-items:center;animation:joy .7s .1s cubic-bezier(.2,1.7,.4,1) both}.rev .pc canvas{height:min(100%,78vw,380px);width:auto;aspect-ratio:1;animation:hop .7s .8s infinite alternate ease-in-out}
@keyframes joy{from{transform:scale(0) rotate(-14deg)}}@keyframes hop{to{transform:translateY(-10px) scale(1.02,.99)}}
.rev .pl{width:100%;background:var(--slate);border-top:4px solid var(--ink);box-shadow:inset 0 4px 0 var(--gold);padding:17px var(--sr) calc(var(--sb) + 4px) var(--sl);animation:dlg .35s .35s both}.rev .pl>div{max-width:620px;margin:0 auto}
.rev h2{font-size:30px;font-weight:900;letter-spacing:.05em;line-height:1.05}.rev .nl{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.rev .nl .lv{font-weight:900;color:var(--gold);font-size:17px}.rev p{font-size:16px;line-height:1.38;margin-top:7px;font-weight:600;color:#d8e0e8}.rev .tap{margin-top:11px;text-align:center}
.rev .pt{position:absolute;width:12px;height:12px;border-radius:50% 0 50% 50%;animation:pt 2.6s linear infinite}@keyframes pt{from{transform:translateY(-12vh) rotate(0)}to{transform:translateY(112vh) rotate(500deg)}}
.gbd{position:absolute;right:-6px;top:-7px;width:27px;height:27px;border-radius:50%;background:var(--cream);border:2px solid var(--ink);display:grid;place-items:center;box-shadow:0 0 0 2px var(--gold);animation:gbd 1.1s infinite alternate ease-in-out}.gbd svg{width:18px;height:18px}.st .gbd{right:-7px;top:-5px;width:23px;height:23px}.st .gbd svg{width:15px;height:15px}@keyframes gbd{to{transform:scale(1.14) rotate(8deg)}}
#ui.growing>*:not(.stage){visibility:hidden!important}
.grw{position:absolute;inset:0;overflow:hidden;overflow:clip}
.ghd{position:absolute;left:0;right:0;top:calc(var(--st) + 14px);padding:0 14px;text-align:center;font-size:clamp(21px,5.6vmin,38px);font-weight:900;letter-spacing:.06em;color:var(--cream);-webkit-text-stroke:7px var(--ink);paint-order:stroke fill;animation:logo .5s both}
.gnm{position:absolute;left:0;right:0;top:calc(var(--st) + 12px);text-align:center;font-size:clamp(38px,min(12.4vmin,10.2vw),92px);font-weight:900;letter-spacing:.03em;line-height:1;color:var(--gold);-webkit-text-stroke:9px var(--ink);paint-order:stroke fill;transition:opacity .3s}.gnm span{display:inline-block;animation:slam .42s cubic-bezier(.2,.9,.3,1) both}@keyframes slam{0%{transform:scale(3.2) rotate(-5deg);opacity:0}55%{transform:scale(.92) rotate(1deg);opacity:1}100%{transform:none}}
.gfl{position:absolute;inset:0;background:#fffdf0;opacity:0}.gfl.on{animation:gfl .75s ease-out both}@keyframes gfl{0%,22%{opacity:1}100%{opacity:0}}
.gpl{position:absolute;left:0;right:0;bottom:0;background:rgba(16,24,32,.985);border-top:4px solid var(--ink);box-shadow:inset 0 4px 0 var(--gold);padding:16px var(--sr) calc(var(--sb) + 4px) var(--sl);animation:gpl .4s cubic-bezier(.2,.9,.3,1) both}@keyframes gpl{from{transform:translateY(100%)}}.gpl>div{max-width:620px;margin:0 auto}
.gpl h2{font-size:27px;font-weight:900;letter-spacing:.04em;line-height:1.05}.gpl .nl{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.gpl .lv{font-weight:900;color:var(--gold);font-size:17px}.gpl i{font-style:normal;font-size:10px;color:var(--leaf);vertical-align:1px}.gpl .was{color:var(--dim)}.gpl em{font-style:normal;font-size:11px;font-weight:900;background:var(--leaf);color:var(--ink);border-radius:5px;padding:1px 6px;letter-spacing:.05em}
.gst{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:11px}.gst div{background:#16202a;border-radius:9px;padding:6px 11px;display:flex;align-items:baseline;gap:7px;font-size:17px;font-weight:800;animation:gin .3s both}.gst div:nth-child(2){animation-delay:.1s}.gst div:nth-child(3){animation-delay:.2s}.gst div:nth-child(4){animation-delay:.3s}.gst small{font-size:12px;font-weight:900;color:var(--dim);letter-spacing:.05em;margin-right:auto}.gst b{font-size:21px;font-weight:900;color:var(--leaf)}
.jb{display:flex;flex-wrap:wrap;gap:2px 13px;font-weight:800}.jb strong{color:var(--gold);letter-spacing:.05em;font-weight:900}.gpl .tap{font-size:13px;font-weight:900;letter-spacing:.1em;color:var(--cream);margin-top:12px;text-align:center;animation:low 1s infinite alternate}.gpl .tap.off{display:block!important;visibility:hidden}
.famr{display:flex;align-items:center;justify-content:center;gap:10px}.fam{width:104px;border-radius:12px;background:#16202a;border:2px solid var(--ink);padding:5px 3px 7px;text-align:center;font-size:11.5px;font-weight:900;pointer-events:auto}.fam canvas{width:70px;height:70px;margin:0 auto}.fam.me{box-shadow:inset 0 0 0 2px var(--gold)}.fam.sil{background:#2a3846}.fam.on{background:var(--cream);color:#281c30;box-shadow:0 0 0 3px var(--gold)}.arw{width:58px;text-align:center}.arw svg{width:34px;height:24px;margin:0 auto}.arw small{font-size:10.5px;font-weight:900;color:var(--gold)}
.fade{position:absolute;inset:0;background:#080c12;opacity:0;pointer-events:none;z-index:7}
/* ---------- sizes ---------- */
@media (min-width:700px){
.pg{grid-template-columns:repeat(3,1fr)}.pg .last{grid-column:auto}.sup{grid-template-columns:repeat(8,1fr)}
.two{grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);align-items:start}.two.r{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}.two .stick2{position:sticky;top:0;max-height:calc(100vh - 96px);overflow-y:auto;scrollbar-width:none;touch-action:pan-y;border-radius:14px}
.obj{font-size:13.5px}}
@media (max-width:699px) and (orientation:landscape){.cmp,.cmp canvas{width:min(170px,25vw);height:auto}.obj{z-index:3;top:calc(var(--st) + 62px);max-width:min(300px,46vw);font-size:12.5px}.toasts{top:calc(var(--st) + 108px);width:calc(100% - 270px)}.toast{font-size:13px;padding:5px 10px 5px 7px}.gains{top:calc(var(--st) + 106px)!important;gap:3px}.gain{font-size:12.5px;padding:2px 9px 2px 4px}.gain svg{width:19px;height:19px}.hud.desk .free{bottom:calc(100% + 68px)}.pr{height:40px;font-size:13px;padding:0 12px 0 8px;gap:6px;max-width:47vw}.gb{width:calc(100% - 356px)}.gb .nm{font-size:12px;letter-spacing:.02em}.gb .nm svg{display:none}.gb .ph{font-size:11.5px;padding:3px 8px;margin-top:4px}.slip{max-width:190px;top:calc(var(--st) + 106px)}.hud.sl .gains{margin-top:74px!important}.slip .ph2{width:40px;height:40px}.slip b{font-size:13px}.slip .md{font-size:11.5px}.slip .su{font-size:10.5px}.sup{grid-template-columns:repeat(8,1fr)}.sup div{font-size:14px;gap:4px}.sup svg{width:20px;height:20px}.pg:not(.one){grid-template-columns:repeat(3,1fr)}.pg:not(.one) .last{grid-column:auto}.pg .tile{gap:8px;padding:6px 8px!important}.pg:not(.one) .ib{width:36px;height:36px}.pg:not(.one) .a{font-size:14px}.pg:not(.one) .b{font-size:12px}}
@media (max-width:699px) and (orientation:portrait){.banner.boss{top:calc(var(--st) + 60px)}.cmp{top:calc(var(--st) + 60px)}.obj{top:calc(var(--st) + 104px)}.toasts{top:calc(var(--st) + 156px)}.pr{font-size:14.5px;padding:0 13px 0 9px;gap:7px;height:44px}.gains{top:43%}.slip{top:calc(var(--st) + 172px)}.banner{top:29%}.hud:not(.desk) .free{right:0;bottom:calc(100% + 68px)}.gb{top:calc(var(--st) + 64px)}.cmp canvas{width:230px}
.hd .rt{font-size:13px}}
@media (max-width:379px){.cmp,.cmp canvas{width:min(230px,calc(100vw - 134px))!important}}
@media (min-height:760px) and (max-width:699px){.pg:not(.one) .tile{min-height:88px}}
@media (orientation:landscape) and (max-height:559px){.gpl{left:auto;top:0;width:52%;border-top:0;border-left:4px solid var(--ink);box-shadow:inset 4px 0 0 var(--gold);display:flex;flex-direction:column;justify-content:center;padding:var(--st) var(--sr) var(--sb) 20px;animation-name:gplr}.gpl>div{margin:0;max-width:none;width:100%}@keyframes gplr{from{transform:translateX(100%)}}.grw.done .gnm{right:52%;font-size:min(4.7vw,46px)}}
@media (orientation:landscape) and (max-height:350px){.gpl h2{font-size:21px}.gpl .bnd{margin-top:6px;padding:5px 8px;font-size:12.5px}.gst{margin-top:7px;gap:5px}.gpl{width:55%;padding-left:14px}.grw.done .gnm{right:55%}.gst div{padding:3px 7px;font-size:13.5px;gap:3px}.gst b{font-size:16.5px}.gst small{font-size:9.5px;letter-spacing:0}.gpl .tap{margin-top:7px;font-size:12px}}
@media (max-height:480px){.free{font-size:12px;padding:2px 8px}.desk.tiny .mv .key{right:1px;top:1px;transform:scale(.82);transform-origin:100% 0}.toasts.pgs{top:max(5px,env(safe-area-inset-top))!important;bottom:auto}.pr{height:40px}.pop{padding:10px}.pop .card{max-width:620px;padding:13px 16px}.pop .stack{display:grid;grid-template-columns:1fr 1fr;gap:9px}.hd{padding-top:max(3px,env(safe-area-inset-top))}.hd .rw{height:44px}.pg{gap:9px}.pg .tile{min-height:62px;padding:6px 10px!important}.bd{padding-top:11px;padding-bottom:11px}.ft{padding-top:7px;padding-bottom:max(7px,env(safe-area-inset-bottom))}
.banner{top:21%}.title{flex-direction:row;justify-content:center;gap:5vw;padding:var(--st) var(--sr) var(--sb) var(--sl)}.title .logo{width:min(46vw,400px)}.title .tm{width:min(300px,38vw)}.title .tile{min-height:52px;padding:7px 10px!important}
.gains{top:calc(var(--st) + 84px)}.hud.sl .gains{margin-top:84px}.dlg .bx{padding-top:16px;min-height:96px}.dlg .tx{font-size:17px}
.rev .in{flex-direction:row;padding:0}.rev .hd2{position:absolute;left:0;width:46%;top:calc(var(--st) + 4px);font-size:24px}.rev .pc{height:100%;padding:44px 0 10px;width:46%;flex:none}.rev .pc canvas{height:min(290px,72vh,42vw)}.rev .pl{width:54%;height:100%;border-top:0;border-left:4px solid var(--ink);box-shadow:inset 4px 0 0 var(--gold);display:flex;flex-direction:column;justify-content:center;padding-left:24px}.rev .rays,.rev .glow{transform-origin:50% 50%}.rev .rays{left:23%;top:55%}.rev .glow{background:radial-gradient(circle at 23% 55%,#fff 0,rgba(255,243,176,.75) 16%,transparent 48%)}
.opts.many{display:grid;grid-template-columns:1fr 1fr}}
@media (min-width:1000px) and (min-height:600px){.title{align-items:flex-start;padding-left:7vw}.title .tm{width:340px}.pg .tile{min-height:104px;padding:14px 18px!important}.pg .ib{width:62px;height:62px}.pg .ib svg{width:42px;height:42px}.pg .a{font-size:19px}.pg .b{font-size:14px}.bd{padding-top:26px}.hd .rw{height:60px;max-width:1060px;margin:0 auto}.hd h1{font-size:26px}.dlg{bottom:34px}}
`;

// While one plays, words stand at the edges: nothing between the lens and Tolly (Bo). Places chosen by counting where he stands on the screen, 2,565 pictures of the route bots a size (tools/bo-box.mjs):
// upright the chain number lay across him in 47 of 100 pictures, the name of the place in 12; sideways the message in 13. Now all under 1, except the hint, which goes as soon as the hand has done it.
export const HUD = String.raw`
.chain,.hud:has(.prompt.on) .chain{left:auto;right:var(--r);bottom:auto;top:calc(var(--t) + 58px);width:200px;height:66px;margin:0;transform-origin:100% 0}.chain b{left:auto;right:0;bottom:auto;top:14px;text-align:right;font-size:clamp(34px,3.6vw,46px)}.chain i{top:0!important;left:auto!important;right:calc(var(--k)*15px);width:9px;height:9px;box-shadow:0 0 0 2px #06302f66}.hud.tide .chain{top:var(--t)}
.touch .chain,.touch .hud:has(.prompt.on) .chain{right:calc(var(--r) + 2px);bottom:auto;top:calc(var(--t) + 58px)}.touch .hud.tide .chain{top:calc(var(--t) + 56px)}
.name,.touch .name,#ui:not(.touch):has(.prompt.on) .name{bottom:auto;top:calc(var(--t) + clamp(46px,8.5vh,72px))}.name b{font-size:clamp(32px,min(5vw,9vh),64px)}
.toast{top:calc(var(--t) - 2px)}.hud:has(.boss.on) .toast{top:calc(var(--t) + 60px)}
@media (max-width:520px) and (orientation:portrait){.chain,.hud:has(.prompt.on) .chain,.touch .chain,.touch .hud:has(.prompt.on) .chain{top:calc(var(--t) + 90px);width:120px;height:44px}.touch .hud.tide .chain{top:calc(var(--t) + 56px)}.chain i{display:none}.chain b{top:0}.name,.touch .name{top:calc(var(--t) + 78px);max-width:70vw}.name b{font-size:36px}.toast,.hud:has(.boss.on) .toast{top:calc(var(--t) + 152px)}}
.hud:has(.boss.on)~.name{opacity:0!important}
.hud.bare .relics,.hud.bare .pearls{display:none!important}.tall{transition:opacity .3s}.hud:has(~.name.on) .tall{opacity:0}.prompt .key svg{width:.9em;height:.9em}.prompt .key svg rect{fill:var(--ink)}
`;

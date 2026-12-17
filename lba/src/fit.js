/* fit.js: loaded last, after the menus exist. Ours. */
/* FITS ON A PC (forty-fourth pass, ours). Will: "when you're looking at the player roster, you never have to scroll ... on the PC you should see
   the whole roster." The big-screen scale (--z above) made the setup, the line-up, THE LEAGUE and the franchise pages taller than a desktop screen.
   On a screen wider than it is tall and at least 1000 wide, a page that would scroll is drawn just small enough to fit instead, never below half
   size. Phones are left alone: they scroll, as they must. */
const GXFIT={on(){return innerWidth>=1000&&innerWidth>innerHeight},
 run(){const m=document.getElementById('menu');if(!m)return;if(m.style.zoom)m.style.zoom='';const dl=m.querySelector('.dtl');if(dl){dl.style.maxHeight='';dl.style.overflowY=''}if(!this.on()||m.classList.contains('hide'))return;
  /* a page with a write-up under the faces (THE LEAGUE, the draft): the write-up gives up its height first, in a box of its own that scrolls */
  if(dl&&m.scrollHeight>m.clientHeight+2){const h=Math.max(110,dl.offsetHeight-(m.scrollHeight-m.clientHeight)-6);dl.style.maxHeight=h+'px';dl.style.overflowY='auto'}
  
  const z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z'))||1;let k=1;
  for(let i=0;i<5;i++){const over=m.scrollHeight/Math.max(1,m.clientHeight);if(over<=1.004)break;k=Math.max(.5,k/over*.99);m.style.zoom=String(z*k)}},
 soon(){this.run();requestAnimationFrame(()=>this.run());clearTimeout(this.t);this.t=setTimeout(()=>this.run(),260)}};
if(typeof UI!=='undefined'&&UI.show){const _sh=UI.show;UI.show=function(){const r=_sh.apply(this,arguments);GXFIT.soon();return r}}
addEventListener('resize',()=>GXFIT.soon());

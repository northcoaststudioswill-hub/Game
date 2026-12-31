/* Every number of the feel, and nothing typed anywhere else. Metres and seconds. docs/COMPUTER.md E4 is where they start from;
   what was changed after trying is marked so. */
export const STEP=1/120;                                  /* the rules always run in this step, whatever the picture does */
const BASE={
 w:.31,h:.95,                                             /* half width and height of the body the rules use. Every buddy has the same one */
 acc:55,brake:67,turn:130,over:5,                         /* start, stop, turn round, how fast too much speed fades */
 air:.65,drift:16,                                        /* share of all that in the air; letting go in the air keeps you flying */
 push:.10,cut:.55,half:2.5,soft:.5,fall:1.2,maxFall:15,   /* jump is pushed this long; let go early; the soft top */
 coyote:.12,buffer:.15,nudge:.30,step:.30,                /* late, early, and the corners that forgive */
 hill:15,
 flat:.12,                                               /* gravity while a charge lasts: it flies level (tried .3: it dropped under the ledge it was aimed at) */
 keep:.14,keepFan:.6};                                    /* bumped a wall just under its edge: the speed waits this long for you */                                                /* how hard a slope pulls you down it */
/* the two jumps to choose between: same height, one hangs longer */
export const TUNES={snappy:Object.assign({},BASE,{g:52,v0:11.6}),floaty:Object.assign({},BASE,{g:44,v0:10.9})};
/* run: top speed, slow: from 6 m/s up it gains speed this gently */
export const KIND={
 /* holding JUMP floats, slowly and always down. Let go, fall, press again: the fall becomes speed (SWOOP), and speed carries you up a little.
    from: this fast a fall is a swoop, a slower one a flap; k: how much of it you get; most; fade: the speed goes again; lift: m/s up for each m/s too fast */
 GLIDE:{run:6,slow:55,glide:1.8,ahead:6.6,catchUp:90,flaps:1,flapV:9.2,swoop:{from:6,k:.62,most:13.5,fade:3.2,lift:.42},button:null},
 DASH:{run:9,slow:4.5,charge:13,chargeT:.7,chargeCd:1.2,button:'CHARGE'}};
export const FAN={up:7,acc:90};
export const LIVE={v:14.5,acc:17};                         /* a cable with current in it: everybody runs this fast on it */
export const SMASH=11;                                    /* from this speed on a red wall does not notice you, or you it */
export const TOP=16;                                      /* nothing ever runs faster than this */

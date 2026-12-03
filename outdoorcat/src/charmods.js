/* =====================================================================
   OUTDOOR CAT — character mods (CHARMODS)
   Recolour and resize any character without touching its model code.
   The character editor (docs/charedit/index.html, rebuilt by
   tools/charedit.py) exports exactly this format; paste it below.

   CHARMODS = {
     "<character id>": {
       "colors": { "#30a898": "#d04040", ... },  // source colour -> new colour (#rrggbb, any case)
       "scale":  1.15,                           // whole character, drawn bigger/smaller (rigged ones only)
       "parts":  { "head": 1.2, "body": 1, "tail": .8, "legs": 1.1, "arms": 1 }  // baked into the meshes
     }, ...
   }

   Character ids:
     cast.WILL cast.ERIN cast.MARCUS cast.LOUIE   people and Louie (CAST.*; Louie's model is also the loose dog and the coyote)
     cast.GASGUY ... cast.ELDER cast.POINTS        neighbours; cast.P0-P7 cast.K0-K2 cast.COP cast.ACO cast.MAIL townsfolk
     ani.alleycat ani.raccoon ani.tom ...          animals (ANI.*; ani.rat is also the big rat, ani.raccoon the Dumpster King)
     coat.0 ... coat.7                             the player cat, by coat (COATS order), with any collar
     mesh.crow mesh.owl mesh.hawk mesh.goose mesh.bottie mesh.turtle   one-piece models: colours only

   "colors" keys are colours as written in the model code (the editor lists each character's palette).
   "parts": head, body, tail scale those pieces about their joint; legs and arms only get thicker or thinner
   (their length is part of the rig). Unknown ids, parts and bad colours are ignored. With CHARMODS empty
   nothing here runs and the game is exactly as before.

   How: while the character builders run, each mesh builder (MB) keeps the list of shapes it was given.
   For every modded character those lists are replayed with the colours swapped and the result is uploaded
   into the same GPU buffer, so everything that shares the mesh changes with it.
   ===================================================================== */
'use strict';
const CHARMODS={};

const CM_STATIC={'mesh.crow':['crow','crowW'],'mesh.owl':['owl','owlW'],'mesh.hawk':['hawk','hawkW'],'mesh.goose':['goose','gooseNeck','gooseW'],'mesh.bottie':['bottie'],'mesh.turtle':['turtle','turtleH']};
const CM_PARTS={head:['head','headB'],body:['body','chest','pelvis'],tail:['tail'],legs:['leg','thigh','shin'],arms:['uarm','farm']};
const CM_THIN={legs:1,arms:1};
const CM_BUILDERS=['buildCast','buildAnimals','buildGood','buildNeighbors','buildSouth','buildTraffic','buildTeam'];
const CM={rec:0,depth:0,replay:0,keep:false,log:new Map(),applied:[]};
const CM_ORIG={};for(const k of['box','sph','cyl','quad','xf','rst','p','done'])CM_ORIG[k]=MB.prototype[k];
const CM_HEX=hex,CM_SHADE=shade,CM_MIX=mix3;
const cmCol=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():null;

/* recording: on while a character builder runs (nestable) */
function cmRecOn(){if(CM.rec++)return;
 for(const k of['box','sph','cyl','quad','xf','rst','p']){const f=CM_ORIG[k];MB.prototype[k]=function(){if(!CM.depth&&!CM.replay)(this._cm||(this._cm=[])).push([k,Array.prototype.slice.call(arguments)]);CM.depth++;try{return f.apply(this,arguments)}finally{CM.depth--}}}
 MB.prototype.done=function(){const r=CM_ORIG.done.call(this);if(this._cm&&!CM.replay){CM.log.set(r,this._cm);this._cm=null}return r};
 /* colours worked out from a source colour remember it, so a replay can work them out again from the new one */
 shade=function(c,k){const r=CM_SHADE(c,k);if(!CM.replay)Object.defineProperty(r,'_cs',{value:[c,k]});return r};
 mix3=function(a,b,t){const r=CM_MIX(a,b,t);if(!CM.replay)Object.defineProperty(r,'_cm3',{value:[a,b,t]});return r}}
function cmRecOff(){if(--CM.rec>0)return;CM.rec=0;for(const k in CM_ORIG)MB.prototype[k]=CM_ORIG[k];shade=CM_SHADE;mix3=CM_MIX}
function cmRecord(fn){cmRecOn();try{return fn()}finally{cmRecOff()}}

/* the meshes of one character, by part name */
function cmMeshes(id,obj){const out={};if(CM_STATIC[id]){for(const k of CM_STATIC[id])if(MESH[k])out[k]=MESH[k];return out}
 if(obj)for(const k in obj){const m=obj[k];if(m&&m.buf&&typeof m.n==='number')out[k]=m}return out}
function cmObj(id){const i=id.indexOf('.'),ns=id.slice(0,i),k=id.slice(i+1);
 if(ns==='cast')return CAST[k]||null;if(ns==='ani')return ANI[k]||null;if(ns==='coat')return null;if(ns==='mesh')return CM_STATIC[id]?{}:null;return null}
/* every colour a mesh's shapes were given, with how often */
function cmPalette(meshes){const P=new Map(),add=(c,part)=>{c=cmCol(c);if(!c)return;let e=P.get(c);if(!e)P.set(c,e={c,n:0,parts:new Set()});e.n++;e.parts.add(part)};
 const walk=(a,part)=>{if(typeof a==='string')add(a,part);else if(Array.isArray(a)){if(a._cs)walk(a._cs[0],part);else if(a._cm3){walk(a._cm3[0],part);walk(a._cm3[1],part)}}};
 for(const part in meshes){const L=CM.log.get(meshes[part]);if(L)for(const op of L)for(const a of op[1])walk(a,part)}
 return[...P.values()].sort((a,b)=>b.n-a.n)}

/* replay one mesh's shapes with the colours swapped, scale it, and put it back in the same buffer */
function cmRebuild(mesh,map,sc,thin){const L=CM.log.get(mesh);if(!L)return false;
 const remap=c=>{if(typeof c==='string'){const r=map[c.toLowerCase()];if(r)return r}return c};
 /* strings are swapped once, inside hex(); worked-out colours are worked out again */
 const arg=a=>Array.isArray(a)?(a._cs?shade(arg(a._cs[0]),a._cs[1]):a._cm3?mix3(arg(a._cm3[0]),arg(a._cm3[1]),a._cm3[2]):a):a;
 const b=new MB();CM.replay++;const H=hex,S=shade,X=mix3;hex=c=>CM_HEX(remap(c));shade=CM_SHADE;mix3=CM_MIX;
 try{for(const[k,a]of L)CM_ORIG[k].apply(b,a.map(arg))}finally{hex=H;shade=S;mix3=X;CM.replay--}
 const v=b.v;if(sc!==1)for(let i=0;i<v.length;i+=11){v[i]*=sc;if(!thin)v[i+1]*=sc;v[i+2]*=sc}
 gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);mesh.n=v.length/11;curMesh=null;return true}

/* apply one entry (or {} to put it back as built) to one character */
function cmApply(id,obj,mod){mod=mod&&typeof mod==='object'?mod:{};const map={},C=mod.colors||{};
 for(const k in C){const a=cmCol(k),b=cmCol(C[k]);if(a&&b)map[a]=b}
 const pp={},P=mod.parts||{};for(const k in P){const v=+P[k];if(CM_PARTS[k]&&v>0&&v<10)for(const m of CM_PARTS[k])pp[m]=[v,!!CM_THIN[k]]}
 const ms=cmMeshes(id,obj);let n=0;for(const part in ms){const s=pp[part]||[1,false];if(cmRebuild(ms[part],map,s[0],s[1]))n++}
 const sc=+mod.scale;if(obj&&!CM_STATIC[id])obj._cms=sc>0&&sc<10&&sc!==1?sc:0;return n}

/* drawn bigger or smaller: the whole rig, joints and all */
let CM_DRAWWRAP=false;
function cmWrapDraws(){if(CM_DRAWWRAP)return;CM_DRAWWRAP=true;
 if(typeof drawBeast==='function'){const f=drawBeast;drawBeast=function(M,id,x,z,yaw,o){if(M&&M._cms){o=Object.assign({},o);o.scale=(o.scale||1)*M._cms}return f(M,id,x,z,yaw,o)}}
 if(typeof drawCast==='function'){const f=drawCast;drawCast=function(kind,x,z,yaw,o){const M=CAST[kind];if(M&&M._cms){o=Object.assign({},o);o.scale=(o.scale||1)*M._cms}return f(kind,x,z,yaw,o)}}}

/* the game: only when there is something to apply */
(function(){const ids=Object.keys(CHARMODS).filter(id=>/^(cast|ani|coat|mesh)\.\w+$/.test(id)&&CHARMODS[id]&&typeof CHARMODS[id]==='object');if(!ids.length)return;
 for(const n of CM_BUILDERS)if(typeof window[n]==='function'){const f=window[n];window[n]=function(){return cmRecord(()=>f.apply(this,arguments))}}
 const cm=catModel;catModel=function(coat,collar){const k=coat+','+collar;if(CATM[k])return CATM[k];const mod=CHARMODS['coat.'+coat];if(!mod)return cm(coat,collar);
  const m=cmRecord(()=>cm(coat,collar));cmApply('coat.'+coat,m,mod);if(!CM.keep)for(const p in m)CM.log.delete(m[p]);return m};
 const bm=buildMeshes;buildMeshes=function(){const r=bm.apply(this,arguments);
  for(const id of ids){if(id.startsWith('coat.'))continue;const o=cmObj(id);if(!o)continue;try{cmApply(id,o,CHARMODS[id]);CM.applied.push(id)}catch(e){console.warn('CHARMODS '+id,e)}}
  if(!CM.keep)CM.log.clear();cmWrapDraws();return r}})();

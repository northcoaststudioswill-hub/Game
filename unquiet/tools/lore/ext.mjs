import fs from 'fs'; import vm from 'vm';
const SRC=process.env.UNQUIET_SRC||new URL('../../severed/', import.meta.url).pathname;
export function grab(file, name){ const s=fs.readFileSync(SRC+file,'utf8'); const re=new RegExp('^(?:export )?const '+name+' = ([\\[{])','m'); const m=re.exec(s); if(!m) return null;
  const open=m[1], close=open==='['?']':'}'; let i=m.index+m[0].length-1, depth=0, inS=null, esc=false, tpl=[];
  for(let j=i;j<s.length;j++){ const c=s[j]; if(inS){ if(esc){esc=false;continue} if(c==='\\'){esc=true;continue} if(inS==='`'&&c==='$'&&s[j+1]==='{'){tpl.push(depth);depth++;j++;inS=null;continue} if(c===inS){inS=null} continue; }
    if(c==='/'&&s[j+1]==='/'){ j=s.indexOf('\n',j); continue }
    if(c==="'"||c==='"'||c==='`'){inS=c;continue}
    if(c==='{'||c==='['||c==='(')depth++; else if(c==='}'||c===']'||c===')'){depth--; if(tpl.length&&tpl[tpl.length-1]===depth&&c==='}'){tpl.pop();inS='`';continue} if(depth===0){ const src=s.slice(i,j+1);
      const dummy=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='toString'?()=>'':dummy,apply:()=>dummy,construct:()=>dummy});
      const sb=new Proxy({},{has:()=>true,get:(t,k)=>k===Symbol.unscopables?undefined:(k in globalThis&&k!=='name'?globalThis[k]:dummy)});
      try{ return vm.runInNewContext('with(sb){('+src+')}',{sb}); }catch(e){ return {__err:e.message}; } } } }
  return null; }
if(process.argv[1].endsWith('ext.mjs')&&process.argv[2]){ for(const spec of process.argv.slice(2)){ const [f,n]=spec.split(':'); const v=grab(f,n); const arr=Array.isArray(v)?v:v&&typeof v==='object'?Object.entries(v):[]; console.log('==',spec,Array.isArray(v)?'array':typeof v,arr.length, v&&v.__err||''); const sm=arr.find(x=>x); console.log(JSON.stringify(sm,(k,x)=>typeof x==='function'?'[fn]':x).slice(0,420)); } }

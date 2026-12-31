/* Puts the lines of docs/JOKES.md into the game, by exact match.   node tools/jokes.mjs [--check] [part of a file name]
   --check writes nothing and only reports. A row goes in when its 'before' stands exactly once in its file (in any kind of quotes). If only its 'after' is there the row was done before.
   Anything else is refused and named, and the exit code is 1. A file that would no longer be JavaScript is not written. */
import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';import {createRequire} from 'module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function rows(md){const out=[];for(const l of md.split('\n')){const m=/^\|\s*(\d+)\s*\|\s*(\S+\.js)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$/.exec(l);if(m)out.push({nr:+m[1],file:m[2],before:m[3],after:m[4]})}return out}
const same=(a,b)=>a.split(b).length-1;
/* a line as it may stand in the source: 'it\'s', "it's" or `it's` */
const forms=t=>[...new Set([t,t.replace(/'/g,"\\'"),t.replace(/"/g,'\\"'),t.replace(/`/g,'\\`')])];
/* which quote is this place inside of? The nearest one before it that is not an apostrophe in a word and not escaped */
function quoteAt(s,i){for(let k=i-1;k>=0&&s[k]!=='\n';k--){const c=s[k];if(c!=="'"&&c!=='"'&&c!=='`'||s[k-1]==='\\')continue;if(c==="'"&&/\w/.test(s[k-1]||'')&&/\w/.test(s[k+1]||''))continue;return c}return null}
/* 'after' may begin with the whole of 'before': then the short one is found inside the long one, and that is not a second one */
function find(s,t){const at=[];for(const f of forms(t)){let i=-1;while((i=s.indexOf(f,i+1))>=0)at.push([i,f])}return at}
export function apply(s,{before,after}){const done=find(s,after),in2=find(s,before).filter(([i])=>!done.some(([k,f])=>i>=k&&i<k+f.length));
 if(!in2.length)return done.length===1?{s,state:'already in'}:{s,state:'NOT FOUND'};if(in2.length>1)return{s,state:'FOUND '+in2.length+' TIMES'};const[i,f]=in2[0],q=quoteAt(s,i);if(!q)return{s,state:'NOT IN A STRING'};
 const w=after.replace(/\\/g,'\\\\').split(q).join('\\'+q);return{s:s.slice(0,i)+w+s.slice(i+f.length),state:'in'}}
export function run(files,list){const text={},log=[];for(const r of list){if(text[r.file]===undefined)text[r.file]=files(r.file);if(text[r.file]===null){log.push([r,'NO FILE']);continue}const a=apply(text[r.file],r);text[r.file]=a.s;log.push([r,a.state])}return{text,log}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const check=process.argv.includes('--check'),only=process.argv.slice(2).find(a=>!a.startsWith('--'));
 const list=rows(fs.readFileSync(path.join(root,'docs/JOKES.md'),'utf8')).filter(r=>!only||r.file.includes(only)),old={},{text,log}=run(f=>{const p=path.join(root,f);return old[f]=fs.existsSync(p)?fs.readFileSync(p,'utf8'):null},list);
 let bad=0,n=0;for(const[r,st]of log){if(st==='in')n++;else if(st!=='already in'){bad++;console.log('REFUSED '+r.nr+'  '+r.file+'  '+st+'\n   '+r.before)}}
 let es=null;try{es=createRequire(import.meta.url)('esbuild')}catch(e){}
 for(const f in text){if(text[f]===null||text[f]===old[f])continue;if(es)try{es.transformSync(text[f],{loader:'js',format:'esm'})}catch(e){bad++;console.log('NOT WRITTEN '+f+': it would not run\n   '+String(e.message).slice(0,200));continue}if(!check)fs.writeFileSync(path.join(root,f),text[f])}
 console.log((check?'would put in ':'put in ')+n+', already in '+log.filter(l=>l[1]==='already in').length+', refused '+bad+' of '+list.length);process.exit(bad?1:0)}

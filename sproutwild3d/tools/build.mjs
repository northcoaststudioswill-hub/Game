// node tools/build.mjs [outfile]   bundles src/ into one HTML file
import {build} from 'esbuild';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export async function make(out=path.join(root,'games/sproutwild3d.html'),minify=true,entry='src/main.js',title=null){
 const r=await build({entryPoints:[path.join(root,entry)],bundle:true,write:false,minify,format:'iife',target:'es2020',legalComments:'none',logLevel:'error'});
 const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
 let html=fs.readFileSync(path.join(root,'src/index.html'),'utf8').replace('/*@GAME@*/',()=>js);if(title)html=html.replace(/<title>[^<]*/,'<title>'+title).replace(/<meta name="claude:search"[^>]*>\n?/,'');
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);return{out,bytes:html.length}}
if(process.argv[1]===fileURLToPath(import.meta.url)){const r=await make(process.argv[2]);console.log(path.relative(process.cwd(),r.out),r.bytes,'bytes')}

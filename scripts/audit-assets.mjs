import {readdirSync,statSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
import {gzipSync,brotliCompressSync} from 'node:zlib';
const root=resolve('dist');
const walk=d=>readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(d,e.name)):[join(d,e.name)]);
const files=walk(root).map(f=>({file:relative(root,f).split('\\').join('/'),bytes:statSync(f).size,path:f}));
const assets=files.filter(f=>/\.(css|js|mjs|svg|woff2?|png|jpe?g|webp|avif|wasm)$/i.test(f.file)).map(({path,...f})=>{if(/\.(css|js|mjs|svg)$/i.test(f.file)){const b=readFileSync(path);return {...f,gzip:gzipSync(b).length,brotli:brotliCompressSync(b).length};}return f;}).sort((a,b)=>b.bytes-a.bytes);
const totals={};for(const a of assets){const ext=a.file.split('.').pop().toLowerCase();totals[ext]=(totals[ext]||0)+a.bytes;}
const warnings=assets.filter(a=>/\.css$/i.test(a.file)?a.bytes>150000:/\.(js|mjs)$/i.test(a.file)?a.bytes>500000:/\.(png|jpe?g|webp|avif)$/i.test(a.file)?a.bytes>300000:false);
mkdirSync('release-report',{recursive:true});writeFileSync('release-report/assets.json',JSON.stringify({totals,assets,warnings},null,2));
console.table(assets.slice(0,20));
if(warnings.length){console.log('Assets exceeding review budgets:');console.table(warnings.map(({file,bytes,gzip,brotli})=>({file,bytes,gzip,brotli})));}
console.log('Asset budget warnings:',warnings.length,'(review required; not a release failure)');


 // Identify direct initial asset references per generated HTML route.
const heavy = new Set(warnings.map(a=>a.file));
const routes = files.filter(f=>f.file.endsWith('.html')).map(f=>{
  const html=readFileSync(f.path,'utf8');
  const refs=[...html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)].map(m=>m[1]);
  const initial=[...new Set(refs.map(ref=>ref.split(/[?#]/)[0].replace(/^\//,'')))].filter(ref=>heavy.has(ref));
  return {route:f.file,initialHeavyAssets:initial};
});
const affected=routes.filter(r=>r.initialHeavyAssets.length);
writeFileSync('release-report/asset-routes.json',JSON.stringify({scope:'Direct HTML references only; excludes transitive imports and runtime requests',routes,affected},null,2));
console.log('Routes directly referencing heavy assets:',affected.length);
console.table(affected.slice(0,20));

import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
const root=new URL('../',import.meta.url);
const pkg=JSON.parse(readFileSync(new URL('package.json',root)));
const lock=JSON.parse(readFileSync(new URL('package-lock.json',root)));
assert.equal(lock.lockfileVersion,3);
for(const kind of ['dependencies','devDependencies']) assert.deepEqual(lock.packages[''][kind],pkg[kind]);
let count=0;
for(const [name,entry] of Object.entries(lock.packages)) {
 if(!name)continue;
 assert(!entry.link,`Unexpected linked package: ${name}`);
 const url=new URL(entry.resolved);
 assert.equal(url.origin,'https://registry.npmjs.org',name);
 assert(!url.username&&!url.password,name);
 assert.match(entry.integrity??'',/^sha(512|384|256)-[A-Za-z0-9+/]+={0,2}$/,name);
 count++;
}
let files=0;
function walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){if(['node_modules','.git','dist','.astro','.wrangler','release-report'].includes(e.name))continue;const p=join(dir,e.name);assert(!lstatSync(p).isSymbolicLink(),`Symlink: ${p}`);assert(!/^\.env(?:\.|$)/.test(e.name)||e.name==='.env.example',`Local environment file: ${p}`);assert(e.name!=='.dev.vars',`Local secrets: ${p}`);if(e.isDirectory())walk(p);else files++;}}
walk(fileURLToPath(root));
console.log(`${count} locked dependencies; ${files} source files; supply-chain metadata checks passed`);

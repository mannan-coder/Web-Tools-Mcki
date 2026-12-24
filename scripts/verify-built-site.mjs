import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const root=new URL('../dist/',import.meta.url);
const xml=readFileSync(new URL('sitemap.xml',root),'utf8');
const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert(urls.length>=126,`Unexpected sitemap count: ${urls.length}`);
assert.equal(new Set(urls).size,urls.length,'Duplicate sitemap URLs');
for(const value of urls){const u=new URL(value);assert.equal(u.origin,'https://mcki.site');assert(!/^\/(admin|api|zh)(\/|$)/.test(u.pathname));const path=decodeURIComponent(u.pathname).replace(/^\//,'');assert([new URL(path.replace(/\/$/,'')+'/index.html',root),new URL(path.replace(/\/$/,'')+'.html',root),...(path===''?[new URL('index.html',root)]:[])].some(p=>existsSync(p)),`Missing built page: ${value}`);}
console.log(`Built sitemap: ${urls.length} unique production URLs`);

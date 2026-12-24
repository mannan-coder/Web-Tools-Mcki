import assert from 'node:assert/strict';
import {tools} from '../src/data/tools.ts';
import {studioGuides} from '../src/data/studio-guides.ts';
import {articles} from '../src/data/articles.ts';
import {sitemapPaths} from '../server/lib/dynamic-sitemap.ts';
import {readFileSync} from 'node:fs';
const normalize=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
const unique=(values,label)=>assert.equal(new Set(values.map(normalize)).size,values.length,label);
for(const locale of ['en']){
 unique(tools.map(t=>t.title[locale]),`Duplicate ${locale} titles`);
 unique(tools.map(t=>t.description[locale]),`Duplicate ${locale} descriptions`);
}
unique(articles.map(a=>a.title),'Duplicate article titles');
unique(articles.map(a=>a.intro),'Duplicate article introductions');
const paths=sitemapPaths([],[]);
for(const t of tools){assert(studioGuides[t.slug]); for(const l of ['en'])assert(paths.includes(`/${l}/${t.slug}`));}
for(const a of articles){assert(paths.includes(`/learn/${a.slug}/`)); for(const slug of a.tools)assert(tools.some(t=>t.slug===slug));}
assert(!paths.some(p=>/^\/zh(?:\/|$)/.test(p)));assert(!paths.includes('/en/'));assert(!paths.includes('/admin/'));
const layout=readFileSync(new URL('../src/layouts/BaseLayout.astro',import.meta.url),'utf8');
assert(layout.includes('const adsEnabled = false'));assert(layout.includes('const analyticsToken: string | undefined = undefined'));
console.log(`${tools.length} tools, ${articles.length} articles, ${paths.length} sitemap paths: checks passed`);

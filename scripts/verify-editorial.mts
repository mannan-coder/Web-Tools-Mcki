import assert from 'node:assert/strict';
import { articles } from '../src/data/articles.ts';
import { tools } from '../src/data/tools.ts';
import { sitemapPaths } from '../server/lib/dynamic-sitemap.ts';
const slugs=new Set<string>(); const catalog=new Set(tools.map(t=>t.slug));
for(const a of articles){assert.match(a.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);assert(!slugs.has(a.slug));slugs.add(a.slug);assert(a.title.length>15);assert(a.intro.length>30);assert(a.sections.length>=3);for(const [h,b] of a.sections){assert(h.length>5);assert(b.length>100);}for(const t of a.tools)assert(catalog.has(t),`${a.slug}: ${t}`);assert(sitemapPaths([],[]).includes(`/learn/${a.slug}/`));}
console.log(`${articles.length} articles: editorial structure, links and sitemap checks passed`);

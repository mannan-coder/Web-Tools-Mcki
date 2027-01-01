import assert from 'node:assert/strict';
import { categories, tools } from '../src/data/tools.ts';
import { articles } from '../src/data/articles.ts';
import { topics } from '../src/data/topics.ts';
import { workflows } from '../src/data/task-workflows.ts';
import { sitemapPaths, renderSitemap } from '../server/lib/dynamic-sitemap.ts';
const paths=sitemapPaths(['json-formatter'],['new-guide','bad/<tag>','new-guide']);
assert(!paths.includes('/en/json-formatter/'));
assert(!paths.some(p=>/^\/zh(?:\/|$)/.test(p)));
assert(paths.includes('/en/pdf-merge/'));
assert(paths.includes('/learn/cms/new-guide/'));
assert(!paths.some(p=>p.includes('<')));
assert.equal(paths.length,new Set(paths).size);
assert(!paths.includes('/en/'));
assert(!paths.includes('/admin/'));
assert(renderSitemap('https://example.com',[],[]).includes('<loc>https://example.com/en/json-formatter/</loc>'));
assert.throws(()=>renderSitemap('javascript:alert(1)',[],[]));
const publicPaths = sitemapPaths([], []);
assert(publicPaths.every(path=>path.endsWith('/')), 'Public sitemap routes must use directory URLs');
for (const path of ['/en/tools/', '/templates/', '/source/', '/en/category/seo/', '/en/category/security/', '/api-response-inspector/', ...Object.keys(categories).map(c=>`/en/category/${c}/`), ...workflows.map(w=>`/workflows/${w.slug}/`)]) assert(publicPaths.includes(path), 'Missing public route: '+path);
for (const tool of tools) assert(publicPaths.includes('/en/'+tool.slug+'/'), 'Missing tool: '+tool.slug);
for (const article of articles) assert(publicPaths.includes('/learn/'+article.slug+'/'), 'Missing guide: '+article.slug);
for (const topic of topics) assert(publicPaths.includes('/learn/topic/'+topic.slug+'/'), 'Missing topic: '+topic.slug);
for (const w of workflows) {
 assert(articles.some(a=>a.slug===w.guide), 'Missing workflow guide: '+w.slug);
 for (const [slug] of w.steps) assert(tools.some(t=>t.slug===slug), 'Missing workflow tool: '+slug);
}
console.log('Dynamic sitemap: '+publicPaths.length+' public routes; coverage and workflow links checks passed');

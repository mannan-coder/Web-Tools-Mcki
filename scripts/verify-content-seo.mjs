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

unique(tools.map(t=>t.slug),'Duplicate tool slugs');
unique(articles.map(a=>a.slug),'Duplicate article slugs');
for(const a of articles){assert(a.sections.length>=3, 'Incomplete article: '+a.slug);assert(a.tools.length>=2,'Missing contextual links: '+a.slug);unique(a.sections.map(s=>s[0]),'Repeated article headings: '+a.slug);for(const [heading,body] of a.sections){assert(heading.trim()&&body.trim(),'Empty article section: '+a.slug);}}
const linkedTools=new Set(articles.flatMap(a=>a.tools));
console.log('Editorial link coverage: '+linkedTools.size+'/'+tools.length+' tools');

const toolInfo=readFileSync(new URL('../src/components/ToolInfo.astro',import.meta.url),'utf8');
const faqMatch=toolInfo.match(/const faqByTool: Record<string, string\[\]\[\]> = ([\s\S]*?);\nconst faqs/);
assert(faqMatch,'Missing FAQ data');
const faqData=JSON.parse(faqMatch[1]);
assert.equal(Object.keys(faqData).length,tools.length);
for(const t of tools){assert(faqData[t.slug]?.length,'Missing FAQ: '+t.slug);for(const [q,a] of faqData[t.slug])assert(q.trim()&&a.trim(),'Empty FAQ: '+t.slug);}
unique(Object.values(faqData).flat().map(([q])=>q),'Duplicate FAQ questions');
console.log('FAQ coverage: '+Object.keys(faqData).length+'/'+tools.length);

assert.equal(linkedTools.size,tools.length,'Incomplete editorial tool coverage');
for(const t of tools)assert(linkedTools.has(t.slug),'Unlinked tool: '+t.slug);
unique(articles.flatMap(a=>a.sections.map(s=>s[1])),'Duplicate article section bodies');
for(const a of articles){unique(a.tools,'Repeated tool links: '+a.slug);}
console.log('Editorial coverage and duplicate section checks passed');

for(const t of tools){const g=studioGuides[t.slug];for(const key of ['steps','example','caution','detail'])assert(typeof g[key]==='string'&&g[key].trim().length>0,'Missing guide '+key+': '+t.slug);}
unique(tools.map(t=>studioGuides[t.slug].example),'Duplicate practical examples');
console.log('Guide completeness and example uniqueness verified');

const toolPage=readFileSync(new URL('../src/pages/[locale]/[tool].astro',import.meta.url),'utf8');
assert(toolPage.includes("'@type':'WebApplication'"),'Missing application schema');
assert(layout.includes("'@type':'Organization'"));
assert(layout.includes("'@type':'WebSite'"));
const topicPage=readFileSync(new URL('../src/pages/learn/topic/[topic].astro',import.meta.url),'utf8');
assert(topicPage.includes("'@type':'CollectionPage'"));
console.log('Structured data source checks passed');

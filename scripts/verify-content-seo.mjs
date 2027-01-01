import assert from 'node:assert/strict';
import {tools} from '../src/data/tools.ts';
import {studioGuides} from '../src/data/studio-guides.ts';
import {topics} from '../src/data/topics.ts';
import {articleReferences} from '../src/data/article-references.ts';
import {articles} from '../src/data/articles.ts';
import {articleCreated,articleRevisionSnapshot} from '../src/data/article-history.ts';
import {sitemapPaths,renderSitemap} from '../server/lib/dynamic-sitemap.ts';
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
for(const t of tools){assert(studioGuides[t.slug]); for(const l of ['en'])assert(paths.includes(`/${l}/${t.slug}/`));}
for(const a of articles){assert(paths.includes(`/learn/${a.slug}/`)); for(const slug of a.tools)assert(tools.some(t=>t.slug===slug));}
assert(!paths.some(p=>/^\/zh(?:\/|$)/.test(p)));assert(!paths.includes('/en/'));assert(!paths.includes('/admin/'));
const layout=readFileSync(new URL('../src/layouts/BaseLayout.astro',import.meta.url),'utf8');
assert(layout.includes('const adsEnabled = false'));assert(layout.includes('const analyticsToken: string | undefined = undefined'));


unique(tools.map(t=>t.slug),'Duplicate tool slugs');
unique(articles.map(a=>a.slug),'Duplicate article slugs');
const articleSlugs=articles.map(a=>a.slug).sort();
for(const registry of [articleCreated,articleRevisionSnapshot]) assert.deepEqual(Object.keys(registry).sort(),articleSlugs,'Article date registry mismatch');
for(const slug of articleSlugs){
 const created=articleCreated[slug], revised=articleRevisionSnapshot[slug];
 assert(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(created),'Invalid creation timestamp: '+slug);
 assert(/^\d{4}-\d{2}-\d{2}$/.test(revised),'Invalid revision date: '+slug);
 assert.equal(new Date(created).toISOString().replace('.000Z','Z'),created,'Invalid calendar timestamp: '+slug);
 assert.equal(new Date(revised).toISOString().slice(0,10),revised,'Invalid calendar date: '+slug);
 assert(created.slice(0,10)<=revised && Date.parse(revised)<=Date.now(),'Invalid article date order: '+slug);
}
console.log('Article date coverage and chronology verified: '+articleSlugs.length);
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
assert.deepEqual(Object.keys(studioGuides).sort(),tools.map(t=>t.slug).sort(),'Guide registry mismatch');
for(const field of ['steps','caution','detail']) unique(tools.map(t=>studioGuides[t.slug][field]),'Duplicate guide '+field);
for(const t of tools){
 const g=studioGuides[t.slug];
 assert(new Set([g.steps,g.example,g.caution,g.detail].map(normalize)).size===4,'Repeated guide fields: '+t.slug);
}
console.log('Guide registry and exact duplicate field checks passed');
console.log('Guide completeness and example uniqueness verified');

const toolPage=readFileSync(new URL('../src/pages/[locale]/[tool].astro',import.meta.url),'utf8');
assert(toolPage.includes("'@type':'WebApplication'"),'Missing application schema');
assert(layout.includes("'@type':'Organization'"));
assert(layout.includes("'@type':'WebSite'"));
const topicPage=readFileSync(new URL('../src/pages/learn/topic/[topic].astro',import.meta.url),'utf8');
assert(topicPage.includes("'@type':'CollectionPage'"));
console.log('Structured data source checks passed');

const expectedPaths=['/','/learn/','/editorial-standards/','/workspaces/','/text-workspace/','/image-workspace/','/pdf-workspace/','/seo-workspace/',...topics.map(t=>'/learn/topic/'+t.slug+'/')];
for(const path of expectedPaths)assert(paths.includes(path),'Missing sitemap route: '+path);
unique(paths.map(p=>p.replace(/\/$/, '')||'/'),'Duplicate normalized sitemap routes');
for(const path of paths){assert(path.startsWith('/')&&!path.startsWith('//')&&!/[?#]/.test(path),'Invalid sitemap path: '+path);}
const origin='https://mcki.site';
const xml=renderSitemap(origin,[],[]);
assert.equal((xml.match(/<loc>/g)||[]).length,paths.length,'Sitemap XML count mismatch');
for(const path of paths)assert(xml.includes('<loc>'+new URL(path,origin).href+'</loc>'),'Missing XML route: '+path);
for(const t of tools){assert(t.title.en.trim()&&t.description.en.trim(),'Missing English metadata: '+t.slug);}
for(const article of articles){assert(articleReferences[article.slug]?.length,'Missing editorial references: '+article.slug);}
for(const [slug,refs] of Object.entries(articleReferences)){
 assert(articles.some(a=>a.slug===slug),'Reference attached to unknown article: '+slug);
 assert(refs.length,'Empty reference list: '+slug);
 unique(refs.map(([,url])=>url),'Duplicate references: '+slug);
 for(const [label,url] of refs){assert(label.trim(),'Empty reference label');assert.equal(new URL(url).protocol,'https:','Insecure reference URL: '+url);}
}
for(const topic of topics){assert(articles.some(a=>topic.categories.includes(a.category)),'Empty topic hub: '+topic.slug);}
console.log(tools.length+' tools, '+articles.length+' articles, '+paths.length+' sitemap routes: checks passed');

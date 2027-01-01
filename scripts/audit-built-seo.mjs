import {readdirSync,readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
import {sitemapPaths} from '../server/lib/dynamic-sitemap.ts';
const root=resolve('dist'), origin=new URL(process.env.SEO_AUDIT_ORIGIN||'https://mcki.site').origin;
if(!existsSync(root))throw Error('Build dist before running SEO audit');
const walk=d=>readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(d,e.name)):[join(d,e.name)]);
const normalize=p=>p.replace(/\/index\.html$/,'/').replace(/\/$/,'')||'/';
const decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m=>[m[1].toLowerCase(),decode(m[2]??m[3]??m[4])]));
const files=walk(root), paths=new Set(files.map(f=>normalize('/'+relative(root,f).split('\\').join('/')))), pages=new Map(), issues=[];
const report=(page,kind,detail)=>issues.push({page,kind,detail});
for(const file of files.filter(f=>f.endsWith('.html'))){
 const path=normalize('/'+relative(root,file).split('\\').join('/')), html=readFileSync(file,'utf8');
 const clean=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
 const tags=name=>[...clean.matchAll(new RegExp('<'+name+'\\b[^>]*>','gi'))].map(m=>attrs(m[0]));
 const meta=tags('meta'), noindex=meta.some(m=>m.name?.toLowerCase()==='robots'&&/\bnoindex\b/i.test(m.content||''));
 const title=decode(clean.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').trim();
 const description=meta.find(m=>m.name?.toLowerCase()==='description')?.content||'';
 const canon=tags('link').filter(m=>m.rel?.split(/\s+/).includes('canonical'));
 const links=tags('a').map(a=>a.href).filter(Boolean);
 const ids=new Set([...clean.matchAll(/<[a-z][\w:-]*\b[^>]*>/gi)].flatMap(m=>{const a=attrs(m[0]);return [a.id,...(/^<a\b/i.test(m[0])?[a.name]:[])].filter(Boolean);}));
 const missingAlt=tags('img').filter(a=>!Object.hasOwn(a,'alt')).length;
 pages.set(path,{path,title,description,noindex,canon,links,ids,lang:tags('html')[0]?.lang,missingAlt,h1:tags('h1').length,html});
}
const expected=sitemapPaths([],[]);
const expectedSet=new Set(expected.map(normalize));
const sitemapFile=join(root,'sitemap.xml');
if(!existsSync(sitemapFile))report('/sitemap.xml','missing-sitemap','Build did not produce sitemap.xml');
else {
 const submitted=new Set();
 for(const [,loc] of readFileSync(sitemapFile,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)){
  try{
   const url=new URL(decode(loc));
   if(url.origin!==origin||url.search||url.hash){report('/sitemap.xml','invalid-sitemap-url',loc);continue;}
   const path=normalize(decodeURIComponent(url.pathname));
   if(submitted.has(path))report('/sitemap.xml','duplicate-sitemap-url',loc);
   submitted.add(path);
   if(!expectedSet.has(path))report('/sitemap.xml','unexpected-static-sitemap-url',loc);
  }catch{report('/sitemap.xml','invalid-sitemap-url',loc);}
 }
 for(const path of expectedSet)if(!submitted.has(path))report('/sitemap.xml','missing-static-sitemap-url',path);
}
const robotsFile=join(root,'robots.txt');
if(!existsSync(robotsFile))report('/robots.txt','missing-robots','Build did not produce robots.txt');
else {
 const rules=readFileSync(robotsFile,'utf8').split(/\r?\n/).map(line=>line.split('#')[0].trim()).filter(Boolean);
 const expectedRules=['User-agent: *','Allow: /','Disallow: /admin','Disallow: /api/','Disallow: /api, descriptions=new Map(), graph=new Map();
for(const raw of expected){
 const path=normalize(raw), p=pages.get(path);
 if(!p){report(path,'missing-page','Sitemap route has no HTML file');continue;}
 if(p.noindex)report(path,'noindex','Sitemap page is noindex');
 if(!p.title)report(path,'title','Missing title');
 if(!p.description.trim())report(path,'description','Missing description');
 if(p.h1!==1)report(path,'heading','Expected one H1, found '+p.h1);
 if(!p.lang?.trim())report(path,'language','Missing HTML language');
 if(p.missingAlt)report(path,'missing-alt',p.missingAlt+' image(s) without alt attributes');
 for(const [value,map,kind] of [[p.title,titles,'duplicate-title'],[p.description,descriptions,'duplicate-description']]){
 const key=value.trim().toLowerCase().replace(/\s+/g,' ');if(!key)continue;
 if(map.has(key))report(path,kind,map.get(key));else map.set(key,path);
 }
 if(p.canon.length!==1)report(path,'canonical','Expected one canonical');
 else {try{const u=new URL(p.canon[0].href);if(u.origin!==origin||normalize(u.pathname)!==path||u.search||u.hash)report(path,'canonical',u.href);}catch{report(path,'canonical','Invalid URL');}}
 for(const m of p.html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(attrs(m[1]).type==='application/ld+json'){try{JSON.parse(m[2]);}catch{report(path,'json-ld','Invalid JSON syntax');}}
 }
 const edges=new Set();graph.set(path,edges);
 for(const href of p.links){try{
 const u=new URL(href,origin+raw);if(u.origin!==origin)continue;
 const target=normalize(decodeURIComponent(u.pathname));
 if(pages.has(target)){
  edges.add(target);
  // Empty fragments and browser text fragments are not traditional element anchors.
  if(u.hash.length>1&&!u.hash.includes(':~:text=')){
   const fragment=decodeURIComponent(u.hash.slice(1));
   if(!pages.get(target).ids.has(fragment))report(path,'broken-fragment',href);
  }
 }
 else if(!paths.has(target)&&!paths.has(target+'.html'))report(path,'broken-link',href);
 }catch{report(path,'invalid-link',href);}}
}
const seen=new Set(), queue=['/'];while(queue.length){const p=queue.pop();if(seen.has(p))continue;seen.add(p);for(const t of graph.get(p)||[])queue.push(t);}
for(const raw of expected)if(!seen.has(normalize(raw)))report(raw,'unreachable','Not reachable from home through audited HTML pages');
mkdirSync('release-report',{recursive:true});
const metadata=expected.map(raw=>pages.get(normalize(raw))).filter(Boolean).map(p=>({page:p.path,title:p.title,titleLength:[...p.title].length,description:p.description,descriptionLength:[...p.description].length}));
const metadataReview=metadata.filter(p=>p.titleLength>65||p.titleLength<20||p.descriptionLength>165||p.descriptionLength<70);
writeFileSync('release-report/seo-metadata.json',JSON.stringify({pages:metadata,review:metadataReview,notes:'Length thresholds are editorial review hints, not Google ranking requirements or release failures.'},null,2));
console.log('Metadata inventory:',metadata.length,'pages; length review:',metadataReview.length);
console.table(metadataReview.map(({page,titleLength,descriptionLength})=>({page,titleLength,descriptionLength})));
writeFileSync('release-report/seo-html.json',JSON.stringify({origin,htmlPages:pages.size,sitemapRoutes:expected.length,reachable:seen.size,issues},null,2));
console.log('HTML pages:',pages.size,'Sitemap routes:',expected.length,'Issues:',issues.length);
if(issues.length){console.error('See release-report/seo-html.json');process.exitCode=1;}else console.log('Production HTML checks passed');
,'Sitemap: '+origin+'/sitemap.xml'];
 for(const rule of expectedRules)if(!rules.includes(rule))report('/robots.txt','crawl-policy', 'Missing expected rule: '+rule);
 for(const rule of rules)if(!expectedRules.includes(rule))report('/robots.txt','crawl-policy','Unexpected directive requires review: '+rule);
}
const titles=new Map(), descriptions=new Map(), graph=new Map();
for(const raw of expected){
 const path=normalize(raw), p=pages.get(path);
 if(!p){report(path,'missing-page','Sitemap route has no HTML file');continue;}
 if(p.noindex)report(path,'noindex','Sitemap page is noindex');
 if(!p.title)report(path,'title','Missing title');
 if(!p.description.trim())report(path,'description','Missing description');
 if(p.h1!==1)report(path,'heading','Expected one H1, found '+p.h1);
 if(!p.lang?.trim())report(path,'language','Missing HTML language');
 if(p.missingAlt)report(path,'missing-alt',p.missingAlt+' image(s) without alt attributes');
 for(const [value,map,kind] of [[p.title,titles,'duplicate-title'],[p.description,descriptions,'duplicate-description']]){
 const key=value.trim().toLowerCase().replace(/\s+/g,' ');if(!key)continue;
 if(map.has(key))report(path,kind,map.get(key));else map.set(key,path);
 }
 if(p.canon.length!==1)report(path,'canonical','Expected one canonical');
 else {try{const u=new URL(p.canon[0].href);if(u.origin!==origin||normalize(u.pathname)!==path||u.search||u.hash)report(path,'canonical',u.href);}catch{report(path,'canonical','Invalid URL');}}
 for(const m of p.html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(attrs(m[1]).type==='application/ld+json'){try{JSON.parse(m[2]);}catch{report(path,'json-ld','Invalid JSON syntax');}}
 }
 const edges=new Set();graph.set(path,edges);
 for(const href of p.links){try{
 const u=new URL(href,origin+raw);if(u.origin!==origin)continue;
 const target=normalize(decodeURIComponent(u.pathname));
 if(pages.has(target)){
  edges.add(target);
  // Empty fragments and browser text fragments are not traditional element anchors.
  if(u.hash.length>1&&!u.hash.includes(':~:text=')){
   const fragment=decodeURIComponent(u.hash.slice(1));
   if(!pages.get(target).ids.has(fragment))report(path,'broken-fragment',href);
  }
 }
 else if(!paths.has(target)&&!paths.has(target+'.html'))report(path,'broken-link',href);
 }catch{report(path,'invalid-link',href);}}
}
const seen=new Set(), queue=['/'];while(queue.length){const p=queue.pop();if(seen.has(p))continue;seen.add(p);for(const t of graph.get(p)||[])queue.push(t);}
for(const raw of expected)if(!seen.has(normalize(raw)))report(raw,'unreachable','Not reachable from home through audited HTML pages');
mkdirSync('release-report',{recursive:true});
writeFileSync('release-report/seo-html.json',JSON.stringify({origin,htmlPages:pages.size,sitemapRoutes:expected.length,reachable:seen.size,issues},null,2));
console.log('HTML pages:',pages.size,'Sitemap routes:',expected.length,'Issues:',issues.length);
if(issues.length){console.error('See release-report/seo-html.json');process.exitCode=1;}else console.log('Production HTML checks passed');

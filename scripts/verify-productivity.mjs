import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {sitemapPaths} from '../server/lib/dynamic-sitemap.ts';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const paths=['workspaces','text-workspace','image-workspace','pdf-workspace'];
const sitemap=sitemapPaths([],[]);
const header=read('src/components/Header.astro');
const home=read('src/components/HomeContent.astro');
const dashboard=read('src/pages/workspaces.astro');
for(const path of paths){
 const route='/'+path+'/';
 const page=read('src/pages/'+path+'.astro');
 assert(page.includes('pathname="'+route+'"'),'Canonical route missing: '+route);
 assert(sitemap.includes(route),'Sitemap route missing: '+route);
 assert(page.includes('<h1>'),'Missing heading: '+route);
 assert((path==='workspaces'?header:dashboard).includes(route),'Navigation missing: '+route);
 assert(home.includes(route),'Homepage link missing: '+route);
}
for(const [path,ids] of Object.entries({'text-workspace':['workspace-text','workspace-apply','workspace-undo','workspace-download'],'image-workspace':['batch-files','batch-run','batch-zip','batch-results'],'pdf-workspace':['assembly-files','assembly-run','assembly-download','assembly-list']})){
 const source=read('src/pages/'+path+'.astro');
 for(const id of ids){assert.equal(source.split('id="'+id+'"').length-1,1,'Missing or duplicate control: '+id);assert(source.includes('#'+id),'Unreferenced control: '+id);}
}
assert(read('src/styles/global.css').includes('margin-inline:auto;box-sizing:border-box'));
console.log('Productivity workspace source, controls and discovery checks passed');

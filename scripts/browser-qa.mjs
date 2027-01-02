// Run against the local production preview with an installed Chromium browser.
import { chromium } from 'playwright';
import { writeFileSync, readFileSync } from 'node:fs';
const base = process.env.QA_URL || 'http://127.0.0.1:8082';
if (!['localhost','127.0.0.1'].includes(new URL(base).hostname)) throw Error('Local QA only');
const paths = [...new Set([...readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname))];
if (!paths.length) throw Error('No sitemap routes found');
const browser = await chromium.launch();
const results=[];
try {
 for (const width of [360,390,768,1024,1440]) {
  const page=await browser.newPage({viewport:{width,height:900}});
  for(const path of paths){
   const errors=[]; const handler=e=>errors.push(e.message); page.on('pageerror',handler);
   try {const response=await page.goto(new URL(path,base).href,{waitUntil:'load',timeout:30000});
    await page.evaluate(()=>document.fonts.ready);
    const metrics=await page.evaluate(()=>({title:document.title,overflow:document.documentElement.scrollWidth>innerWidth+2,headings:document.querySelectorAll('h1').length}));
    results.push({width,path,status:response?.status(),...metrics,errors});
   }catch(e){results.push({width,path,errors:[String(e)]});}finally{page.off('pageerror',handler);}
  }
  await page.close();
 }
}finally{await browser.close();writeFileSync('browser-qa.json',JSON.stringify(results,null,2));}
const failed=results.filter(r=>r.status!==200||r.overflow||!r.title||r.headings!==1||r.errors.length);
console.log(`${results.length} route/viewport checks; ${failed.length} flagged`);if(failed.length)process.exitCode=1;

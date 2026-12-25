import { chromium } from 'playwright';
import { tools } from '../src/data/tools.ts';
import { writeFileSync, mkdirSync } from 'node:fs';
const base='http://127.0.0.1:8082';
const browser=await chromium.launch({headless:true});
const results=[];
try {
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});
  for(const path of ['/en/',...tools.map(t=>'/en/'+t.slug+'/'),'/workspaces/','/text-workspace/','/image-workspace/','/pdf-workspace/']){
   const errors=[];
   const onError=e=>errors.push(e.message);
   page.on('pageerror',onError);
   try{
    const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:30000});
    await page.waitForTimeout(300);
    if(!response?.ok())errors.push('HTTP '+response?.status());
    if(await page.locator('h1').count()!==1)errors.push('Expected one H1');
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2))errors.push('Horizontal overflow');
   }catch(e){errors.push(String(e));}
   finally{page.off('pageerror',onError);}
   results.push({path,viewport:viewport.width,errors});
  }
  await page.close();
 }
}finally{await browser.close();mkdirSync('release-report',{recursive:true});writeFileSync('release-report/browser.json',JSON.stringify(results,null,2));}
const failed=results.filter(r=>r.errors.length);
console.log(results.length+' page checks; '+failed.length+' failed');
process.exitCode=failed.length?1:0;

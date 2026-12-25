import { chromium } from 'playwright';
import { tools } from '../src/data/tools.ts';
import { writeFileSync, mkdirSync } from 'node:fs';
const base='http://127.0.0.1:8082';
const browser=await chromium.launch({headless:true});
const results=[];
const performance=[];
const accessibility=[];
const privacy=[];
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
    const metrics=await page.evaluate(()=>{
      const n=performance.getEntriesByType('navigation')[0];
      const resources=performance.getEntriesByType('resource');
      return {domContentLoadedMs:Math.round(n?.domContentLoadedEventEnd||0),resourceCount:resources.length,transferredBytes:resources.reduce((sum,r)=>sum+r.transferSize,0),scriptBytes:resources.filter(r=>r.initiatorType==='script'||/\.js(?:$|\?)/.test(r.name)).reduce((sum,r)=>sum+r.transferSize,0)};
    });
    performance.push({path,viewport:viewport.width,...metrics});
    const findings=await page.evaluate(()=>{
      const visible=e=>e.getClientRects().length>0;
      const named=e=>Boolean(e.getAttribute('aria-label')?.trim()||e.getAttribute('aria-labelledby')?.split(/\s+/).some(id=>document.getElementById(id)?.textContent?.trim())||[...(e.labels||[])].some(l=>l.textContent?.trim())||e.getAttribute('title')?.trim()||(e.tagName==='BUTTON'&&(e.textContent?.trim()||e.querySelector('img[alt]')?.getAttribute('alt')?.trim()))||(e.type==='image'&&e.getAttribute('alt')?.trim()));
      return {missingImageAlt:[...document.images].filter(e=>visible(e)&&!e.hasAttribute('alt')).length,unnamedButtons:[...document.querySelectorAll('button')].filter(e=>visible(e)&&!named(e)).length,unlabelledFields:[...document.querySelectorAll('input:not([type=hidden]):not([type=button]):not([type=submit]),select,textarea')].filter(e=>visible(e)&&!named(e)).length,missingDocumentLanguage:!document.documentElement.lang};
    });
    accessibility.push({path,viewport:viewport.width,...findings});
    const external=await page.evaluate(()=>[...new Set(performance.getEntriesByType('resource').map(r=>{try{return new URL(r.name).origin}catch{return ''}}).filter(o=>o&&o!=='null'&&o!==location.origin))]);
    privacy.push({path,viewport:viewport.width,externalOrigins:external,cookieNames:(await page.context().cookies()).map(c=>c.name)});
    if(['/en/mobile-lookup/','/en/mermaid-editor/','/en/code-beautifier/','/en/whois-lookup/'].includes(path)&&metrics.transferredBytes>750000)errors.push('Initial transfer exceeds 750 KB budget');
   }catch(e){errors.push(String(e));}
   finally{page.off('pageerror',onError);}
   results.push({path,viewport:viewport.width,errors});
  }
  const errors=[];
  try {
   await page.goto(base+'/text-workspace/',{waitUntil:'networkidle'});
   const input=page.locator('#workspace-text');
   const apply=page.locator('#workspace-apply');
   const op=page.locator('#workspace-operation');
   const check=async(value,operation,expected)=>{
    await input.fill(value);
    await op.selectOption(operation);
    await apply.click();
    if(await input.inputValue()!==expected)errors.push('Incorrect '+operation+' output');
   };
   await check('  Alpha  \n Beta ','trim','Alpha\nBeta');
   await check('a\na\nb','unique','a\nb');
   await check('{"a":1}','json','{\n  "a": 1\n}');
   await page.locator('#workspace-undo').click();
   if(await input.inputValue()!=='{"a":1}')errors.push('Undo failed');
   await check('a b','url','a%20b');
   await check('hello','base64','aGVsbG8=');
   await check('{bad','json','{bad');
   if(!(await page.locator('#workspace-status').innerText()).includes('Could not process'))errors.push('Invalid JSON feedback missing');
  }catch(e){errors.push(String(e));}
  results.push({path:'/text-workspace/ functional checks',viewport:viewport.width,errors});
  {
   const errors=[];
   try {
    await page.goto(base+'/en/mobile-lookup/',{waitUntil:'networkidle'});
    if(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/phone\.dat/.test(r.name))))errors.push('Mobile database loaded before submission');
    await page.locator('[data-mobile-submit]').click();
    await page.locator('[data-mobile-result]').waitFor({state:'visible',timeout:20000});
    await page.goto(base+'/en/mermaid-editor/',{waitUntil:'networkidle'});
    if(await page.locator('[data-preview] svg').count())errors.push('Mermaid rendered before interaction');
    await page.locator('[data-render]').click();
    await page.locator('[data-preview] svg').waitFor({state:'visible',timeout:20000});
    await page.locator('[data-mermaid] [data-input]').fill('');
    await page.waitForFunction(()=>!document.querySelector('[data-preview] svg'));
    if(await page.locator('[data-export-svg]').isEnabled())errors.push('Empty diagram remains exportable');
    await page.goto(base+'/en/code-beautifier/',{waitUntil:'networkidle'});
    if(await page.locator('.tool-output').inputValue())errors.push('Formatter ran before interaction');
    await page.locator('.tool-input').fill('const x={a:1};');
    await page.locator('[data-action="0"]').click();
    await page.waitForFunction(()=>document.querySelector('.tool-output')?.value.includes('const x = { a: 1 };'));
   }catch(e){errors.push(String(e));}
   results.push({path:'On-demand heavy tools functional checks',viewport:viewport.width,errors});
  }
  const cases=[
   {slug:'json-formatter',input:'#jf-input',output:'#jf-output',action:'.jf [data-action="1"]',value:'{ "a": 1 }',expected:'{"a":1}'},
   {slug:'url-encoder',input:'#ue-input',output:'#ue-output',action:'.ue .wk-segment [data-action="0"]',value:'a b',expected:'a%20b'},
   {slug:'url-encoder',input:'#ue-input',output:'#ue-output',action:'.ue .wk-segment [data-action="1"]',value:'a%20b',expected:'a b'},
   {slug:'base64',input:'#b64-input',output:'#b64-output',action:'.b64 [data-mode="encode"]',value:'hello',expected:'aGVsbG8='},
   {slug:'base64',input:'#b64-input',output:'#b64-output',action:'.b64 [data-mode="decode"]',value:'aGVsbG8=',expected:'hello'},
   {slug:'whitespace-cleaner',input:'#wc-input',output:'#wc-output',action:'.wc [data-action="0"]',value:'  hello  ',expected:'hello'}
  ];
  for(const t of cases){
   const errors=[];
   try{
    await page.goto(base+'/en/'+t.slug+'/',{waitUntil:'networkidle'});
    await page.locator(t.input).fill(t.value);
    await page.locator(t.action).click();
    await page.waitForFunction(({selector,expected})=>document.querySelector(selector)?.value===expected,{selector:t.output,expected:t.expected},{timeout:5000});
   }catch(e){errors.push(String(e));}
   results.push({path:'/en/'+t.slug+'/ functional',viewport:viewport.width,errors});
  }
  {
   const errors=[];
   try{
    await page.goto(base+'/en/text-counter/',{waitUntil:'networkidle'});
    await page.locator('#tc-input').fill('Hello world');
    for(const [key,expected] of [['chars','11'],['words','2'],['bytes','11']]){
     await page.waitForFunction(({key,expected})=>document.querySelector('[data-tc="'+key+'"]')?.textContent===expected,{key,expected},{timeout:5000});
    }
   }catch(e){errors.push(String(e));}
   results.push({path:'/en/text-counter/ functional',viewport:viewport.width,errors});
  }
  {
   const errors=[];
   try{
    await page.goto(base+'/image-workspace/',{waitUntil:'networkidle'});
    const png=Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=4;const x=c.getContext('2d');x.fillStyle='red';x.fillRect(0,0,8,4);return c.toDataURL('image/png').split(',')[1];}),'base64');
    await page.locator('#batch-files').setInputFiles({name:'test.png',mimeType:'image/png',buffer:png});
    await page.locator('#batch-width').fill('4');
    await page.locator('#batch-height').fill('4');
    await page.locator('#batch-format').selectOption('image/png');
    await page.locator('#batch-run').click();
    await page.waitForFunction(()=>document.querySelector('#batch-status')?.textContent==='1 of 1 images processed.');
    const dimensions=await page.locator('#batch-results').innerText();
    if(!dimensions.includes('4 × 2 pixels'))errors.push('Incorrect resize dimensions');
    const link=page.locator('#batch-results a[download]');
    const actual=await link.evaluate(async a=>{const b=await (await fetch(a.href)).blob();const im=await createImageBitmap(b);const result=[im.width,im.height,b.type];im.close();return result;});
    if(JSON.stringify(actual)!==JSON.stringify([4,2,'image/png']))errors.push('Incorrect exported image');
    const zipPromise=page.waitForEvent('download');
    await page.locator('#batch-zip').click();
    if((await zipPromise).suggestedFilename()!=='mcki-images.zip')errors.push('Incorrect ZIP filename');
    await page.locator('#batch-clear').click();
    if(await page.locator('#batch-results article').count())errors.push('Clear failed');
    await page.goto(base+'/pdf-workspace/',{waitUntil:'networkidle'});
    const {PDFDocument}=await import('pdf-lib');
    const pdf=await PDFDocument.create();pdf.addPage();pdf.addPage();
    await page.locator('#assembly-files').setInputFiles([{name:'test.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())},{name:'test.png',mimeType:'image/png',buffer:png}]);
    await page.locator('#assembly-list input').fill('2');
    await page.locator('#assembly-run').click();
    await page.locator('#assembly-download').waitFor({state:'visible'});
    const bytes=await page.locator('#assembly-download').evaluate(async a=>Array.from(new Uint8Array(await (await fetch(a.href)).arrayBuffer())));
    const result=await PDFDocument.load(Uint8Array.from(bytes));
    if(result.getPageCount()!==2)errors.push('Incorrect assembled page count');
    await page.locator('#assembly-list input').fill('99');
    await page.locator('#assembly-run').click();
    await page.waitForFunction(()=>document.querySelector('#assembly-status')?.textContent?.includes('Could not assemble'));
    if(await page.locator('#assembly-download').isVisible())errors.push('Invalid range exposed output');
   }catch(e){errors.push(String(e));}
   results.push({path:'Image and PDF workspace functional checks',viewport:viewport.width,errors});
  }
  await page.close();
 }
}finally{await browser.close();mkdirSync('release-report',{recursive:true});writeFileSync('release-report/browser.json',JSON.stringify(results,null,2));writeFileSync('release-report/browser-performance.json',JSON.stringify(performance,null,2));writeFileSync('release-report/browser-accessibility.json',JSON.stringify(accessibility,null,2));writeFileSync('release-report/browser-privacy.json',JSON.stringify(privacy,null,2));}
const failed=results.filter(r=>r.errors.length);
console.log(results.length+' page checks; '+failed.length+' failed');
for(const failure of failed) console.error(JSON.stringify(failure));
process.exitCode=failed.length?1:0;

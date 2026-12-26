import { chromium } from 'playwright';
import { sitemapPaths } from '../server/lib/dynamic-sitemap.ts';
import { writeFileSync, mkdirSync } from 'node:fs';
const base='http://127.0.0.1:8082';
// Audit real HTML routes. The /en/ alias is a production redirect, not an HTML page.
const routes=[...new Set(sitemapPaths([],[]).map(path=>path.endsWith('/')?path:path+'/'))];
const browser=await chromium.launch({headless:true});
const results=[];
const performance=[];
const accessibility=[];
const privacy=[];
try {
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});
  for(const path of routes){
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
      return {missingImageAlt:[...document.images].filter(e=>!e.hasAttribute('alt')).length,unnamedButtons:[...document.querySelectorAll('button')].filter(e=>visible(e)&&!named(e)).length,unlabelledFields:[...document.querySelectorAll('input:not([type=hidden]):not([type=button]):not([type=submit]),select,textarea')].filter(e=>visible(e)&&!named(e)).length,missingDocumentLanguage:!document.documentElement.lang};
    });
    accessibility.push({path,viewport:viewport.width,...findings});
    if(findings.missingImageAlt)errors.push(`${findings.missingImageAlt} image(s) missing alt attributes`);
    if(findings.missingDocumentLanguage)errors.push('Missing document language');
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
   {slug:'whitespace-cleaner',input:'#wc-input',output:'#wc-output',action:'.wc [data-action="0"]',value:'  hello  ',expected:'hello'},
   {"slug":"rot13","input":"#r13-input","output":"#r13-output","action":".r13 [data-run]","value":"Hello, World!","expected":"Uryyb, Jbeyq!"},
   {"slug":"morse-code","input":"#mc-input","output":"#mc-output","action":".mc [data-run]","value":"SOS","expected":"... --- ..."},
   {"slug":"morse-code","input":"#mc-input","output":"#mc-output","action":".mc [data-run]","value":"... --- ...","expected":"SOS"},
   {"slug":"html-entities","input":"#he-input","output":"#he-output","action":".he [data-run]","value":"<a & b>","expected":"&lt;a &amp; b&gt;"},
   {"slug":"unicode","input":"#uc-input","output":"#uc-output","action":".uc [data-run]","value":"Aé😀","expected":"A\\u00e9\\u{1f600}"},
   {"slug":"text-sorter","input":"#ts-input","output":"#ts-output","action":"[data-slug=\"text-sorter\"] [data-action=\"0\"]","value":"banana\napple\nbanana","expected":"apple\nbanana"},
   {"slug":"line-numberer","input":"#ln-input","output":"#ln-output","action":"[data-slug=\"line-numberer\"] [data-run]","value":"alpha\nbeta","expected":"1. alpha\n2. beta"},
   {"slug":"text-repeater","input":"#tr-input","output":"#tr-output","action":"[data-slug=\"text-repeater\"] [data-action=\"0\"]","value":"hello","expected":"hello\nhello\nhello"},
   {"slug":"json-escape","input":"#je-input","output":"#je-output","action":"[data-slug=\"json-escape\"] [data-action=\"0\"]","value":"a\"b\nc","expected":"a\\\"b\\nc"}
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
   const onError=e=>errors.push(e.message);
   page.on('pageerror',onError);
   try{
    await page.goto(base+'/en/unicode/',{waitUntil:'networkidle'});
    const input=page.locator('#uc-input'),output=page.locator('#uc-output');
    const original='Literal \\u0041 and &#65; 😀';
    await input.fill(original);
    await page.locator('.uc [data-run]').click();
    await page.waitForFunction(()=>document.querySelector('#uc-output')?.value.includes('\\\\u0041'),undefined,{timeout:5000});
    const encoded=await output.inputValue();
    await page.locator('.uc [data-dir="1"]').click();
    await input.fill(encoded);
    await page.locator('.uc [data-run]').click();
    await page.waitForFunction(expected=>document.querySelector('#uc-output')?.value===expected,original,{timeout:5000});
    await input.fill('<>&');
    if(await page.locator('[data-codepoints-list] .uc-cp').count()!==3)throw Error('Code point display lost a character');
    await page.goto(base+'/en/pinyin-converter/',{waitUntil:'networkidle'});
    if(await page.locator('[data-pinyin] [data-input]').inputValue())throw Error('Pinyin starts with a conversion input');
    if(await page.locator('[data-pinyin] [data-output]').textContent())throw Error('Pinyin ran before interaction');
    // Use the decoded resource size instead of transfer size so a warm cache cannot hide a large load.
    if(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\.js(?:$|\?)/.test(r.name)&&r.decodedBodySize>250000)))throw Error('Large conversion dictionary loaded before interaction');
    await page.locator('[data-pinyin] [data-input]').fill('重庆');
    await page.locator('[data-pinyin] [data-mode="plain"]').click();
    await page.waitForFunction(()=>document.querySelector('[data-pinyin] [data-output]')?.textContent==='chong qing');
    await page.locator('[data-pinyin] [data-fill-sample]').click();
    await page.waitForFunction(()=>!!document.querySelector('[data-pinyin] [data-output]')?.textContent);
    await page.locator('[data-pinyin] [data-clear]').click();
    if((await page.locator('[data-pinyin] [data-output]').textContent())!==''||await page.locator('[data-pinyin] [data-copy]').isEnabled())throw Error('Clearing Pinyin left a stale result');
   }catch(e){errors.push(String(e));}
   finally{page.off('pageerror',onError);}
   results.push({path:'Unicode and Pinyin functional checks',viewport:viewport.width,errors});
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

  {
   const errors=[];
   const onError=e=>errors.push(e.message);
   page.on('pageerror',onError);
   try{
    await page.goto(base+'/seo-workspace/',{waitUntil:'networkidle'});
    await page.locator('[data-release-form] [name="canonical"]').fill('https://example.invalid/a');
    await page.locator('[data-release-form] [name="urls"]').fill('https://example.invalid/a\nhttps://example.invalid/b');
    await page.locator('[data-release-form] button[type="submit"]').click();
    await page.locator('[data-release-results]').waitFor({state:'visible'});
    if(!(await page.locator('[data-release-robots]').inputValue()).includes('https://example.invalid/sitemap.xml'))throw Error('Sitemap URL was not connected');
    const promise=page.waitForEvent('download');await page.locator('[data-release-zip]').click();
    const stream=await(await promise).createReadStream();const chunks=[];for await(const chunk of stream)chunks.push(chunk);
    const {unzipSync,strFromU8}=await import('fflate');const files=unzipSync(Buffer.concat(chunks));
    if(!strFromU8(files['sitemap.xml']).includes('https://example.invalid/b')||!strFromU8(files['head-tags.html']).includes('https://example.invalid/a'))throw Error('ZIP contains incorrect files');
    await page.locator('[data-release-form] [name="index"]').uncheck();
    await page.locator('[data-release-form] button[type="submit"]').click();
    if(await page.locator('[data-release-results]').isVisible())throw Error('Conflicting index settings left a stale release');
    await page.waitForFunction(()=>document.querySelector('[data-release-status]')?.textContent?.includes('Remove the noindex'));
   }catch(e){errors.push(String(e));}
   finally{page.off('pageerror',onError);}
   results.push({path:'/seo-workspace/ connected release',viewport:viewport.width,errors});
  }
  // Exercise each new developer panel independently on both viewport sizes.
  const enhancedCases = [

   ['seo-meta-generator','SEO tag generation',async()=>{
    await page.locator('[name="title"]').fill('A < B & C');
    await page.locator('[name="canonical"]').fill('https://example.invalid/?a=1&b=2');
    await page.locator('[data-seo-form] button[type="submit"]').click();
    const output=await page.locator('[data-seo-output]').inputValue();
    if(!output.includes('<title>A &lt; B &amp; C</title>')||!output.includes('a=1&amp;b=2'))throw Error('Metadata escaping failed');
    await page.locator('[name="index"]').uncheck();
    if(await page.locator('[data-seo-download]').isEnabled())throw Error('Old metadata output remains downloadable');
    await page.locator('[data-seo-form] button[type="submit"]').click();
    if(!(await page.locator('[data-seo-output]').inputValue()).includes('noindex, follow'))throw Error('Indexing option ignored');
   }],
   ['robots-txt-generator','Robots rules',async()=>{
    await page.locator('[name="disallow"]').fill('/private/\n/');
    await page.locator('[data-seo-form] button[type="submit"]').click();
    if(!(await page.locator('[data-seo-output]').inputValue()).includes('Disallow: /private/'))throw Error('Missing rule');
    await hasText('[data-seo-warnings]','blocks crawling');
    await page.locator('[name="allow"]').fill('invalid path');
    await page.locator('[data-seo-form] button[type="submit"]').click();
    await hasValue('[data-seo-output]','');
    if(await page.locator('[data-seo-download]').isEnabled())throw Error('Invalid robots remains downloadable');
   }],
   ['xml-sitemap-generator','XML sitemap validation',async()=>{
    await page.locator('[name="urls"]').fill('https://example.invalid/\nhttps://example.invalid/\nhttps://example.invalid/a?x=1&y=2');
    await page.locator('[data-seo-form] button[type="submit"]').click();
    const value=await page.locator('[data-seo-output]').inputValue();
    if((value.match(/<loc>/g)||[]).length!==2||!value.includes('x=1&amp;y=2'))throw Error('Sitemap XML incorrect');
    await hasText('[data-seo-status]','1 duplicates removed');
    await page.locator('[name="urls"]').fill('https://example.invalid/\nhttps://different.invalid/');
    await page.locator('[data-seo-form] button[type="submit"]').click();
    await hasText('[data-seo-status]','different origin');
    await hasValue('[data-seo-output]','');
   }],
   ['image-converter','Image resize export',async()=>{
    const png=Buffer.from(await page.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=4;return c.toDataURL('image/png').split(',')[1];}),'base64');
    await page.locator('[data-image-converter] [data-format]').selectOption('image/png');
    await page.locator('[data-image-converter] [data-max-edge]').fill('4');
    await page.locator('[data-image-converter] [data-max-edge]').press('Tab');
    await page.locator('[data-image-converter] [data-file]').setInputFiles({name:'test.png',mimeType:'image/png',buffer:png});
    await hasText('[data-image-converter] [data-summary]','4 × 2');
    const downloadPromise=page.waitForEvent('download');
    await page.locator('[data-image-converter] [data-download]').click();
    const stream=await (await downloadPromise).createReadStream();const chunks=[];for await(const chunk of stream)chunks.push(chunk);
    const bytes=Buffer.concat(chunks);
    if(bytes.readUInt32BE(16)!==4||bytes.readUInt32BE(20)!==2)throw Error('Downloaded image has incorrect dimensions');
    await page.locator('[data-image-converter] [data-max-edge]').fill('99999');
    await page.locator('[data-image-converter] [data-max-edge]').press('Tab');
    if(await page.locator('[data-image-converter] [data-download]').isEnabled())throw Error('Invalid resize keeps old result');
   }],
   ['pdf-info','PDF page inspection download',async()=>{
    const {PDFDocument,degrees}=await import('pdf-lib');
    const pdf=await PDFDocument.create();pdf.addPage([595,842]).setRotation(degrees(90));
    await page.locator('[data-pdf] [data-file]').setInputFiles({name:'test.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())});
    await hasText('[data-info]','Display orientation');
    const promise=page.waitForEvent('download');
    await page.locator('[data-inspection-report]').click();
    const stream=await(await promise).createReadStream();const chunks=[];for await(const chunk of stream)chunks.push(chunk);
    const report=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if(report.pageCount!==1||report.pages[0].displayOrientation!=='landscape'||report.pages[0].rotation!==90)throw Error('Wrong page report');
    await page.locator('[data-pdf] [data-file]').setInputFiles({name:'bad.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a PDF')});
    await hasText('[data-pdf] [data-error]','Could not open');
    if(await page.locator('[data-inspection-report]').isEnabled())throw Error('Stale PDF report after invalid input');
   }],
   ['csv-json','CSV data cleaning',async()=>{
    await page.locator('[data-clean-input]').fill('id,name\n001,Pen\n001,Other\n002,Book');
    await page.locator('[data-clean-key]').fill('id');
    await page.locator('[data-clean-run]').click();
    await hasText('[data-clean-status]','1 duplicates removed');
    const output=await page.locator('[data-clean-output]').inputValue();
    if(!output.includes('001,Pen')||output.includes('Other'))throw Error('Duplicate cleaning failed');
    await page.locator('[data-clean-input]').fill('a,b\n1');
    await page.locator('[data-clean-run]').click();
    await hasValue('[data-clean-output]','');
    if(await page.locator('[data-clean-download]').isEnabled())throw Error('Invalid CSV remains downloadable');
   }],
   ['json-to-code','C# model generation',async()=>{
    await page.locator('#cg-json').fill('{"id":1,"name":"Sample"}');
    await page.locator('[data-codegen] [data-root]').fill('Product');
    await page.locator('[data-tab-language="csharp"]').click();
    await page.locator('[data-codegen] [data-generate]').click();
    await page.waitForFunction(()=>{const s=document.querySelector('[data-codegen] [data-output]')?.textContent||'';return s.includes('public class Product')&&s.includes('public long Id')&&s.includes('public string Name');});
    await page.locator('#cg-json').fill('{bad');
    await page.locator('[data-codegen] [data-generate]').click();
    await hasText('[data-codegen] [data-output]','Could not parse');
   }],
   ['json-schema-generator','Schema validation',async()=>{
    await page.locator('[data-schema]').fill('{"type":"object","required":["id"],"properties":{"id":{"type":"integer"}}}');
    await page.locator('[data-instance]').fill('{"id":7}');
    await page.locator('[data-validate]').click();
    await hasText('[data-validation-result]','Valid against');
    await page.locator('[data-instance]').fill('{"id":"7"}');
    await page.locator('[data-validate]').click();
    await hasText('[data-validation-result]','Validation failed');
    await page.locator('[data-schema]').fill('{"$ref":"external"}');
    await page.locator('[data-validate]').click();
    await hasText('[data-validation-result]','Unsupported schema keyword');
   }],
   ['json-formatter','Path record round trip',async()=>{
    const sample={'a.b':[1,{},null],empty:[]};
    await page.locator('[data-path-input]').fill(JSON.stringify(sample));
    await page.locator('[data-flatten]').click();
    const records=JSON.parse(await page.locator('[data-path-output]').inputValue());
    if(!records.some(r=>JSON.stringify(r.path)===JSON.stringify(['a.b',1])&&r.kind==='object'))throw Error('Nested empty object lost');
    await page.locator('[data-reuse]').click();
    await page.locator('[data-unflatten]').click();
    if(JSON.stringify(JSON.parse(await page.locator('[data-path-output]').inputValue()))!==JSON.stringify(sample))throw Error('Round trip changed the JSON');
    await page.locator('[data-path-input]').fill('[{"path":[],"kind":"array"},{"path":[2],"kind":"value","value":1}]');
    await page.locator('[data-unflatten]').click();
    await hasText('[data-path-status]','Array indices must be consecutive');
    await hasValue('[data-path-output]','');
   }],
   ['json-to-code','SQL Server export',async()=>{
    await page.locator('[data-sql-table]').fill('dbo.Users');
    await page.locator('[data-sql-input]').fill(JSON.stringify([{id:1,name:"O'Brien"}]));
    await page.locator('[data-sql-run]').click();
    await hasValue('[data-sql-output]',"INSERT INTO [dbo].[Users] ([id], [name]) VALUES (1, N'O''Brien');");
    await page.locator('[data-sql-input]').fill('{"nested":{}}');
    await page.locator('[data-sql-run]').click();
    await hasValue('[data-sql-output]','');
   }],
   ['json-diff','API contract comparison',async()=>{
    await page.locator('[data-diff] textarea').nth(0).fill('{"id":1}');
    await page.locator('[data-diff] textarea').nth(1).fill('{"id":"1","active":true}');
    await page.locator('[data-contract-run]').click();
    await hasText('[data-contract-status]','2 observed structural changes');
    await hasText('[data-contract-results]','Type change');
    await hasText('[data-contract-results]','New field');
    await page.locator('[data-diff] textarea').nth(1).fill('{"id":2}');
    await page.locator('[data-contract-run]').click();
    await hasText('[data-contract-status]','No observed structural changes');
    if(await page.locator('[data-contract-results] table').count())throw Error('Old comparison remains visible');
   }],
   ['http-status','HTTP header analysis',async()=>{
    await page.locator('[data-header-input]').fill('HTTP/1.1 200 OK\nContent-Length: 2\nContent-Length: 3\nAuthorization: example-secret\n\nBody: ignored');
    await page.locator('[data-analyze]').click();
    await hasText('[data-header-result]','conflicting Content-Length');
    await hasText('[data-header-result]','[redacted]');
    const output=await page.locator('[data-header-result]').innerText();
    if(output.includes('example-secret')||output.includes('Body: ignored'))throw Error('Credential or body exposed');
   }],
   ['http-status','cURL to Fetch',async()=>{
    const requests=[];
    const track=req=>{if(req.url().includes('example.invalid'))requests.push(req.url());};
    page.on('request',track);
    try{
     await page.locator('[data-curl-input]').fill("curl -d 'x=1' https://example.invalid");
     await page.locator('[data-curl-converter] [data-convert]').click();
     await page.waitForFunction(()=>{const v=document.querySelector('[data-curl-output]')?.value||'';return v.includes('"method": "POST"')&&v.includes('"body": "x=1"');});
     await page.locator('[data-curl-input]').fill('curl -d @file https://example.invalid');
     await page.locator('[data-curl-converter] [data-convert]').click();
     await hasText('[data-curl-status]','File input unsupported');
     await hasValue('[data-curl-output]','');
     if(requests.length)throw Error('Converter sent an external request');
    }finally{page.off('request',track);}
   }],
   ['env-parser','SemVer precedence',async()=>{
    await page.locator('[data-version-a]').fill('1.0.0-beta.2');
    await page.locator('[data-version-b]').fill('1.0.0-beta.10');
    await page.locator('[data-version-run]').click();
    await hasText('[data-version-result]','Version B has higher precedence');
    await page.locator('[data-version-a]').fill('01.0.0');
    await page.locator('[data-version-run]').click();
    await hasText('[data-version-result]','Expected strict');
   }],
   ['env-parser','Environment validation',async()=>{
    await page.locator('#ev-input').fill('PORT=1\nPORT=2\nKEY=');
    await page.locator('[data-env-required]').fill('SECRET');
    await page.locator('[data-env-check]').click();
    await hasText('[data-env-report]','3 review findings');
    for(const expected of ['Duplicate variable PORT','Empty value for KEY','Missing required variable SECRET'])await hasText('[data-env-report]',expected);
   }],
   ['crontab','Visual cron builder',async()=>{
    await page.locator('[data-build-dialect]').selectOption('linux');
    await page.locator('[data-build-mode]').selectOption('weekdays');
    await page.locator('[data-build-hour]').fill('9');
    await page.locator('[data-build-minute]').fill('0');
    await page.locator('[data-build-cron]').click();
    await hasValue('[data-build-output]','0 9 * * MON-FRI');
    await page.locator('[data-build-use]').click();
    await hasValue('#cron-expression','0 9 * * MON-FRI');
    await page.locator('[data-crontab-result]').waitFor({state:'visible',timeout:5000});
    await page.locator('[data-build-minute]').fill('60');
    await page.locator('[data-build-cron]').click();
    await hasText('[data-build-status]','Invalid hour or minute');
    if(await page.locator('[data-build-use]').isEnabled())throw Error('Invalid cron remains loadable');
   }],
   ['url-params','UTM campaign builder',async()=>{
    await page.locator('[data-campaign-url]').fill('https://example.invalid/shop?sku=1&sku=2&UTM_SOURCE=old#products');
    await page.locator('[data-campaign-field="utm_source"]').fill('news letter');
    await page.locator('[data-campaign-field="utm_medium"]').fill('email');
    await page.locator('[data-campaign-field="utm_campaign"]').fill('spring & summer');
    await page.locator('[data-campaign-build]').click();
    const value=await page.locator('[data-campaign-output]').inputValue();
    const url=new URL(value);
    if(url.hash!=='#products'||url.searchParams.getAll('sku').join(',')!=='1,2'||url.searchParams.get('utm_source')!=='news letter'||url.searchParams.get('utm_campaign')!=='spring & summer'||url.searchParams.has('UTM_SOURCE'))throw Error('Incorrect campaign URL');
    await page.locator('[data-campaign-use]').click();
    await hasValue('[data-url-params] [data-url]',value);
    const firstValue=page.locator('[data-url-params] [data-rows] .sp-row').first().locator('input').nth(1);
    await firstValue.fill('');
    await firstValue.pressSequentially('123');
    if(await firstValue.inputValue()!=='123')throw Error('Query editor lost focus while typing');
    await hasText('[data-url-params] [data-output]','sku=123');
    await page.locator('[data-url-params] [data-url]').fill('not a URL');
    if(await page.locator('[data-url-params] [data-copy]').isEnabled())throw Error('Invalid query URL remains copyable');
    if(await page.locator('[data-url-params] [data-rows] .sp-row').count())throw Error('Invalid URL shows stale query rows');
    await page.locator('[data-campaign-url]').fill('javascript:alert(1)');
    await page.locator('[data-campaign-build]').click();
    await hasText('[data-campaign-status]','absolute HTTP(S)');
    await hasValue('[data-campaign-output]','');
    if(await page.locator('[data-campaign-copy]').isEnabled())throw Error('Invalid campaign URL remains copyable');
   }]
  ];
  const hasText=(selector,expected)=>page.waitForFunction(({selector,expected})=>document.querySelector(selector)?.textContent?.includes(expected),{selector,expected},{timeout:5000});
  const hasValue=(selector,expected)=>page.waitForFunction(({selector,expected})=>document.querySelector(selector)?.value===expected,{selector,expected},{timeout:5000});
  for(const [slug,name,run] of enhancedCases){
   const errors=[];
   const onError=e=>errors.push(e.message);
   page.on('pageerror',onError);
   try{
    await page.goto(base+'/en/'+slug+'/',{waitUntil:'networkidle'});
    await run();
   }catch(e){errors.push(String(e));}
   finally{page.off('pageerror',onError);}
   results.push({path:'/en/'+slug+'/ '+name,viewport:viewport.width,errors});
  }
  await page.close();
 }
}finally{await browser.close();mkdirSync('release-report',{recursive:true});writeFileSync('release-report/browser.json',JSON.stringify(results,null,2));writeFileSync('release-report/browser-performance.json',JSON.stringify(performance,null,2));writeFileSync('release-report/browser-accessibility.json',JSON.stringify(accessibility,null,2));writeFileSync('release-report/browser-privacy.json',JSON.stringify(privacy,null,2));}
const failed=results.filter(r=>r.errors.length);
console.log(results.length+' page checks; '+failed.length+' failed');
for(const failure of failed) console.error(JSON.stringify(failure));
process.exitCode=failed.length?1:0;

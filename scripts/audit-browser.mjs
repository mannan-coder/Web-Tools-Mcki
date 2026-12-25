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
  await page.close();
 }
}finally{await browser.close();mkdirSync('release-report',{recursive:true});writeFileSync('release-report/browser.json',JSON.stringify(results,null,2));}
const failed=results.filter(r=>r.errors.length);
console.log(results.length+' page checks; '+failed.length+' failed');
process.exitCode=failed.length?1:0;

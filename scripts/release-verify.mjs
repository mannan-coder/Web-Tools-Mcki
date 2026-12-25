import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const npm=process.platform==='win32'?'npm.cmd':'npm';
const gates=[['runtime',['run','check:runtime']],['install',['ci','--ignore-scripts']],['launch',['run','check:launch']],['regression',['run','check:all']],['secret-scan',['run','audit:secrets']],['security',['audit','--audit-level=high']],['production-security',['audit','--omit=dev','--audit-level=high']],['build',['run','build']],['rendered-seo',['run','audit:seo']],['asset-report',['run','audit:assets']]];
const results=[];
for(const [name,args] of gates){
 if(name!=='runtime'&&name!=='install'&&results.some(r=>['runtime','install'].includes(r.name)&&!r.ok)){results.push({name,ok:false,skipped:true});continue;}
 if(name==='install'&&!results[0]?.ok){results.push({name,ok:false,skipped:true});continue;}
 if(['rendered-seo','asset-report'].includes(name)&&!results.find(r=>r.name==='build')?.ok){results.push({name,ok:false,skipped:true,reason:'Fresh production build required'});continue;}
 console.log('Release gate: '+name);
 const start=Date.now();
 const result=spawnSync(npm,args,{stdio:'inherit',shell:process.platform==='win32',timeout:900000});
 results.push({name,ok:!result.error&&result.status===0,status:result.status,error:result.error?.message,seconds:Math.round((Date.now()-start)/1000)});
}
const passed=results.every(r=>r.ok);
mkdirSync('release-report',{recursive:true});
writeFileSync('release-report/gates.json',JSON.stringify({timestamp:new Date().toISOString(),passed,results,manualChecks:['Browser functional testing','Malware scan','Cloudflare configuration','Consent and privacy verification','Core Web Vitals and live HTTP checks','External reference availability']},null,2));
console.table(results);
console.log(passed?'Automated gates passed; manual checks still required.':'Release blocked. See release-report/gates.json.');
process.exitCode=passed?0:1;

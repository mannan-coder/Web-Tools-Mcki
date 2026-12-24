import {spawnSync} from 'node:child_process';
const npm=process.platform==='win32'?'npm.cmd':'npm';
for(const args of [['run','check:runtime'],['run','check:launch'],['ci','--ignore-scripts'],['run','check:all'],['audit','--audit-level=high'],['run','build']]){
 console.log(`Release gate: npm ${args.join(' ')}`);
 const result=spawnSync(npm,args,{stdio:'inherit',shell:process.platform==='win32'});
 if(result.error || result.status!==0){console.error('Release blocked:',result.error?.message ?? result.status);process.exit(1);}
}
console.log('Automated gates passed. Manual browser, malware, Cloudflare and consent checks still required. No deployment performed.');

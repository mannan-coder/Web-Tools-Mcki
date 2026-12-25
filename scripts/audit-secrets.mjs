import {spawnSync} from 'node:child_process';
import {readFileSync,statSync} from 'node:fs';
const git=spawnSync('git',['ls-files','-z'],{encoding:'utf8',maxBuffer:16*1024*1024});
if(git.error||git.status!==0)throw Error('Git tracked-file inventory unavailable');
const findings=[];
const patterns=[['private-key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/],['github-token',/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],['aws-access-key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/]];
for(const file of git.stdout.split('\0').filter(Boolean)){
 if(/(^|\/)(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?)$/.test(file)&&! /\.(example|sample)$/.test(file))findings.push({file,kind:'tracked-local-credentials'});
 if(/\.(pem|key|p12|pfx)$/i.test(file))findings.push({file,kind:'tracked-key-file'});
 if(file==='scripts/audit-secrets.mjs')continue;
 if(statSync(file).size>5*1024*1024)continue;
 const data=readFileSync(file);if(data.includes(0))continue;
 for(const [kind,re] of patterns)if(re.test(data.toString('utf8')))findings.push({file,kind});
}
for(const finding of findings)console.error(finding.kind+': '+finding.file);
console.log(findings.length?'Potential secrets require review.':'Tracked-file secret pattern checks passed.');
process.exitCode=findings.length?1:0;

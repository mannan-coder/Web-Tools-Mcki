import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const run=(script,env)=>spawnSync(process.execPath,[fileURLToPath(new URL(script,import.meta.url))],{env:{...process.env,...env},encoding:'utf8'});
for(const value of ['', 'http://localhost:4321','https://example.com','https://mcki.site.evil.test']) assert.equal(run('./check-build-origin.mjs',{SITE_URL:value}).status,1);
assert.equal(run('./check-build-origin.mjs',{SITE_URL:'https://mcki.site'}).status,0);
for(const env of [{BASE:'https://mcki.site'},{BASE:'http://127.0.0.1:8787',ADMIN_BASE:'https://mcki.site'}]) {const r=run('./smoke-api.mjs',env);assert.equal(r.status,1);assert.match(r.stderr,/restricted to local/);}
const {validateLaunch}=await import('./check-launch.mjs');
const validSite={contactEmail:'contact@mcki.site',repository:'https://github.com/mannan-coder/Web-Tools-Mcki'};
const sampleConfig='database_id = "00000000-0000-4000-8000-000000000001"';
const sampleEnv={SITE_URL:'https://mcki.site',MCKI_DEPLOY_MODE:'worker'};
assert.deepEqual(validateLaunch(validSite,sampleConfig,sampleEnv),[]);
for(const repository of [
 'https://example.com/owner/project',
 'https://github.com/owner/project/extra',
 'https://github.com/owner',
 'https://github.com/owner/project?ref=main',
 'https://github.com/owner/project#main',
 'https://github.com/owner/project@evil.test',
 'http://github.com/owner/project',
 'https://user:pass@github.com/owner/project',
]) assert(validateLaunch({...validSite,repository},sampleConfig,sampleEnv).length>0,'Unsafe repo URL accepted: '+repository);
console.log('Release safety: all checks passed');

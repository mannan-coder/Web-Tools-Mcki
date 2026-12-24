import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const run=(script,env)=>spawnSync(process.execPath,[fileURLToPath(new URL(script,import.meta.url))],{env:{...process.env,...env},encoding:'utf8'});
for(const value of ['', 'http://localhost:4321','https://example.com','https://mcki.site.evil.test']) assert.equal(run('./check-build-origin.mjs',{SITE_URL:value}).status,1);
assert.equal(run('./check-build-origin.mjs',{SITE_URL:'https://mcki.site'}).status,0);
for(const env of [{BASE:'https://mcki.site'},{BASE:'http://127.0.0.1:8787',ADMIN_BASE:'https://mcki.site'}]) {const r=run('./smoke-api.mjs',env);assert.equal(r.status,1);assert.match(r.stderr,/restricted to local/);}
console.log('Release safety: all checks passed');

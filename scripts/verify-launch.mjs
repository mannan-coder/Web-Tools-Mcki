import assert from 'node:assert/strict';
import {validateLaunch} from './check-launch.mjs';
const site={contactEmail:'ops@mcki.site',repository:'https://github.com/example/mcki'};
const config='database_id = "12345678-1234-1234-1234-123456789abc"';
const env={SITE_URL:'https://mcki.site'};
assert.deepEqual(validateLaunch(site,config,env),[]);
for(const bad of [{...site,contactEmail:''},{...site,contactEmail:'ops@example.com'},{...site,repository:'https://github.com/onblog/toolstack/'},{...site,repository:'http://github.com/example/mcki'}]) assert.ok(validateLaunch(bad,config,env).length);
for(const bad of ['', 'database_id = "00000000-0000-0000-0000-000000000000"', 'database_id = "bad"',config+'\n'+config]) assert.ok(validateLaunch(site,bad,{...env,MCKI_DEPLOY_MODE:"worker"}).length);
for(const bad of [{SITE_URL:'http://mcki.site'},{...env,PUBLIC_ADS_ENABLED:'true'},{...env,PUBLIC_ADS_ENABLED:'TRUE'},{...env,PUBLIC_ANALYTICS_CONSENT_READY:'true'},{...env,PUBLIC_ADSENSE_CLIENT:'bad'}]) assert.ok(validateLaunch(site,config,bad).length);
console.log('14 launch checks passed');

assert.deepEqual(validateLaunch(site,"",env),[]);

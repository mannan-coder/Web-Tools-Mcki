import assert from 'node:assert/strict';
import {catalog,validateToolChange} from '../server/lib/tool-cms.ts';
assert.equal(catalog.length,111);assert.equal(new Set(catalog.map(t=>t.slug)).size,111);
assert.deepEqual(validateToolChange({slug:'json-formatter',enabled:false,revision:0}),{slug:'json-formatter',enabled:false,revision:0});
for(const b of [{slug:'unknown',enabled:true,revision:0},{slug:'json-formatter',enabled:'false',revision:0},{slug:'json-formatter',enabled:true,revision:-1},{slug:'json-formatter',enabled:true,revision:1.5}])assert.equal(validateToolChange(b),null);
console.log('Tool catalog and validation: all checks passed');

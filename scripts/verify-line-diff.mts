import assert from 'node:assert/strict';
import { lcsDiff } from '../src/lib/line-diff.ts';
assert.equal(lcsDiff('',''),'');
assert.equal(lcsDiff('','a'),'+ a');
assert.equal(lcsDiff('a',''),'- a');
assert.equal(lcsDiff('a\rb','a\r\nb'),'  a\n  b');
assert.equal(lcsDiff('a\nb','a\nc'),'  a\n- b\n+ c');
assert.throws(()=>lcsDiff('a\n'.repeat(500),'b\n'.repeat(500)));
console.log('Line diff checks passed');

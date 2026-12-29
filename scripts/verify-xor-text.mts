import assert from 'node:assert/strict';
import { xorEncode, xorDecode } from '../src/lib/xor-text.ts';
assert.equal(xorEncode('K','ABC'),'0a 09 08');
assert.equal(xorDecode('K','0A0908'),'ABC');
for (const key of ['K',' secret ','🔑']) {
  for (const value of ['', 'hello', ' café 😀 ', '\uFEFFtext', 'line\nnext']) {
    assert.equal(xorDecode(key,xorEncode(key,value)),value);
  }
}
for (const invalid of ['GG41','a','a b','0x41','41!']) assert.throws(()=>xorDecode('K',invalid));
assert.throws(()=>xorDecode('K','b4'));
assert.throws(()=>xorEncode('','hello'));
assert.throws(()=>xorDecode('',''));
console.log('XOR text checks passed');

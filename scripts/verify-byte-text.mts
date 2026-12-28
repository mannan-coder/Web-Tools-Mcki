import assert from 'node:assert/strict';
import {encodeBinary,decodeBinary,encodeHex,decodeHex} from '../src/lib/byte-text.ts';
for(const value of ['', ' ', 'Hello', 'café', '😀', '\uFEFFa', '\0']) {
 assert.equal(decodeBinary(encodeBinary(value)),value);
 assert.equal(decodeHex(encodeHex(value)),value);
}
assert.equal(encodeBinary('A'),'01000001');
assert.equal(encodeHex('A'),'41');
assert.equal(decodeHex('0x41, 0x42'),'AB');
assert.equal(decodeHex('4142'),'AB');
for(const bad of ['GG41','4','0x','4 1','ff','c0 80']) assert.throws(()=>decodeHex(bad));
for(const bad of ['0101','0100000x','11111111']) assert.throws(()=>decodeBinary(bad));
console.log('Binary and hexadecimal checks passed');

import assert from 'node:assert/strict';
import { rot13 } from '../src/lib/rot13.ts';
assert.equal(rot13('Hello, World!'),'Uryyb, Jbeyq!');
assert.equal(rot13('ABCDEFGHIJKLMNOPQRSTUVWXYZ'),'NOPQRSTUVWXYZABCDEFGHIJKLM');
assert.equal(rot13('abcdefghijklmnopqrstuvwxyz'),'nopqrstuvwxyzabcdefghijklm');
for(const value of ['', '  abc  ', '123 😀 é اردو', 'line\nnext']) assert.equal(rot13(rot13(value)),value);
assert.equal(rot13('123 😀 é اردو'),'123 😀 é اردو');
console.log('ROT13 checks passed');

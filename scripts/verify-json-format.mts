import assert from 'node:assert/strict';
import { formatJsonLosslessly as format } from '../src/lib/json-format-lossless.ts';
const source = '{"id":900719925474099312345,"x":1,"x":2,"n":1e400,"zero":-0,"s":"a  b\\n\\u0041","empty":[{},[]]}';
assert.equal(format(source, ''), source);
for (const indent of ['  ', '    ', '\t']) assert.equal(format(format(source, indent), ''), source);
assert.equal(format(' { "a" : [ 1, 2 ] } ', '  '), '{\n  "a": [\n    1,\n    2\n  ]\n}');
for (const value of ['null','true','"a b"','-0','1e400','{}','[]']) assert.equal(format(value), value);
for (const invalid of ['', '{"x":1,}', '[1,]', '01', '{"a":undefined}']) assert.throws(() => format(invalid));
console.log('Lossless JSON formatting checks passed');

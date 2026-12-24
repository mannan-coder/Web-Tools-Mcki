import assert from 'node:assert/strict';
import {validateContent,fields} from '../server/lib/tool-content.ts';
const b={slug:'json-formatter',revision:0,action:'save',...Object.fromEntries(Object.keys(fields).map(k=>[k,'Example text']))};
assert.ok(validateContent(b));assert.equal(validateContent({...b,slug:'unknown'}),null);assert.equal(validateContent({...b,title:' '}),null);assert.equal(validateContent({...b,title:'x'.repeat(101)}),null);assert.equal(validateContent({...b,revision:-1}),null);assert.equal(validateContent({...b,action:'reset'})?.content,null);console.log('Tool content validation: all checks passed');

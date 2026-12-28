import assert from 'node:assert/strict';
import { categories, tools, type Tool } from '../src/data/tools.ts';
import { orderedTools, sortKeyOf, sortTools, toolsInCategory } from '../src/lib/tool-order.ts';

const fake = (slug: string, en: string, zh: string): Tool => ({slug, category:'text', icon:'x', title:{en,zh}, description:{en:'',zh:''}, keywords:[]});
const input = [fake('b','bcrypt','网页'), fake('a','AES','贷款'), fake('c','Unix','百分比')];
assert.deepEqual(sortTools(input).map(t=>t.slug), ['a','b','c']);
assert.deepEqual(input.map(t=>t.slug), ['b','a','c']);
assert.deepEqual(sortTools([fake('b','Same','甲'),fake('a','same','乙')]).map(t=>t.slug), ['b','a']);
assert.equal(sortKeyOf(fake('x','  AES  ','网页')).key,'aes');
assert.equal(orderedTools.length,tools.length);
assert.equal(new Set(orderedTools.map(t=>t.slug)).size,tools.length);
const sorted = (list: Tool[]) => list.every((t,i)=>i===0 || sortKeyOf(list[i-1]).key <= sortKeyOf(t).key);
assert(sorted(orderedTools));
assert.equal(toolsInCategory('text')[0]?.slug,'markdown-resume');
let total=0;
for(const category of Object.keys(categories) as Array<keyof typeof categories>){
 const list=toolsInCategory(category);
 total+=list.length;
 assert(list.length>0);
 assert(sorted(category==='text'?list.slice(1):list));
 assert.deepEqual(new Set(list.map(t=>t.slug)),new Set(tools.filter(t=>t.category===category).map(t=>t.slug)));
}
assert.equal(total,tools.length);
for(const slug of ['uuid-generator','ulid-generator','mac-address-generator','aes-encrypt','bcrypt','hmac-generator','iso-week','jwt-decoder','timestamp','seo-meta-generator','robots-txt-generator','xml-sitemap-generator']) assert(toolsInCategory('developer').some(t=>t.slug===slug),slug);
for(const slug of ['coordinate-converter','number-base','color-converter','web-calculator']) assert(toolsInCategory('calculator').some(t=>t.slug===slug),slug);
assert(!tools.some(t=>t.slug==='lorem-ipsum'));
console.log('English tool ordering and catalogue checks passed');

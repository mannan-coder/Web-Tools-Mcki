import assert from 'node:assert/strict';
import {defaults,validateCustom} from '../server/lib/site-custom.ts';
assert.deepEqual(validateCustom(defaults),defaults);
assert.ok(validateCustom({...defaults,categories:{json:'JSON tools'},header:[{label:'Learn',href:'/learn/'}]}));
for(const href of ['//evil.com','javascript:alert(1)','/\\evil','https://evil.com','/a?x=1'])assert.equal(validateCustom({...defaults,header:[{label:'bad',href}]}),null);
assert.equal(validateCustom({...defaults,categories:{unknown:'bad'}}),null);
assert.equal(validateCustom({...defaults,tagline:'x'.repeat(161)}),null);
assert.equal(validateCustom({...defaults,footer:Array(13).fill({label:'x',href:'/'})}),null);
console.log('10 site customization assertions passed');
const id='a'.repeat(64);
assert.equal(validateCustom({...defaults,logoId:id})?.logoSize,32);
assert.equal(validateCustom({...defaults,logoId:id,logoSize:64})?.logoId,id);
assert.equal(validateCustom({...defaults,logoId:'bad'}),null);
for(const logoSize of [19,65,32.5,'32'])assert.equal(validateCustom({...defaults,logoId:id,logoSize}),null);
console.log('7 logo assertions passed');

const ads={publisher:'ca-pub-1234567890123456',top:'1234567890',bottom:'0987654321'};
assert.deepEqual(validateCustom({...defaults,ads})?.ads,ads);
for(const bad of [null,{}, {...ads,publisher:'bad'}, {...ads,top:'123'}, {...ads,bottom:1234567890}])assert.equal(validateCustom({...defaults,ads:bad}),null);
assert.equal(validateCustom({...defaults,ads:{...ads,enabled:true}})?.ads && Object.hasOwn(validateCustom({...defaults,ads:{...ads,enabled:true}})!.ads!,'enabled'),false);
console.log('7 inactive advertisement configuration assertions passed');
assert.equal(validateCustom({...defaults,replaceHeader:true})?.replaceHeader,true);
assert.equal(validateCustom({...defaults,replaceFooter:true})?.replaceFooter,true);
assert.equal(validateCustom({...defaults,replaceHeader:'true'}),null);
assert.equal(validateCustom({...defaults,replaceFooter:1}),null);
assert.deepEqual(validateCustom({...defaults,replaceHeader:false,replaceFooter:false}),defaults);
console.log('5 navigation mode assertions passed');

assert.deepEqual(validateCustom({...defaults,hiddenCategories:['json']})?.hiddenCategories,['json']);
for(const hiddenCategories of [null,'json',['unknown'],['json','json'],[1]])assert.equal(validateCustom({...defaults,hiddenCategories}),null);
assert.deepEqual(validateCustom({...defaults,hiddenCategories:[]}),defaults);
console.log('7 category visibility assertions passed');

const {visibleCustomLinks}=await import("../server/lib/site-custom.ts");
const customLinks=[{label:"JSON",href:"/#json"},{label:"JSON EN",href:"/en/#json"},{label:"JSON EN2",href:"/en#json"},{label:"Learn",href:"/learn/"}];
assert.deepEqual(visibleCustomLinks(customLinks,["json"]),[customLinks[3]]);
assert.deepEqual(visibleCustomLinks(customLinks),customLinks);
assert.deepEqual(visibleCustomLinks(customLinks,["other"]),customLinks);
console.log("3 custom navigation visibility assertions passed");

const {categories}=await import('../src/data/tools.ts');
const order=Object.keys(categories).reverse();
assert.deepEqual(validateCustom({...defaults,categoryOrder:order})?.categoryOrder,order);
for(const categoryOrder of [null,[],order.slice(1),[...order,'unknown'],order.map(()=>order[0])])assert.equal(validateCustom({...defaults,categoryOrder}),null);
assert.deepEqual(visibleCustomLinks([{label:'JSON',href:'/zh/#json'}],['json']),[]);
console.log('7 category ordering and localization assertions passed');

console.log("all checks passed");

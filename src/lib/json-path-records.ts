// Lossless path records preserve array/object distinctions and arbitrary keys.
type Entry={path:(string|number)[];kind:'object'|'array'|'value';value?:unknown};
export function flattenJson(value:unknown):Entry[]{
 const out:Entry[]=[];
 function visit(v:unknown,path:(string|number)[]){
 if(path.length>60||out.length>=20000)throw Error('Input too complex');
 if(v!==null&&typeof v==='object'){
 const array=Array.isArray(v);out.push({path,kind:array?'array':'object'});
 for(const [k,x] of Object.entries(v))visit(x,[...path,array?Number(k):k]);
 }else out.push({path,kind:'value',value:v});
 }
 visit(value,[]);return out;
}
export function unflattenJson(input:unknown):unknown{
 if(!Array.isArray(input)||!input.length||input.length>20000)throw Error('Expected a nonempty path record array');
 const nodes=new Map<string,unknown>();let root:unknown;
 for(const e of input){
 if(!e||!Array.isArray(e.path)||e.path.length>60||!e.path.every((k:unknown)=>typeof k==='string'||(typeof k==='number'&&Number.isSafeInteger(k)&&k>=0&&k<20000)))throw Error('Invalid path');
 const key=JSON.stringify(e.path);if(nodes.has(key))throw Error('Duplicate path');
 let v:unknown;
 if(e.kind==='object')v=Object.create(null);else if(e.kind==='array')v=[];else if(e.kind==='value'&&Object.hasOwn(e,'value')&&(e.value===null||['string','number','boolean'].includes(typeof e.value)))v=e.value;else throw Error('Invalid record kind or value');
 if(!e.path.length){if(nodes.size)throw Error('Root must be first');root=v;}
 else{
 const parent=nodes.get(JSON.stringify(e.path.slice(0,-1)));const last=e.path.at(-1);
 if(!parent||typeof parent!=='object')throw Error('Missing parent container');
 if(Array.isArray(parent)){if(typeof last!=='number'||last!==parent.length)throw Error('Array indices must be consecutive');parent.push(v);}
 else{if(typeof last!=='string')throw Error('Object keys must be strings');Object.defineProperty(parent,last,{value:v,enumerable:true,writable:true,configurable:true});}
 }
 nodes.set(key,v);
 }
 if(!nodes.has('[]'))throw Error('Missing root');return root;
}

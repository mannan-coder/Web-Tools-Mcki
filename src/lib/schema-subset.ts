
const allowed=new Set(['$schema','title','description','type','properties','required','items','additionalProperties','enum','const']);
const types=new Set(['object','array','string','number','integer','boolean','null']);
const obj=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const equal=(a:unknown,b:unknown):boolean=>{
 if(a===b)return true;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>equal(v,b[i]));
 if(obj(a)&&obj(b))return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
 return false;
};
export function validateSchemaSubset(data:unknown,schema:unknown):string[]{
 let budget=50000;
 const tick=(depth:number)=>{if(--budget<0||depth>60)throw new Error('Schema or data exceeds complexity limit.');};
 const check=(s:unknown,depth=0):void=>{
 tick(depth);if(typeof s==='boolean')return;
 if(!obj(s))throw new Error('Schema must be an object or boolean.');
 for(const k of Object.keys(s))if(!allowed.has(k))throw new Error('Unsupported schema keyword: '+k);
 if('$schema' in s&&s.$schema!=='https://json-schema.org/draft/2020-12/schema')throw new Error('Unsupported schema dialect.');
 if('type' in s){const t=Array.isArray(s.type)?s.type:[s.type];if(!t.length||t.some(x=>typeof x!=='string'||!types.has(x)))throw new Error('Invalid type keyword.');}
 if('required' in s&&(!Array.isArray(s.required)||s.required.some(x=>typeof x!=='string')||new Set(s.required).size!==s.required.length))throw new Error('Invalid required keyword.');
 if('enum' in s&&(!Array.isArray(s.enum)||!s.enum.length))throw new Error('Invalid enum keyword.');
 if('properties' in s){if(!obj(s.properties))throw new Error('Invalid properties keyword.');for(const v of Object.values(s.properties))check(v,depth+1);}
 for(const k of ['items','additionalProperties'])if(k in s)check(s[k],depth+1);
 };
 check(schema);
 const errors:string[]=[];
 const walk=(v:unknown,s:unknown,path:string,depth=0):void=>{
 tick(depth);if(errors.length>=100)return;
 const fail=(m:string)=>errors.push(path+': '+m);
 if(s===true)return;if(s===false){fail('Rejected by false schema');return;}if(!obj(s))return;
 const matches=(t:unknown)=>t==='null'?v===null:t==='array'?Array.isArray(v):t==='object'?obj(v):t==='integer'?typeof v==='number'&&Number.isInteger(v):typeof v===t;
 if('type' in s&&!(Array.isArray(s.type)?s.type:[s.type]).some(matches)){fail('Expected '+JSON.stringify(s.type));return;}
 if(Array.isArray(s.enum)&&!s.enum.some(x=>equal(x,v)))fail('Value not in enum');
 if('const' in s&&!equal(s.const,v))fail('Value differs from const');
 if(Array.isArray(v)&&'items' in s)v.forEach((x,i)=>walk(x,s.items,path+'/'+i,depth+1));
 if(obj(v)){
 const props=obj(s.properties)?s.properties:{};
 if(Array.isArray(s.required))for(const k of s.required)if(!Object.hasOwn(v,k))fail('Missing required property '+k);
 for(const k of Object.keys(v)){const p=path+'/'+k.replace(/~/g,'~0').replace(/\//g,'~1');if(Object.hasOwn(props,k))walk(v[k],props[k],p,depth+1);else if('additionalProperties' in s)walk(v[k],s.additionalProperties,p,depth+1);}
 }
 };
 walk(data,schema,'$');return errors;
}

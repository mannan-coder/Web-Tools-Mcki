type Shape={types:Set<string>;fields:Map<string,{shape:Shape;seen:number}>;objects:number;items?:Shape};
const fresh=():Shape=>({types:new Set(),fields:new Map(),objects:0});
export function compareContracts(before:unknown,after:unknown){
 let budget=40000;
 function collect(v:unknown,s:Shape,depth=0){
 if(--budget<0||depth>60)throw Error('Sample exceeds complexity limit');
 const t=v===null?'null':Array.isArray(v)?'array':typeof v;s.types.add(t);
 if(Array.isArray(v)){s.items??=fresh();for(const item of v)collect(item,s.items,depth+1);}
 else if(v!==null&&typeof v==='object'){s.objects++;for(const [key,value] of Object.entries(v)){let field=s.fields.get(key);if(!field){field={shape:fresh(),seen:0};s.fields.set(key,field);}field.seen++;collect(value,field.shape,depth+1);}}
 }
 const a=fresh(),b=fresh();collect(before,a);collect(after,b);
 const changes:{path:string;kind:string;detail:string}[]=[];
 const add=(path:string,kind:string,detail:string)=>{if(changes.length>=2000)throw Error('Too many differences');changes.push({path,kind,detail});};
 function compare(x:Shape,y:Shape,path:string){
 const old=[...x.types].sort(),next=[...y.types].sort();
 if(old.join()!==next.join())add(path,'Type change',old.join(' | ')+' → '+next.join(' | '));
 if(x.types.has('object')&&y.types.has('object')){
 for(const [k,v] of x.fields){const p=path+'['+JSON.stringify(k)+']';const w=y.fields.get(k);if(!w)add(p,'Missing field','Observed before, absent after');else{if((v.seen===x.objects)!==(w.seen===y.objects))add(p,'Presence change','Field occurrence changed across sampled objects');compare(v.shape,w.shape,p);}}
 for(const k of y.fields.keys())if(!x.fields.has(k))add(path+'['+JSON.stringify(k)+']','New field','Observed only in new sample');
 }
 if(x.items&&y.items){if(x.items.types.size&&y.items.types.size)compare(x.items,y.items,path+'[*]');else if(x.items.types.size!==y.items.types.size)add(path+'[*]','Insufficient sample','One array is empty; item compatibility unknown');}
 }
 compare(a,b,'$');return changes;
}

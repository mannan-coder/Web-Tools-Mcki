import { categories } from '../../src/data/tools.ts';
export type Custom = {categoryOrder?:string[];hiddenCategories?:string[];replaceHeader?:boolean; replaceFooter?:boolean;ads?:{publisher:string;top:string;bottom:string}; logoId?:string; logoSize?:number; tagline:string; categories:Record<string,string>; header:{label:string;href:string}[]; footer:{label:string;href:string}[]};
export const defaults:Custom={tagline:'Modern Computing & Knowledge Interface',categories:{},header:[],footer:[]};
export function validateCustom(v:unknown):Custom|null {
 if(!v||typeof v!=='object')return null;const x=v as Record<string,unknown>;
 const clean=(s:unknown,n:number):s is string=>typeof s==='string'&&s.trim().length>0&&s.length<=n&&!/[\x00-\x1f\x7f]/.test(s);
 if(!clean(x.tagline,160)||!x.categories||typeof x.categories!=='object'||Array.isArray(x.categories))return null;
 const labels:Record<string,string>={};for(const [k,l] of Object.entries(x.categories)){if(!Object.hasOwn(categories,k)||!clean(l,60))return null;labels[k]=l.trim();}
 const links=(a:unknown)=>{if(!Array.isArray(a)||a.length>12)return null;const out:Custom['header']=[];for(const l of a){if(!l||!clean(l.label,60)||!clean(l.href,200)||!/^\/(?!\/)[a-zA-Z0-9/_-]*(?:#[a-zA-Z0-9_-]+)?$/.test(l.href))return null;out.push({label:l.label.trim(),href:l.href});}return out;};
 if(x.logoId!==undefined&&(typeof x.logoId!=="string"||!(/^[a-f0-9]{64}$/).test(x.logoId)))return null;
 if(x.logoSize!==undefined&&(typeof x.logoSize!=="number"||!Number.isInteger(x.logoSize)||x.logoSize<20||x.logoSize>64))return null;
 let ads:Custom['ads'];
 if(x.ads!==undefined){const a=x.ads as Record<string,unknown>;if(!a||typeof a!=='object'||typeof a.publisher!=='string'||!/^ca-pub-\d{16}$/.test(a.publisher)||typeof a.top!=='string'||typeof a.bottom!=='string'||!/^\d{10}$/.test(a.top)||!/^\d{10}$/.test(a.bottom))return null;ads={publisher:a.publisher,top:a.top,bottom:a.bottom};}
 if([x.replaceHeader,x.replaceFooter].some(v=>v!==undefined&&typeof v!=="boolean"))return null;
 const hidden=x.hiddenCategories; if(hidden!==undefined&&(!Array.isArray(hidden)||hidden.length>=Object.keys(categories).length||hidden.some(k=>typeof k!=="string"||!Object.hasOwn(categories,k))||new Set(hidden).size!==hidden.length))return null;
 const order=x.categoryOrder; if(order!==undefined&&(!Array.isArray(order)||order.length!==Object.keys(categories).length||new Set(order).size!==order.length||order.some(k=>typeof k!=="string"||!Object.hasOwn(categories,k))))return null;
 const header=links(x.header),footer=links(x.footer);if(!header||!footer)return null;return {tagline:x.tagline.trim(),categories:labels,header,footer,...(Array.isArray(order)?{categoryOrder:order as string[]}:{}),...(Array.isArray(hidden)&&hidden.length?{hiddenCategories:hidden as string[]}:{}),...(x.replaceHeader?{replaceHeader:true}:{}),...(x.replaceFooter?{replaceFooter:true}:{}),...(ads?{ads}:{}),...(x.logoId?{logoId:x.logoId as string,logoSize:(x.logoSize as number|undefined)??32}:{})};
}

export function visibleCustomLinks(links:Custom["header"], hidden:string[]=[]):Custom["header"] {
 const blocked=new Set(hidden.flatMap(k=>["/#"+k,"/en/#"+k,"/en#"+k,"/zh/#"+k,"/zh#"+k]));
 return links.filter(l=>!blocked.has(l.href));
}

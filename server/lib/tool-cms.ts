import { tools } from '../../src/data/tools.ts';
export const catalog = tools.map(({slug,category,title})=>({slug,category,title:title.en}));
export const knownTool = (slug:string)=>catalog.some(t=>t.slug===slug);
export function validateToolChange(b:Record<string,unknown>){
 if(typeof b.slug!=='string'||!knownTool(b.slug)||typeof b.enabled!=='boolean'||typeof b.revision!=='number'||!Number.isSafeInteger(b.revision)||b.revision<0||b.revision>=Number.MAX_SAFE_INTEGER)return null;
 return {slug:b.slug,enabled:b.enabled,revision:b.revision};
}

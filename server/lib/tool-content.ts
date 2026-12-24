import { knownTool } from './tool-cms.ts';
export const fields = {title:100,description:500,seoTitle:120,seoDescription:320,steps:3000,example:3000,caution:3000} as const;
export type Content = Record<keyof typeof fields,string>;
export function validateContent(b:Record<string,unknown>){
 if(typeof b.slug!=='string'||!knownTool(b.slug)||typeof b.revision!=='number'||!Number.isSafeInteger(b.revision)||b.revision<0||b.revision>=Number.MAX_SAFE_INTEGER)return null;
 if(b.action==='reset')return {slug:b.slug,revision:b.revision,content:null};
 if(b.action!=='save')return null;
 const content={} as Content;
 for(const key of Object.keys(fields) as (keyof Content)[]){const v=b[key];if(typeof v!=='string'||!v.trim()||v.length>fields[key]||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))return null;content[key]=v.trim();}
 return {slug:b.slug,revision:b.revision,content};
}

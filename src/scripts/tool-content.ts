import {tools} from '../data/tools';
const root=document.querySelector<HTMLElement>('#tool-content');
if(root){
 const select=root.querySelector<HTMLSelectElement>('[data-tc-select]')!,form=root.querySelector<HTMLFormElement>('[data-tc-form]')!,status=root.querySelector<HTMLElement>('[data-tc-status]')!;
 for(const t of tools){const o=document.createElement('option');o.value=t.slug;o.textContent=t.title.en;select.append(o);}
 let loaded='',revision=0,busy=false;
 const api=async(query:string,body?:object)=>{const r=await fetch('/api/admin/cms/tool-content'+query,{cache:'no-store',credentials:'same-origin',...(body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{})});const j=await r.json();if(!r.ok||!j.ok)throw Error(j.error?.code||'Request failed');return j.data;};
 const run=async(fn:()=>Promise<void>)=>{if(busy)return;busy=true;select.disabled=true;try{await fn();}catch(e){status.textContent=e instanceof Error?e.message:'Request failed';}finally{busy=false;select.disabled=false;}};
 const load=async()=>{form.hidden=true;loaded='';const slug=select.value;const data=await api('?slug='+encodeURIComponent(slug));for(const [key,value] of Object.entries(data.content)){const el=form.elements.namedItem(key);if(el instanceof HTMLTextAreaElement)el.value=String(value);}revision=data.revision;loaded=slug;form.hidden=false;status.textContent=data.custom?'Custom content loaded.':'Source defaults loaded.';};
 select.addEventListener('change',()=>{loaded='';form.hidden=true;});root.querySelector('[data-tc-load]')?.addEventListener('click',()=>void run(load));
 form.addEventListener('submit',e=>{e.preventDefault();if(!loaded||loaded!==select.value)return;void run(async()=>{if(!confirm('Publish these changes now?'))return;await api('',{...Object.fromEntries(new FormData(form)),slug:loaded,revision,action:'save'});await load();status.textContent='Published.';});});
 root.querySelector('[data-tc-reset]')?.addEventListener('click',()=>{if(!loaded)return;void run(async()=>{if(!confirm('Restore source defaults?'))return;await api('',{slug:loaded,revision,action:'reset'});await load();status.textContent='Defaults restored.';});});
}

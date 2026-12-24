const root=document.querySelector<HTMLElement>('#tool-manager');
if(root){
 type Tool={slug:string;title:string;category:string;enabled:boolean;revision:number};
 type Audit={slug:string;enabled:number;revision:number;updated_at:string};
 let rows:Tool[]=[];let busy=false;
 const status=root.querySelector<HTMLElement>('[data-tool-status]')!;
 const list=root.querySelector<HTMLElement>('[data-tool-list]')!;
 const filter=root.querySelector<HTMLInputElement>('[data-tool-filter]')!;
 const api=async(path:string,body?:object)=>{const r=await fetch('/api/admin/cms/'+path,{cache:'no-store',credentials:'same-origin',...(body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{})});const j=await r.json();if(!r.ok||!j.ok)throw Error(j.error?.code||'Request failed');return j.data;};
 const run=async(fn:()=>Promise<void>)=>{if(busy)return;busy=true;try{await fn();}catch(e){status.textContent=e instanceof Error?e.message:'Request failed';}finally{busy=false;}};
 const render=()=>{list.replaceChildren();const q=filter.value.trim().toLowerCase();for(const t of rows.filter(t=>[t.slug,t.title,t.category].join(' ').toLowerCase().includes(q))){const row=document.createElement('div');row.className='tool-manager-row';const label=document.createElement('span');label.textContent=`${t.title} · ${t.category} · ${t.enabled?'Enabled':'Disabled'}`;const button=document.createElement('button');button.className='adm-btn';button.type='button';button.textContent=t.enabled?'Disable':'Enable';button.addEventListener('click',()=>void run(async()=>{if(!confirm(`${button.textContent} ${t.title}?`))return;await api('tools',{slug:t.slug,enabled:!t.enabled,revision:t.revision});await load();status.textContent='Availability updated.';}));row.append(label,button);list.append(row);}};
 const load=async()=>{rows=await api('tools');render();status.textContent=`${rows.length} tools loaded.`;};
 filter.addEventListener('input',render);root.querySelector('[data-tool-load]')?.addEventListener('click',()=>void run(load));
 root.querySelector('[data-tool-audit]')?.addEventListener('click',()=>void run(async()=>{const history=root.querySelector('[data-tool-history]')!;history.replaceChildren();for(const a of await api('tool-audit') as Audit[]){const li=document.createElement('li');li.textContent=`${a.updated_at} · ${a.slug} · ${a.enabled?'Enabled':'Disabled'} · revision ${a.revision}`;history.append(li);}}));
}
export {};

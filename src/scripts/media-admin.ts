const root=document.querySelector<HTMLElement>('#media-library');
if(root){
 const form=root.querySelector<HTMLFormElement>('form')!,status=root.querySelector<HTMLElement>('[data-media-status]')!,list=root.querySelector<HTMLElement>('[data-media-list]')!;
 let busy=false;
 const api=async(q='',init:RequestInit={})=>{const r=await fetch('/api/admin/cms/media'+q,{credentials:'same-origin',cache:'no-store',...init});const j=await r.json();if(!r.ok||!j.ok)throw Error(j.error?.code||'Request failed');return j.data;};
 const run=async(f:()=>Promise<void>)=>{if(busy)return;busy=true;try{await f();}catch(e){status.textContent=e instanceof Error?e.message:'Request failed';}finally{busy=false;}};
 const load=async()=>{const rows=await api();list.replaceChildren();for(const row of rows){const item=document.createElement('div'),img=document.createElement('img'),link=document.createElement('a'),del=document.createElement('button');const url='/api/media/'+row.id;img.src=url;img.alt='';img.width=80;img.loading='lazy';link.href=url;link.textContent=row.name+' ('+row.size+' bytes)';link.target='_blank';link.rel='noopener';del.type='button';del.className='adm-btn';del.textContent='Delete';del.onclick=()=>{if(confirm('Delete this public asset? Existing links will break.'))void run(async()=>{await api('?id='+row.id,{method:'DELETE'});await load();});};item.append(img,link,del);list.append(item);}status.textContent=rows.length+' / 40 assets';};
 root.querySelector('[data-media-load]')?.addEventListener('click',()=>void run(load));form.addEventListener('submit',e=>{e.preventDefault();void run(async()=>{const f=form.querySelector<HTMLInputElement>('input')!.files?.[0];if(!f||f.size>262144)throw Error('Choose a PNG up to 256 KiB');await api('?name='+encodeURIComponent(f.name),{method:'POST',body:f});form.reset();await load();});});
}
export {};

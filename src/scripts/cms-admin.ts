const root=document.querySelector<HTMLElement>('#content-studio');
if(root){
 const form=root.querySelector<HTMLFormElement>('[data-cms-form]')!;
 const list=root.querySelector<HTMLSelectElement>('[data-cms-list]')!;
 const status=root.querySelector<HTMLElement>('[data-cms-status]')!;
 const preview=root.querySelector<HTMLAnchorElement>('[data-cms-preview]')!;
 type Row={slug:string;draft:string;published:string|null;revision:number};
 let rows:Row[]=[];let revision=0;let busy=false;
 const field=(n:string)=>form.elements.namedItem(n) as HTMLInputElement|HTMLTextAreaElement;
 const api=async(body?:object)=>{const r=await fetch('/api/admin/cms/articles',{credentials:'same-origin',cache:'no-store',...(body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{})});const j=await r.json();if(!r.ok||!j.ok)throw new Error(j.error?.code||'Request failed');return j.data;};
 function select(slug:string){const row=rows.find(r=>r.slug===slug);revision=row?.revision??0;form.reset();field('slug').value=row?.slug??'';field('slug').readOnly=!!row;if(row){const a=JSON.parse(row.draft);for(const n of ['title','description','body'])field(n).value=a[n];}preview.hidden=!row?.published;preview.href=row?.published?'/learn/cms/'+row.slug+'/':'#';status.textContent=row?(row.published?'Published (draft may differ)':'Draft only'):'New article';}
 async function load(slug=''){rows=await api();list.replaceChildren(new Option('New article',''));for(const r of rows)list.add(new Option(r.slug+(r.published?' — published':' — draft'),r.slug));list.value=slug;select(list.value);}
 async function run(fn:()=>Promise<void>){if(busy)return;busy=true;try{await fn();}catch(e){status.textContent=e instanceof Error?e.message:'Request failed';}finally{busy=false;}}
 root.querySelector('[data-cms-load]')?.addEventListener('click',()=>void run(()=>load()));
 list.addEventListener('change',()=>select(list.value));
 form.addEventListener('submit',e=>{e.preventDefault();void run(async()=>{const slug=field('slug').value;await api({action:'save',revision,slug,title:field('title').value,description:field('description').value,body:field('body').value});await load(slug);status.textContent='Draft saved.';});});
 root.querySelectorAll<HTMLButtonElement>('[data-cms-action]').forEach(b=>b.addEventListener('click',()=>void run(async()=>{if(!revision)throw new Error('Save a draft first.');const action=b.dataset.cmsAction;const slug=field('slug').value;if(!confirm(action==='publish'?'Publish the last saved draft?':`${action} this article?`))return;await api({action,slug,revision});await load(action==='delete'?'':slug);status.textContent='Action completed.';})));
}

export {};

async function applyAvailability(){
 try{
  const r=await fetch('/api/cms/tools',{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(!j.ok||!Array.isArray(j.data)||!j.data.length)return;
  const disabled=new Set<string>(j.data);
  const hide=()=>{document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(a=>{const u=new URL(a.href,location.href);const m=/^\/(?:en|zh)\/([a-z0-9-]+)\/?$/.exec(u.pathname);if(u.origin===location.origin&&m&&disabled.has(m[1])){a.style.setProperty('display','none','important');a.setAttribute('aria-hidden','true');a.tabIndex=-1;}});};
  hide();new MutationObserver(hide).observe(document.body,{childList:true,subtree:true});
 }catch{/* Static directory remains usable if API unavailable. */}
}
void applyAvailability();

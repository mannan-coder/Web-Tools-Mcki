import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export function validateLaunch(site, config, env) {
 const errors=[];
 if (env.SITE_URL !== 'https://mcki.site') errors.push('Set SITE_URL=https://mcki.site');
 if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.contactEmail ?? '') || /@(wordtk\.com|example\.(com|org|net))$/i.test(site.contactEmail)) errors.push('Configure your monitored contact email in site.json');
 try { const u=new URL(site.repository); if(u.protocol!=='https:' || u.username || u.password || u.pathname.replace(/\/$/,'')==='/onblog/toolstack' && u.hostname==='github.com' || u.pathname==='/' || !u.pathname) throw Error(); } catch { errors.push('Configure corresponding modified source repository in site.json'); }
 const ids=[...config.matchAll(/^\s*database_id\s*=\s*"([^"]*)"\s*(?:#.*)?$/gm)].map(m=>m[1]);
 if(env.MCKI_DEPLOY_MODE === "worker" && (ids.length!==1 || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(ids[0]) || /^0{8}(?:-0{4}){3}-0{12}$/.test(ids[0]))) errors.push('Configure your D1 database identifier');
 if (env.PUBLIC_ADS_ENABLED && env.PUBLIC_ADS_ENABLED !== 'false') errors.push('Advertising is disabled until certified CMP and ads.txt verification');
 if (env.PUBLIC_ANALYTICS_CONSENT_READY && env.PUBLIC_ANALYTICS_CONSENT_READY !== 'false') errors.push('Analytics is disabled until runtime consent integration');
 if(env.PUBLIC_ADSENSE_CLIENT && !/^ca-pub-\d{16}$/.test(env.PUBLIC_ADSENSE_CLIENT)) errors.push('Set valid publisher ID or leave blank');
 const repo=(()=>{try{return new URL(site.repository);}catch{return null;}})();
 if(repo && (repo.protocol!=='https:' || repo.hostname.toLowerCase()!=='github.com' || repo.username || repo.password || repo.port)) errors.push('Source repository must use canonical HTTPS github.com without credentials');
 if(repo && !/^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(repo.pathname)) errors.push('Source repository must identify one GitHub owner/repository');
 if(repo && (repo.search || repo.hash)) errors.push('Source repository URL must not contain query or fragment');
 return errors;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const site=JSON.parse(readFileSync(new URL('../site.json',import.meta.url)));
 const config=readFileSync(new URL('../wrangler.toml',import.meta.url),'utf8');
 const errors=validateLaunch(site,config,{...process.env,...(process.argv.includes('--worker')?{MCKI_DEPLOY_MODE:'worker'}:{})});
 for(const e of errors) console.error(e);
 if(errors.length) process.exitCode=1; else console.log('Configuration checks passed; runtime verification still required.');
}

import { articleRevisionSnapshot } from '../../src/data/article-history.ts';
import { topics } from '../../src/data/topics.ts';
import { categories, tools } from '../../src/data/tools.ts';
import { articles } from '../../src/data/articles.ts';
import { workflows } from '../../src/data/task-workflows.ts';
import { validSlug } from './cms.ts';
const xml = (s:string) => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
export function sitemapPaths(disabled:readonly string[], published:readonly string[]):string[]{
 const blocked=new Set(disabled);
 return [...new Set(['/', '/learn/', '/editorial-standards/', '/workspaces/', '/text-workspace/', '/image-workspace/', '/pdf-workspace/', '/seo-workspace/', '/templates/', '/source/', '/en/category/seo/', '/en/category/security/', '/api-response-inspector/', '/en/tools/', ...Object.keys(categories).map(category=>`/en/category/${category}/`), ...workflows.map(workflow=>`/workflows/${workflow.slug}/`), ...['en'].flatMap(l=>['about','contact','privacy','sitemap'].map(p=>`/${l}/${p}/`)), ...tools.filter(t=>!blocked.has(t.slug)).flatMap(t=>['en'].map(l=>`/${l}/${t.slug}/`)), ...topics.map(t=>`/learn/topic/${t.slug}/`), ...articles.map(a=>`/learn/${a.slug}/`), ...published.filter(validSlug).map(s=>`/learn/cms/${s}/`)])];
}
export function renderSitemap(origin:string, disabled:readonly string[], published:readonly string[]):string{
 const base=new URL(origin); if(!['https:','http:'].includes(base.protocol))throw new Error('Invalid site origin');
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemapPaths(disabled,published).map(p=>{const match=p.match(/^\/learn\/([a-z0-9-]+)\/$/);const lastmod=match&&articleRevisionSnapshot[match[1]];return `<url><loc>${xml(new URL(p,base.origin).href)}</loc>${lastmod?`<lastmod>${xml(lastmod)}</lastmod>`:""}</url>`;}).join('\n')+'\n</urlset>';
}

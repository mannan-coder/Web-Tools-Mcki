/** Local-only generation helpers. No fetches, no implicit indexing promises. */
const LIMIT = 1_000_000;
function bounded(value: string, max: number, label: string): string {
  if (value.length > max) throw new Error(label + ' exceeds ' + max.toLocaleString('en-US') + ' characters.');
  return value;
}
function singleLine(value: string, max: number, label: string): string {
  const clean = bounded(value, max, label).trim();
  if (/[\u0000-\u001f\u007f]/u.test(clean)) throw new Error(label + ' must be a single line without control characters.');
  return clean;
}
function escapeMarkup(value: string): string {
  return value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]!));
}
function xmlEscape(value: string): string {
  return escapeMarkup(value).replace(/&#39;/g, '&apos;');
}
export function publicPageUrl(value: string, label = 'URL'): URL {
  const clean = singleLine(value, 2047, label);
  if (!/^https?:\/\//i.test(clean) || /[\s\\#]/u.test(clean) || /%(?![0-9a-f]{2})/i.test(clean)) {
    throw new Error(label + ' must be an absolute HTTP(S) URL without whitespace, backslashes or fragments.');
  }
  let url: URL;
  try { url = new URL(clean); } catch { throw new Error(label + ' is not a valid URL.'); }
  if (url.username || url.password || !url.hostname) throw new Error(label + ' must not include credentials.');
  if (url.href.length > 2047) throw new Error(label + ' is too long after URL encoding.');
  return url;
}

export type SeoResult = { output: string; summary: string; warnings: string[] };
export function generateMetadata(fields: {title:string;description:string;canonical:string;image:string;index:boolean}): SeoResult {
  const title = singleLine(fields.title, 1000, 'Title');
  const description = singleLine(fields.description, 3000, 'Description');
  if (!title || !description) throw new Error('Enter both a page title and a description.');
  const canonical = publicPageUrl(fields.canonical, 'Canonical URL').href;
  const image = fields.image.trim() ? publicPageUrl(fields.image, 'Social image URL').href : '';
  const attribute = (name: string, value: string, key = 'name') => '<meta ' + key + '="' + name + '" content="' + escapeMarkup(value) + '">';
  const lines = [
    '<title>' + escapeMarkup(title) + '</title>',
    attribute('description', description),
    '<link rel="canonical" href="' + escapeMarkup(canonical) + '">',
    attribute('robots', fields.index ? 'index, follow' : 'noindex, follow'),
    attribute('og:type', 'website', 'property'),
    attribute('og:title', title, 'property'),
    attribute('og:description', description, 'property'),
    attribute('og:url', canonical, 'property'),
    attribute('twitter:card', image ? 'summary_large_image' : 'summary'),
    attribute('twitter:title', title),
    attribute('twitter:description', description),
  ];
  if (image) lines.push(attribute('og:image', image, 'property'), attribute('twitter:image', image));
  const titleLength = Array.from(title).length, descriptionLength = Array.from(description).length;
  const warnings: string[] = [];
  if (titleLength > 60) warnings.push('The title may be shortened in some search results.');
  if (descriptionLength > 160) warnings.push('The description may be shortened in some search results.');
  if (!fields.index) warnings.push('Noindex requests exclusion from supported search engines. Do not use it accidentally on public pages.');
  if (!image) warnings.push('No social image included; the sharing platform may choose its own preview.');
  return {output:lines.join('\n')+'\n',summary:titleLength+' title characters · '+descriptionLength+' description characters',warnings};
}

export function generateRobots(fields: {agent:string;allow:string;disallow:string;sitemaps:string}): SeoResult {
  const agent = singleLine(fields.agent, 100, 'User-agent');
  if (!/^(?:\*|[a-z_-]+)$/i.test(agent)) throw new Error('Use * or a crawler product token containing letters, hyphens or underscores.');
  const warnings: string[] = [];
  const rules = (input: string, name: string) => {
    const seen = new Set<string>();
    for (const [i,row] of bounded(input,100_000,name).split(/\r?\n/).entries()) {
      const path = row.trim();
      if (!path) continue;
      if (path.length > 2047 || !path.startsWith('/') || /[\s#\\\u0000-\u001f\u007f]/u.test(path) || /%(?![0-9a-f]{2})/i.test(path)) {
        throw new Error(name + ' line ' + (i+1) + ' must begin with / and contain no spaces, comments or invalid escapes.');
      }
      seen.add(path);
      if (seen.size > 1000) throw new Error('Too many ' + name + ' rules.');
    }
    return [...seen];
  };
  const allow = rules(fields.allow,'Allow'), disallow = rules(fields.disallow,'Disallow');
  if (disallow.includes('/')) warnings.push('Disallow: / blocks crawling by this agent except where a more specific Allow rule applies.');
  if (allow.some(path => disallow.includes(path))) warnings.push('Some paths appear in both Allow and Disallow; review conflicting rules.');
  const sitemaps = new Set<string>();
  for (const [i,row] of bounded(fields.sitemaps,100_000,'Sitemaps').split(/\r?\n/).entries()) {
    if (!row.trim()) continue;
    sitemaps.add(publicPageUrl(row,'Sitemap line '+(i+1)).href);
    if (sitemaps.size > 100) throw new Error('At most 100 sitemap URLs are supported.');
  }
  const lines = ['User-agent: '+agent,...allow.map(path=>'Allow: '+path),...disallow.map(path=>'Disallow: '+path)];
  if (!disallow.length) lines.push('Disallow:');
  if (sitemaps.size) lines.push('',...[...sitemaps].map(url=>'Sitemap: '+url));
  warnings.push('Robots.txt is a crawling hint, not access control or a reliable noindex mechanism.');
  return {output:lines.join('\n')+'\n',summary:(allow.length+disallow.length)+' path rules · '+sitemaps.size+' sitemap URLs',warnings};
}

export function generateSitemap(input: string): SeoResult {
  const rows = bounded(input,LIMIT,'URL list').split(/\r?\n/);
  if (rows.length > 10_000) throw new Error('At most 10,000 input lines are supported.');
  const urls = new Set<string>();
  let origin = '', duplicates = 0;
  for (const [i,row] of rows.entries()) {
    if (!row.trim()) continue;
    const url = publicPageUrl(row,'URL on line '+(i+1));
    if (!origin) origin = url.origin;
    if (url.origin !== origin) throw new Error('URL on line '+(i+1)+' has a different origin. Create a separate sitemap for each origin.');
    if (urls.has(url.href)) duplicates++;
    urls.add(url.href);
    if (urls.size > 5000) throw new Error('At most 5,000 unique URLs are supported per export.');
  }
  if (!urls.size) throw new Error('Enter at least one absolute page URL.');
  const output = ['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...[...urls].map(url=>'  <url><loc>'+xmlEscape(url)+'</loc></url>'),'</urlset>',''].join('\n');
  return {output,summary:urls.size+' unique URLs · '+duplicates+' duplicates removed',warnings:['Only include canonical, public, indexable pages. This tool does not fetch URLs or verify their status.']};
}

/** Connected release preview: all three outputs share the canonical origin. */
export function generateDiscoveryPackage(fields:{
 title:string;description:string;canonical:string;image:string;index:boolean;
 urls:string;allow:string;disallow:string;
}){
 const canonical=publicPageUrl(fields.canonical,'Canonical URL');
 const metadata=generateMetadata(fields);
 const sitemap=generateSitemap(fields.urls);
 let included=false;
 for (const row of fields.urls.split(/\r?\n/)){
  if(!row.trim())continue;
  const url=publicPageUrl(row);
  if(url.origin!==canonical.origin)throw new Error('Sitemap inventory must match the canonical URL origin.');
  if(url.href===canonical.href)included=true;
 }
 if(fields.index&&!included)throw new Error('Include the indexable canonical page in the sitemap inventory.');
 if(!fields.index&&included)throw new Error('Remove the noindex canonical page from the sitemap inventory.');
 const sitemapUrl=new URL('/sitemap.xml',canonical.origin).href;
 const robots=generateRobots({agent:'*',allow:fields.allow,disallow:fields.disallow,sitemaps:sitemapUrl});
 return {metadata,sitemap,robots,sitemapUrl,origin:canonical.origin};
}

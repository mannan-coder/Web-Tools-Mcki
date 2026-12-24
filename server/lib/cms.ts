export const validSlug = (s: unknown): s is string => typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80;
export type Article = { title:string; description:string; body:string };
export function validateArticle(x: Record<string,unknown>): Article | null {
  const fields = [['title',120],['description',300],['body',12000]] as const;
  for(const [key,max] of fields) if(typeof x[key] !== 'string' || !(x[key] as string).trim() || (x[key] as string).length > max) return null;
  return {title:(x.title as string).trim(),description:(x.description as string).trim(),body:(x.body as string).trim()};
}
export const escapeHtml = (s:string) => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function renderArticle(a:Article, slug:string, origin:string): string {
  const e=escapeHtml;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(a.title)} | MCKI</title><meta name="description" content="${e(a.description)}"><link rel="canonical" href="${e(origin)}/learn/cms/${e(slug)}/"><link rel="stylesheet" href="/cms-article.css"></head><body><header><a href="/">MCKI.</a><a href="/learn/">Knowledge Center</a></header><main><p class="eyebrow">MCKI / KNOWLEDGE CENTER</p><h1>${e(a.title)}</h1><p class="intro">${e(a.description)}</p>${a.body.split(/\n\s*\n/).map(p=>`<p>${e(p)}</p>`).join('')}</main><footer><a href="/learn/">Back to guides</a></footer></body></html>`;
}

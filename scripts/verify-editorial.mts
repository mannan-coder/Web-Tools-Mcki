import assert from 'node:assert/strict';
import { articles } from '../src/data/articles.ts';
import { tools } from '../src/data/tools.ts';
import { topics } from '../src/data/topics.ts';
import { sitemapPaths } from '../server/lib/dynamic-sitemap.ts';

const slugs = new Set<string>();
const catalog = new Set(tools.map(t => t.slug));
const routes = new Set(sitemapPaths([], []));
const counts: {slug:string; bodyWords:number}[] = [];
// Count only prose in section bodies; exclude titles, intros, headings and tool mappings.
const bodyWords = (body:string) => body.trim() ? body.trim().split(/\s+/u).length : 0;
const tokens = (paragraph:string) =>
  paragraph.toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) ?? [];
const shingles = (words:string[]) => new Set(words.slice(0, -4).map((_, i) => words.slice(i, i + 5).join(' ')));
const paragraphs: {location:string; words:Set<string>}[] = [];
const index = new Map<string, number[]>();

for (const topic of topics) {
  assert(routes.has(`/learn/topic/${topic.slug}/`), `Missing topic URL: ${topic.slug}`);
  for (const t of topic.tools) assert(catalog.has(t), `Invalid topic tool: ${topic.slug}: ${t}`);
}
for (const a of articles) {
  assert.match(a.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert(!slugs.has(a.slug), `Duplicate article slug: ${a.slug}`);
  slugs.add(a.slug);
  assert(a.title.length > 15);
  assert(a.intro.length > 30);
  assert(a.sections.length >= 3);
  assert.equal(topics.filter(t => t.categories.includes(a.category)).length, 1, `Article must belong to one topic: ${a.slug}`);
  for (const t of a.tools) assert(catalog.has(t), `${a.slug}: ${t}`);
  assert(routes.has(`/learn/${a.slug}/`));
  const count = a.sections.reduce((sum, [, body]) => sum + bodyWords(body), 0);
  assert(count >= 1500, `Article body is below 1,500 words: ${a.slug} (${count})`);
  counts.push({slug:a.slug, bodyWords:count});
  for (const [heading, body] of a.sections) {
    assert(heading.length > 5);
    assert(body.length > 100);
    for (const [i, paragraph] of body.split(/\n\s*\n/u).entries()) {
      const words = tokens(paragraph);
      if (words.length < 25) continue;
      const grams = shingles(words);
      // Compare substantial paragraphs using shared five-word sequences. Ignore short boilerplate.
      const location = `${a.slug} / ${heading} / paragraph ${i+1}`;
      const shared = new Map<number,number>();
      for (const gram of grams) for (const id of index.get(gram) ?? []) shared.set(id, (shared.get(id) ?? 0) + 1);
      for (const [id, overlap] of shared) {
        const prior = paragraphs[id];
        const similarity = overlap / Math.min(prior.words.size, grams.size);
        assert(similarity < 0.7, `Substantial paragraph overlap (${Math.round(similarity*100)}%): ${prior.location} and ${location}`);
      }
      const id = paragraphs.length;
      paragraphs.push({location, words:grams});
      for (const gram of grams) {
        const ids = index.get(gram);
        if (ids) ids.push(id); else index.set(gram, [id]);
      }
    }
  }
}
console.table(counts);
console.log(`${articles.length} articles, ${paragraphs.length} substantial paragraphs, ${Math.min(...counts.map(c=>c.bodyWords))} minimum body words: editorial quality, links and sitemap checks passed`);

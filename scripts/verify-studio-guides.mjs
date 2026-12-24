import assert from 'node:assert/strict';
import {tools} from '../src/data/tools.ts';
import {studioGuides} from '../src/data/studio-guides.ts';
const slugs=new Set(tools.map(t=>t.slug));
assert.equal(slugs.size,tools.length,'Duplicate tool slugs');
const seen=new Map();
for(const [slug,guide] of Object.entries(studioGuides)) {
 assert(slugs.has(slug),`Unknown guide slug: ${slug}`);
 for(const field of ['steps','example','caution']) assert(guide[field]?.trim().length>15,`${slug}: ${field}`);
 const key=['steps','example','caution'].map(f=>guide[f].trim().toLowerCase().replace(/\s+/g,' ')).join('|');
 assert(!seen.has(key),`Duplicate guide: ${slug} and ${seen.get(key)}`); seen.set(key,slug);
}
for(const slug of slugs) assert(Object.hasOwn(studioGuides,slug),`Missing guide: ${slug}`);
console.log(`${Object.keys(studioGuides).length}/${slugs.size} guides; all checks passed`);

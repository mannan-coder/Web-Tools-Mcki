import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const p of ['src/components/HomeContent.astro','src/pages/[locale]/[tool].astro','src/pages/learn/index.astro','src/layouts/BaseLayout.astro']) assert(!/\/api\/|tool-availability|<CommentSection/.test(read(p)),p);
assert(!existsSync(new URL('../src/pages/admin.astro',import.meta.url)));
assert(existsSync(new URL('../src/components/AdminRetained.astro',import.meta.url)));
console.log('Static launch source checks passed');

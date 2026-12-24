import assert from 'node:assert/strict';
import {validSlug,validateArticle,renderArticle} from '../server/lib/cms.ts';
assert(validSlug('hello-world'));for(const s of ['../x','A','a--b','a/b',''])assert(!validSlug(s));
assert.equal(validateArticle({title:'x',description:'y',body:''}),null);
assert.equal(validateArticle({title:'x'.repeat(121),description:'y',body:'z'}),null);
const a=validateArticle({title:'<script>',description:'" onload="x',body:'<img src=x onerror=alert(1)>\n\nSecond'})!;
const html=renderArticle(a,'test','https://example.com');assert(!html.includes('<script>'));assert(!html.includes('<img'));assert(html.includes('&lt;script&gt;'));assert(html.includes('<p>Second</p>'));console.log('CMS validation and escaping: all checks passed');

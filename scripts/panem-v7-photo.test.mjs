import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
test('V7 local photo manifest matches storyboard exactly, no duplicate or fake availability',()=>{
 const m=JSON.parse(readFileSync(new URL('v7-photo-import.json',dir),'utf8'));
 const t=JSON.parse(readFileSync(new URL('documentary-timeline.json',dir),'utf8'));
 assert.equal(m.status,'generated-in-conversation-not-in-git');
 assert.equal(m.assets.length,1);
 const a=m.assets[0],s=t.shots.find(s=>s.id===a.shotId);
 assert.ok(s);assert.ok(a.path.endsWith('/'+s.path));
 assert.match(a.sha256,/^[a-f0-9]{64}$/);assert.ok(a.bytes>0);
 assert.equal(a.rights,'review-only');
 assert.match(readFileSync(new URL('PanemDocumentary.tsx',dir),'utf8'),/if\(cinematic&&available\)/);
});

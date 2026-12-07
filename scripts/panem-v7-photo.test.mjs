import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
test('V7 local photo manifest matches storyboard exactly, no duplicate or fake availability',()=>{
 const m=JSON.parse(readFileSync(new URL('v7-photo-import.json',dir),'utf8'));
 const t=JSON.parse(readFileSync(new URL('documentary-timeline.json',dir),'utf8'));
 assert.equal(m.status,'generated-in-conversation-not-in-git');
 assert.equal(m.assets.length,2);
 assert.equal(new Set(m.assets.map(a=>a.path)).size,m.assets.length);
 for(const a of m.assets){const s=t.shots.find(s=>s.id===a.shotId);
 assert.ok(s);assert.ok(a.path.endsWith('/'+s.path));
 assert.match(a.sha256,/^[a-f0-9]{64}$/);assert.ok(a.bytes>0);
 assert.equal(a.rights,'review-only');}
 assert.ok(m.assets.some(a=>a.shotId==='economia/carbon'));
 assert.match(readFileSync(new URL('PanemDocumentary.tsx',dir),'utf8'),/if\(cinematic&&available\)/);
});

test('Private reference windows are bounded, short, mapped, and opt-in',()=>{
 const windows=JSON.parse(readFileSync(new URL('private-reference-inserts.json',dir),'utf8'));
 const refs=JSON.parse(readFileSync(new URL('character-reference-map.json',dir),'utf8'));
 const t=JSON.parse(readFileSync(new URL('documentary-timeline.json',dir),'utf8'));
 assert.equal(Object.keys(windows).length,5);
 for(const [id,w] of Object.entries(windows)){
  const shot=t.shots.find(s=>s.id===id);assert.ok(shot);assert.ok(refs[id]);assert.ok(w.from>=0&&w.to>w.from&&w.to<=shot.duration&&w.to-w.from<=120);
 }
 assert.equal(windows['teselas/katniss'].to,72); // Before first numerical animation at frame 84.
 const src=readFileSync(new URL('PanemDocumentary.tsx',dir),'utf8');
 assert.match(src,/cinematic&&reference&&window/);
 assert.match(src,/preview&&\(!native\|\|localReferences\)/);
});

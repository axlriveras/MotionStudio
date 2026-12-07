import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const read=n=>readFileSync(new URL(n,dir),'utf8');
test('Economy keeps the original eight intervals, cues, and 60.9-second chapter',()=>{
 const p=JSON.parse(read('v8-economy-plan.json')),t=JSON.parse(read('documentary-timeline.json')),c=t.chapters.find(c=>c.slug==='economia');
 assert.equal(p.from,c.from);assert.equal(p.duration,c.duration);assert.equal(p.duration,1827);assert.equal(p.audio,c.audio);
 assert.equal(p.shots.length,8);
 let end=0;for(const s of p.shots){const orig=t.shots.find(o=>o.id===s.id);assert.ok(orig);assert.equal(s.from,end);assert.equal(s.from,orig.chapterFrom);assert.equal(s.duration,orig.duration);assert.equal(s.path,orig.path);end+=s.duration;}
 assert.equal(end,p.duration);assert.equal(p.cues.length,c.captions.length);
 for(const q of p.cues)assert.ok(q.from>=0&&q.to>q.from&&q.to<=p.duration);
});
test('V8 assembly preserves base narration without duplicated replacement audio',()=>{
 const s=read('PanemV8Assembly.tsx');assert.equal([...s.matchAll(/voice=\{false\}/g)].length,2);
 assert.match(s,/PanemDocumentary preview score=\{false\}/);assert.match(s,/localReferences=\{false\}/);
 assert.match(read('PanemV8Pilot.tsx'),/voice&&files\.has/);
 assert.match(read('PanemV8Economy.tsx'),/voice&&files\.has/);
});

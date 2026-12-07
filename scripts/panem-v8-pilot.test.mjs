import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
test('V8 keeps the exact source interval and audio',()=>{
 const p=JSON.parse(readFileSync(new URL('v8-pilot-cues.json',dir),'utf8'));
 const t=JSON.parse(readFileSync(new URL('documentary-timeline.json',dir),'utf8'));
 const shot=t.shots.find(s=>s.id==='teselas/katniss');const c=t.chapters.find(c=>c.number===shot.chapter);
 assert.equal(p.from,shot.from);assert.equal(p.duration,shot.duration);assert.equal(p.audioStartFrame,shot.chapterFrom);assert.equal(p.audio,c.audio);
 let f=0;for(const b of p.beats){assert.equal(b.from,f);assert.ok(b.to>b.from);f=b.to;}assert.equal(f,p.duration);
 for(const q of p.cues){assert.ok(q.from>=0&&q.to>q.from&&q.to<=p.duration);}
 assert.equal(p.beats.find(b=>b.id==='ratio').from,596);
});

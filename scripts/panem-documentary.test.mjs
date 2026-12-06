import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const read=p=>readFileSync(new URL(p,dir),'utf8').trim();
const plan=JSON.parse(read('production-plan.json'));
const timeline=JSON.parse(read('documentary-timeline.json'));
const art=JSON.parse(read('origin-art-import.json'));
const norm=s=>s.replace(/\s+/g,' ').trim();
test('Panem: 46 planos distintos, montaje íntegro y continuidad sin cortes inventados',()=>{
 assert.equal(timeline.status,'preproduction-not-aligned');
 assert.equal(timeline.openingFrames,960);
 assert.equal(timeline.shots.length,46);
 assert.equal(new Set(timeline.shots.map(s=>s.path)).size,46);
 let cursor=960;
 for(const s of timeline.shots){assert.equal(s.from,cursor);assert.ok(s.duration>0);cursor+=s.duration;}
 assert.equal(cursor,timeline.durationInFrames);
 for(const c of timeline.chapters){
   const ss=timeline.shots.filter(s=>s.chapter===c.number),expected=plan.chapters.find(p=>p.number===c.number);
   assert.equal(c.audio,null);assert.equal(c.timing,'estimated-no-voice');assert.deepEqual(c.captions,[]);
   assert.equal(norm(ss.map(s=>s.narration).join(' ')),norm(read(expected.voiceFile)));
   assert.equal(ss[0].chapterFrom,0);
   assert.equal(ss.reduce((a,s)=>a+s.duration,0),c.duration);
 }
});
test('Panem: las seis placas del Origen están generadas fuera del repositorio; no son entrega final',()=>{
 assert.equal(art.assets.length,6);
 assert.equal(art.archiveState,'generated-in-conversation-not-in-git');
 for(const a of art.assets){assert.match(a.sha256,/^[a-f0-9]{64}$/);assert.ok(a.bytes>1000);assert.ok(a.height<1920);}
 assert.equal(plan.assets.filter(a=>a.status==='generated-local-preview-not-in-git').length,6);
});

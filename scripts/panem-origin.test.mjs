import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const read=p=>readFileSync(new URL(p,dir),'utf8');
const plan=JSON.parse(read('origin-chapter.json'));
test('Panem origen: seis planos contiguos de preproducción, no sincronía de voz',()=>{
  assert.equal(plan.status,'visual-preproduction-no-voice');
  assert.equal(plan.fps,30);
  assert.equal(plan.scenes.length,6);
  let cursor=0;
  for(const s of plan.scenes){assert.equal(s.from,cursor);assert.ok(Number.isInteger(s.duration)&&s.duration>0);cursor+=s.duration;}
  assert.equal(cursor,plan.durationInFrames);
  assert.equal(plan.durationInFrames,1560);
  assert.equal(read('origin-voice-v4.txt'),plan.scenes.map(s=>s.narration).join('\n\n')+'\n');
});
test('Panem origen: diferencia relato oficial de destrucción confirmada',()=>{
  const voice=read('origin-voice-v4.txt');
  assert.match(voice,/Según la versión que el Capitolio/);
  assert.match(voice,/anunció la destrucción del decimotercero/);
  assert.match(voice,/justificar la autoridad del Capitolio/);
  assert.doesNotMatch(voice,/\b(19|20)\d{2}\b/);
});

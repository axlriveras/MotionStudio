import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const cues=JSON.parse(readFileSync(new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/cinematic-review-v4-cues.json',import.meta.url),'utf8'));
test('V4 cubre todos los fotogramas sin huecos, sin cambiar apertura y teselas aprobadas',()=>{
  let cursor=0;
  for(const clip of cues.clips){
    assert.equal(clip.from,cursor);
    assert.equal(clip.frames,clip.to-clip.from);
    assert.ok(clip.frames>0);
    cursor=clip.to;
  }
  assert.equal(cursor,15308);
  assert.equal(cues.clips.length,38);
  assert.equal(cues.clips[0].to,960);
  assert.equal(cues.clips.filter(c=>c.mode!=='base').length,23);
  assert.equal(cues.clips.filter(c=>c.mode!=='base').reduce((a,c)=>a+c.frames,0),8450);
  const tickets=cues.clips.find(c=>c.mode==='approved-tickets');
  assert.equal(tickets.from,7357);
  assert.equal(tickets.to,8245);
});

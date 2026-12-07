import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p,dir),'utf8'));
test('Panem: quince insertos de motion review no pisan apertura ni se solapan',()=>{
 const m=read('motion-review-cues.json'),t=read('documentary-timeline.json'),r=read('third-cut-local-review.json');
 assert.equal(m.status,'review-only');assert.equal(m.fps,30);assert.equal(m.clips.length,15);
 assert.equal(m.sourceTimelineFrames,t.durationInFrames);assert.equal(r.output.frames,t.durationInFrames);
 assert.equal(m.containsBurnedCaptions,true);let last=t.openingFrames,total=0;
 for(const c of m.clips){
  assert.ok(c.from>=last&&c.to>c.from&&c.to<=t.durationInFrames);
  assert.equal(c.frames,c.to-c.from);assert.equal(c.file,'public/brands/axl-rivera/projects/panem-sistema-de-poder/motion-review/'+c.id+'.mp4');
  assert.match(c.sha256,/^[a-f0-9]{64}$/);assert.ok(c.bytes>1000);
  assert.ok(t.chapters.some(ch=>c.from>=ch.from&&c.to<=ch.from+ch.duration));
  total+=c.frames;last=c.to;
 }
 assert.equal(total,6809);assert.equal(total,m.durationInFrames);assert.equal(r.newElevenLabsCredits,0);
});

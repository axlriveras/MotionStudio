import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraAt,progress,reveal,beatAt,previewCamera,previewBeats,PREVIEW_SECONDS} from '../src/brands/nayarit-en-punto/identity/motion.ts';
test('NEP clamps and eases reveal timing deterministically',()=>{
  assert.equal(progress(-10,0,2),0);
  assert.equal(progress(1,0,2),.5);
  assert.equal(progress(9,0,2),1);
  assert.deepEqual(reveal(1,0,2),{opacity:.5,shift:16});
  assert.equal(progress(1,1,1),1);
});
test('NEP camera hits every key and clamps boundaries',()=>{
  for(const {at,x,y,zoom} of previewCamera){
    const p=cameraAt(at,previewCamera);
    assert.deepEqual([p.x,p.y,p.zoom],[x,y,zoom]);
  }
  assert.equal(cameraAt(-1,previewCamera).zoom,.82);
  assert.equal(cameraAt(100,previewCamera).zoom,.62);
  for(let f=0;f<PREVIEW_SECONDS*30;f++){
    const p=cameraAt(f/30,previewCamera);
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.zoom>0);
  }
});
test('NEP rejects malformed camera keys',()=>{
  assert.throws(()=>cameraAt(0,[]));
  assert.throws(()=>cameraAt(0,[{at:0,x:0,y:0,zoom:0}]));
  assert.throws(()=>cameraAt(0,[{at:0,x:0,y:0,zoom:1},{at:0,x:1,y:1,zoom:1}]));
});
test('NEP caption intervals do not overlap and end before the closing signature',()=>{
  for(let i=1;i<previewBeats.length;i++)assert.ok(previewBeats[i].from>=previewBeats[i-1].to);
  assert.equal(beatAt(4,previewBeats).beat.number,'02');
  assert.equal(beatAt(12.4,previewBeats),null);
  assert.ok(previewBeats.at(-1).to<PREVIEW_SECONDS);
});

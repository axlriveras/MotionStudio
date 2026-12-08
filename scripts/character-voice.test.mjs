import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateVoiceTrack,mouthAt} from '../src/shared/character-studio/voice.ts';

function fixture(){
  return {track:'brands/axl-rivera/projects/character-studio-pilot/voice-local/take.wav',fps:30,frames:4,envelope:{Luma:[0,.9,.5,0],Nox:[0,0,0,0]}};
}
test('voice validation accepts a complete local timeline',()=>{
  assert.doesNotThrow(()=>validateVoiceTrack(fixture(),30,4));
});
test('rejects mismatched timelines, out of range levels and external asset paths',()=>{
  assert.throws(()=>validateVoiceTrack(fixture(),30,5));
  const v=fixture();v.envelope.Luma[1]=1.5;
  assert.throws(()=>validateVoiceTrack(v,30,4));
  const w=fixture();w.track='../../voice.wav';
  assert.throws(()=>validateVoiceTrack(w,30,4));
});
test('amplitude mouth opens only while the speaker has energy',()=>{
  const v=fixture();
  assert.ok(mouthAt(v,'Luma',1).height>mouthAt(v,'Luma',0).height);
  assert.equal(mouthAt(v,'Nox',1).height,mouthAt(v,'Luma',0).height);
});
test('aligned closed lips take priority; overlapping visemes are rejected',()=>{
  const v=fixture();v.visemes={Luma:[{from:1,end:2,shape:'MBP'},{from:2,end:3,shape:'O'}]};
  assert.doesNotThrow(()=>validateVoiceTrack(v,30,4));
  assert.equal(mouthAt(v,'Luma',1).height,.017);
  assert.ok(mouthAt(v,'Luma',2).height>.04);
  v.visemes.Luma[1].from=1;
  assert.throws(()=>validateVoiceTrack(v,30,4));
});

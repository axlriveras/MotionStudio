import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderScore} from './panem-score.mjs';
test('Ambiente original: WAV PCM determinista, duración exacta, inicio protegido y nivel controlado',()=>{
 const t={fps:30,durationInFrames:300,openingFrames:60,chapters:[{from:60},{from:180}]};
 const a=renderScore(t,{sampleRate:8000}),b=renderScore(t,{sampleRate:8000});
 assert.equal(a.wave.toString('ascii',0,4),'RIFF');
 assert.equal(a.wave.toString('ascii',8,12),'WAVE');
 assert.equal(a.wave.readUInt32LE(24),8000);
 assert.equal(a.wave.readUInt16LE(22),1);
 assert.equal(a.wave.readUInt32LE(40),160000);
 assert.equal(a.metadata.durationSeconds,10);
 assert.equal(a.metadata.sha256,b.metadata.sha256);
 assert.ok(a.wave.subarray(44,44+2*8000*2).every(x=>x===0));
 assert.ok(a.metadata.peak>0&&a.metadata.peak<.25);
 assert.ok(a.metadata.rms>0&&a.metadata.rms<.1);
});

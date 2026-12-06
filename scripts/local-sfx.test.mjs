import test from 'node:test';
import assert from 'node:assert/strict';
import {effects,synthesize} from './local-sfx.mjs';
test('cinco efectos WAV deterministas, no silenciosos y sin clipping',()=>{
  for(const kind of effects){
    const a=synthesize(kind,.2),b=synthesize(kind,.2);assert.deepEqual(a,b);
    assert.equal(a.toString('ascii',0,4),'RIFF');assert.equal(a.readUInt32LE(24),44100);
    assert.equal(a.readUInt32LE(40),17640);let max=0;for(let i=44;i<a.length;i+=2)max=Math.max(max,Math.abs(a.readInt16LE(i)));
    assert.ok(max>100&&max<32767);
  }
});
test('rechaza efecto o duración desconocidos',()=>{assert.throws(()=>synthesize('no',1));assert.throws(()=>synthesize('click',31));});

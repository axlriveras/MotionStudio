import test from 'node:test';
import assert from 'node:assert/strict';
import {frameSvg,ballPose} from '../src/brands/axl-rivera/projects/motionstudio-showcase/visuals.ts';

test('showcase artwork is deterministic and finite for all 900 frames',()=>{
  for(let f=0;f<900;f++){
    const s=frameSvg(f);
    assert.equal(s,frameSvg(f));
    assert.ok(s.startsWith('<svg')&&s.endsWith('</svg>'));
    assert.ok(!/NaN|Infinity|undefined/.test(s), 'frame '+f);
  }
});
test('resting ball is round and grounded',()=>{
  for(const f of [0,12,47,82,117,124,149]){
    const v=ballPose(f);
    assert.ok(Math.abs(v.y+35*v.sy-607)<1e-7);
  }
  assert.deepEqual(ballPose(149),{x:445,y:572,sx:1,sy:1});
});
test('editorial trace is hidden before its reveal',()=>{
  assert.ok(frameSvg(600).includes('stroke-dasharray="400 400" stroke-dashoffset="400" opacity="0"'));
  assert.ok(frameSvg(690).includes('stroke-dasharray="400 400" stroke-dashoffset="0" opacity="1"'));
});
test('native mode removes the corresponding vector proxies only',()=>{
  for(const f of [0,150,600,750])assert.equal(frameSvg(f,true),frameSvg(f,false));
  for(const f of [375,525])assert.notEqual(frameSvg(f,true),frameSvg(f,false));
});

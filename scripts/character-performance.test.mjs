import {test} from 'node:test';
import assert from 'node:assert/strict';
import {keys,accent,jump,landingStretch} from '../src/shared/character-studio/performance.ts';

test('pose sampling clamps at both ends and reaches exact keys',()=>{
  const poses=[[10,0],[15,1],[20,.25]];
  assert.equal(keys(0,poses),0);
  assert.equal(keys(15,poses),1);
  assert.equal(keys(25,poses),.25);
  assert.equal(keys(7,[]),0);
});
test('hand accent has anticipation, accent, follow-through and rest',()=>{
  assert.equal(accent(55,55),0);
  assert.ok(accent(58,55)<0);
  assert.equal(accent(63,55),1);
  assert.ok(accent(68,55)<accent(72,55));
  assert.equal(accent(79,55),0);
});
test('jump reaches a bounded apex and lands at zero height',()=>{
  assert.equal(jump(114,114,134),0);
  assert.equal(jump(124,114,134),1);
  assert.equal(jump(134,114,134),0);
  assert.equal(jump(135,114,134),0);
  for(let f=0;f<360;f++)assert.ok(jump(f,114,134)>=0&&jump(f,114,134)<=1);
});
test('landing has compression, recovery and no accumulated state',()=>{
  assert.equal(landingStretch(114,114,134),landingStretch(114,114,134));
  assert.ok(landingStretch(112,114,134)<0);
  assert.ok(landingStretch(117,114,134)>0);
  assert.equal(landingStretch(134,114,134),-.14);
  assert.equal(landingStretch(143,114,134),0);
  const frames=[139,114,134,110,117];
  const result=frames.map(f=>landingStretch(f,114,134));
  assert.deepEqual(result,[...frames].reverse().map(f=>landingStretch(f,114,134)).reverse());
});

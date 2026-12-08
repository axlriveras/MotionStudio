import test from 'node:test';import assert from 'node:assert/strict';import {legPose,cycleSeconds,stance,legLength,minerTravel} from '../src/brands/axl-rivera/projects/panem-sistema-de-poder/panem-v9-gait.ts';
const d=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
test('Walking gait has continuous bounded joint lengths, planted stance and nonnegative foot lift',()=>{
 for(const side of [-1,1])for(const speed of [.66,.72])for(let i=0;i<400;i++){const seconds=i/120,p=legPose(seconds,speed,side,.12);assert.ok(p.ankle[1]>=.108-1e-9);assert.ok(Math.abs(d(p.hip,p.knee)-legLength)<.004);assert.ok(Math.abs(d(p.knee,p.ankle)-legLength)<.004);
 const next=legPose(seconds+.001,speed,side,.12);if(!p.swing&&!next.swing&&next.phase>p.phase)assert.ok(Math.abs((next.ankle[2]-p.ankle[2])-speed*.001)<1e-6);}
});
test('Worker motion is deterministic and remains within the authored tunnel path',()=>{for(let f=0;f<295;f++){const p=minerTravel(f,.72,0,-4.5);assert.deepEqual(p,minerTravel(f,.72,0,-4.5));assert.ok(p.z<=-4.5&&p.z>=-12);for(const l of p.legs)assert.ok(Math.abs(l.ankle[2])<.30);}});

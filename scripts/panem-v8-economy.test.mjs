import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const read=n=>readFileSync(new URL(n,dir),'utf8');
test('Economy keeps the original eight intervals, cues, and 60.9-second chapter',()=>{
 const p=JSON.parse(read('v8-economy-plan.json')),t=JSON.parse(read('documentary-timeline.json')),c=t.chapters.find(c=>c.slug==='economia');
 assert.equal(p.from,c.from);assert.equal(p.duration,c.duration);assert.equal(p.duration,1827);assert.equal(p.audio,c.audio);
 assert.equal(p.shots.length,8);
 let end=0;for(const s of p.shots){const orig=t.shots.find(o=>o.id===s.id);assert.ok(orig);assert.equal(s.from,end);assert.equal(s.from,orig.chapterFrom);assert.equal(s.duration,orig.duration);assert.equal(s.path,orig.path);end+=s.duration;}
 assert.equal(end,p.duration);assert.equal(p.cues.length,c.captions.length);
 for(const q of p.cues)assert.ok(q.from>=0&&q.to>q.from&&q.to<=p.duration);
});
test('V8 assembly preserves base narration without duplicated replacement audio',()=>{
 const s=read('PanemV8Assembly.tsx');assert.equal([...s.matchAll(/voice=\{false\}/g)].length,2);
 assert.match(s,/PanemDocumentary preview score=\{false\}/);assert.match(s,/localReferences=\{false\}/);
 assert.match(read('PanemV8Pilot.tsx'),/voice&&files\.has/);
 assert.match(read('PanemV8Economy.tsx'),/voice&&files\.has/);
});

import * as THREE from 'three';
test('All distribution node bounds stay inside the vertical camera safe area',()=>{
 const c=JSON.parse(read('v8-economy-camera.json'));
 for(const t of [0,.25,.5,.75,1]){
  const d=c.farScale+(c.nearScale-c.farScale)*t;
  const camera=new THREE.PerspectiveCamera(c.fov,9/16,.1,1000);
  camera.position.set(c.position[0]*d+Math.sin(t*Math.PI)*c.drift,c.position[1]*d,c.position[2]*d);
  camera.lookAt(...c.target);camera.updateMatrixWorld(true);
  const a=-c.rotation+2*c.rotation*t;
  for(const n of [...c.nodes,{id:'center',p:[0,0,0]}])for(const dx of [-.8,.8])for(const dy of [0,1.7])for(const dz of [-.8,.8]){
   const q=new THREE.Vector3(n.p[0]+dx,dy,n.p[2]+dz).applyAxisAngle(new THREE.Vector3(0,1,0),a).project(camera);
   assert.ok(Math.abs(q.x)<.95&&Math.abs(q.y)<.85,`Out of safe frame: ${n.id}, t=${t}, x=${q.x}, y=${q.y}`);
  }
 }
});

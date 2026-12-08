import test from 'node:test';
import assert from 'node:assert/strict';
import {illustrativeCity,projectLonLat,routeMetrics,sampleRoute,cameraPose} from '../src/shared/geo/model.ts';
test('seeded city geometry is deterministic',()=>{
 const a=illustrativeCity(),b=illustrativeCity();assert.deepEqual(a,b);
 assert.ok(a.buildings.length>200);assert.equal(a.roads.length,14);
 assert.equal(a.kind,'illustrative');assert.match(a.attribution,/NO ES UNA RUTA REAL/);
});
test('route is sampled by cumulative length and clamps endpoints',()=>{
 const r=[[0,0],[3,0],[3,4]];
 assert.equal(routeMetrics(r).length,7);
 assert.deepEqual(sampleRoute(r,3/7).point,[3,0]);
 assert.deepEqual(sampleRoute(r,1).point,[3,4]);assert.deepEqual(sampleRoute(r,-1).point,[0,0]);
 assert.throws(()=>routeMetrics([[0,0],[0,0]]));
});
test('local projection uses lon lat order and east/south axes',()=>{
 assert.deepEqual(projectLonLat([-104.37,21.035],[-104.37,21.035]),[0,-0]);
 const east=projectLonLat([-104.369,21.035],[-104.37,21.035]);assert.ok(east[0]>100&&east[0]<105);
 const north=projectLonLat([-104.37,21.036],[-104.37,21.035]);assert.ok(north[1]<-110);
 assert.throws(()=>projectLonLat([0,0],[-104.37,21.035]));
});
test('camera and route remain deterministic for all 750 frames',()=>{
 const d=illustrativeCity();let last=-1;
 for(let f=0;f<750;f++){
  const p=cameraPose(d,f,30,750);
  assert.ok([...p.eye,...p.target,...p.sample.point].every(Number.isFinite));assert.ok(p.progress>=last);last=p.progress;
  assert.deepEqual(p,cameraPose(d,f,30,750));
 }
 assert.equal(cameraPose(d,749,30,750).progress,1);
});

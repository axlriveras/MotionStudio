import test from 'node:test';
import assert from 'node:assert/strict';
import {projectSchema,durationInFrames,sceneSchedule,assetPath,projectAssets} from '../src/shared/editorial/schema.ts';
const base=()=>({version:1,brand:'test',project:'test',width:1080,height:1920,fps:30,
  theme:{background:'#101010',foreground:'#ffffff',accent:'#ff5555',secondary:'#5555ff',muted:'#aaaaaa',font:'Arial',displayFont:'Georgia',grain:0,grid:false,vignette:0},
  scenes:[{id:'first',kind:'title',title:'Test',frames:60},{id:'second',kind:'stat',title:'Metric',value:42,label:'Units',frames:60,transitionFrames:12}]});
test('timeline uses exact frame overlap',()=>{const p=projectSchema.parse(base());assert.equal(durationInFrames(p),108);assert.deepEqual(sceneSchedule(p.scenes),[{from:0,end:60},{from:48,end:108}]);});
test('first scene cannot transition',()=>{const p=base();p.scenes[0].transitionFrames=2;assert.equal(projectSchema.safeParse(p).success,false);});
test('invalid scene overlap and duplicate ids rejected',()=>{const p=base();p.scenes[1].transitionFrames=60;p.scenes[1].id='first';assert.equal(projectSchema.safeParse(p).success,false);});
test('invalid gauge rejected',()=>{const p=base();p.scenes=[{id:'g',kind:'gauge',title:'Gauge',frames:50,value:100,min:0,max:20,label:'G'}];assert.equal(projectSchema.safeParse(p).success,false);});
test('invalid edge rejected',()=>{const p=base();p.scenes=[{id:'d',kind:'diagram',title:'Diagram',frames:50,nodes:[{id:'a',x:100,y:100,label:'A'}],edges:[{from:'a',to:'b'}]}];assert.equal(projectSchema.safeParse(p).success,false);});
test('audio and captions must fit timeline',()=>{const p=base();p.audio=[{src:'voice.mp3',role:'voice',from:100,frames:20}];p.captions=[{text:'test',startMs:3900,endMs:4000}];assert.equal(projectSchema.safeParse(p).success,false);});
test('project assets cannot escape brand namespace',()=>{assert.throws(()=>assetPath({brand:'test',project:'test'},'../other.mp3'));assert.throws(()=>assetPath({brand:'test',project:'test'},'https://example.com/a'));const p=base();p.audio=[{src:'audio/voice.mp3',role:'voice',from:0,frames:30}];assert.deepEqual(projectAssets(projectSchema.parse(p)),['brands/test/projects/test/audio/voice.mp3']);});

test('camera layers are validated and included in project assets',()=>{
  const p=base();p.scenes=[{id:'cinematic',kind:'image',title:'Cinematic',frames:50,src:'background.png',layout:'full-bleed',fit:'cover',camera:{move:'push',layers:[{src:'foreground.png',depth:1}]},grade:{contrast:1.2}}];
  const parsed=projectSchema.parse(p);
  assert.deepEqual(projectAssets(parsed),['brands/test/projects/test/background.png','brands/test/projects/test/foreground.png']);
  p.scenes[0].camera.layers[0].src='../outside.png';
  assert.equal(projectSchema.safeParse(p).success,false);
});
test('camera and grade reject out-of-range parameters',()=>{
  const p=base();p.scenes=[{id:'cinematic',kind:'image',title:'Cinematic',frames:50,src:'background.png',camera:{move:'push',intensity:2}}];
  assert.equal(projectSchema.safeParse(p).success,false);
  delete p.scenes[0].camera;p.scenes[0].grade={contrast:5};
  assert.equal(projectSchema.safeParse(p).success,false);
});

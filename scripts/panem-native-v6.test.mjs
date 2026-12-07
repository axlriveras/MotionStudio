import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewPlan} from './film-plan.mjs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8');
const t=JSON.parse(read('documentary-timeline.json')),p=JSON.parse(read('v6-shot-plan.json'));
test('V6 preserves the approved opening, narration timeline and coverage',()=>{
 assert.equal(p.durationFrames,t.durationInFrames);assert.equal(p.shots[0].end,t.openingFrames);assert.equal(p.shots.length,t.shots.length+1);
 assert.equal(reviewPlan(p).ok,true);
 for(const [i,s] of t.shots.entries()){assert.equal(p.shots[i+1].from,s.from);assert.equal(p.shots[i+1].end,s.from+s.duration);}
});
test('V6 graphics cover exactly the 18 designated storyboard intervals',()=>{
 const src=read('PanemNativeGraphics.tsx'),ids=[...src.matchAll(/case '([^']+)':return/g)].map(m=>m[1]);
 assert.equal(ids.length,18);assert.equal(new Set(ids).size,18);
 for(const id of ids){assert.ok(t.shots.some(s=>s.id===id));assert.equal(p.shots.find(s=>s.id===id.replace('/','-')).assets.length,0);}
 assert.equal(p.shots.filter(s=>s.assets.length>0).length,28);
});
test('Native review has a separate composition and does not override with old rendered clips',()=>{
 const src=read('PanemDocumentary.tsx');
 assert.ok(src.includes('preview&&!native&&motionReview.clips'));
 assert.ok(src.includes('native&&!preview'));
 assert.ok(src.includes('(!native||localReferences)'));
 assert.ok(readFileSync(new URL('../src/Root.tsx',import.meta.url),'utf8').includes('ARPanemDocumentalV6'));
});

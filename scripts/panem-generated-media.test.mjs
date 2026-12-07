import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const src=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url),pub=new URL('../public/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const read=(root,p)=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
test('Panem: las siete nuevas tomas son fuentes reales verificadas, no aprobaciones de escucha',()=>{
 const manifest=read(pub,'voice/manifest.json'),plan=read(src,'production-plan.json');
 assert.equal(manifest.chapters.length,7);assert.equal(manifest.actualCredits,3094);assert.equal(manifest.chapters.reduce((n,c)=>n+c.actualCredits,0),3094);
 assert.equal(manifest.chapters.reduce((n,c)=>n+c.characters,0),7033);
 assert.equal(manifest.model,'eleven_v4');assert.equal(manifest.voiceId,plan.voice.id);
 for(const c of manifest.chapters){
  const record=plan.chapters.find(x=>x.slug===c.slug),bytes=readFileSync(new URL(c.file,pub));
  assert.equal(c.status,'generated-needs-listening-review');assert.equal(sha(bytes),c.sha256);assert.equal(bytes.length,c.bytes);
  assert.equal(sha(readFileSync(new URL(record.voiceFile,src))),c.scriptSha256);
 }
 assert.equal(sha(readFileSync(new URL('narration.mp3',pub))),'738e4232808fb8cfad84b8e47bd4ff449c44789668580130e09a5bc3d1a10748');
});
test('Panem: cinco referencias promocionales originales, con procedencia y uso limitado a revisión',()=>{
 const manifest=read(pub,'references/characters/provenance.json'),map=read(src,'character-reference-map.json'),timeline=read(src,'documentary-timeline.json');
 assert.equal(manifest.items.length,5);assert.equal(Object.keys(map).length,5);
 for(const x of manifest.items){const b=readFileSync(new URL('references/characters/'+x.file,pub));assert.equal(b.length,x.bytes);assert.equal(sha(b),x.sha256);assert.equal(map[x.shot].rights,'private-review-only');assert.ok(timeline.shots.some(s=>s.id===x.shot));assert.match(x.rights,/pendiente/);}
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=new URL('../src/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
const read=p=>readFileSync(new URL(p,dir),'utf8');
test('V7 conserva los 18 intervalos nativos V6',()=>{
 const previous=[...read('PanemNativeGraphics.tsx').matchAll(/case '([^']+)':return/g)].map(x=>x[1]).sort();
 const next=[...read('PanemCinematicGraphics.tsx').matchAll(/case '([^']+)':return/g)].map(x=>x[1]).sort();
 assert.deepEqual(next,previous);assert.equal(next.length,18);
});
test('V7 no modifica la línea de tiempo ni activa material promocional por defecto',()=>{
 const t=JSON.parse(read('documentary-timeline.json'));assert.equal(t.durationInFrames,15308);
 const root=readFileSync(new URL('../src/Root.tsx',import.meta.url),'utf8');
 assert.match(root,/id="ARPanemDocumentalV7"[^\n]*localReferences:false,cinematic:true/);
 assert.match(read('PanemDocumentary.tsx'),/cinematic&&\(!native\|\|!preview\)/);
});

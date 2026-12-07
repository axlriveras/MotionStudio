import {test} from 'node:test';
import assert from 'node:assert/strict';
import {conformObserved} from './panem-conform-observed.mjs';
const ev=(ts)=>({durationMs:4000,words:ts.map((text,i)=>({text,startMs:i*250,endMs:i*250+200}))});
test('Agrupa marcas observadas sin inventar marcas para palabras divididas',()=>{
 const r=conformObserved([{id:'a',narration:'El decimotercero'},{id:'b',narration:'y trece.'}],'El decimotercero y trece.',ev(['El','décimo','tercero','y','13.']),'origen');
 assert.equal(r.shots[1].chapterFrom,23);assert.equal(r.duration,120);assert.equal(r.timing,'observed-text-normalized');
 assert.equal(r.captions.map(c=>c.text).join(' '),'El decimotercero y trece.');assert.equal(r.issues.length,2);
});
test('Mantiene ambigüedades auditadas, y no tolera discrepancias nuevas',()=>{
 const r=conformObserved([{id:'a',narration:'Una red productiva'}],'Una red productiva',ev(['Una','reproductiva']),'economia');
 assert.equal(r.timing,'observed-needs-listening');assert.equal(r.issues[0].requiresListening,true);assert.equal(r.captions[0].endMs,450);
 assert.throws(()=>conformObserved([{id:'a',narration:'Una red productiva'}],'Una red productiva',ev(['Una','casa']),'economia'),/Discrepancia/);
});

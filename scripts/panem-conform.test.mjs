import {test} from 'node:test';
import assert from 'node:assert/strict';
import {conformChapter,conformAll,makeCues,tokens} from './panem-conform.mjs';
const shots=[{id:'a',narration:'Hola, mundo.'},{id:'b',narration:'[curious] ¿Qué tal?'}];
const script='Hola, mundo. [curious] ¿Qué tal?';
const evidence={status:'matched',durationMs:2500,words:[{text:'Hola',startMs:50,endMs:300},{text:'mundo',startMs:350,endMs:900},{text:'Qué',startMs:1300,endMs:1600},{text:'tal',startMs:1700,endMs:2100}]};
test('Conformación utiliza inicios reales, conserva la duración de la fuente y quita etiquetas',()=>{
 const c=conformChapter(shots,script,evidence);
 assert.equal(c.duration,75);assert.equal(c.shots[0].duration,39);assert.equal(c.shots[1].chapterFrom,39);assert.equal(c.shots[1].duration,36);
 assert.deepEqual(c.captions,[{text:'Hola, mundo.',startMs:50,endMs:900},{text:'¿Qué tal?',startMs:1300,endMs:2100}]);
});
test('No inventa marcas ni acepta una transcripción discordante',()=>{
 assert.throws(()=>conformChapter(shots,script,{...evidence,status:'needs-review'}),/revisión/);
 assert.throws(()=>conformChapter(shots,script,{...evidence,words:evidence.words.slice(0,3)}),/inválida/);
 assert.throws(()=>conformChapter(shots,script,{...evidence,words:evidence.words.map((w,i)=>i===2?{...w,text:'Por'}:w)}),/discordante/);
});
